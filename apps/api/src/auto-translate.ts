import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { get as httpsGet } from 'node:https';
import { ManagerGuard } from './panels';

const CACHE = new Map<string, string>();
const MAX_CACHE = 4000;

export const hasPersian = (s: unknown): boolean => typeof s === 'string' && /[\u0600-\u06FF]/.test(s);
export const hasLatin = (s: unknown): boolean => typeof s === 'string' && /[A-Za-z]/.test(s);

function cacheGet(key: string): string | undefined {
  return CACHE.get(key);
}
function cacheSet(key: string, val: string) {
  if (CACHE.size >= MAX_CACHE) {
    const first = CACHE.keys().next().value;
    if (first !== undefined) CACHE.delete(first);
  }
  CACHE.set(key, val);
}

function httpsGetJson(url: string, timeoutMs = 9000): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = httpsGet(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if ((res.statusCode || 500) >= 400) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (chunk: string) => { raw += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch (e) { reject(e); }
      });
    });
    req.setTimeout(timeoutMs, () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

async function callGtx(text: string, from: 'fa' | 'en', to: 'fa' | 'en'): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const data: any = await httpsGetJson(url, 9000);
  const joined = Array.isArray(data?.[0]) ? data[0].map((s: any) => s?.[0] || '').join('') : '';
  return joined.trim();
}

