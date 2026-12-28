import { chromium as playwright } from 'playwright-core';

export interface UniversalHtmlParserDeps {
  chromiumRuntime: () => Promise<any>;
  extractAssessmentLocallyFromHtml: (rawHtml: string, filename: string) => any | null;
  enrichExtractedAssessmentWithLocalAi: (extracted: any, filename: string) => Promise<any>;
  callGeminiProxyJson: (systemPrompt: string, userPrompt: string, timeoutMs?: number) => Promise<any | null>;
  callOllamaJson: (systemPrompt: string, userPrompt: string, numPredict?: number, timeoutMs?: number) => Promise<any | null>;
}

let cachedChromPath: Promise<string> | null = null;
async function launchChromiumSafe(chromiumRuntime: () => Promise<any>): Promise<any | null> {
  try {
    const rawRt = await chromiumRuntime();
    const rt = typeof rawRt?.executablePath === 'function' ? rawRt : (rawRt?.default || rawRt);
    if (!cachedChromPath) {
      cachedChromPath = Promise.resolve()
        .then(() => (typeof rt?.executablePath === 'function' ? rt.executablePath() : rt?.executablePath))
        .then((p: string) => { if (!p) throw new Error('no chromium executablePath'); return p; })
        .catch((e: any) => { cachedChromPath = null; throw e; });
    }
    const execPath = await cachedChromPath;
    for (let i = 0; i < 4; i++) {
      try {
        return await playwright.launch({ executablePath: execPath, args: [...(rt.args || []), '--disable-gpu', '--no-sandbox'], headless: true });
      } catch (err: any) {
        if ((err?.code === 'ETXTBSY' || String(err?.message || '').includes('ETXTBSY')) && i < 3) {
          await new Promise((r) => setTimeout(r, 350 * (i + 1)));
          continue;
        }
        throw err;
      }
    }
    return null;
  } catch (err: any) {
    console.warn('[universal-html-parser] chromium failed:', err?.message || err);
    return null;
  }
}

