import { chromium as playwright } from 'playwright-core';
import { chromiumRuntime } from './chromium-loader';
import {autoFillObjectPairs,autoTranslateSchemaBilingual,slugifyFromText} from './auto-translate';
import {BadRequestException,ConflictException,Body,Controller,Get,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {randomBytes,randomUUID} from 'node:crypto';
import * as vm from 'node:vm';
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

function prepareHtmlForChunkedAi(rawHtml: string): string {
  const withoutStyle = String(rawHtml || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/data:image\/[^"'\s)]+/gi, '');
  const scripts = Array.from(withoutStyle.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi))
    .map((m) => m[1])
    .join('\n')
    .replace(/[ \t]{2,}/g, ' ')
    .slice(0, 140000);
  const body = withoutStyle
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 45000);
  return `--- TEXT ---\n${body}\n--- SCRIPTS ---\n${scripts}`;
}

function splitTextIntoChunks(text: string, chunkSize = 6200, maxChunks = 14): string[] {
  const src = String(text || '').trim();
  if (!src) return [];
  if (src.length <= chunkSize) return [src];
  const chunks: string[] = [];
  let pos = 0;
  while (pos < src.length && chunks.length < maxChunks) {
    let end = Math.min(src.length, pos + chunkSize);
    if (end < src.length) {
      const nl = src.lastIndexOf('\n', end);
      const comma = src.lastIndexOf('},', end);
      const cut = Math.max(nl, comma + 1);
      if (cut > pos + Math.floor(chunkSize * 0.55)) end = cut;
    }
    const piece = src.slice(pos, end).trim();
    if (piece) chunks.push(piece);
    pos = end;
  }
  return chunks;
}

async function callOllamaJson(
  systemPrompt: string,
  userPrompt: string,
  numPredict = 2048,
  timeoutMs = 70000,
): Promise<any | null> {
  const localUrl = (process.env.LOCAL_AI_URL || 'http://ollama:11434').trim().replace(/\/+$/, '');
  const localModel = (process.env.LOCAL_AI_MODEL || 'qwen2.5:1.5b').trim();
  const keepAlive = (process.env.OLLAMA_KEEP_ALIVE || '2m').trim();
  if (!localUrl || !localModel) return null;

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const r = await fetch(`${localUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: localModel,
        stream: false,
        keep_alive: keepAlive,
        format: 'json',
        options: {
          temperature: 0.05,
          num_ctx: 3072,
          num_predict: numPredict,
        },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: ac.signal,
    });
    if (!r.ok) return null;
    const d: any = await r.json().catch(() => null);
    const content = typeof d?.message?.content === 'string' ? d.message.content.trim() : '';
    if (!content) return null;
    return extractJsonObject(content);
  } catch (err: any) {
    console.warn('[assessment-ai] local ollama call failed:', err?.message || err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function enrichExtractedAssessmentWithLocalAi(extracted: any, filename: string): Promise<any> {
  if (!extracted || typeof extracted !== 'object') return extracted;
  const subs = Array.isArray(extracted.subscales) ? extracted.subscales : [];
  const qs = Array.isArray(extracted.questions) ? extracted.questions : [];
  const needsEnrich =
    !extracted.description_fa ||
    extracted.description_fa.length < 25 ||
    !extracted.title_en ||
    /^[a-z0-9_ -]+$/i.test(String(extracted.title_fa || '')) ||
    subs.some((s: any) => /^(dom_|sub_|part_|q|s|c|d)\d+$/i.test(String(s.name || s.name_fa || s.key || ''))) ||
    !Array.isArray(extracted.defaultRecommendations) ||
    extracted.defaultRecommendations.length === 0;

  if (!needsEnrich) return extracted;

  const sampleSubs = subs.slice(0, 14).map((s: any) => ({ key: s.key, name: s.name || s.name_fa || s.key }));
  const sampleQs = qs.slice(0, 8).map((q: any) => String(q.t || q.text_fa || q.text || '').slice(0, 120));

  const sys = `You enrich metadata for a Persian psychological assessment extracted from HTML.
Return ONLY valid JSON with these keys (no markdown, no HTML):
{
  "title_fa": "عنوان دقیق و حرفه‌ای آزمون به فارسی",
  "title_en": "Accurate concise English title",
  "description_fa": "توضیح ۲ جمله‌ای فارسی درباره هدف و کاربرد آزمون",
  "instructions_fa": "دستورالعمل کوتاه و روشن پاسخ‌گویی به فارسی",
  "category": "clinical|academic|child|personality|family",
  "ageLabel_fa": "گروه هدف به فارسی (مثلاً بزرگسالان و کارکنان)",
  "subscale_names": { "key": "نام فارسی شفاف خرده‌مقیاس" },
  "defaultRecommendations": ["توصیه کاربردی اول به فارسی", "توصیه کاربردی دوم به فارسی"]
}`;

  const usr = `Filename: ${cleanSafeText(filename, 120)}
Current title_fa: ${cleanSafeText(extracted.title_fa || '', 160)}
Current description_fa: ${cleanSafeText(extracted.description_fa || '', 300)}
Total questions: ${qs.length}
Subscales: ${JSON.stringify(sampleSubs)}
Sample questions: ${JSON.stringify(sampleQs)}`;

  const ai = await callOllamaJson(sys, usr, 460, 22000);
  if (!ai || typeof ai !== 'object') return extracted;

  const merged = { ...extracted };
  if (typeof ai.title_fa === 'string' && ai.title_fa.trim().length >= 4 && (!merged.title_fa || /^[a-z0-9_ -]+$/i.test(merged.title_fa))) {
    merged.title_fa = cleanSafeText(ai.title_fa, 180);
  }
  if (typeof ai.title_en === 'string' && ai.title_en.trim().length >= 4) {
    merged.title_en = cleanSafeText(ai.title_en, 180);
  }
  if (typeof ai.description_fa === 'string' && ai.description_fa.trim().length >= 15 && (!merged.description_fa || merged.description_fa.length < 25)) {
    merged.description_fa = cleanSafeText(ai.description_fa, 1200);
  }
  if (typeof ai.instructions_fa === 'string' && ai.instructions_fa.trim().length >= 15 && (!merged.instructions_fa || merged.instructions_fa.length < 25)) {
    merged.instructions_fa = cleanSafeText(ai.instructions_fa, 2000);
  }
  if (typeof ai.category === 'string' && ['clinical', 'academic', 'child', 'personality', 'family'].includes(ai.category)) {
    merged.category = ai.category;
  }
  if (typeof ai.ageLabel_fa === 'string' && ai.ageLabel_fa.trim().length >= 2 && (!merged.ageLabel_fa || merged.ageLabel_fa === 'عمومی')) {
    merged.ageLabel_fa = cleanSafeText(ai.ageLabel_fa, 80);
  }
  if (ai.subscale_names && typeof ai.subscale_names === 'object') {
    merged.subscales = subs.map((s: any) => {
      const curName = String(s.name || s.name_fa || '');
      const better = ai.subscale_names[s.key];
      if (typeof better === 'string' && better.trim().length >= 2 && (/^(dom_|sub_|part_|q|s|c|d)\d+$/i.test(curName) || curName === s.key)) {
        return { ...s, name: cleanSafeText(better, 120), name_fa: cleanSafeText(better, 120) };
      }
      return s;
    });
  }
  if (Array.isArray(ai.defaultRecommendations) && ai.defaultRecommendations.length >= 1 && (!Array.isArray(merged.defaultRecommendations) || !merged.defaultRecommendations.length)) {
    merged.defaultRecommendations = ai.defaultRecommendations
      .map((x: any) => cleanSafeText(x, 300))
      .filter((x: string) => x.length >= 6)
      .slice(0, 4);
  }
  return merged;
}


async function callGeminiProxyJson(systemPrompt: string, userPrompt: string, timeoutMs = 60000): Promise<any | null> {
  const proxyUrl = (process.env.AI_PROXY_URL || '').trim();
  const secret = (process.env.SOCIAL_SYNC_SECRET || '').trim();
  if (!proxyUrl || !secret) return null;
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
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!r.ok) return null;
    const d: any = await r.json().catch(() => null);
    const txt = typeof d?.text === 'string' ? d.text.trim() : '';
    return txt ? extractJsonObject(txt) : null;
  } catch {
    return null;
  }
}

async function extractAssessmentViaOfflineChromium(rawHtml: string, filename: string): Promise<any | null> {
  let browser: any = null;
  try {
    const rt = await chromiumRuntime();
    const execPath = await rt.executablePath();
    if (!execPath) return null;
    browser = await playwright.launch({
      executablePath: execPath,
      args: [...rt.args, '--disable-gpu', '--no-sandbox'],
      headless: true,
    });
    const ctx = await browser.newContext({ javaScriptEnabled: true, offline: true });
    const page = await ctx.newPage();
    await page.route('**/*', (route: any) => route.abort());
    const exposedHtml = String(rawHtml || '').replace(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (m, code) => {
      const promoted = String(code || '').replace(/(^|[;\n\r])\s*(?:const|let)\s+([A-Za-z_$][A-Za-z0-9_$]*\s*=)/g, '$1 var $2');
      return m.replace(code, promoted);
    });
    await page.setContent(exposedHtml, { waitUntil: 'domcontentloaded', timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(450);

    const snapshot: any = await page.evaluate(() => {
      const safeClone = (val: any, depth = 0): any => {
        if (depth > 4 || val === null || val === undefined) return undefined;
        if (typeof val === 'string') return val.slice(0, 600);
        if (typeof val === 'number' || typeof val === 'boolean') return val;
        if (Array.isArray(val)) return val.slice(0, 260).map((x) => safeClone(x, depth + 1)).filter((x) => x !== undefined);
        if (typeof val === 'object') {
          const out: Record<string, any> = {};
          let count = 0;
          for (const k of Object.keys(val)) {
            if (count++ > 40) break;
            if (/^(__|on|style|parent|owner|child|window|document)/i.test(k)) continue;
            const v = safeClone(val[k], depth + 1);
            if (v !== undefined) out[k] = v;
          }
          return out;
        }
        return undefined;
      };

      const title = (document.querySelector('h1')?.textContent || document.title || '').trim();
      const desc = (document.querySelector('header p, .subtitle, .desc, meta[name="description"]')?.textContent || '').trim();

      // 1. Inspect global JS variables added by inline scripts
      const winData: Record<string, any> = {};
      const defaultKeys = new Set(Object.getOwnPropertyNames(Object.getPrototypeOf(window)));
      for (const k of Object.keys(window)) {
        if (defaultKeys.has(k)) continue;
        if (/^(webkit|chrome|caches|cookieStore|speechSynthesis|localStorage|sessionStorage|performance|navigation|navigator|location|history|screen|document|window|self|frames|top|parent|opener|crypto|indexedDB|visualViewport|clientInformation|customElements|styleMedia|trustedTypes)$/i.test(k)) continue;
        try {
          const v = (window as any)[k];
          if (Array.isArray(v) && v.length >= 2) {
            winData[k] = safeClone(v);
          } else if (v && typeof v === 'object' && !v.nodeType && !(v instanceof Window)) {
            const keys = Object.keys(v);
            if (keys.length >= 2 && keys.length <= 40) winData[k] = safeClone(v);
          }
        } catch {}
      }

      // 2. Inspect rendered DOM radio groups & question cards
      const domQuestions: Array<{ t: string; o?: Array<{ v: number; l: string }> }> = [];
      const seen = new Set<string>();
      const radioMap = new Map<string, HTMLInputElement[]>();
      document.querySelectorAll('input[type="radio"]').forEach((el) => {
        const inp = el as HTMLInputElement;
        if (!inp.name) return;
        const arr = radioMap.get(inp.name) || [];
        arr.push(inp);
        radioMap.set(inp.name, arr);
      });
      radioMap.forEach((inputs) => {
        if (inputs.length < 2) return;
        const container = inputs[0].closest('fieldset, .question, .q-item, .q-card, .item, tr, li, div');
        if (!container) return;
        const clone = container.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('input, label, button, select').forEach((n) => n.remove());
        const t = (clone.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 8 || seen.has(t)) return;
        seen.add(t);
        const o = inputs.map((inp, idx) => {
          const lbl = inp.closest('label')?.textContent || document.querySelector(`label[for="${inp.id}"]`)?.textContent || inp.value || String(idx);
          const numV = Number(inp.value);
          return { v: Number.isFinite(numV) ? numV : idx, l: lbl.replace(/\s+/g, ' ').trim().slice(0, 80) };
        });
        domQuestions.push({ t: t.slice(0, 500), o });
      });

      return { title, desc, winData, domQuestions };
    });

    // If window variables contain rich JS data, feed them directly into our existing local analyzer via synthetic JSON script!
    const winJson = JSON.stringify(snapshot?.winData || {});
    if (winJson.length > 80) {
      const syntheticHtml = `<html><head><title>${cleanSafeText(snapshot.title || filename, 180)}</title></head><body><h1>${cleanSafeText(snapshot.title || '', 180)}</h1><script>var __RUNTIME_DATA__ = ${winJson};</script></body></html>`;
      const fromWin = extractAssessmentLocallyFromHtml(syntheticHtml, filename);
      if (fromWin && Array.isArray(fromWin.questions) && fromWin.questions.length >= 3) {
        return fromWin;
      }
    }

    if (Array.isArray(snapshot?.domQuestions) && snapshot.domQuestions.length >= 3) {
      const qs = snapshot.domQuestions.map((q: any, idx: number) => ({
        id: `q_${idx + 1}`,
        s: 'general',
        t: cleanSafeText(q.t, 500),
        r: false,
        ...(Array.isArray(q.o) && q.o.length >= 2 ? { o: q.o } : {}),
      }));
      return {
        title_fa: cleanSafeText(snapshot.title || filename.replace(/\.html?$/i, ''), 180),
        title_en: makeEnglishFallbackTitle(filename, snapshot.title || ''),
        description_fa: cleanSafeText(snapshot.desc || '', 1200),
        instructions_fa: 'لطفاً به تمامی گویه‌ها با دقت پاسخ دهید.',
        category: guessCategoryFromText(snapshot.title || filename),
        ageLabel_fa: 'عمومی',
        durationMin: Math.max(5, Math.ceil(qs.length * 0.35)),
        forms: ['self'],
        ageGroups: ['all'],
        subscales: [{ key: 'general', name: 'شاخص کل', dir: 'direct' }],
        questions: qs,
      };
    }
    return null;
  } catch (err: any) {
    console.warn('[parse-html] offline chromium inspection skipped:', err?.message || err);
    return null;
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

async function callAiHtmlExtractor(rawHtml: string, filename: string): Promise<any> {
  const prepared = prepareHtmlForChunkedAi(rawHtml);
  const chunks = splitTextIntoChunks(prepared, 7000, 24);
  if (!chunks.length) {
    throw new BadRequestException('محتوای قابل استخراج در فایل HTML یافت نشد.');
  }

  const chunkSystemPrompt = `You extract psychological assessment questions from a chunk of HTML/JS source into ONE compact JSON object.
Keep all question texts verbatim in Persian (or original language). Do NOT translate.
Return ONLY valid JSON:
{
  "title_fa": "عنوان آزمون اگر در این بخش بود",
  "title_en": "Concise English title if visible",
  "description_fa": "توضیح کوتاه اگر بود",
  "category": "clinical",
  "likert": [{"v":0,"l":"هرگز"},{"v":1,"l":"گاهی"},{"v":2,"l":"اغلب"},{"v":3,"l":"همیشه"}],
  "subscales": [{"key":"sub_1","name":"نام خرده‌مقیاس","dir":"direct"}],
  "questions": [{"id":"q1","s":"sub_1","t":"متن کامل سؤال","r":false}]
}
Extract EVERY SINGLE question present in this chunk. Never skip questions. No HTML tags.`;

  let titleFa = '';
  let titleEn = '';
  let descriptionFa = '';
  let category = 'clinical';
  let likert: any[] | null = null;
  const subMap = new Map<string, any>();
  const seenQ = new Set<string>();
  const allQuestions: any[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const knownSubs = Array.from(subMap.values()).map((s) => `${s.key}:${s.name}`).join(', ');
    const userPrompt = `Filename: ${cleanSafeText(filename || 'assessment.html', 120)}
Chunk ${i + 1} of ${chunks.length}
Known subscales so far: ${knownSubs || 'none'}
SOURCE CHUNK:
${chunks[i]}`;
    const res = (await callGeminiProxyJson(chunkSystemPrompt, userPrompt, 60000)) || (await callOllamaJson(chunkSystemPrompt, userPrompt, 1600, 75000));
    if (!res || typeof res !== 'object') continue;

    if (!titleFa && typeof res.title_fa === 'string' && res.title_fa.trim()) titleFa = cleanSafeText(res.title_fa, 180);
    if (!titleEn && typeof res.title_en === 'string' && res.title_en.trim()) titleEn = cleanSafeText(res.title_en, 180);
    if (!descriptionFa && typeof res.description_fa === 'string' && res.description_fa.trim()) descriptionFa = cleanSafeText(res.description_fa, 1200);
    if (typeof res.category === 'string' && ['clinical', 'academic', 'child', 'personality', 'family'].includes(res.category)) category = res.category;
    if (!likert && Array.isArray(res.likert) && res.likert.length >= 2) likert = res.likert;

    if (Array.isArray(res.subscales)) {
      for (const s of res.subscales) {
        if (!s || typeof s !== 'object') continue;
        const k = cleanSafeText(s.key || s.id || '', 40).toLowerCase().replace(/[^a-z0-9_]/g, '_');
        if (k && !subMap.has(k)) {
          subMap.set(k, {
            key: k,
            name: cleanSafeText(s.name || s.name_fa || k, 120),
            dir: s.dir === 'reverse' || s.direction === 'reverse' ? 'reverse' : 'direct',
          });
        }
      }
    }

    if (Array.isArray(res.questions)) {
      for (const q of res.questions) {
        const rawT = typeof q === 'string' ? q : String(q?.t || q?.text_fa || q?.text || q?.q || '');
        const cleanT = cleanSafeText(rawT, 600);
        if (cleanT.length < 4) continue;
        const normKey = cleanT.replace(/[\s\u200c.,،؛:?؟!]+/g, '').toLowerCase();
        if (seenQ.has(normKey)) continue;
        seenQ.add(normKey);
        const sk = cleanSafeText(typeof q === 'object' ? (q.s || q.subscale || 'general') : 'general', 40)
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '_') || 'general';
        if (!subMap.has(sk)) {
          subMap.set(sk, { key: sk, name: sk === 'general' ? 'شاخص کل' : sk, dir: 'direct' });
        }
        allQuestions.push({
          id: `q_${allQuestions.length + 1}`,
          s: sk,
          t: cleanT,
          r: Boolean(typeof q === 'object' && (q.r || q.reverse)),
          ...(typeof q === 'object' && Array.isArray(q.o) && q.o.length >= 2 ? { o: q.o } : {}),
        });
      }
    }
  }

  if (allQuestions.length < 2) {
    throw new Error('هوش مصنوعی لوکال نتوانست سؤالات معتبر را از ساختار این فایل استخراج کند');
  }

  const combined = {
    title_fa: titleFa || cleanSafeText(filename.replace(/\.html?$/i, ''), 120) || 'آزمون جدید',
    title_en: titleEn || makeEnglishFallbackTitle(filename, titleFa),
    description_fa: descriptionFa,
    instructions_fa: 'لطفاً به تمامی گویه‌ها با دقت پاسخ دهید.',
    category,
    ageLabel_fa: 'عمومی',
    durationMin: Math.max(5, Math.ceil(allQuestions.length * 0.35)),
    forms: ['self'],
    ageGroups: ['all'],
    ...(likert ? { likert } : {}),
    subscales: Array.from(subMap.values()),
    questions: allQuestions,
  };
  return enrichExtractedAssessmentWithLocalAi(combined, filename);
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


function decodeBasicEntities(s: string): string {
  return String(s || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&zwnj;/gi, '\u200c')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function stripTagsToText(htmlFrag: string, maxLen = 1200): string {
  return cleanSafeText(
    decodeBasicEntities(String(htmlFrag || '').replace(/<[^>]+>/g, ' ')),
    maxLen,
  );
}

function toLatinDigits(s: string): string {
  return String(s || '')
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
}

function scanBalancedLiteralEnd(src: string, openIdx: number): { endIdx: number; outsideText: string } {
  const openCh = src[openIdx];
  const closeCh = openCh === '[' ? ']' : '}';
  let depth = 0;
  let inStr: string | null = null;
  let esc = false;
  let inLineComment = false;
  let inBlockComment = false;
  let endIdx = -1;
  const outsideBuf: string[] = [];

  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1] || '';

    if (inLineComment) {
      if (ch === '\n' || ch === '\r') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === '\\') {
        esc = true;
        continue;
      }
      if (ch === inStr) {
        inStr = null;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch;
      outsideBuf.push(' ');
      continue;
    }

    outsideBuf.push(ch);
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) {
        endIdx = i;
        break;
      }
    }
  }
  return { endIdx, outsideText: outsideBuf.join('') };
}

function safeEvalDataLiteral(expr: string, existingVars: Record<string, any>): any | null {
  if (!expr || expr.length > 1_200_000) return null;
  try {
    const baseCtx = Object.create(null);
    for (const [k, v] of Object.entries(existingVars)) baseCtx[k] = v;
    const sandbox = vm.createContext(baseCtx, {
      codeGeneration: { strings: false, wasm: false },
    });
    const evaluated = vm.runInContext(`(${expr})`, sandbox, { timeout: 100 });
    if (evaluated !== undefined && evaluated !== null) {
      return JSON.parse(JSON.stringify(evaluated));
    }
  } catch {
    // Ignore non-pure expressions safely
  }
  return null;
}

function extractBalancedJsDataVars(scriptText: string, rawHtml = ''): Record<string, any> {
  const vars: Record<string, any> = {};
  const src = String(scriptText || '');
  const forbiddenOutsideStrings = /\b(function|eval|Function|constructor|__proto__|prototype|process|require|globalThis|import|fetch|while|for|document|window|new|class|async|await)\b|=>/;

  // 1. Parse <script type="application/json"> blocks if present
  if (rawHtml) {
    let jIdx = 0;
    for (const jm of rawHtml.matchAll(/<script\b[^>]*type\s*=\s*["']application\/json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(jm[1].trim());
        if (parsed && typeof parsed === 'object') {
          vars[`__json_script_${++jIdx}`] = parsed;
        }
      } catch {
        // ignore invalid json block
      }
    }
  }

  // 1b. Capture primitive constants (numbers/strings/booleans) so dependent array expressions evaluate cleanly
  const primRe = /(?:^|[;\n\r{}])\s*(?:var|let|const)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(-?\d+(?:\.\d+)?|true|false|"(?:[^"\\]|\\.){0,160}"|'(?:[^'\\]|\\.){0,160}')\s*[;\n\r,]/g;
  let prm: RegExpExecArray | null;
  while ((prm = primRe.exec(src)) !== null) {
    const k = prm[1];
    if (vars[k] !== undefined) continue;
    const v = safeEvalDataLiteral(prm[2], {});
    if (v !== null) vars[k] = v;
  }

  // 2. Variable & assignment declarations (supports var/let/const, window.X, comma-separated, plain assignment)
  const declRe = /(?:^|[;\n\r{},])\s*(?:(?:var|let|const)\s+|(?:window|self)\.)?([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*([\[{])/g;
  let m: RegExpExecArray | null;
  while ((m = declRe.exec(src)) !== null) {
    const varName = m[1];
    if (/^(return|case|throw|else|do)$/.test(varName)) continue;
    const openIdx = m.index + m[0].length - 1;
    const { endIdx, outsideText } = scanBalancedLiteralEnd(src, openIdx);
    if (endIdx <= openIdx) continue;
    if (forbiddenOutsideStrings.test(outsideText)) continue;
    const val = safeEvalDataLiteral(src.slice(openIdx, endIdx + 1), vars);
    if (val !== null) {
      const key = vars[varName] === undefined ? varName : `${varName}_${openIdx}`;
      vars[key] = val;
    }
  }

  // 3. Nested data properties inside larger objects/IIFEs that may contain functions elsewhere
  const propRe = /["']?(questions|items|domains|subscales|sections|parts|modules|tests|batteries|scales|factors|competencies|dimensions|statements|prompts|likert|options|choices|scale|recommendations|recs|categories|clusters|traits|criteria|bank|survey|quiz|assessment|subtests|sub_tests|blocks|areas|groups|qlist|data)["']?\s*:\s*([\[{])/gi;
  let pm: RegExpExecArray | null;
  let pCount = 0;
  while ((pm = propRe.exec(src)) !== null && pCount < 80) {
    const propName = pm[1];
    const openIdx = pm.index + pm[0].length - 1;
    const { endIdx, outsideText } = scanBalancedLiteralEnd(src, openIdx);
    if (endIdx <= openIdx) continue;
    if (forbiddenOutsideStrings.test(outsideText)) continue;
    const expr = src.slice(openIdx, endIdx + 1);
    if (expr.length < 25) continue;
    const val = safeEvalDataLiteral(expr, vars);
    if (val !== null) {
      pCount++;
      vars[`__prop_${propName}_${pCount}`] = val;
    }
  }

  // 4. Data returned directly from helper functions: return [ ... ]
  const retRe = /\breturn\s*(\[)/g;
  let rm: RegExpExecArray | null;
  let rCount = 0;
  while ((rm = retRe.exec(src)) !== null && rCount < 30) {
    const openIdx = rm.index + rm[0].length - 1;
    const { endIdx, outsideText } = scanBalancedLiteralEnd(src, openIdx);
    if (endIdx <= openIdx) continue;
    if (forbiddenOutsideStrings.test(outsideText)) continue;
    const expr = src.slice(openIdx, endIdx + 1);
    if (expr.length < 60) continue;
    const val = safeEvalDataLiteral(expr, vars);
    if (Array.isArray(val) && val.length >= 3) {
      rCount++;
      vars[`__ret_${rCount}`] = val;
    }
  }

  return vars;
}

function normalizeLikertFromArray(arr: any[]): Array<{ v: number; l: string; label_en?: string }> | null {
  if (!Array.isArray(arr) || arr.length < 2 || arr.length > 7) return null;
  if (arr.every((x) => typeof x === 'string' && x.trim().length > 0 && x.trim().length <= 65)) {
    return arr.map((x, idx) => ({ v: idx, l: cleanSafeText(x, 80) }));
  }
  if (arr.every((x) => x && typeof x === 'object' && (x.label || x.label_fa || x.l || x.text || x.text_fa || x.name || x.title))) {
    const rawVals = arr.map((x, idx) => {
      const rv = x.value ?? x.v ?? x.score ?? x.val ?? x.pts ?? x.point;
      return Number.isFinite(Number(rv)) ? Number(rv) : idx;
    });
    const minVal = Math.min(...rawVals);
    const shiftToZero = minVal === 1 && Math.max(...rawVals) === arr.length;
    return arr.map((x, idx) => ({
      v: shiftToZero ? rawVals[idx] - 1 : rawVals[idx],
      l: cleanSafeText(x.label_fa || x.label || x.l || x.text_fa || x.text || x.name || x.title, 80),
      ...(x.label_en ? { label_en: cleanSafeText(x.label_en, 80) } : {}),
    }));
  }
  return null;
}

function detectReverseFlag(text: string, obj?: any): { cleanText: string; reverse: boolean } {
  const raw = String(text || '');
  let rev = Boolean(
    obj &&
      (obj.r === true ||
        obj.r === 1 ||
        obj.reverse === true ||
        obj.rev === true ||
        obj.isReverse === true ||
        obj.is_reverse === true ||
        obj.inverted === true ||
        obj.neg === true ||
        obj.negative === true ||
        obj.dir === 'reverse' ||
        obj.direction === 'reverse'),
  );
  const revPattern = /\s*[\(（\[]\s*(?:معکوس|نمره[\s\u200c]*دهی\s*معکوس|reverse|reversed|R)\s*[\)）\]]\s*/gi;
  if (revPattern.test(raw)) rev = true;
  const cleaned = raw.replace(revPattern, ' ').replace(/\s+/g, ' ').trim();
  return { cleanText: cleaned || raw.trim(), reverse: rev };
}

function guessCategoryFromText(text: string): string {
  const t = String(text || '');
  if (/کارکنان|سازمان|شغلی|مدیریت|شایستگی|منابع انسانی|رهبری|تیم/i.test(t)) return 'academic';
  if (/والد|خانواده|همسر|ازدواج|زوج|فرزندپروری|والدگری/i.test(t)) return 'family';
  if (/کودک|نوجوان|دبستان|پیش[\s\u200c]*دبستان/i.test(t)) return 'child';
  if (/تحصیل|کنکور|یادگیری|مدرسه|دانش[\s\u200c]*آموز|رشته|هوش/i.test(t)) return 'academic';
  if (/شخصیت|تیپ|مزاج|هوش هیجانی/i.test(t)) return 'personality';
  return 'clinical';
}

function makeEnglishFallbackTitle(filename: string, titleFa: string): string {
  const fromFile = String(filename || '')
    .replace(/\.html?$/i, '')
    .replace(/\(\d+\)/g, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (fromFile.length >= 3) return fromFile.slice(0, 140);
  return cleanSafeText(titleFa, 140) || 'Psychological Assessment';
}

function extractQuestionTextFromItem(item: any): string {
  if (typeof item === 'string') return item.trim();
  if (Array.isArray(item)) {
    const strParts = item.filter((x) => typeof x === 'string' && x.trim().length >= 6).map((x) => x.trim());
    if (strParts.length) {
      strParts.sort((a, b) => b.length - a.length);
      return strParts[0];
    }
    return '';
  }
  if (!item || typeof item !== 'object') return '';
  const cand =
    item.text_fa ??
    item.text ??
    item.question_fa ??
    item.question ??
    item.q ??
    item.t ??
    item.prompt_fa ??
    item.prompt ??
    item.statement_fa ??
    item.statement ??
    item.item ??
    item.label_fa ??
    item.label ??
    item.title_fa ??
    item.title ??
    item.content ??
    item.body ??
    item.phrasing ??
    '';
  return typeof cand === 'string' ? cand.trim() : '';
}

function extractSubscaleKeyFromItem(item: any, fallback = 'general'): string {
  if (Array.isArray(item) && typeof item[1] === 'string' && item[1].trim()) {
    return cleanSafeText(item[1], 40).toLowerCase().replace(/[^a-z0-9_]/g, '_') || fallback;
  }
  if (!item || typeof item !== 'object') return fallback;
  const raw =
    item.subscale ??
    item.sub ??
    item.s ??
    item.domain ??
    item.dom ??
    item.dim ??
    item.dimension ??
    item.competency ??
    item.comp ??
    item.category ??
    item.cat ??
    item.factor ??
    item.fac ??
    item.scale ??
    item.group ??
    item.part ??
    item.section ??
    item.trait ??
    item.module ??
    item.area ??
    item.cluster ??
    item.d ??
    fallback;
  const norm = cleanSafeText(String(raw ?? fallback), 40)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^_+|_+$/g, '');
  return norm || fallback;
}

function getNestedQuestionArray(obj: any): any[] | null {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  for (const k of ['questions', 'q', 'qs', 'items', 'statements', 'prompts', 'list', 'rows', 'entries']) {
    if (Array.isArray(obj[k]) && obj[k].length >= 1) return obj[k];
  }
  return null;
}

function getNestedGroupArray(obj: any): any[] | null {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  for (const k of ['domains', 'subscales', 'sections', 'parts', 'modules', 'competencies', 'dimensions', 'categories', 'factors', 'scales', 'tests', 'groups', 'children']) {
    if (Array.isArray(obj[k]) && obj[k].length >= 1) return obj[k];
  }
  return null;
}

function normalizeQuestionTextSignature(t: string): string {
  return toLatinDigits(String(t || ''))
    .replace(/[\s\u200c.,،؛:?؟!()\[\]«»"'\-—]+/g, '')
    .toLowerCase();
}

function resolveSubscaleKeyAndName(
  rawVal: unknown,
  fallbackKey: string,
  registry: Map<string, string>,
): { key: string; rawName: string } {
  const rawName = cleanSafeText(String(rawVal ?? ''), 120);
  if (!rawName) return { key: fallbackKey, rawName: '' };
  const ascii = rawName
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  if (ascii && /[a-z]/.test(ascii)) {
    return { key: ascii, rawName };
  }
  const existing = registry.get(rawName);
  if (existing) return { key: existing, rawName };
  const generated = `sub_${registry.size + 1}`;
  registry.set(rawName, generated);
  return { key: generated, rawName };
}

function isLikelyQuestionText(t: string): boolean {
  const s = String(t || '').trim();
  if (s.length < 6 || s.length > 600) return false;
  if (/^(https?:\/\/|#|rgb\(|var\(--|\.|\/)/i.test(s)) return false;
  if (s.split(/\s+/).length < 2 && s.length < 12) return false;
  return true;
}

function extractStaticHtmlDomQuestions(rawHtml: string): any | null {
  const cleaned = String(rawHtml || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  // Strategy D1: Radio button groups
  const radioRe = /<input\b[^>]*type\s*=\s*["']?radio["']?[^>]*>/gi;
  const groups = new Map<string, { opts: Array<{ v: number; l: string }>; firstPos: number }>();
  let m: RegExpExecArray | null;
  while ((m = radioRe.exec(cleaned)) !== null) {
    const tag = m[0];
    const nameM = tag.match(/name\s*=\s*["']([^"']+)["']/i);
    if (!nameM) continue;
    const name = nameM[1].trim();
    const valM = tag.match(/value\s*=\s*["']([^"']+)["']/i);
    const after = cleaned.slice(m.index + tag.length, m.index + tag.length + 220);
    const lblText = stripTagsToText(after.split(/<input|<\/label>|<\/div>|<\/li>/i)[0] || '', 80);
    if (!groups.has(name)) groups.set(name, { opts: [], firstPos: m.index });
    const g = groups.get(name)!;
    const numV = valM && Number.isFinite(Number(valM[1])) ? Number(valM[1]) : g.opts.length;
    g.opts.push({ v: numV, l: lblText || String(valM ? valM[1] : g.opts.length + 1) });
  }

  const radioQuestions: any[] = [];
  if (groups.size >= 3) {
    let idx = 0;
    for (const [, g] of groups.entries()) {
      if (g.opts.length < 2) continue;
      const before = cleaned.slice(Math.max(0, g.firstPos - 700), g.firstPos);
      const pMatches = Array.from(before.matchAll(/<(?:p|legend|h3|h4|label|div|td|th)[^>]*>([\s\S]*?)<\/(?:p|legend|h3|h4|label|div|td|th)>/gi));
      const qRaw = pMatches.length ? stripTagsToText(pMatches[pMatches.length - 1][1], 500) : '';
      if (!isLikelyQuestionText(qRaw)) continue;
      idx++;
      const { cleanText, reverse } = detectReverseFlag(qRaw);
      const minV = Math.min(...g.opts.map((o) => o.v));
      const normOpts = g.opts.map((o) => ({ v: minV === 1 ? o.v - 1 : o.v, l: o.l }));
      radioQuestions.push({ id: `q_${idx}`, s: 'general', t: cleanText, r: reverse, o: normOpts });
    }
  }

  // Strategy D2: Question cards/items with class/data attributes (even when buttons are used instead of radio)
  const cardQuestions: any[] = [];
  const cardRe = /<(?:div|li|tr|fieldset|article)\b[^>]*(?:class\s*=\s*["'][^"']*(?:question|q-item|q-card|q-row|item-row|quiz-item)[^"']*["']|data-q(?:uestion)?\s*=)[^>]*>([\s\S]*?)<\/(?:div|li|tr|fieldset|article)>/gi;
  const seenCard = new Set<string>();
  let cm: RegExpExecArray | null;
  while ((cm = cardRe.exec(cleaned)) !== null) {
    const inner = cm[1];
    const promptM = inner.match(/<(?:p|legend|h3|h4|div|span|td)\b[^>]*>([\s\S]*?)<\/(?:p|legend|h3|h4|div|span|td)>/i);
    const qRaw = stripTagsToText(promptM ? promptM[1] : inner.split(/<button|<input|<select/i)[0], 500);
    if (!isLikelyQuestionText(qRaw)) continue;
    const sig = normalizeQuestionTextSignature(qRaw);
    if (seenCard.has(sig)) continue;
    seenCard.add(sig);
    const { cleanText, reverse } = detectReverseFlag(qRaw);
    const btnOpts = Array.from(inner.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi))
      .map((bm, bi) => ({ v: bi, l: stripTagsToText(bm[1], 60) }))
      .filter((o) => o.l.length >= 1);
    cardQuestions.push({
      id: `q_${cardQuestions.length + 1}`,
      s: 'general',
      t: cleanText,
      r: reverse,
      ...(btnOpts.length >= 2 && btnOpts.length <= 7 ? { o: btnOpts } : {}),
    });
  }

  const best = cardQuestions.length > radioQuestions.length ? cardQuestions : radioQuestions;
  if (best.length < 3) return null;
  return {
    subscales: [{ key: 'general', name: 'شاخص کل', dir: 'direct' }],
    questions: best,
  };
}

export function extractAssessmentLocallyFromHtml(rawHtml: string, filename: string): any | null {
  const html = String(rawHtml || '');
  const h1M = html.match(/<header\b[^>]*>[\s\S]*?<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const titleM = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const headerPM = html.match(/<header\b[^>]*>[\s\S]*?<p\b[^>]*>([\s\S]*?)<\/p>/i);
  const metaDescM = html.match(/<meta\b[^>]*name\s*=\s*["']description["'][^>]*content\s*=\s*["']([^"']+)["']/i);
  const infoSectionM = html.match(/<(?:section|div)\b[^>]*id\s*=\s*["'](?:info|intro|instructions|guide)["'][^>]*>([\s\S]*?)<\/(?:section|div)>/i);
  const infoPM = infoSectionM ? infoSectionM[1].match(/<p\b[^>]*>([\s\S]*?)<\/p>/i) : null;

  const titleFa = stripTagsToText(h1M?.[1] || titleM?.[1] || '', 200) || cleanSafeText(filename.replace(/\.html?$/i, ''), 120);
  const descriptionFa = stripTagsToText(headerPM?.[1] || metaDescM?.[1] || '', 1500);
  const instructionsFa = stripTagsToText(infoPM?.[1] || '', 2500);

  const durM = toLatinDigits(`${descriptionFa} ${instructionsFa}`).match(/(\d{1,2})\s*(?:دقیقه|min)/i);
  const durationMin = durM ? Math.max(2, Math.min(90, Number(durM[1]))) : undefined;

  const scripts = Array.from(html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi))
    .map((m) => m[1])
    .join('\n\n');

  const vars = extractBalancedJsDataVars(scripts, html);
  const varEntries = Object.entries(vars);

  // Detect shared Likert scale array
  let sharedLikert: Array<{ v: number; l: string; label_en?: string }> | null = null;
  const preferredScaleNames = ['SC', 'SCALE', 'LIKERT', 'OPTIONS', 'CHOICES', 'OPTS', 'ANSWERS', 'scale', 'likert', 'options', 'choices', 'opts'];
  for (const name of preferredScaleNames) {
    if (Array.isArray(vars[name])) {
      const norm = normalizeLikertFromArray(vars[name]);
      if (norm) {
        sharedLikert = norm;
        break;
      }
    }
  }
  if (!sharedLikert) {
    for (const [k, v] of varEntries) {
      if (/^(LN|LC|CL|COLORS|LEVEL|TABS|STEPS|SHOW)/i.test(k)) continue;
      if (Array.isArray(v) && v.length >= 3 && v.length <= 7) {
        const norm = normalizeLikertFromArray(v);
        if (norm && norm.every((o) => !o.l.startsWith('#') && !/^b\d$/i.test(o.l))) {
          sharedLikert = norm;
          break;
        }
      }
    }
  }

  let levelNames: string[] | null = null;
  let levelColors: string[] | null = null;
  for (const [k, v] of varEntries) {
    if (!Array.isArray(v) || v.length < 2 || v.length > 5) continue;
    if (/^(LN|LEVEL_NAMES|LEVELS_LABELS|LABELS)$/i.test(k) && v.every((x) => typeof x === 'string')) {
      levelNames = v.map((x) => cleanSafeText(x, 60));
    }
    if (/^(CL|COLORS|LEVEL_COLORS)$/i.test(k) && v.every((x) => typeof x === 'string' && /^#[0-9a-f]{3,8}$/i.test(x.trim()))) {
      levelColors = v.map((x) => x.trim());
    }
  }

  let pctCutoffs: [number, number] | null = null;
  const cutM = scripts.match(/\bp\s*<\s*(\d{1,2})\s*\?\s*0\s*:\s*p\s*<\s*(\d{1,2})\s*\?\s*1\s*:\s*2/);
  if (cutM) {
    const c1 = Number(cutM[1]);
    const c2 = Number(cutM[2]);
    if (c1 > 0 && c2 > c1 && c2 < 100) pctCutoffs = [c1, c2];
  }

  const defaultLikert = sharedLikert || [
    { v: 0, l: 'هرگز' },
    { v: 1, l: 'به‌ندرت' },
    { v: 2, l: 'گاهی' },
    { v: 3, l: 'اغلب' },
    { v: 4, l: 'همیشه' },
  ];
  const maxOptVal = Math.max(...defaultLikert.map((o) => o.v), 1);

  // Build subscale dictionary from any subscale/dimension/domain definitions
  const subDefMap = new Map<string, any>();
  for (const [k, v] of varEntries) {
    if (/sub|dim|dom|cat|fac|scale|comp|trait|section|part/i.test(k)) {
      if (Array.isArray(v) && v.every((x) => x && typeof x === 'object' && (x.key || x.id) && (x.name || x.name_fa || x.title || x.label || x.n))) {
        for (const s of v) {
          const sk = cleanSafeText(s.key || s.id, 40).toLowerCase().replace(/[^a-z0-9_]/g, '_');
          if (sk && !subDefMap.has(sk)) subDefMap.set(sk, s);
        }
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [skRaw, sv] of Object.entries(v as Record<string, any>)) {
          const sk = cleanSafeText(skRaw, 40).toLowerCase().replace(/[^a-z0-9_]/g, '_');
          if (!sk || subDefMap.has(sk)) continue;
          if (typeof sv === 'string' && sv.length <= 120) subDefMap.set(sk, { key: sk, name: sv });
          else if (sv && typeof sv === 'object' && !Array.isArray(sv) && (sv.name || sv.name_fa || sv.title || sv.label || sv.n)) {
            subDefMap.set(sk, { key: sk, ...sv });
          }
        }
      }
    }
  }

  const candidates: Array<{ score: number; payload: any }> = [];

  const buildStandardPayload = (
    subscales: any[],
    questions: any[],
    extras: Record<string, any> = {},
  ) => ({
    title_fa: extras.title_fa || titleFa,
    title_en: extras.title_en || makeEnglishFallbackTitle(filename, extras.title_fa || titleFa),
    description_fa: extras.description_fa || descriptionFa,
    instructions_fa: extras.instructions_fa || instructionsFa || 'لطفاً هر گویه را با دقت بخوانید و گزینه‌ای را انتخاب کنید که با وضعیت واقعی شما بیشترین تطابق را دارد.',
    category: extras.category || guessCategoryFromText(`${extras.title_fa || titleFa} ${descriptionFa}`),
    ageLabel_fa: extras.ageLabel_fa || (/والد|خانواده/i.test(titleFa) ? 'والدین و خانواده‌ها' : 'عمومی'),
    durationMin: extras.durationMin || durationMin || Math.max(5, Math.ceil(questions.length * 0.35)),
    forms: extras.forms || ['self'],
    ageGroups: extras.ageGroups || ['all'],
    likert: extras.likert || defaultLikert,
    subscales,
    questions,
    ...(extras.recommendations?.length ? { recommendations: extras.recommendations } : {}),
    defaultRecommendations: extras.defaultRecommendations || [
      'پیشنهاد می‌شود در چهار هفتهٔ آینده ۱ تا ۲ تغییر کوچک و مشخص را از میان توصیه‌های گزارش انتخاب کرده و به‌صورت منظم تمرین کنید.',
      'در صورت نیاز به تحلیل عمیق‌تر نتایج یا دریافت برنامهٔ تخصصی، می‌توانید جلسهٔ مشاوره با متخصصان آرامش بادصبا رزرو کنید.',
    ],
  });

  // ============================================================================
  // Candidate 1: Nested domains/sections/batteries (1 or 2 levels deep, merging distinct blocks)
  // ============================================================================
  const extractNestedDomains = (arr: any[]): Array<{ key: string; name: string; name_en?: string; dir: string; levels?: any[]; qList: any[]; rec?: any }> => {
    const out: Array<{ key: string; name: string; name_en?: string; dir: string; levels?: any[]; qList: any[]; rec?: any }> = [];
    for (const item of arr) {
      if (Array.isArray(item) && typeof item[0] === 'string' && Array.isArray(item[1]) && item[1].length >= 2 && item[1].every((x: any) => typeof x === 'string')) {
        const nameFa = cleanSafeText(item[0], 120);
        out.push({
          key: `dom_${out.length + 1}`,
          name: nameFa,
          dir: 'direct',
          qList: item[1],
          rec: typeof item[2] === 'string' ? item[2] : undefined,
        });
        continue;
      }
      if (!item || typeof item !== 'object') continue;
      const directQs = getNestedQuestionArray(item) || (Array.isArray(item.q) && item.q.length >= 2 ? item.q.map((row: any) => Array.isArray(row) ? (typeof row[1] === 'string' ? { t: row[1], r: Boolean(row[2]) } : String(row[0] || '')) : row) : null);
      if (directQs && directQs.some((x: any) => isLikelyQuestionText(extractQuestionTextFromItem(x)))) {
        const rawKey = String(item.key || item.id || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
        const nameFa = cleanSafeText(item.name_fa || item.name || item.title_fa || item.title || item.label || item.n || `بخش ${out.length + 1}`, 120);
        out.push({
          key: rawKey && /^[a-z][a-z0-9_]{1,30}$/.test(rawKey) ? rawKey : `dom_${out.length + 1}`,
          name: nameFa,
          name_en: cleanSafeText(item.name_en || item.title_en || '', 120) || undefined,
          dir: item.direction === 'reverse' || item.dir === 'reverse' ? 'reverse' : 'direct',
          levels: Array.isArray(item.levels) ? item.levels : undefined,
          qList: directQs,
        });
        continue;
      }
      const subGroups = getNestedGroupArray(item);
      if (subGroups) {
        const parentPrefix = cleanSafeText(item.name_fa || item.name || item.title_fa || item.title || '', 60);
        const childDomains = extractNestedDomains(subGroups);
        for (const cd of childDomains) {
          out.push({
            ...cd,
            key: `dom_${out.length + 1}`,
            name: parentPrefix && !cd.name.includes(parentPrefix) ? cleanSafeText(`${parentPrefix} — ${cd.name}`, 120) : cd.name,
          });
        }
      }
    }
    return out;
  };

  {
    const mergedDomains: ReturnType<typeof extractNestedDomains> = [];
    const seenNestedSigs = new Set<string>();
    const perVarDomainBest: Array<{ domains: ReturnType<typeof extractNestedDomains>; rawArr: any[] }> = [];

    for (const [, v] of varEntries) {
      if (!Array.isArray(v) || v.length < 1) continue;
      const doms = extractNestedDomains(v);
      const qTotal = doms.reduce((acc, d) => acc + d.qList.length, 0);
      if (doms.length >= 1 && qTotal >= 3) {
        perVarDomainBest.push({ domains: doms, rawArr: v });
      }
    }

    perVarDomainBest.sort((a, b) => b.domains.reduce((x, d) => x + d.qList.length, 0) - a.domains.reduce((x, d) => x + d.qList.length, 0));

    let matchedRecsArr: any[] | null = null;
    if (perVarDomainBest.length) {
      const topRaw = perVarDomainBest[0].rawArr;
      for (const [, v] of varEntries) {
        if (
          Array.isArray(v) &&
          v.length === topRaw.length &&
          v !== topRaw &&
          v.every((it) => it && typeof it === 'object' && (it.l || it.L || it.low || it.items || it.recommendations))
        ) {
          matchedRecsArr = v;
          break;
        }
      }
    }

    for (const entry of perVarDomainBest) {
      for (const dom of entry.domains) {
        const freshQs = dom.qList.filter((rawItem) => {
          const txt = extractQuestionTextFromItem(rawItem);
          if (!isLikelyQuestionText(txt)) return false;
          const sig = normalizeQuestionTextSignature(txt);
          if (seenNestedSigs.has(sig)) return false;
          seenNestedSigs.add(sig);
          return true;
        });
        if (freshQs.length >= 1) {
          mergedDomains.push({ ...dom, qList: freshQs });
        }
      }
    }

    if (mergedDomains.length >= 1) {
      const subscales: any[] = [];
      const questions: any[] = [];
      const recommendations: any[] = [];
      const usedKeys = new Set<string>();

      mergedDomains.forEach((dom, dIdx) => {
        let key = dom.key;
        if (usedKeys.has(key)) key = `${key}_${dIdx + 1}`;
        usedKeys.add(key);

        const domMax = Math.max(1, dom.qList.length * maxOptVal);
        dom.qList.forEach((rawItem: any, qIdx: number) => {
          const isObj = rawItem && typeof rawItem === 'object' && !Array.isArray(rawItem);
          const rawText = extractQuestionTextFromItem(rawItem);
          const { cleanText, reverse } = detectReverseFlag(rawText, isObj ? rawItem : undefined);
          const itemOpts = isObj && Array.isArray(rawItem.options || rawItem.o || rawItem.choices)
            ? normalizeLikertFromArray(rawItem.options || rawItem.o || rawItem.choices)
            : null;
          questions.push({
            id: isObj && rawItem.id ? String(rawItem.id) : `d${dIdx + 1}_q${qIdx + 1}`,
            s: key,
            t: cleanText,
            ...(isObj && rawItem.text_en ? { text_en: cleanSafeText(rawItem.text_en, 600) } : {}),
            r: reverse || (Array.isArray(rawItem) && Boolean(rawItem[2])),
            ...(itemOpts ? { o: itemOpts } : {}),
          });
        });

        const c1Pct = pctCutoffs ? pctCutoffs[0] : 45;
        const c2Pct = pctCutoffs ? pctCutoffs[1] : 70;
        const lowMax = Math.max(1, Math.floor((c1Pct / 100) * domMax));
        const midMax = Math.max(lowMax + 1, Math.floor((c2Pct / 100) * domMax));
        const levels = dom.levels && dom.levels.length >= 2
          ? dom.levels
          : [
              { key: 'low', label: levelNames?.[0] || 'نیازمند توجه', max: lowMax, color: levelColors?.[0] || '#c8553d' },
              { key: 'moderate', label: levelNames?.[1] || 'در حال رشد', max: midMax, color: levelColors?.[1] || '#e0a526' },
              { key: 'high', label: levelNames?.[2] || 'قوی', max: domMax, color: levelColors?.[2] || '#2f8f5b' },
            ];

        subscales.push({
          key,
          name: dom.name,
          ...(dom.name_en ? { name_en: dom.name_en } : {}),
          dir: dom.dir,
          max: domMax,
          levels,
        });

        if (matchedRecsArr && matchedRecsArr[dIdx]) {
          const rr = matchedRecsArr[dIdx];
          const lowItems = [
            ...(typeof rr.l === 'string' && rr.l.trim() ? [rr.l.trim()] : []),
            ...(Array.isArray(rr.L) ? rr.L : Array.isArray(rr.low) ? rr.low : []),
          ].filter(Boolean);
          if (lowItems.length) {
            recommendations.push({ subscale: key, op: '<=', threshold: lowMax, color: levelColors?.[0] || '#c8553d', items: lowItems });
          }
          const highItems = [
            ...(typeof rr.h === 'string' && rr.h.trim() ? [rr.h.trim()] : []),
            ...(Array.isArray(rr.H) ? rr.H.slice(0, 2) : Array.isArray(rr.high) ? rr.high.slice(0, 2) : []),
          ].filter(Boolean);
          if (highItems.length) {
            recommendations.push({ subscale: key, op: '>=', threshold: midMax + 1, color: levelColors?.[2] || '#2f8f5b', items: highItems });
          }
        }
      });

      if (questions.length >= 3) {
        candidates.push({
          score: questions.length * 10 + subscales.length,
          payload: buildStandardPayload(subscales, questions, { recommendations }),
        });
      }
    }
  }

  // ============================================================================
  // Candidate 2: Merged Flat Question Arrays across ALL variables (never drops Part 2..N!)
  // ============================================================================
  {
    const flatGroups: Array<{ varName: string; items: any[] }> = [];
    for (const [k, v] of varEntries) {
      if (!Array.isArray(v) || v.length < 3) continue;
      if (v.every((x) => typeof x === 'string') && v.length <= 7) continue; // likely Likert options
      const valid = v.filter((it) => isLikelyQuestionText(extractQuestionTextFromItem(it)));
      if (valid.length >= Math.max(3, Math.floor(v.length * 0.65))) {
        flatGroups.push({ varName: k, items: valid });
      }
    }

    flatGroups.sort((a, b) => b.items.length - a.items.length);

    const usedSubs = new Map<string, any>();
    const persianSubRegistry = new Map<string, string>();
    const questions: any[] = [];
    const seenSigs = new Set<string>();

    for (const grp of flatGroups) {
      const cleanVarSub = grp.varName.replace(/^__prop_|_\d+$/g, '').toLowerCase().replace(/[^a-z0-9_]/g, '_');
      const fallbackSub = cleanVarSub && !/^(questions|items|qs|q|data|list|all)$/.test(cleanVarSub) ? cleanVarSub : 'general';

      for (const rawItem of grp.items) {
        const rawText = extractQuestionTextFromItem(rawItem);
        const sig = normalizeQuestionTextSignature(rawText);
        if (!sig || seenSigs.has(sig)) continue;
        seenSigs.add(sig);

        const isObj = rawItem && typeof rawItem === 'object' && !Array.isArray(rawItem);
        const { cleanText, reverse } = detectReverseFlag(rawText, isObj ? rawItem : undefined);
        const rawSubCandidate = isObj
          ? (rawItem.subscale ?? rawItem.sub ?? rawItem.s ?? rawItem.domain ?? rawItem.dom ?? rawItem.dim ?? rawItem.dimension ?? rawItem.competency ?? rawItem.comp ?? rawItem.category ?? rawItem.cat ?? rawItem.factor ?? rawItem.fac ?? rawItem.scale ?? rawItem.group ?? rawItem.part ?? rawItem.section ?? rawItem.trait ?? rawItem.module ?? rawItem.area ?? rawItem.cluster ?? rawItem.d)
          : (Array.isArray(rawItem) ? rawItem[1] : undefined);
        const resolvedSub = resolveSubscaleKeyAndName(rawSubCandidate, fallbackSub, persianSubRegistry);
        const rawSub = resolvedSub.key;

        if (!usedSubs.has(rawSub)) {
          const def = subDefMap.get(rawSub);
          const displayName = def?.name_fa || def?.name || def?.title || def?.label || def?.n || resolvedSub.rawName || (rawSub === 'general' ? 'شاخص کل' : rawSub);
          usedSubs.set(rawSub, {
            key: rawSub,
            name: cleanSafeText(displayName, 120),
            dir: def?.direction === 'reverse' || def?.dir === 'reverse' ? 'reverse' : 'direct',
            ...(def?.max || def?.maxScore ? { max: Number(def.max || def.maxScore) } : {}),
            ...(Array.isArray(def?.levels) ? { levels: def.levels } : {}),
          });
        }
        const itemOpts = isObj && Array.isArray(rawItem.options || rawItem.o || rawItem.choices)
          ? normalizeLikertFromArray(rawItem.options || rawItem.o || rawItem.choices)
          : null;
        questions.push({
          id: isObj && rawItem.id ? String(rawItem.id) : `q_${questions.length + 1}`,
          s: rawSub,
          t: cleanText,
          ...(isObj && rawItem.text_en ? { text_en: cleanSafeText(rawItem.text_en, 600) } : {}),
          r: reverse || (Array.isArray(rawItem) && Boolean(rawItem[2])),
          ...(itemOpts ? { o: itemOpts } : {}),
        });
      }
    }

    if (questions.length >= 3) {
      candidates.push({
        score: questions.length * 10 + usedSubs.size,
        payload: buildStandardPayload(Array.from(usedSubs.values()), questions),
      });
    }
  }

  // ============================================================================
  // Candidate 3: Object-Map of { subscaleKey: [questions...] } or { form: { age: [questions...] } }
  // ============================================================================
  for (const [, v] of varEntries) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    const entries = Object.entries(v as Record<string, any>);
    if (entries.length < 2) continue;

    // 3a. Single-level object map { subA: [...], subB: [...] }
    const usedSubs = new Map<string, any>();
    const questions: any[] = [];
    const seen = new Set<string>();
    for (const [keyRaw, arr] of entries) {
      const qArr = Array.isArray(arr) ? arr : getNestedQuestionArray(arr);
      if (!qArr || qArr.length < 1) continue;
      const valid = qArr.filter((x) => isLikelyQuestionText(extractQuestionTextFromItem(x)));
      if (valid.length < Math.max(1, Math.floor(qArr.length * 0.6))) continue;
      const sk = cleanSafeText(keyRaw, 40).toLowerCase().replace(/[^a-z0-9_]/g, '_') || `sub_${usedSubs.size + 1}`;
      if (!usedSubs.has(sk)) {
        const def = subDefMap.get(sk);
        const objTitle = !Array.isArray(arr) ? (arr?.name_fa || arr?.name || arr?.title_fa || arr?.title) : '';
        usedSubs.set(sk, {
          key: sk,
          name: cleanSafeText(objTitle || def?.name_fa || def?.name || def?.title || keyRaw, 120),
          dir: def?.direction === 'reverse' || def?.dir === 'reverse' ? 'reverse' : 'direct',
        });
      }
      for (const rawItem of valid) {
        const rawText = extractQuestionTextFromItem(rawItem);
        const sig = normalizeQuestionTextSignature(rawText);
        if (seen.has(sig)) continue;
        seen.add(sig);
        const isObj = rawItem && typeof rawItem === 'object' && !Array.isArray(rawItem);
        const { cleanText, reverse } = detectReverseFlag(rawText, isObj ? rawItem : undefined);
        const itemSub = isObj ? extractSubscaleKeyFromItem(rawItem, sk) : sk;
        questions.push({
          id: `q_${questions.length + 1}`,
          s: itemSub,
          t: cleanText,
          r: reverse,
        });
      }
    }
    if (questions.length >= 3) {
      candidates.push({
        score: questions.length * 10 + usedSubs.size,
        payload: buildStandardPayload(Array.from(usedSubs.values()), questions),
      });
    }
  }

  // ============================================================================
  // Candidate 4: Complete Config Object { questions: [...], subscales: [...] }
  // ============================================================================
  for (const [, v] of varEntries) {
    if (v && typeof v === 'object' && !Array.isArray(v) && Array.isArray((v as any).questions) && (v as any).questions.length >= 3) {
      candidates.push({
        score: (v as any).questions.length * 10 + 5,
        payload: {
          title_fa: (v as any).title_fa || (v as any).title || titleFa,
          title_en: (v as any).title_en || makeEnglishFallbackTitle(filename, titleFa),
          description_fa: (v as any).description_fa || descriptionFa,
          instructions_fa: (v as any).instructions_fa || instructionsFa,
          ...(v as any),
        },
      });
    }
  }

  // ============================================================================
  // Candidate 5: Enhanced DOM fallback (radios + button/card questions)
  // ============================================================================
  const domExtracted = extractStaticHtmlDomQuestions(html);
  if (domExtracted) {
    candidates.push({
      score: domExtracted.questions.length * 9,
      payload: buildStandardPayload(domExtracted.subscales, domExtracted.questions),
    });
  }

  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].payload;
}

async function withTimeoutFallback<T>(promise: Promise<T>, fallback: T, ms = 22000): Promise<{ value: T; ok: boolean }> {
  let timer: any;
  try {
    const value = await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), ms);
      }),
    ]);
    return { value, ok: true };
  } catch (err: any) {
    console.warn('[assessments] non-fatal translation fallback:', err?.message || err);
    return { value: fallback, ok: false };
  } finally {
    clearTimeout(timer);
  }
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
  const tr=await withTimeoutFallback(autoTranslateSchemaBilingual(b?.schema_json),b?.schema_json,20000);
  const schema=validateAssessmentSchema(tr.value);
  const rows=await this.db.query('UPDATE psych_tests SET schema_json=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING id,slug',[id,JSON.stringify(schema)]);
  if(!rows.length)throw new NotFoundException();
  return {ok:true,id:rows[0].id,slug:rows[0].slug,questionCount:(schema.questions||[]).length};
 }

 @Post('tests/parse-html') async parseHtml(@Body() body:any){
  const html=typeof body?.html==='string'?body.html:'';
  const filename=typeof body?.filename==='string'?body.filename:'assessment.html';
  if(!html.trim()||html.length<80)throw new BadRequestException('فایل HTML معتبر نیست یا خالی است.');
  if(html.length>6_000_000)throw new BadRequestException('حداکثر حجم مجاز فایل HTML برابر ۶ مگابایت است.');

  let extracted:any=null;
  let extractor:'local'|'ai'='local';
  try{
   extracted=extractAssessmentLocallyFromHtml(html,filename);
  }catch(err:any){
   console.warn('[parse-html] local extractor error:', err?.message||err);
   extracted=null;
  }

  // If static parser missed questions or returned null on a JS-heavy HTML file, run isolated offline Chromium inspection and pick the more complete result
  const staticCount = Array.isArray(extracted?.questions) ? extracted.questions.length : 0;
  const hasInlineScript = /<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]{400,}<\/script>/i.test(html);
  if (!extracted || (hasInlineScript && staticCount < 80)) {
   const runtimeExtracted = await extractAssessmentViaOfflineChromium(html, filename);
   const runtimeCount = Array.isArray(runtimeExtracted?.questions) ? runtimeExtracted.questions.length : 0;
   if (runtimeCount > staticCount) {
    extracted = runtimeExtracted;
   }
  }

  if(extracted){
   try{
    extracted=await enrichExtractedAssessmentWithLocalAi(extracted,filename);
   }catch(err:any){
    console.warn('[parse-html] non-fatal local AI enrichment skipped:', err?.message||err);
   }
  }else{
   const scriptBlocks = Array.from(String(html || '').matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)).map((m: any) => String(m?.[1] || ''));
   const dbgVars = extractBalancedJsDataVars(scriptBlocks.join('\n'), html);
   const dbgSummary = Object.entries(dbgVars).slice(0, 25).map(([k, v]) => `${k}:${Array.isArray(v) ? 'arr(' + v.length + ')' : typeof v}`).join(', ');
   console.warn(`[parse-html] local extractor returned null | file=${cleanSafeText(filename, 80)} | htmlLen=${html.length} | scripts=${scriptBlocks.length} | vars=[${dbgSummary}]`);
   extractor='ai';
   try{
    extracted=await callAiHtmlExtractor(html,filename);
   }catch(err:any){
    console.error('[parse-html] AI fallback failed:', err?.message||err);
    throw new BadRequestException(`ساختار سؤالات در فایل HTML قابل تشخیص نبود و هوش مصنوعی لوکال هم نتوانست سؤالات را استخراج کند (${String(err?.message||err).slice(0,120)}).`);
   }
  }

  const built=buildValidatedBilingualPayload(extracted,filename);
  if(!built.title_en)built.title_en=makeEnglishFallbackTitle(filename,built.title_fa);

  const metaRes=await withTimeoutFallback(
   autoFillObjectPairs(built,[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],false),
   built,
   18000,
  );
  const meta=metaRes.value;
  if(!meta.title_en||!String(meta.title_en).trim())meta.title_en=makeEnglishFallbackTitle(filename,meta.title_fa);

  const schRes=await withTimeoutFallback(
   autoTranslateSchemaBilingual(built.schema_json),
   built.schema_json,
   24000,
  );
  const schema=validateAssessmentSchema(schRes.value);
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
    recommendations:(schema.recommendations||[]).length,
    extractor,
    bilingual:Boolean(metaRes.ok&&schRes.ok),
   },
  };
 }

 @Post('tests/import') async importJson(@Body() rawBody:any,@Req() req:any){
  const fallbackBody={...(rawBody||{})};
  if(!fallbackBody.title_en&&fallbackBody.title_fa)fallbackBody.title_en=makeEnglishFallbackTitle(String(fallbackBody.slug||''),String(fallbackBody.title_fa));
  const bRes=await withTimeoutFallback(
   autoFillObjectPairs(fallbackBody,[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],false),
   fallbackBody,
   18000,
  );
  const b=bRes.value;
  if(!b.title_en||!String(b.title_en).trim())b.title_en=makeEnglishFallbackTitle(String(b.slug||''),String(b.title_fa||''));
  const trRes=await withTimeoutFallback(autoTranslateSchemaBilingual(b?.schema_json),b?.schema_json,24000);
  const schema=validateAssessmentSchema(trRes.value);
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