async function callMyMemory(text: string, from: 'fa' | 'en', to: 'fa' | 'en'): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=${from}|${to}`;
  const data: any = await httpsGetJson(url, 7000);
  return String(data?.responseData?.translatedText || '').trim();
}

function splitChunks(text: string, maxLen = 1200): string[] {
  if (text.length <= maxLen) return [text];
  const paragraphs = text.split('\n');
  const out: string[] = [];
  let buf = '';
  for (const p of paragraphs) {
    if (buf && buf.length + p.length + 1 > maxLen) {
      out.push(buf);
      buf = '';
    }
    if (p.length <= maxLen) {
      buf = buf ? `${buf}\n${p}` : p;
    } else {
      if (buf) { out.push(buf); buf = ''; }
      for (let i = 0; i < p.length; i += maxLen) out.push(p.slice(i, i + maxLen));
    }
  }
  if (buf) out.push(buf);
  return out;
}

export async function translateText(text: string, from: 'fa' | 'en', to: 'fa' | 'en', maxLen?: number): Promise<string> {
  const clean = String(text || '').trim();
  if (!clean || from === to) return maxLen ? clean.slice(0, maxLen) : clean;
  const key = `${from}:${to}:${clean}`;
  const hit = cacheGet(key);
  if (hit) return maxLen ? hit.slice(0, maxLen) : hit;

  try {
    const parts = splitChunks(clean, 1200);
    const outParts: string[] = [];
    for (const part of parts) {
      let tr = '';
      try {
        tr = await callGtx(part, from, to);
      } catch {
        try { tr = await callMyMemory(part, from, to); } catch { tr = part; }
      }
      outParts.push(tr || part);
    }
    const res = outParts.join('\n').trim() || clean;
    cacheSet(key, res);
    return maxLen ? res.slice(0, maxLen) : res;
  } catch {
    return maxLen ? clean.slice(0, maxLen) : clean;
  }
}

export async function translateBatch(items: string[], from: 'fa' | 'en', to: 'fa' | 'en'): Promise<string[]> {
  if (!items.length || from === to) return items;
  const out = [...items];
  const todo: { idx: number; text: string }[] = [];
  items.forEach((raw, idx) => {
    const clean = String(raw || '').trim();
    if (!clean) return;
    const hit = cacheGet(`${from}:${to}:${clean}`);
    if (hit) out[idx] = hit;
    else todo.push({ idx, text: clean });
  });
  if (!todo.length) return out;

  const batches: typeof todo[] = [];
  let cur: typeof todo = [], curLen = 0;
  for (const item of todo) {
    const flat = item.text.replace(/\r?\n/g, ' ');
    if (cur.length >= 16 || curLen + flat.length > 1050) {
      batches.push(cur); cur = []; curLen = 0;
    }
    cur.push(item);
    curLen += flat.length + 12;
  }
  if (cur.length) batches.push(cur);

  for (const batch of batches) {
    const joined = batch.map((x, i) => `[[${i}]] ${x.text.replace(/\r?\n/g, ' ')}`).join('\n');
    try {
      const res = await callGtx(joined, from, to);
      const parsed = new Map<number, string>();
      for (const line of res.split(/\r?\n/)) {
        const m = line.trim().match(/^\[\[\s*(\d+)\s*\]\]\s*(.*)$/);
        if (m) parsed.set(Number(m[1]), m[2].trim());
      }
      if (parsed.size === batch.length) {
        batch.forEach((x, i) => {
          const val = parsed.get(i) || x.text;
          cacheSet(`${from}:${to}:${x.text}`, val);
          out[x.idx] = val;
        });
        continue;
      }
    } catch {}
    for (const x of batch) {
      out[x.idx] = await translateText(x.text, from, to);
    }
  }
  return out;
}

export async function fillBilingualPair(
  faRaw: unknown,
  enRaw: unknown,
  maxLen?: number,
): Promise<{ fa: string; en: string }> {
  const fa = typeof faRaw === 'string' ? faRaw.trim() : '';
  const en = typeof enRaw === 'string' ? enRaw.trim() : '';
  if (fa && !en) {
    const tr = await translateText(fa, 'fa', 'en', maxLen);
    return { fa: maxLen ? fa.slice(0, maxLen) : fa, en: tr || (maxLen ? fa.slice(0, maxLen) : fa) };
  }
  if (en && !fa) {
    const tr = await translateText(en, 'en', 'fa', maxLen);
    return { fa: tr || (maxLen ? en.slice(0, maxLen) : en), en: maxLen ? en.slice(0, maxLen) : en };
  }
  return {
    fa: maxLen ? fa.slice(0, maxLen) : fa,
    en: maxLen ? en.slice(0, maxLen) : en,
  };
}

export async function autoFillObjectPairs(
  obj: Record<string, any>,
  pairs: [string, string, number?][],
  partial = false,
): Promise<Record<string, any>> {
  const next = { ...(obj || {}) };
  for (const [kFa, kEn, maxLen] of pairs) {
    const hasFaKey = kFa in next;
    const hasEnKey = kEn in next;
    if (partial && !hasFaKey && !hasEnKey) continue;
    const fa = typeof next[kFa] === 'string' ? next[kFa].trim() : '';
    const en = typeof next[kEn] === 'string' ? next[kEn].trim() : '';
    if (fa && !en && (!partial || next[kEn] === '' || next[kEn] === undefined)) {
      next[kEn] = await translateText(fa, 'fa', 'en', maxLen);
    } else if (en && !fa && (!partial || next[kFa] === '' || next[kFa] === undefined)) {
      next[kFa] = await translateText(en, 'en', 'fa', maxLen);
    }
  }
  return next;
}

export function slugifyFromText(text: string, fallbackPrefix = 'item'): string {
  const s = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 96);
  if (s.length >= 3 && /^[a-z0-9]/.test(s)) return s;
  return `${fallbackPrefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function autoTranslateSchemaBilingual(raw: any): Promise<any> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const sc = JSON.parse(JSON.stringify(raw));

  const toEnRefs: { get: () => string; set: (v: string) => void }[] = [];
  const toFaRefs: { get: () => string; set: (v: string) => void }[] = [];

  const registerPair = (obj: any, faKey: string, enKey: string) => {
    if (!obj || typeof obj !== 'object') return;
    const fa = typeof obj[faKey] === 'string' ? obj[faKey].trim() : '';
    const en = typeof obj[enKey] === 'string' ? obj[enKey].trim() : '';
    if (fa && !en && hasPersian(fa)) toEnRefs.push({ get: () => fa, set: (v) => { obj[enKey] = v; } });
    else if (en && !fa) toFaRefs.push({ get: () => en, set: (v) => { obj[faKey] = v; } });
  };

  registerPair(sc, 'ageLabel_fa', 'ageLabel_en');
  for (const f of sc.forms || []) if (f && typeof f === 'object') registerPair(f, 'label', 'label_en');
  for (const a of sc.ageGroups || []) if (a && typeof a === 'object') registerPair(a, 'label', 'label_en');
  for (const l of sc.likert || []) if (l && typeof l === 'object') registerPair(l, 'label', 'label_en');
  for (const s of sc.subscales || []) {
    registerPair(s, 'name', 'name_en');
    registerPair(s, 'desc', 'desc_en');
    for (const lv of s.levels || []) {
      registerPair(lv, 'label', 'label_en');
      registerPair(lv, 'text', 'text_en');
    }
  }
  if (Array.isArray(sc.questions)) {
    for (const q of sc.questions) {
      registerPair(q, 'text_fa', 'text_en');
      for (const o of q.options || []) registerPair(o, 'label', 'label_en');
    }
  } else if (sc.questions && typeof sc.questions === 'object') {
    for (const groups of Object.values(sc.questions) as any[]) {
      for (const items of Object.values(groups || {}) as any[]) {
        for (const q of items || []) registerPair(q, 't', 't_en');
      }
    }
  }

  if (toEnRefs.length) {
    const tr = await translateBatch(toEnRefs.map((x) => x.get()), 'fa', 'en');
    toEnRefs.forEach((x, i) => x.set(tr[i]));
  }
  if (toFaRefs.length) {
    const tr = await translateBatch(toFaRefs.map((x) => x.get()), 'en', 'fa');
    toFaRefs.forEach((x, i) => x.set(tr[i]));
  }
  return sc;
}