const cleanText = (raw: unknown, max = 600) =>
  String(raw ?? '').replace(/<[^>]+>/g, ' ').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const slugKey = (raw: unknown, fb: string) =>
  String(raw ?? '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 36) || fb;

const normQKey = (t: string) =>
  String(t || '').replace(/^[۰-۹0-9]+[\.\-\)\s]+/, '').replace(/[\s\u200c.,،؛:?؟!*()«»"']+/g, '').toLowerCase();

export function cleanHtmlForUniversalAi(rawHtml: string) {
  const stripped = String(rawHtml || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/data:image\/[^"'\s)`]+/gi, '')
    .replace(/[A-Za-z0-9+/=]{240,}/g, '');

  const titleM = stripped.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || stripped.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = cleanText(titleM?.[1] || '', 180);

  const scripts: string[] = [];
  for (const m of stripped.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    const code = String(m[1] || '').replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (code) scripts.push(code);
  }
  const scriptsText = scripts.join('\n// --- NEXT SCRIPT ---\n').slice(0, 180000);

  const bodyText = stripped
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<input\b([^>]*)>/gi, (_m: string, a: string) => {
      const tp = (a.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] || 'text').toLowerCase();
      if (!['radio', 'checkbox', 'number', 'range'].includes(tp)) return ' ';
      const nm = a.match(/\bname\s*=\s*["']?([^"'\s>]+)/i)?.[1];
      const vl = a.match(/\bvalue\s*=\s*["']?([^"'\s>]+)/i)?.[1];
      const mx = a.match(/\bmax\s*=\s*["']?([^"'\s>]+)/i)?.[1];
      return ` [INPUT type=${tp}${nm ? ` name=${nm}` : ''}${vl ? ` val=${vl}` : ''}${mx ? ` max=${mx}` : ''}] `;
    })
    .replace(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi, (_m: string, a: string, txt: string) => {
      const vl = a.match(/\bvalue\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? '';
      const lb = cleanText(txt, 100);
      return lb ? ` [OPT val=${vl}: ${lb}] ` : ' ';
    })
    .replace(/<(h1|h2|h3|h4|legend|fieldset|section|tr|li|p|div|label|button)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 90000);

  const combined = [title ? `TITLE: ${title}` : '', bodyText ? `=== HTML ===\n${bodyText}` : '', scriptsText ? `=== SCRIPTS ===\n${scriptsText}` : ''].filter(Boolean).join('\n\n');
  return { title, bodyText, scriptsText, combined };
}

export function estimateQuestionCountInHtml(rawHtml: string): number {
  const cleaned = cleanHtmlForUniversalAi(rawHtml);
  const radios = new Set<string>();
  for (const m of rawHtml.matchAll(/<input\b[^>]*type\s*=\s*["']?radio["']?[^>]*name\s*=\s*["']([^"']+)["']/gi)) radios.add(m[1]);
  for (const m of rawHtml.matchAll(/<input\b[^>]*name\s*=\s*["']([^"']+)["'][^>]*type\s*=\s*["']?radio["']?/gi)) radios.add(m[1]);
  const numbered = new Set<string>();
  for (const line of cleaned.bodyText.split('\n')) {
    const t = line.trim();
    if (/^[۰-۹0-9]{1,3}[\.\-\)]\s+.{12,}/.test(t)) numbered.add(t.slice(0, 40));
  }
  let jsCnt = 0;
  if (cleaned.scriptsText.length > 100) {
    const seen = new Set<string>();
    for (const m of cleaned.scriptsText.matchAll(/(['"`])((?:\\.|[^\\])*?)\1/g)) {
      const s = m[2].trim();
      if (s.length < 18 || s.length > 360 || /[<>={};]|https?:|rgb\(|px\b|font-family|display:|padding:/i.test(s)) continue;
      if (s.split(/\s+/).length < 4) continue;
      if (/[\u0600-\u06FF]/.test(s) || /[?.]$/.test(s)) {
        const k = normQKey(s);
        if (k.length >= 12 && !seen.has(k)) { seen.add(k); jsCnt++; }
      }
    }
  }
  const estJs = jsCnt > 12 ? Math.floor(jsCnt * 0.62) : jsCnt;
  return Math.max(radios.size, numbered.size, estJs);
}

function mergeMultipleJsArraysFromWindow(winData: Record<string, any>) {
  const subscales: any[] = [], subKeys = new Set<string>(), questions: any[] = [], seenQ = new Set<string>();
  const scales: Record<string, any[]> = {};

  const ensureSub = (kRaw: string, nRaw: string, dir = 'direct') => {
    const key = slugKey(kRaw, `sec_${subscales.length + 1}`);
    if (!subKeys.has(key)) { subKeys.add(key); subscales.push({ key, name: cleanText(nRaw || key, 120), dir: dir === 'reverse' ? 'reverse' : 'direct' }); }
    return key;
  };

  const toOpts = (raw: any): any[] | null => {
    if (!Array.isArray(raw) || raw.length < 2 || raw.length > 12) return null;
    if (raw.every((x: any) => typeof x === 'string')) return raw.map((l: string, i: number) => ({ v: i, l: cleanText(l, 140) }));
    if (raw.every((x: any) => Array.isArray(x) && x.length >= 2 && typeof x[0] === 'string' && Number.isFinite(Number(x[1]))))
      return raw.map((x: any) => ({ v: Number(x[1]), l: cleanText(x[0], 180) }));
    if (raw.every((x: any) => x && typeof x === 'object' && !Array.isArray(x))) {
      const m = raw.map((x: any, i: number) => {
        const l = cleanText(x.label_fa || x.label || x.l || x.text || x.t || '', 180);
        const vr = x.value ?? x.v ?? x.score ?? x.pts ?? x.s;
        return l ? { v: Number.isFinite(Number(vr)) ? Number(vr) : i, l } : null;
      }).filter(Boolean);
      return m.length >= 2 ? m : null;
    }
    return null;
  };

  for (const [k, v] of Object.entries(winData)) {
    if (Array.isArray(v) && /scale|likert|opt|choice|ans|lbl/i.test(k)) { const o = toOpts(v); if (o) scales[slugKey(k, k)] = o; }
    else if (v && typeof v === 'object' && !Array.isArray(v) && /scale|likert|opt/i.test(k)) {
      for (const [sk, sv] of Object.entries(v)) { const o = toOpts(sv); if (o) scales[slugKey(sk, sk)] = o; }
    }
  }

  const addQ = (q: { id?: string; s: string; t: string; r?: boolean; o?: any[] | null; qType?: 'number'; maxVal?: number; form?: string; ageGroup?: string }) => {
    let text = cleanText(q.t, 600);
    if (text.length < 4) return;
    let rev = Boolean(q.r);
    if (text.endsWith('*') || text.startsWith('*')) { rev = true; text = text.replace(/^\*+|\*+$/g, '').trim(); }
    const nk = normQKey(text);
    if (nk.length < 3 || seenQ.has(nk)) return;
    seenQ.add(nk);
    questions.push({
      id: q.id || `q_${questions.length + 1}`, s: q.s, t: text, r: rev,
      ...(q.qType === 'number' ? { qType: 'number', maxVal: q.maxVal || 100 } : {}),
      ...(q.o && q.o.length >= 2 ? { o: q.o } : {}),
      ...(q.form ? { form: q.form } : {}), ...(q.ageGroup ? { ageGroup: q.ageGroup } : {}),
    });
  };

  const walk = (arr: any[], defSub: string, defOpts: any[] | null) => {
    for (const it of arr) {
      if (typeof it === 'string') { const tx = cleanText(it, 600); if (tx.length >= 10 && tx.split(/\s+/).length >= 3) addQ({ s: defSub, t: tx, o: defOpts }); continue; }
      if (Array.isArray(it) && it.length >= 2) {
        if (typeof it[0] === 'string' && typeof it[1] === 'string' && it[0].length <= 24 && it[1].length >= 10)
          addQ({ s: ensureSub(it[0], it[0]), t: it[1], r: it[2] === 1 || it[2] === true || it[2] === 'R', o: defOpts });
        else if (typeof it[0] === 'string' && it[0].length >= 10 && (typeof it[1] === 'boolean' || it[1] === 0 || it[1] === 1))
          addQ({ s: defSub, t: it[0], r: Boolean(it[1]), o: defOpts });
        continue;
      }
      if (it && typeof it === 'object') {
        const nested = it.questions || it.items || it.q || it.prompts;
        if (Array.isArray(nested) && nested.length >= 2) {
          const sk = ensureSub(String(it.key || it.id || it.code || `sec_${subscales.length + 1}`), String(it.name_fa || it.name || it.title_fa || it.title || it.t || it.label || it.id || 'بخش'), it.dir || it.direction);
          walk(nested, sk, toOpts(it.options || it.opts || it.likert || it.scale) || defOpts);
          continue;
        }
        const tx = cleanText(it.text_fa || it.text || it.t || it.q || it.prompt || it.stem || it.scenario || it.question || '', 600);
        if (tx.length < 4) continue;
        const rawS = it.subscale || it.s || it.dim || it.domain || it.trait || it.cat || it.factor;
        const sk = rawS ? ensureSub(String(rawS), String(it.subscaleName || rawS)) : defSub;
        const isNum = it.qType === 'number' || it.type === 'number' || it.inputType === 'number';
        let opts = toOpts(it.options || it.opts || it.o || it.choices || it.answers);
        const ks = it.k || it.keys || it.scores || it.weights;
        if (opts && Array.isArray(ks) && ks.length === opts.length) opts = opts.map((op: any, i: number) => ({ ...op, v: Number(ks[i]) || 0 }));
        addQ({
          id: it.id ? String(it.id) : undefined, s: sk, t: tx, r: Boolean(it.r || it.rev || it.reverse || it.reversed),
          o: isNum ? null : opts || defOpts,
          ...(isNum ? { qType: 'number', maxVal: Number(it.maxVal ?? it.max ?? 100) || 100 } : {}),
          ...(it.form || it.f ? { form: String(it.form || it.f) } : {}),
          ...(it.ageGroup || it.a ? { ageGroup: String(it.ageGroup || it.a) } : {}),
        });
      }
    }
  };

  for (const [k, v] of Object.entries(winData)) {
    if (/scale|likert|opt|choice|color|palette|level|rec|tip|advice|interp|grade|norm/i.test(k)) continue;
    if (!Array.isArray(v) || v.length < 2) continue;
    if (v.length <= 12 && v.every((x: any) => typeof x === 'string' && x.trim().length <= 50)) continue;
    const before = questions.length;
    const sub = ensureSub(k, k);
    walk(v, sub, null);
    if (questions.length === before && !questions.some((q) => q.s === sub)) {
      const idx = subscales.findIndex((s) => s.key === sub);
      if (idx >= 0) { subscales.splice(idx, 1); subKeys.delete(sub); }
    }
  }
  return { subscales, questions, scales };
}

async function extractViaChromiumUniversal(rawHtml: string, filename: string, deps: UniversalHtmlParserDeps): Promise<any | null> {
  const browser = await launchChromiumSafe(deps.chromiumRuntime);
  if (!browser) return null;
  try {
    const ctx = await browser.newContext({ javaScriptEnabled: true, offline: true });
    const page = await ctx.newPage();
    await page.route('**/*', (r: any) => r.abort());
    const exposed = String(rawHtml || '').replace(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, (m: string, code: string) =>
      m.replace(code, String(code || '').replace(/(^|[;\n\r])\s*(?:const|let)\s+([A-Za-z_$][A-Za-z0-9_$]*\s*=)/g, '$1 var $2')),
    );
    await page.setContent(exposed, { waitUntil: 'domcontentloaded', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(450);

    await page.evaluate(() => {
      if (document.querySelectorAll('input[type="radio"], select, .question, .q-card, .q-item').length >= 3) return;
      document.querySelectorAll('input[type="text"], input:not([type])').forEach((el) => {
        const inp = el as HTMLInputElement;
        if (!inp.value) { inp.value = 'آزمودنی'; inp.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      const btn = Array.from(document.querySelectorAll('button, a.btn, input[type="button"], input[type="submit"]'))
        .find((b) => /شروع|آغاز|ورود به آزمون|ادامه|start|begin/i.test((b.textContent || (b as HTMLInputElement).value || '').trim()));
      if (btn) (btn as HTMLElement).click();
    }).catch(() => {});
    await page.waitForTimeout(350);

    const snap: any = await page.evaluate(() => {
      const cloneVal = (val: any, d = 0): any => {
        if (d > 5 || val === null || val === undefined) return undefined;
        if (typeof val === 'string') return val.slice(0, 700);
        if (typeof val === 'number' || typeof val === 'boolean') return val;
        if (Array.isArray(val)) return val.slice(0, 400).map((x) => cloneVal(x, d + 1)).filter((x) => x !== undefined);
        if (typeof val === 'object') {
          const out: Record<string, any> = {}; let c = 0;
          for (const k of Object.keys(val)) {
            if (c++ > 60) break;
            if (/^(__|on|style|parent|owner|child|window|document)/i.test(k)) continue;
            const v = cloneVal(val[k], d + 1);
            if (v !== undefined) out[k] = v;
          }
          return out;
        }
        return undefined;
      };
      const title = (document.querySelector('h1')?.textContent || document.title || '').trim();
      const desc = (document.querySelector('header p, .subtitle, .desc, meta[name="description"]')?.textContent || '').trim();
      const winData: Record<string, any> = {};
      const defs = new Set(Object.getOwnPropertyNames(Object.getPrototypeOf(window)));
      for (const k of Object.keys(window)) {
        if (defs.has(k) || /^(webkit|chrome|caches|cookieStore|speechSynthesis|localStorage|sessionStorage|performance|navigation|navigator|location|history|screen|document|window|self|frames|top|parent|opener|crypto|indexedDB|visualViewport|clientInformation|customElements|styleMedia|trustedTypes)$/i.test(k)) continue;
        try {
          const v = (window as any)[k];
          if (Array.isArray(v) && v.length >= 2) winData[k] = cloneVal(v);
          else if (v && typeof v === 'object' && !v.nodeType && !(v instanceof Window)) {
            const ks = Object.keys(v);
            if (ks.length >= 2 && ks.length <= 60) winData[k] = cloneVal(v);
          }
        } catch {}
      }

      const domQs: any[] = [], seen = new Set<string>();
      const secOf = (el: Element) => {
        const s = el.closest('fieldset, section, .section, .part, .domain, .group');
        return (s?.querySelector('legend, h2, h3, h4, .sec-title, .section-title')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
      };

      const rMap = new Map<string, HTMLInputElement[]>();
      document.querySelectorAll('input[type="radio"]').forEach((el) => {
        const inp = el as HTMLInputElement;
        if (!inp.name) return;
        const arr = rMap.get(inp.name) || []; arr.push(inp); rMap.set(inp.name, arr);
      });
      rMap.forEach((inps) => {
        if (inps.length < 2) return;
        const box = inps[0].closest('fieldset, .question, .q-item, .q-card, .item, tr, li, div');
        if (!box) return;
        const cl = box.cloneNode(true) as HTMLElement;
        cl.querySelectorAll('input, label, button, select').forEach((n) => n.remove());
        const t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 6 || seen.has(t)) return;
        seen.add(t);
        const o = inps.map((inp, i) => {
          const l = inp.closest('label')?.textContent || (inp.id ? document.querySelector(`label[for="${inp.id}"]`)?.textContent : '') || inp.value || String(i);
          const nv = Number(inp.value);
          return { v: Number.isFinite(nv) ? nv : i, l: l.replace(/\s+/g, ' ').trim().slice(0, 120) };
        });
        domQs.push({ t: t.slice(0, 500), s: secOf(box) || undefined, o });
      });

      document.querySelectorAll('select').forEach((el) => {
        const sel = el as HTMLSelectElement;
        const opts = Array.from(sel.options).filter((o) => o.value !== '' && !/انتخاب کنید|select/i.test(o.textContent || ''));
        if (opts.length < 2 || opts.length > 10) return;
        const lbl = sel.closest('label') || (sel.id ? document.querySelector(`label[for="${sel.id}"]`) : null) || sel.parentElement;
        if (!lbl) return;
        const cl = lbl.cloneNode(true) as HTMLElement;
        cl.querySelectorAll('select, option, button').forEach((n) => n.remove());
        const t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 10 || /^(جنسیت|پایه|سن|مقطع|دوره|تحصیلات|gender|grade|age|stage)$/i.test(t) || seen.has(t)) return;
        seen.add(t);
        domQs.push({ t: t.slice(0, 500), s: secOf(sel) || undefined, o: opts.map((op, i) => ({ v: Number.isFinite(Number(op.value)) ? Number(op.value) : i, l: (op.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) })) });
      });

      document.querySelectorAll('input[type="number"], input[type="range"]').forEach((el) => {
        const inp = el as HTMLInputElement;
        const lbl = inp.closest('label, .q-item, .question, .field, .item, div');
        if (!lbl) return;
        const cl = lbl.cloneNode(true) as HTMLElement;
        cl.querySelectorAll('input, button, select').forEach((n) => n.remove());
        const t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 10 || /^(سن|کد|موبایل|تلفن|age|phone)$/i.test(t) || seen.has(t)) return;
        seen.add(t);
        const mx = Number(inp.max);
        domQs.push({ t: t.slice(0, 500), s: secOf(inp) || undefined, qType: 'number', maxVal: Number.isFinite(mx) && mx > 0 ? Math.round(mx) : 100 });
      });

      if (domQs.length < 3) {
        document.querySelectorAll('.question, .q-card, .q-item, [data-question], [role="radiogroup"]').forEach((card) => {
          const btns = Array.from(card.querySelectorAll('button, [data-val], [data-score], [role="radio"]'));
          if (btns.length < 2 || btns.length > 10) return;
          const cl = card.cloneNode(true) as HTMLElement;
          cl.querySelectorAll('button, [data-val], [data-score], [role="radio"]').forEach((n) => n.remove());
          const t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
          if (t.length < 8 || seen.has(t)) return;
          seen.add(t);
          domQs.push({ t: t.slice(0, 500), s: secOf(card) || undefined, o: btns.map((b, i) => {
            const dv = b.getAttribute('data-val') ?? b.getAttribute('data-score') ?? b.getAttribute('data-value');
            const nv = dv !== null && dv !== '' ? Number(dv) : NaN;
            return { v: Number.isFinite(nv) ? nv : i, l: (b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140) };
          }) });
        });
      }
      return { title, desc, winData, domQs };
    });

    const cands: any[] = [];
    const mw = mergeMultipleJsArraysFromWindow(snap?.winData || {});
    if (mw.questions.length >= 2) {
      cands.push({ title_fa: cleanText(snap?.title || filename.replace(/\.html?$/i, ''), 160), description_fa: cleanText(snap?.desc || '', 1200), category: 'clinical', forms: ['self'], ageGroups: ['all'], scales: mw.scales, subscales: mw.subscales.length ? mw.subscales : [{ key: 'general', name: 'شاخص کل', dir: 'direct' }], questions: mw.questions });
    }
    const wj = JSON.stringify(snap?.winData || {});
    if (wj.length > 80) {
      const loc = deps.extractAssessmentLocallyFromHtml(`<html><head><title>${cleanText(snap.title || filename, 180)}</title></head><body><h1>${cleanText(snap.title || '', 180)}</h1><script>var __RUNTIME_DATA__ = ${wj};</script></body></html>`, filename);
      if (loc && Array.isArray(loc.questions) && loc.questions.length >= 2) cands.push(loc);
    }
    if (Array.isArray(snap?.domQs) && snap.domQs.length >= 2) {
      const subMap = new Map<string, any>(), nameToKey = new Map<string, string>();
      const qs = snap.domQs.map((q: any, i: number) => {
        const sName = q.s || 'شاخص کل';
        let sk = nameToKey.get(sName);
        if (!sk) { sk = q.s ? slugKey(q.s, `sec_${subMap.size + 1}`) : 'general'; nameToKey.set(sName, sk); }
        if (!subMap.has(sk)) subMap.set(sk, { key: sk, name: sName, dir: 'direct' });
        return { id: `q_${i + 1}`, s: sk, t: q.t, r: false, ...(q.qType === 'number' ? { qType: 'number', maxVal: q.maxVal || 100 } : {}), ...(Array.isArray(q.o) && q.o.length >= 2 ? { o: q.o } : {}) };
      });
      cands.push({ title_fa: cleanText(snap?.title || filename.replace(/\.html?$/i, ''), 160), description_fa: cleanText(snap?.desc || '', 1200), category: 'clinical', forms: ['self'], ageGroups: ['all'], subscales: Array.from(subMap.values()), questions: qs });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => (b.questions?.length || 0) - (a.questions?.length || 0));
    return cands[0];
  } catch (err: any) {
    console.warn('[universal-html-parser] chromium inspect error:', err?.message || err);
    return null;
  } finally {
    await browser.close().catch(() => {});
  }
}

function splitWithOverlap(text: string, size = 14500, overlap = 650, maxChunks = 10): string[] {
  const src = String(text || '').trim();
  if (!src) return [];
  if (src.length <= size) return [src];
  const out: string[] = [];
  let pos = 0;
  while (pos < src.length && out.length < maxChunks) {
    let end = Math.min(src.length, pos + size);
    if (end < src.length) {
      const cut = Math.max(src.lastIndexOf('\n', end), src.lastIndexOf('},', end) + 2);
      if (cut > pos + Math.floor(size * 0.6)) end = cut;
    }
    const piece = src.slice(pos, end).trim();
    if (piece) out.push(piece);
    if (end >= src.length) break;
    pos = Math.max(pos + 1000, end - overlap);
  }
  return out;
}

function normalizeAiOut(res: any, filename: string) {
  const scales: Record<string, any[]> = res.scales && typeof res.scales === 'object' ? res.scales : {};
  const firstK = Object.keys(scales)[0];
  const likert = (Array.isArray(res.likert) && res.likert.length >= 2 ? res.likert : null) || (firstK && Array.isArray(scales[firstK]) ? scales[firstK] : null);
  const questions = (Array.isArray(res.questions) ? res.questions : []).map((q: any, i: number) => {
    if (typeof q === 'string') return { id: `q_${i + 1}`, s: 'general', t: cleanText(q, 600), r: false };
    const o: any = { ...q, id: q.id || `q_${i + 1}`, t: cleanText(q.t || q.text_fa || q.text || q.q || '', 600) };
    if (o.qType !== 'number' && !Array.isArray(o.o) && !Array.isArray(o.options) && typeof o.scale === 'string' && Array.isArray(scales[o.scale])) o.o = scales[o.scale];
    return o;
  });
  return {
    title_fa: cleanText(res.title_fa || filename.replace(/\.html?$/i, ''), 180) || 'آزمون جدید',
    title_en: cleanText(res.title_en || '', 180),
    description_fa: cleanText(res.description_fa || '', 1500),
    instructions_fa: cleanText(res.instructions_fa || 'لطفاً به تمامی گویه‌ها با دقت پاسخ دهید.', 2000),
    category: ['clinical', 'academic', 'child', 'personality', 'family'].includes(res.category) ? res.category : 'clinical',
    ageLabel_fa: cleanText(res.ageLabel_fa || 'عمومی', 80),
    forms: Array.isArray(res.forms) && res.forms.length ? res.forms : ['self'],
    ageGroups: Array.isArray(res.ageGroups) && res.ageGroups.length ? res.ageGroups : ['all'],
    ...(likert ? { likert } : {}), scales,
    subscales: Array.isArray(res.subscales) && res.subscales.length ? res.subscales : [{ key: 'general', name: 'شاخص کل', dir: 'direct' }],
    questions,
    ...(Array.isArray(res.recommendations) ? { recommendations: res.recommendations } : {}),
    ...(Array.isArray(res.defaultRecommendations) ? { defaultRecommendations: res.defaultRecommendations } : {}),
  };
}

async function extractViaUniversalAi(rawHtml: string, filename: string, estCount: number, deps: UniversalHtmlParserDeps): Promise<any | null> {
  const cleaned = cleanHtmlForUniversalAi(rawHtml);
  if (cleaned.combined.length < 40) return null;
  const callAi = async (sys: string, usr: string, ms = 60000) =>
    (await deps.callGeminiProxyJson(sys, usr, ms)) || (await deps.callOllamaJson(sys, usr, 3500, ms));

  const fullSys = `Precision psychological/academic assessment parser. Extract EVERY SINGLE question verbatim (never skip/summarize) into ONE valid JSON:
{"title_fa":"","title_en":"","description_fa":"","instructions_fa":"","category":"clinical|academic|child|personality|family","ageLabel_fa":"عمومی","forms":["self"],"ageGroups":["all"],"scales":{"s1":[{"v":0,"l":"هرگز"}]},"subscales":[{"key":"sub_1","name":"نام فارسی","dir":"direct"}],"questions":[{"id":"q1","form":"self","ageGroup":"all","s":"sub_1","t":"متن کامل سؤال","r":false,"scale":"s1"}],"recommendations":[{"subscale":"sub_1","op":">=","threshold":10,"items":["توصیه"]}],"defaultRecommendations":["توصیه"]}
Rules: put SJT/custom options per question in "o":[{"v":3,"l":"..."}] (duplicate scores like 0,0,1,3 allowed); numeric items use "qType":"number","maxVal":<num>; reverse items use "r":true.`;

  if (cleaned.combined.length <= 26000 && estCount <= 42) {
    const res = await callAi(fullSys, `Filename: ${cleanText(filename, 120)}\n\nSOURCE:\n${cleaned.combined}`, 65000);
    if (res && Array.isArray(res.questions) && res.questions.length >= 2) return normalizeAiOut(res, filename);
  }

  const bpSys = `Extract ONLY the assessment BLUEPRINT (no questions yet) as JSON: {"title_fa":"","title_en":"","description_fa":"","instructions_fa":"","category":"clinical|academic|child|personality|family","ageLabel_fa":"عمومی","forms":["self"],"ageGroups":["all"],"scales":{"name":[{"v":1,"l":"..."}]},"subscales":[{"key":"sub_1","name":"نام فارسی","dir":"direct"}],"recommendations":[],"defaultRecommendations":[]}`;
  const bpSrc = cleaned.combined.length <= 24000 ? cleaned.combined : cleaned.combined.slice(0, 15000) + '\n...\n' + cleaned.combined.slice(-9000);
  const bp = (await callAi(bpSys, `Filename: ${cleanText(filename, 120)}\n\nSOURCE:\n${bpSrc}`, 40000)) || {};

  const kSubs = Array.isArray(bp.subscales) ? bp.subscales.map((s: any) => `${s.key}:${s.name}`).join(', ') : 'none';
  const kScales = bp.scales && typeof bp.scales === 'object' ? JSON.stringify(bp.scales).slice(0, 2200) : '{}';
  const chSys = `Extract EVERY question in this chunk verbatim into JSON: {"subscales":[{"key":"k","name":"نام","dir":"direct"}],"scales":{},"questions":[{"s":"k","t":"متن کامل","r":false,"scale":"name","form":"self","ageGroup":"all"}]}. For SJT/custom options use "o":[{"v":3,"l":"..."}]; for numeric inputs use "qType":"number","maxVal":11.`;

  const chunks = splitWithOverlap(cleaned.combined, 14500, 650, 10);
  const results: any[] = new Array(chunks.length);
  let cur = 0;
  await Promise.all(Array.from({ length: Math.min(3, chunks.length) }, async () => {
    while (cur < chunks.length) {
      const i = cur++;
      results[i] = await callAi(chSys, `Chunk ${i + 1}/${chunks.length}\nSubscales: ${kSubs}\nScales: ${kScales}\n\nSOURCE:\n${chunks[i]}`, 55000);
    }
  }));

  const mergedScales: Record<string, any[]> = { ...(bp.scales && typeof bp.scales === 'object' ? bp.scales : {}) };
  const subMap = new Map<string, any>();
  for (const s of Array.isArray(bp.subscales) ? bp.subscales : []) {
    if (s && typeof s === 'object') { const k = slugKey(s.key || s.id || s.name, `sub_${subMap.size + 1}`); if (!subMap.has(k)) subMap.set(k, { key: k, name: cleanText(s.name || s.name_fa || k, 120), dir: s.dir === 'reverse' ? 'reverse' : 'direct' }); }
  }
  const seenQ = new Set<string>(), allQ: any[] = [];
  for (const cr of results) {
    if (!cr || typeof cr !== 'object') continue;
    if (cr.scales && typeof cr.scales === 'object') for (const [sk, sv] of Object.entries(cr.scales)) if (Array.isArray(sv) && sv.length >= 2 && !mergedScales[sk]) mergedScales[sk] = sv;
    for (const s of Array.isArray(cr.subscales) ? cr.subscales : []) {
      if (s && typeof s === 'object') { const k = slugKey(s.key || s.id || s.name, `sub_${subMap.size + 1}`); if (!subMap.has(k)) subMap.set(k, { key: k, name: cleanText(s.name || s.name_fa || k, 120), dir: s.dir === 'reverse' ? 'reverse' : 'direct' }); }
    }
    for (const q of Array.isArray(cr.questions) ? cr.questions : []) {
      const t = cleanText(typeof q === 'string' ? q : q?.t || q?.text_fa || q?.text || q?.q || '', 600);
      if (t.length < 4) continue;
      const nk = normQKey(t) + '|' + String(typeof q === 'object' ? q?.form || '' : '');
      if (seenQ.has(nk)) continue;
      seenQ.add(nk);
      const sk = slugKey(typeof q === 'object' ? q?.s || q?.subscale || 'general' : 'general', 'general');
      if (!subMap.has(sk)) subMap.set(sk, { key: sk, name: sk === 'general' ? 'شاخص کل' : sk, dir: 'direct' });
      const qObj: any = { id: `q_${allQ.length + 1}`, s: sk, t, r: Boolean(typeof q === 'object' && (q?.r || q?.reverse)) };
      if (q && typeof q === 'object') {
        if (q.form || q.f) qObj.form = String(q.form || q.f);
        if (q.ageGroup || q.a) qObj.ageGroup = String(q.ageGroup || q.a);
        if (q.qType === 'number' || q.type === 'number') { qObj.qType = 'number'; qObj.maxVal = Math.max(1, Math.min(100000, Math.round(Number(q.maxVal ?? q.max ?? 100) || 100))); }
        else if (Array.isArray(q.o) && q.o.length >= 2) qObj.o = q.o;
        else if (Array.isArray(q.options) && q.options.length >= 2) qObj.o = q.options;
        else if (typeof q.scale === 'string' && Array.isArray(mergedScales[q.scale])) qObj.o = mergedScales[q.scale];
      }
      allQ.push(qObj);
    }
  }
  return allQ.length >= 2 ? normalizeAiOut({ ...bp, scales: mergedScales, subscales: Array.from(subMap.values()), questions: allQ }, filename) : null;
}

const qualityScore = (c: any | null): number => {
  if (!c || !Array.isArray(c.questions) || c.questions.length < 2) return 0;
  const qn = c.questions.length;
  const subs = Array.isArray(c.subscales) ? c.subscales : [];
  const named = subs.filter((s: any) => s?.key && s.key !== 'general' && /[\u0600-\u06FF]/.test(String(s.name || ''))).length;
  const rich = c.questions.filter((q: any) => (Array.isArray(q.o) && q.o.length >= 2) || (Array.isArray(q.options) && q.options.length >= 2) || q.qType === 'number').length;
  return qn * 10 + named * 4 + Math.min(subs.length, 20) * 2 + (rich >= Math.floor(qn * 0.5) ? 15 : 0);
};

export async function extractAssessmentUniversally(rawHtml: string, filename: string, deps: UniversalHtmlParserDeps) {
  const estimatedCount = estimateQuestionCountInHtml(rawHtml);
  let localRes: any = null;
  try { localRes = deps.extractAssessmentLocallyFromHtml(rawHtml, filename); } catch {}
  const localCnt = Array.isArray(localRes?.questions) ? localRes.questions.length : 0;

  let chromRes: any = null;
  if (!localRes || localCnt < Math.max(12, Math.floor(estimatedCount * 0.9)) || /<script\b/i.test(rawHtml)) {
    chromRes = await extractViaChromiumUniversal(rawHtml, filename, deps);
  }
  const chromCnt = Array.isArray(chromRes?.questions) ? chromRes.questions.length : 0;

  let bestOff = localRes, offSrc: 'local' | 'chromium' = 'local';
  if (chromRes && (chromCnt > localCnt || (chromCnt === localCnt && qualityScore(chromRes) > qualityScore(localRes)))) {
    bestOff = chromRes; offSrc = 'chromium';
  }
  const bestOffCnt = Array.isArray(bestOff?.questions) ? bestOff.questions.length : 0;
  const offNamed = (bestOff?.subscales || []).filter((s: any) => s?.key && s.key !== 'general' && /[\u0600-\u06FF]/.test(String(s.name || ''))).length;
  const incomplete = !bestOff || bestOffCnt < 3 || (estimatedCount >= 6 && bestOffCnt < Math.floor(estimatedCount * 0.85)) || (bestOffCnt >= 15 && offNamed === 0 && /<script\b/i.test(rawHtml));

  let aiRes: any = null;
  if (incomplete) {
    try { aiRes = await extractViaUniversalAi(rawHtml, filename, estimatedCount, deps); } catch (e: any) { console.warn('[universal-html-parser] ai error:', e?.message || e); }
  }
  const aiCnt = Array.isArray(aiRes?.questions) ? aiRes.questions.length : 0;

  let chosen: any = null, extractor: 'local' | 'chromium' | 'ai' | 'hybrid' = offSrc;
  if (aiRes && bestOff) {
    if (aiCnt > bestOffCnt || (aiCnt >= Math.floor(bestOffCnt * 0.92) && qualityScore(aiRes) > qualityScore(bestOff))) { chosen = aiRes; extractor = 'ai'; }
    else { chosen = bestOff; extractor = 'hybrid'; }
  } else if (aiRes) { chosen = aiRes; extractor = 'ai'; }
  else if (bestOff) { chosen = bestOff; extractor = offSrc; }

  if (!chosen || !Array.isArray(chosen.questions) || chosen.questions.length < 1) throw new Error('ساختار سؤالات در این فایل HTML قابل تشخیص نبود.');
  if (extractor !== 'ai') { try { chosen = await deps.enrichExtractedAssessmentWithLocalAi(chosen, filename); } catch {} }
  return { extracted: chosen, extractor, estimatedCount };
}
