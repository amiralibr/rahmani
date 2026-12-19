import {autoFillObjectPairs,autoTranslateSchemaBilingual,slugifyFromText} from './auto-translate';
import {BadRequestException,ConflictException,Body,Controller,Get,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {randomBytes,randomUUID} from 'node:crypto';
import {ManagerGuard} from './panels';
import {validateAssessmentSchema} from './assessments';

export class AssessmentEnhancements1795046400052 implements MigrationInterface {
 async up(q:QueryRunner){
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS course_slug text;`);
  await q.query(`CREATE INDEX IF NOT EXISTS idx_psych_tests_course_slug ON psych_tests(course_slug) WHERE course_slug IS NOT NULL;`);
 }
 async down(q:QueryRunner){
  await q.query(`DROP INDEX IF EXISTS idx_psych_tests_course_slug; ALTER TABLE psych_tests DROP COLUMN IF EXISTS course_slug;`);
 }
}


function stripHtmlNoiseForAi(rawHtml: string): string {
  let s = String(rawHtml || '');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  s = s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ');
  s = s.replace(/data:[a-z0-9+/.-]+;base64,[a-z0-9+/=\s]+/gi, '[IMG]');
  s = s.replace(/<(meta|link)\b[^>]*>/gi, ' ');
  s = s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (s.length > 75000) {
    const scripts = Array.from(s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
      .map((m) => m[1])
      .join('\n')
      .slice(0, 52000);
    const bodyOnly = s
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .slice(0, 24000);
    s = `=== VISIBLE TEXT ===\n${bodyOnly}\n\n=== SCRIPT DATA ===\n${scripts}`;
  }
  return s;
}

function cleanSafeText(v: unknown, maxLen = 1000): string {
  return String(v ?? '')
    .replace(/<\s*\/?\s*[a-z!][^>]*>/gi, ' ')
    .replace(/javascript\s*:/gi, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function stripForbiddenKeysDeep(v: any): any {
  if (typeof v === 'string') return cleanSafeText(v, 3000);
  if (Array.isArray(v)) return v.map((x) => stripForbiddenKeysDeep(x));
  if (v && typeof v === 'object') {
    const out: Record<string, any> = {};
    for (const [k, val] of Object.entries(v)) {
      if (/^(html|script|javascript|markup)$/i.test(k)) continue;
      out[k] = stripForbiddenKeysDeep(val);
    }
    return out;
  }
  return v;
}

function tryRepairTruncatedJson(slice: string): any {
  // Remove trailing incomplete object inside an array and close open brackets/braces
  let candidate = slice.trim();
  const lastObjEnd = candidate.lastIndexOf('}');
  if (lastObjEnd > 0) candidate = candidate.slice(0, lastObjEnd + 1);
  candidate = candidate.replace(/,\s*$/, '');
  const stack: string[] = [];
  let inStr = false;
  let esc = false;
  for (let i = 0; i < candidate.length; i++) {
    const ch = candidate[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === '\\' && inStr) {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (!inStr) {
      if (ch === '{') stack.push('}');
      else if (ch === '[') stack.push(']');
      else if ((ch === '}' || ch === ']') && stack.length) stack.pop();
    }
  }
  while (stack.length) candidate += stack.pop();
  return JSON.parse(candidate);
}

function extractJsonObject(raw: string): any {
  const cleaned = String(raw || '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  if (start === -1) throw new Error('No JSON object found in AI output');
  const end = cleaned.lastIndexOf('}');
  const slice = end > start ? cleaned.slice(start, end + 1) : cleaned.slice(start);
  try {
    return JSON.parse(slice);
  } catch {
    return tryRepairTruncatedJson(cleaned.slice(start));
  }
}

async function callAiHtmlExtractor(cleanedHtml: string, filename: string): Promise<any> {
  const proxyUrl = (process.env.AI_PROXY_URL || '').trim();
  const secret = (process.env.SOCIAL_SYNC_SECRET || '').trim();
  if (!proxyUrl || !secret) {
    throw new BadRequestException('سرویس هوش مصنوعی استخراج آزمون روی سرور پیکربندی نشده است.');
  }

  // Compact extraction format: saves ~80% output tokens so large 100-200 question test batteries never truncate.
  // Full Persian <-> English bilingual translation runs right after via autoTranslateSchemaBilingual().
  const systemPrompt = `You extract psychological assessments/test batteries from standalone HTML/JS files into ONE compact valid JSON object.
DO NOT translate questions inside this step (keep question text in its original language, usually Persian); our server runs bilingual FA/EN translation automatically afterward.

STRICT COMPACT JSON FORMAT (no markdown, no code fences, no HTML tags):
{
  "title_fa": "عنوان کامل آزمون به فارسی",
  "title_en": "Concise English Title",
  "description_fa": "توضیح کوتاه فارسی",
  "instructions_fa": "دستورالعمل اجرا",
  "category": "clinical",
  "ageLabel_fa": "مناسب برای ...",
  "durationMin": 15,
  "forms": ["self"],
  "ageGroups": ["all"],
  "likert": [
    { "v": 0, "l": "هرگز" },
    { "v": 1, "l": "گاهی" },
    { "v": 2, "l": "اغلب" },
    { "v": 3, "l": "همیشه" }
  ],
  "subscales": [
    {
      "key": "anx",
      "name": "اضطراب",
      "dir": "direct",
      "max": 30,
      "levels": [
        { "key": "low", "label": "پایین", "max": 10, "color": "#2f855a" },
        { "key": "mod", "label": "متوسط", "max": 20, "color": "#d69e2e" },
        { "key": "high", "label": "بالا", "max": 30, "color": "#c53030" }
      ]
    }
  ],
  "questions": [
    { "id": "q1", "s": "anx", "t": "متن کامل سؤال" }
  ],
  "recommendations": [
    { "subscale": "anx", "op": ">=", "threshold": 20, "color": "#c53030", "items": ["توصیه ۱"] }
  ],
  "defaultRecommendations": ["نتیجه کلی مطلوب است."]
}

RULES:
1. Extract ALL questions from the HTML/JS (including all sub-tests of a battery — represent each sub-test as a subscale in "subscales").
2. Keep "likert" defined ONCE at top-level. Only add "o": [{"v":0,"l":"..."}] on a specific question if its options differ from "likert".
3. Add "r": true on a question ONLY if it is reverse-scored.
4. Only add "f" (form) or "a" (ageGroup) on a question if there are multiple forms or ageGroups.
5. Keep keys short and valid JSON. NEVER include <...> HTML tags or javascript: in strings.
6. category must be one of: clinical, academic, child, personality, family.`;

  const userPrompt = `Filename: ${cleanSafeText(filename || 'assessment.html', 120)}\n\nHTML SOURCE TO EXTRACT:\n${cleanedHtml}`;

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 95000);
  try {
    const r = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-social-sync-secret': secret,
      },
      body: JSON.stringify({
        system: systemPrompt,
        prompt: userPrompt,
        expect_json: true,
      }),
      signal: ac.signal,
    });
    const rawText = await r.text();
    if (!r.ok) {
      throw new Error(`AI proxy HTTP ${r.status}: ${rawText.slice(0, 200)}`);
    }
    let parsedResp: any;
    try {
      parsedResp = JSON.parse(rawText);
    } catch {
      parsedResp = rawText;
    }
    const content =
      typeof parsedResp === 'string'
        ? parsedResp
        : parsedResp?.text ||
          parsedResp?.reply ||
          parsedResp?.output ||
          parsedResp?.content ||
          parsedResp?.result ||
          parsedResp?.candidates?.[0]?.content?.parts
            ?.map((p: any) => p?.text || '')
            .join('') ||
          rawText;
    return extractJsonObject(String(content));
  } finally {
    clearTimeout(timer);
  }
}

function normalizeOptionsList(rawOpts: any[], reverse = false): any[] {
  const mapped = rawOpts.slice(0, 7).map((o: any, idx: number) => {
    const rawVal = o?.value ?? o?.v;
    const valNum = Number.isFinite(Number(rawVal)) ? Math.round(Number(rawVal)) : idx;
    const value = Math.max(0, Math.min(100, valNum));
    const labelFa = cleanSafeText(o?.label_fa || o?.label || o?.l || o?.label_en || String(value), 120);
    const labelEn = cleanSafeText(o?.label_en || '', 120);
    return {
      value,
      label: labelFa,
      label_fa: labelFa,
      ...(labelEn ? { label_en: labelEn } : {}),
    };
  });
  if (reverse && mapped.length >= 2) {
    const vals = mapped.map((m) => m.value).reverse();
    return mapped.map((m, idx) => ({ ...m, value: vals[idx] }));
  }
  return mapped;
}

function buildValidatedBilingualPayload(extracted: any, filename: string) {
  const clean = stripForbiddenKeysDeep(extracted || {});
  const baseName = cleanSafeText(filename.replace(/\.html?$/i, ''), 120) || 'آزمون جدید';

  const formsRaw = Array.isArray(clean.forms) ? clean.forms : [];
  const forms: string[] = Array.from(
    new Set(
      formsRaw
        .map((x: any) => cleanSafeText(typeof x === 'string' ? x : x?.key, 40).toLowerCase().replace(/[^a-z0-9_-]/g, ''))
        .filter(Boolean),
    ),
  );
  if (!forms.length) forms.push('self');

  const ageRaw = Array.isArray(clean.ageGroups) ? clean.ageGroups : [];
  const ageGroups: string[] = Array.from(
    new Set(
      ageRaw
        .map((x: any) => cleanSafeText(typeof x === 'string' ? x : x?.key, 40).replace(/[^a-zA-Z0-9_-]/g, ''))
        .filter(Boolean),
    ),
  );
  if (!ageGroups.length) ageGroups.push('all');

  const rawSubs = Array.isArray(clean.subscales) ? clean.subscales : [];
  const subMap = new Map<string, any>();
  for (let i = 0; i < rawSubs.length; i++) {
    const s = rawSubs[i] || {};
    let key = cleanSafeText(s.key || `sub_${i + 1}`, 40)
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!key) key = `sub_${i + 1}`;
    if (subMap.has(key)) key = `${key}_${i + 1}`;
    const nameFa = cleanSafeText(s.name_fa || s.name || s.name_en || key, 120);
    const nameEn = cleanSafeText(s.name_en || '', 120);
    const dir = s.direction === 'reverse' || s.dir === 'reverse' ? 'reverse' : 'direct';
    const maxRaw = s.maxScore ?? s.max;
    subMap.set(key, {
      key,
      name: nameFa,
      name_fa: nameFa,
      ...(nameEn ? { name_en: nameEn } : {}),
      direction: dir,
      maxScore: Number.isFinite(Number(maxRaw)) ? Math.round(Number(maxRaw)) : 0,
      levels: Array.isArray(s.levels) ? s.levels : [],
    });
  }
  if (!subMap.size) {
    subMap.set('general', {
      key: 'general',
      name: 'نمره کل',
      name_fa: 'نمره کل',
      name_en: 'Total Score',
      direction: 'direct',
      maxScore: 0,
      levels: [],
    });
  }
  const firstSubKey = Array.from(subMap.keys())[0];

  const defaultOpts = [
    { value: 0, label: 'هرگز', label_fa: 'هرگز', label_en: 'Never' },
    { value: 1, label: 'گاهی', label_fa: 'گاهی', label_en: 'Sometimes' },
    { value: 2, label: 'اغلب', label_fa: 'اغلب', label_en: 'Often' },
    { value: 3, label: 'همیشه', label_fa: 'همیشه', label_en: 'Always' },
  ];
  const sharedLikert =
    Array.isArray(clean.likert) && clean.likert.length >= 2 ? clean.likert : defaultOpts;

  const rawQs = Array.isArray(clean.questions) ? clean.questions : [];
  const seenIds = new Set<string>();
  const questions: any[] = [];

  for (let i = 0; i < rawQs.length && questions.length < 600; i++) {
    const q = rawQs[i] || {};
    const textFa = cleanSafeText(q.text_fa || q.text || q.t || '', 600);
    const textEn = cleanSafeText(q.text_en || '', 600);
    if (!textFa && !textEn) continue;

    let qid = cleanSafeText(q.id || `q_${i + 1}`, 60).replace(/[^a-zA-Z0-9_-]/g, '_');
    if (!qid || seenIds.has(qid)) qid = `q_${i + 1}`;
    while (seenIds.has(qid)) qid = `${qid}_x`;
    seenIds.add(qid);

    const qFormRaw = cleanSafeText(q.form || q.f || forms[0], 40).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const form = forms.includes(qFormRaw) ? qFormRaw : forms[0];

    const qAgeRaw = cleanSafeText(q.ageGroup || q.a || ageGroups[0], 40).replace(/[^a-zA-Z0-9_-]/g, '');
    const ageGroup = ageGroups.includes(qAgeRaw) ? qAgeRaw : ageGroups[0];

    const qSubRaw = cleanSafeText(q.subscale || q.s || firstSubKey, 40)
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/^_+|_+$/g, '');
    const subscale = subMap.has(qSubRaw) ? qSubRaw : firstSubKey;

    const customOpts = Array.isArray(q.options) && q.options.length >= 2
      ? q.options
      : Array.isArray(q.o) && q.o.length >= 2
        ? q.o
        : sharedLikert;
    const isReverse = Boolean(q.r === true || q.reverse === true);
    const options = normalizeOptionsList(customOpts, isReverse);

    questions.push({
      id: qid,
      form,
      ageGroup,
      subscale,
      text_fa: textFa || textEn,
      ...(textEn ? { text_en: textEn } : {}),
      options,
    });
  }

  if (!questions.length) {
    throw new BadRequestException('سؤال معتبری در فایل HTML پیدا نشد. لطفاً مطمئن شوید فایل HTML کامل است.');
  }

  const subscales = Array.from(subMap.values()).map((sub: any) => {
    const subQs = questions.filter((q) => q.subscale === sub.key && q.form === forms[0] && q.ageGroup === ageGroups[0]);
    const calcMax = subQs.reduce((acc, q) => acc + Math.max(...q.options.map((o: any) => o.value)), 0);
    const maxScore = Math.max(
      1,
      Math.min(1000, sub.maxScore >= 1 && sub.maxScore <= 1000 ? sub.maxScore : calcMax || 10),
    );
    let levels = (sub.levels || [])
      .filter((l: any) => l && Number.isFinite(Number(l.max)))
      .map((l: any, idx: number) => {
        const labelFa = cleanSafeText(l.label_fa || l.label || l.key || `سطح ${idx + 1}`, 80);
        const labelEn = cleanSafeText(l.label_en || '', 80);
        return {
          key: cleanSafeText(l.key || `lvl_${idx + 1}`, 40),
          label: labelFa,
          label_fa: labelFa,
          ...(labelEn ? { label_en: labelEn } : {}),
          max: Math.max(0, Math.min(1000, Math.round(Number(l.max)))),
          color: cleanSafeText(l.color || (idx === 0 ? '#2f855a' : idx === 1 ? '#d69e2e' : '#c53030'), 24),
        };
      })
      .sort((a: any, b: any) => a.max - b.max);

    if (!levels.length) {
      const t1 = Math.max(1, Math.round(maxScore * 0.33));
      const t2 = Math.max(t1 + 1, Math.round(maxScore * 0.66));
      levels = [
        { key: 'low', label: 'سطح پایین / مطلوب', label_fa: 'سطح پایین / مطلوب', label_en: 'Low / Optimal', max: t1, color: '#2f855a' },
        { key: 'moderate', label: 'سطح متوسط / نیاز به توجه', label_fa: 'سطح متوسط / نیاز به توجه', label_en: 'Moderate / Needs Attention', max: t2, color: '#d69e2e' },
        { key: 'high', label: 'سطح بالا / نیاز به پیگیری', label_fa: 'سطح بالا / نیاز به پیگیری', label_en: 'High / Needs Follow-up', max: maxScore, color: '#c53030' },
      ];
    } else if (levels[levels.length - 1].max < maxScore) {
      levels[levels.length - 1].max = maxScore;
    }

    return {
      ...sub,
      maxScore,
      levels,
    };
  });

  const validCats = new Set(['clinical', 'academic', 'child', 'personality', 'family']);
  const category = validCats.has(clean.category) ? clean.category : 'clinical';
  const durationMin = Math.max(2, Math.min(90, Math.round(Number(clean.durationMin) || Math.ceil(questions.length * 0.35))));

  const recommendations = Array.isArray(clean.recommendations)
    ? clean.recommendations
        .filter((r: any) => r && subMap.has(String(r.subscale || '').toLowerCase()))
        .map((r: any) => {
          const itemsFa = Array.isArray(r.items_fa || r.items)
            ? (r.items_fa || r.items).map((x: any) => cleanSafeText(x, 400)).filter(Boolean)
            : [];
          const itemsEn = Array.isArray(r.items_en)
            ? r.items_en.map((x: any) => cleanSafeText(x, 400)).filter(Boolean)
            : [];
          return {
            subscale: String(r.subscale).toLowerCase(),
            op: r.op === '<=' ? '<=' : '>=',
            threshold: Number.isFinite(Number(r.threshold)) ? Math.round(Number(r.threshold)) : 1,
            color: cleanSafeText(r.color || '#c53030', 24),
            items: itemsFa.length ? itemsFa : itemsEn,
            items_fa: itemsFa.length ? itemsFa : itemsEn,
            ...(itemsEn.length ? { items_en: itemsEn } : {}),
          };
        })
        .filter((r: any) => r.items.length > 0)
    : [];

  const defaultRecommendations = Array.isArray(clean.defaultRecommendations)
    ? clean.defaultRecommendations.map((x: any) => cleanSafeText(x, 400)).filter(Boolean)
    : ['نتایج کلی در محدوده مطلوب است. در صورت نیاز می‌توانید جلسه مشاوره تخصصی رزرو کنید.'];

  const defaultRecommendationsEn = Array.isArray(clean.defaultRecommendations_en)
    ? clean.defaultRecommendations_en.map((x: any) => cleanSafeText(x, 400)).filter(Boolean)
    : ['Overall results are within the expected range. You may book a specialist session for deeper interpretation.'];

  const schemaJson = {
    scoringMode: 'default',
    category,
    ageLabel_fa: cleanSafeText(clean.ageLabel_fa || 'عمومی', 80),
    ageLabel_en: cleanSafeText(clean.ageLabel_en || 'General', 80),
    durationMin,
    icon: 'bi-clipboard2-pulse',
    accent: '#1B5E8A',
    forms,
    ageGroups,
    subscales,
    questions,
    recommendations,
    defaultRecommendations,
    defaultRecommendations_en: defaultRecommendationsEn,
  };

  return {
    title_fa: cleanSafeText(clean.title_fa || baseName, 200),
    title_en: cleanSafeText(clean.title_en || '', 200),
    description_fa: cleanSafeText(clean.description_fa || '', 2000),
    description_en: cleanSafeText(clean.description_en || '', 2000),
    instructions_fa: cleanSafeText(clean.instructions_fa || '', 3000),
    instructions_en: cleanSafeText(clean.instructions_en || '', 3000),
    schema_json: schemaJson,
  };
}

@Controller('api/v1/manager/assessments') @UseGuards(ManagerGuard) export class AssessmentAdminController{
 constructor(@Inject(DataSource) private db:DataSource){}

 @Get('courses') async courses(){
  return this.db.query("SELECT slug,title_fa,title_en,status FROM cms_entries WHERE kind='course' ORDER BY title_fa");
 }

 @Get('tests') async tests(){
  return this.db.query('SELECT id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status,created_at,updated_at FROM psych_tests ORDER BY created_at DESC');
 }

 @Get('tests/:id/schema') async getSchema(@Param('id',ParseUUIDPipe) id:string){
  const [row]=await this.db.query('SELECT id,slug,title_fa,title_en,schema_json FROM psych_tests WHERE id=$1',[id]);
  if(!row)throw new NotFoundException();
  return row;
 }

 @Patch('tests/:id/schema') async updateSchema(@Param('id',ParseUUIDPipe) id:string,@Body() b:any){
  const translatedSchema=await autoTranslateSchemaBilingual(b?.schema_json);
  const schema=validateAssessmentSchema(translatedSchema);
  const rows=await this.db.query('UPDATE psych_tests SET schema_json=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING id,slug',[id,JSON.stringify(schema)]);
  if(!rows.length)throw new NotFoundException();
  return {ok:true,id:rows[0].id,slug:rows[0].slug,questionCount:(schema.questions||[]).length};
 }

 @Post('tests/parse-html') async parseHtml(@Body() body:any){
  const html=typeof body?.html==='string'?body.html:'';
  const filename=typeof body?.filename==='string'?body.filename:'assessment.html';
  if(!html.trim()||html.length<80)throw new BadRequestException('فایل HTML معتبر نیست یا خالی است.');
  if(html.length>3_800_000)throw new BadRequestException('حداکثر حجم مجاز فایل HTML برابر ۳.۸ مگابایت است.');
  const cleaned=stripHtmlNoiseForAi(html);
  let extracted:any;
  try{
   extracted=await callAiHtmlExtractor(cleaned,filename);
  }catch(err:any){
   console.error('[parse-html] extract failed:', err?.message||err);
   throw new BadRequestException(`استخراج هوشمند فایل HTML انجام نشد: ${String(err?.message||err).slice(0,180)}`);
  }
  const built=buildValidatedBilingualPayload(extracted,filename);
  const meta=await autoFillObjectPairs(built,[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],false);
  const translatedSchema=await autoTranslateSchemaBilingual(built.schema_json);
  const schema=validateAssessmentSchema(translatedSchema);
  const slug=slugifyFromText(meta.title_en||meta.title_fa,'test');
  return {
   ok:true,
   slug,
   title_fa:meta.title_fa,
   title_en:meta.title_en,
   description_fa:meta.description_fa||'',
   description_en:meta.description_en||'',
   instructions_fa:meta.instructions_fa||'',
   instructions_en:meta.instructions_en||'',
   version_label:'1.0',
   schema_json:schema,
   stats:{
    questions:(schema.questions||[]).length,
    subscales:(schema.subscales||[]).length,
    forms:(schema.forms||[]).length,
    bilingual:true,
   },
  };
 }

 @Post('tests/import') async importJson(@Body() rawBody:any,@Req() req:any){
  const b=await autoFillObjectPairs(rawBody||{},[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],false);
  const translatedSchema=await autoTranslateSchemaBilingual(b?.schema_json);
  const schema=validateAssessmentSchema(translatedSchema);
  const slug=String(b.slug||schema.slug||'').trim()||slugifyFromText(b.title_en||b.title_fa,'test');
  if(!/^[a-z0-9][a-z0-9-]{2,100}$/.test(slug))throw new BadRequestException('slug format invalid');
  for(const key of ['title_fa','title_en'])if(typeof b[key]!=='string'||!b[key].trim()||b[key].length>200)throw new BadRequestException(`${key} is required (max 200)`);
  if(b.is_paid!==undefined&&typeof b.is_paid!=='boolean')throw new BadRequestException('is_paid must be boolean');
  const price=b.price_irr??0;
  if(!Number.isInteger(price)||price<0||price>2147483647||((b.is_paid??false)&&price<1))throw new BadRequestException('price_irr invalid');
  const status=b.status??'draft';
  if(!['draft','published','archived'].includes(status))throw new BadRequestException('status invalid');
  const courseSlug=b.course_slug&&String(b.course_slug).trim()?String(b.course_slug).trim():null;
  if(courseSlug&&!/^[a-z0-9][a-z0-9-]{0,100}$/i.test(courseSlug))throw new BadRequestException('course_slug invalid');
  const id=randomUUID();
  const rows=await this.db.query(`INSERT INTO psych_tests(id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status,schema_json,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15) ON CONFLICT(slug) DO UPDATE SET title_fa=EXCLUDED.title_fa,title_en=EXCLUDED.title_en,description_fa=EXCLUDED.description_fa,description_en=EXCLUDED.description_en,version_label=EXCLUDED.version_label,instructions_fa=EXCLUDED.instructions_fa,instructions_en=EXCLUDED.instructions_en,is_paid=EXCLUDED.is_paid,price_irr=EXCLUDED.price_irr,course_slug=EXCLUDED.course_slug,status=EXCLUDED.status,schema_json=EXCLUDED.schema_json,updated_at=now() RETURNING id,slug,status,version_label,course_slug`,[id,slug,b.title_fa.trim(),b.title_en.trim(),String(b.description_fa||''),String(b.description_en||''),String(b.version_label||'1.0').trim().slice(0,40)||'1.0',String(b.instructions_fa||'').slice(0,3000),String(b.instructions_en||'').slice(0,3000),b.is_paid??false,price,courseSlug,status,JSON.stringify(schema),req.staff.id]);
  return rows[0];
 }

 @Patch('tests/:id') async updateTest(@Param('id',ParseUUIDPipe) id:string,@Body() rawBody:any){
  const allowed=['title_fa','title_en','description_fa','description_en','version_label','instructions_fa','instructions_en','is_paid','price_irr','course_slug','status'];
  if(Object.keys(rawBody||{}).some(k=>!allowed.includes(k)))throw new BadRequestException('Only metadata fields can be edited here');
  if(!Object.keys(rawBody||{}).length)throw new BadRequestException();
  const b=await autoFillObjectPairs(rawBody||{},[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],true);
  if(b.is_paid!==undefined&&typeof b.is_paid!=='boolean')throw new BadRequestException();
  if(b.price_irr!==undefined&&(!Number.isInteger(b.price_irr)||b.price_irr<0||(b.is_paid===true&&b.price_irr<1)))throw new BadRequestException();
  if(b.status!==undefined&&!['draft','published','archived'].includes(b.status))throw new BadRequestException();
  for(const k of ['title_fa','title_en'])if(b[k]!==undefined&&(typeof b[k]!=='string'||!b[k].trim()||b[k].length>200))throw new BadRequestException();
  const payload:Record<string,any>={...b};
  if('course_slug' in payload){
   const cs=payload.course_slug===null||payload.course_slug===undefined?'':String(payload.course_slug).trim();
   if(cs&&!/^[a-z0-9][a-z0-9-]{0,100}$/i.test(cs))throw new BadRequestException('course_slug invalid');
   payload.course_slug=cs||null;
  }
  const keys=Object.keys(payload);
  const sets=keys.map((k,i)=>`${k}=$${i+2}`);
  const rows=await this.db.query(`UPDATE psych_tests SET ${sets.join(',')},updated_at=now() WHERE id=$1 RETURNING id,slug,title_fa,title_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status`,[id,...keys.map(k=>payload[k])]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }

 @Get('groups') async groups(@Query('test_id') testId?:string){
  if(testId&&!/^[0-9a-f-]{36}$/i.test(testId))throw new BadRequestException('test_id invalid');
  return this.db.query(`SELECT g.*,t.slug,t.title_fa,(SELECT count(*)::int FROM psych_test_submissions s WHERE s.group_id=g.id) AS participant_count FROM psych_test_groups g JOIN psych_tests t ON t.id=g.test_id WHERE ($1::uuid IS NULL OR g.test_id=$1) ORDER BY g.created_at DESC`,[testId||null]);
 }

 private normalizeGroupCode(raw:any){
  if(raw===undefined||raw===null)return '';
  const s=String(raw)
   .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
   .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
   .trim()
   .replace(/\s+/g,'-')
   .toUpperCase();
  if(!s)return '';
  if(s.length<3||s.length>40||!/^[\u0600-\u06FFA-Z0-9_-]{3,40}$/.test(s))throw new BadRequestException('رمز گروهی باید ۳ تا ۴۰ کاراکتر شامل حروف، عدد، خط تیره یا زیرخط باشد.');
  return s;
 }

 @Post('groups') async createGroup(@Body() b:any,@Req() req:any){
  if(typeof b.title!=='string'||!b.title.trim()||b.title.length>200||!Number.isInteger(b.max_participants)||b.max_participants<1||b.max_participants>100000||typeof b.is_paid_by_org!=='boolean')throw new BadRequestException('title, max_participants and is_paid_by_org are required');
  if(b.expires_at!==null&&b.expires_at!==undefined&&(!Number.isFinite(Date.parse(b.expires_at))||Date.parse(b.expires_at)<=Date.now()))throw new BadRequestException('expires_at must be a future date');
  const [test]=await this.db.query("SELECT id FROM psych_tests WHERE id=$1 AND status='published'",[b.test_id]);
  if(!test)throw new NotFoundException('Published test not found');
  const id=randomUUID();
  const custom=this.normalizeGroupCode(b.access_code);
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const genCode=()=>Array.from(randomBytes(6),x=>alphabet[x%alphabet.length]).join('');
  const code=custom||genCode();
  const rows=await this.db.query('INSERT INTO psych_test_groups(id,test_id,title,access_code,max_participants,expires_at,is_active,is_paid_by_org,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[id,b.test_id,b.title.trim(),code,b.max_participants,b.expires_at||null,b.is_active??true,b.is_paid_by_org,req.staff.id]).catch((e:any)=>{if(e?.code==='23505')throw new ConflictException('این رمز گروهی قبلاً ثبت شده است؛ لطفاً رمز دیگری انتخاب کنید.');throw e});
  return rows[0];
 }

 @Patch('groups/:id') async updateGroup(@Param('id',ParseUUIDPipe) id:string,@Body() b:any){
  const allowed=['expires_at','is_active','max_participants','title','is_paid_by_org','access_code'];
  if(!Object.keys(b||{}).length||Object.keys(b).some(k=>!allowed.includes(k)))throw new BadRequestException();
  if(b.is_active!==undefined&&typeof b.is_active!=='boolean'||b.is_paid_by_org!==undefined&&typeof b.is_paid_by_org!=='boolean')throw new BadRequestException();
  if(b.max_participants!==undefined&&(!Number.isInteger(b.max_participants)||b.max_participants<1))throw new BadRequestException();
  if(b.title!==undefined&&(typeof b.title!=='string'||!b.title.trim()||b.title.length>200))throw new BadRequestException();
  if(b.expires_at!==undefined&&b.expires_at!==null&&!Number.isFinite(Date.parse(b.expires_at)))throw new BadRequestException();
  const clean={...b};
  if(clean.access_code!==undefined){const nc=this.normalizeGroupCode(clean.access_code);if(!nc)throw new BadRequestException('رمز گروهی معتبر وارد کنید.');clean.access_code=nc;}
  const sets=Object.keys(clean).map((k,i)=>`${k}=$${i+2}`);
  const rows=await this.db.query(`UPDATE psych_test_groups SET ${sets.join(',')} WHERE id=$1 RETURNING *`,[id,...Object.values(clean)]).catch((e:any)=>{if(e?.code==='23505')throw new ConflictException('این رمز گروهی قبلاً ثبت شده است.');throw e});
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }

 @Get('submissions') async submissions(@Query('test_id') testId?:string,@Query('group_id') groupId?:string,@Query('form_type') form?:string,@Query('from') from?:string,@Query('to') to?:string,@Query('page') page='0'){
  if(!/^\d{1,6}$/.test(page))throw new BadRequestException('page invalid');
  for(const id of [testId,groupId])if(id&&!/^[0-9a-f-]{36}$/i.test(id))throw new BadRequestException('UUID filter invalid');
  if(form&&!/^[a-z0-9_-]{1,40}$/i.test(form))throw new BadRequestException('form_type invalid');
  for(const d of [from,to])if(d&&!Number.isFinite(Date.parse(d)))throw new BadRequestException('date filter invalid');
  const rows=await this.db.query(`SELECT s.id,s.test_id,t.slug,t.title_fa,t.title_en,t.schema_json,s.group_id,g.title AS group_title,s.client_id,s.form_type,s.age_group,s.respondent_meta,s.scores_json,s.recommendations_json,s.created_at FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id LEFT JOIN psych_test_groups g ON g.id=s.group_id WHERE ($1::uuid IS NULL OR s.test_id=$1) AND ($2::uuid IS NULL OR s.group_id=$2) AND ($3::text IS NULL OR s.form_type=$3) AND ($4::timestamptz IS NULL OR s.created_at >= $4) AND ($5::timestamptz IS NULL OR s.created_at < $5) ORDER BY s.created_at DESC,s.id LIMIT 51 OFFSET $6`,[testId||null,groupId||null,form||null,from||null,to||null,Number(page)*50]);
  const items=rows.slice(0,50).map((x:any)=>{
   if(x.scores_json?.total)return {...x,total:x.scores_json.total};
   if(x.slug==='child-emotional-behavioral-assessment'){
    const z=x.scores_json||{},tc=Number(z.anx?.score||0)+Number(z.dep?.score||0)+(24-Number(z.soc?.score||0))+(24-Number(z.com?.score||0))+(24-Number(z.ctrl?.score||0)),hp=100-Math.round(tc/120*100);
    return {...x,total:{tc,hp,level:hp>=75?'وضعیت مطلوب':hp>=55?'نیاز به توجه':hp>=35?'نیاز به مداخله':'نیاز به مداخله فوری'}};
   }
   return x;
  });
  return {items,more:rows.length>50,page:Number(page)};
 }
}