export async function localizeAssessmentResultEn(result: any, schema?: any): Promise<any> {
  if (!result || typeof result !== 'object') return result;
  const out = JSON.parse(JSON.stringify(result));
  const refs: { text: string; set: (v: string) => void }[] = [];

  const collect = (val: any, set: (v: string) => void) => {
    if (typeof val === 'string' && hasPersian(val)) refs.push({ text: val, set });
  };

  if (out.total) {
    collect(out.total.label_fa, (v) => { out.total.label_en = v; });
    collect(out.total.level, (v) => { out.total.level_en = v; out.total.level = v; });
  }
  if (out.subscales && typeof out.subscales === 'object') {
    const subMap = new Map<string, any>((schema?.subscales || []).map((s: any) => [s.key, s]));
    for (const [k, v] of Object.entries(out.subscales) as any[]) {
      if (v && typeof v === 'object' && typeof v.level === 'string' && hasPersian(v.level)) {
        const sub = subMap.get(k);
        const matched = (sub?.levels || []).find((l: any) => l.label === v.level && l.label_en);
        if (matched?.label_en) { v.level_en = matched.label_en; v.level = matched.label_en; }
        else collect(v.level, (tr) => { v.level_en = tr; v.level = tr; });
      }
    }
  }
  if (Array.isArray(out.recommendations)) {
    out.recommendations.forEach((r: any, idx: number) => {
      if (typeof r === 'string') {
        collect(r, (tr) => { out.recommendations[idx] = tr; });
      } else if (r && Array.isArray(r.items)) {
        r.items.forEach((it: string, j: number) => collect(it, (tr) => { r.items[j] = tr; }));
      }
    });
  }
  const ex = out.extras;
  if (ex && typeof ex === 'object') {
    collect(ex.crisisAlert, (v) => { ex.crisisAlert = v; });
    collect(ex.specialAlert, (v) => { ex.specialAlert = v; });
    collect(ex.topTalent, (v) => { ex.topTalent = v; });
    collect(ex.topInterest, (v) => { ex.topInterest = v; });
    collect(ex.mbtiName, (v) => { ex.mbtiName = v; });
    if (ex.mbti?.info) {
      collect(ex.mbti.info.name, (v) => { ex.mbti.info.name = v; });
      collect(ex.mbti.info.desc, (v) => { ex.mbti.info.desc = v; });
    }
    if (ex.disc?.info) {
      collect(ex.disc.info.name, (v) => { ex.disc.info.name = v; });
      collect(ex.disc.info.traits, (v) => { ex.disc.info.traits = v; });
      collect(ex.disc.info.careers, (v) => { ex.disc.info.careers = v; });
    }
    if (ex.gardner) {
      if (Array.isArray(ex.gardner.top3)) ex.gardner.top3.forEach((x: string, i: number) => collect(x, (v) => { ex.gardner.top3[i] = v; }));
      if (Array.isArray(ex.gardner.sorted)) ex.gardner.sorted.forEach((g: any) => collect(g.key, (v) => { g.key = v; }));
    }
    if (ex.holland && Array.isArray(ex.holland.sorted)) {
      ex.holland.sorted.forEach((h: any) => collect(h.name, (v) => { h.name = v; }));
    }
    if (ex.couple) {
      collect(ex.couple.compatLabel, (v) => { ex.couple.compatLabel = v; });
      for (const c of ex.couple.needComparisons || []) collect(c.name, (v) => { c.name = v; });
    }
    if (Array.isArray(ex.domainRadar)) {
      for (const d of ex.domainRadar) collect(d.name, (v) => { d.name_en = v; d.name = v; });
    }
    if (Array.isArray(ex.careers)) {
      for (const c of ex.careers) {
        collect(c.name, (v) => { c.name = v; });
        if (Array.isArray(c.majors)) c.majors.forEach((m: string, i: number) => collect(m, (v) => { c.majors[i] = v; }));
        if (Array.isArray(c.jobs)) c.jobs.forEach((j: string, i: number) => collect(j, (v) => { c.jobs[i] = v; }));
      }
    }
  }

  if (refs.length) {
    const tr = await translateBatch(refs.map((r) => r.text), 'fa', 'en');
    refs.forEach((r, i) => r.set(tr[i]));
  }
  return out;
}

@Controller('api/v1/manager')
@UseGuards(ManagerGuard)
export class ManagerTranslateController {
  @Post('translate')
  async translateFields(@Body() body: { pairs?: Record<string, { fa?: string; en?: string }> }) {
    if (!body || typeof body.pairs !== 'object' || Array.isArray(body.pairs)) {
      throw new BadRequestException('pairs object required');
    }
    const entries = Object.entries(body.pairs).slice(0, 20);
    const result: Record<string, { fa: string; en: string }> = {};
    for (const [key, pair] of entries) {
      result[key] = await fillBilingualPair(pair?.fa, pair?.en);
    }
    return { pairs: result };
  }
}
