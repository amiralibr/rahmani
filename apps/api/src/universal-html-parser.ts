import { chromium as playwright } from 'playwright-core';
import vm from 'node:vm';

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
    .replace(/<(h1|h2|h3|h4|legend|fieldset|section|tr|li|p|div|label|button|th|td)\b[^>]*>/gi, '\n')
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
  if (cleaned.scriptsText.length > 80) {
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
  const estJs = jsCnt > 14 ? Math.floor(jsCnt * 0.6) : jsCnt;
  return Math.max(radios.size, numbered.size, estJs);
}

// Balanced JS literal scanner (respects strings, template strings, comments)
function scanBalancedEnd(src: string, openIdx: number): number {
  const open = src[openIdx], close = open === '[' ? ']' : '}';
  let depth = 0, str: string | null = null, esc = false, lc = false, bc = false;
  for (let i = openIdx; i < src.length; i++) {
    const c = src[i], n = src[i + 1] || '';
    if (lc) { if (c === '\n') lc = false; continue; }
    if (bc) { if (c === '*' && n === '/') { bc = false; i++; } continue; }
    if (str) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === str) str = null;
      continue;
    }
    if (c === '/' && n === '/') { lc = true; i++; continue; }
    if (c === '/' && n === '*') { bc = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { str = c; continue; }
    if (c === open) depth++;
    else if (c === close) { depth--; if (depth === 0) return i; }
  }
  return -1;
}

// Stage 1: Deep AST/Lexer + Isolated Node VM data extractor (works even inside IIFE / closures!)
function extractDataObjectsViaVm(rawHtml: string): Record<string, any> {
  const out: Record<string, any> = {};
  const ctxObj: Record<string, any> = Object.create(null);
  const vmCtx = vm.createContext(ctxObj);
  const scripts: string[] = [];
  for (const m of String(rawHtml || '').matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (m[1] && m[1].trim().length > 20) scripts.push(m[1]);
  }
  const fullCode = scripts.join('\n;\n');
  if (!fullCode) return out;

  // Find every `const/let/var NAME = [...]` or `NAME = {...}` at ANY nesting level (including inside IIFEs!)
  const declRe = /(?:^|[\n\r;{(])\s*(?:(?:const|let|var)\s+|window\.|self\.)([A-Za-z_$][A-Za-z0-9_$]{1,40})\s*=\s*([\[{])/g;
  const candidates: Array<{ name: string; expr: string; start: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = declRe.exec(fullCode)) !== null) {
    const name = m[1];
    const openIdx = m.index + m[0].length - 1;
    const endIdx = scanBalancedEnd(fullCode, openIdx);
    if (endIdx <= openIdx) continue;
    const expr = fullCode.slice(openIdx, endIdx + 1);
    if (expr.length < 15 || expr.length > 220000) continue;
    // Skip literals containing DOM calls or function definitions with side effects
    if (/\b(document|window|fetch|XMLHttpRequest|localStorage|eval|Function|require|process|import)\b/.test(expr)) continue;
    candidates.push({ name, expr, start: openIdx });
    if (candidates.length >= 120) break;
  }

  // Evaluate in declaration order so later arrays can reference earlier constants (e.g. SCALE_5)
  for (const c of candidates) {
    try {
      const val = vm.runInContext(`(${c.expr})`, vmCtx, { timeout: 180 });
      if (val && typeof val === 'object') {
        const key = out[c.name] === undefined ? c.name : `${c.name}_${candidates.indexOf(c)}`;
        ctxObj[c.name] = val;
        // Clone safely via JSON roundtrip
        try { out[key] = JSON.parse(JSON.stringify(val)); } catch {}
      }
    } catch {}
  }
  return out;
}

function mergeMultipleJsArraysFromData(dataMap: Record<string, any>) {
  const subscales: any[] = [], subKeys = new Set<string>(), questions: any[] = [], seenQ = new Set<string>();
  const scales: Record<string, any[]> = {}, subNameMap: Record<string, { name: string; dir?: string; rec?: string }> = {};

  const toOpts = (raw: any): any[] | null => {
    if (!Array.isArray(raw) || raw.length < 2 || raw.length > 12) return null;
    if (raw.every((x: any) => typeof x === 'string' && x.trim().length >= 1 && x.trim().length <= 160)) {
      return raw.map((l: string, i: number) => ({ v: i, l: cleanText(l, 160) }));
    }
    if (raw.every((x: any) => Array.isArray(x) && x.length >= 2 && typeof x[0] === 'string' && Number.isFinite(Number(x[1])))) {
      return raw.map((x: any) => ({ v: Number(x[1]), l: cleanText(x[0], 180) }));
    }
    if (raw.every((x: any) => x && typeof x === 'object' && !Array.isArray(x))) {
      const m = raw.map((x: any, i: number) => {
        const l = cleanText(x.label_fa || x.label || x.l || x.text || x.t || x.name || '', 180);
        const vr = x.value ?? x.v ?? x.score ?? x.pts ?? x.s ?? x.p;
        return l ? { v: Number.isFinite(Number(vr)) ? Number(vr) : i, l } : null;
      }).filter(Boolean);
      return m.length >= 2 ? m : null;
    }
    return null;
  };

  // Pass 0: harvest subscale label dictionaries (e.g. DIMS={anx:'اضطراب',...} or SUBSCALES={anx:{name:'اضطراب',dir:'reverse'}})
  for (const [k, v] of Object.entries(dataMap)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (/scale|likert|opt|choice|ans|lbl/i.test(k)) {
        for (const [sk, sv] of Object.entries(v)) { const o = toOpts(sv); if (o) scales[slugKey(sk, sk)] = o; }
      }
      if (/dim|sub|domain|trait|factor|cat|meta|info|name|title|label|rec|sec/i.test(k)) {
        for (const [dk, dv] of Object.entries(v)) {
          const sk = slugKey(dk, '');
          if (!sk) continue;
          if (typeof dv === 'string' && dv.trim().length >= 2 && dv.trim().length <= 120) {
            subNameMap[sk] = { ...(subNameMap[sk] || {}), name: cleanText(dv, 120) };
          } else if (dv && typeof dv === 'object' && !Array.isArray(dv)) {
            const nm = cleanText((dv as any).name_fa || (dv as any).name || (dv as any).title_fa || (dv as any).title || (dv as any).label || (dv as any).short || '', 120);
            if (nm) subNameMap[sk] = { name: nm, dir: (dv as any).dir || (dv as any).direction, rec: cleanText((dv as any).rec || (dv as any).advice || '', 500) };
          }
        }
      }
    } else if (Array.isArray(v) && /scale|likert|opt|choice|ans|lbl/i.test(k)) {
      const o = toOpts(v);
      if (o) scales[slugKey(k, k)] = o;
    }
  }

  const ensureSub = (kRaw: string, nRaw: string, dir = 'direct') => {
    const key = slugKey(kRaw, `sec_${subscales.length + 1}`);
    const known = subNameMap[key];
    const resolvedName = cleanText(known?.name || nRaw || key, 120);
    if (!subKeys.has(key)) {
      subKeys.add(key);
      subscales.push({ key, name: resolvedName, dir: (known?.dir || dir) === 'reverse' ? 'reverse' : 'direct' });
    } else if (/[\u0600-\u06FF]/.test(resolvedName)) {
      const ex = subscales.find((s) => s.key === key);
      if (ex && !/[\u0600-\u06FF]/.test(ex.name)) ex.name = resolvedName;
    }
    return key;
  };

  const addQ = (q: { id?: string; s: string; t: string; r?: boolean; o?: any[] | null; qType?: 'number'; maxVal?: number; form?: string; ageGroup?: string }) => {
    let text = cleanText(q.t, 600);
    if (text.length < 4) return;
    let rev = Boolean(q.r);
    if (text.endsWith('*') || text.startsWith('*')) { rev = true; text = text.replace(/^\*+|\*+$/g, '').trim(); }
    const nk = normQKey(text) + '|' + String(q.form || '') + '|' + String(q.ageGroup || '');
    if (nk.length < 4 || seenQ.has(nk)) return;
    seenQ.add(nk);
    questions.push({
      id: q.id || `q_${questions.length + 1}`, s: q.s, t: text, r: rev,
      ...(q.qType === 'number' ? { qType: 'number', maxVal: q.maxVal || 100 } : {}),
      ...(q.o && q.o.length >= 2 ? { o: q.o } : {}),
      ...(q.form ? { form: q.form } : {}), ...(q.ageGroup ? { ageGroup: q.ageGroup } : {}),
    });
  };

  const firstScale = Object.values(scales)[0] || null;

  const walk = (arr: any[], defSub: string, defOpts: any[] | null, defForm?: string, defAge?: string) => {
    for (const it of arr) {
      if (typeof it === 'string') {
        const tx = cleanText(it, 600);
        if (tx.length >= 10 && tx.split(/\s+/).length >= 3) addQ({ s: defSub, t: tx, o: defOpts, form: defForm, ageGroup: defAge });
        continue;
      }
      if (Array.isArray(it) && it.length >= 2) {
        if (typeof it[0] === 'string' && typeof it[1] === 'string' && it[0].length <= 28 && it[1].length >= 10) {
          addQ({ s: ensureSub(it[0], it[0]), t: it[1], r: it[2] === 1 || it[2] === true || it[2] === 'R' || it[2] === 'r', o: defOpts, form: defForm, ageGroup: defAge });
        } else if (typeof it[0] === 'string' && it[0].length >= 10 && (typeof it[1] === 'boolean' || it[1] === 0 || it[1] === 1)) {
          addQ({ s: defSub, t: it[0], r: Boolean(it[1]), o: defOpts, form: defForm, ageGroup: defAge });
        } else if (typeof it[0] === 'number' && typeof it[1] === 'string' && it[1].length >= 10) {
          const sk = typeof it[2] === 'string' ? ensureSub(it[2], it[2]) : defSub;
          addQ({ id: `q_${it[0]}`, s: sk, t: it[1], r: it[3] === 1 || it[3] === true, o: defOpts, form: defForm, ageGroup: defAge });
        }
        continue;
      }
      if (it && typeof it === 'object') {
        const nested = it.questions || it.items || it.q || it.prompts || it.list;
        if (Array.isArray(nested) && nested.length >= 2) {
          const sk = ensureSub(String(it.key || it.id || it.code || `sec_${subscales.length + 1}`), String(it.name_fa || it.name || it.title_fa || it.title || it.t || it.label || it.id || 'بخش'), it.dir || it.direction);
          const scOpts = toOpts(it.options || it.opts || it.likert || it.scale) || (typeof it.scale === 'string' ? scales[slugKey(it.scale, '')] : null) || defOpts;
          walk(nested, sk, scOpts, it.form || defForm, it.ageGroup || defAge);
          continue;
        }
        const tx = cleanText(it.text_fa || it.text || it.t || it.q || it.prompt || it.stem || it.scenario || it.question || '', 600);
        if (tx.length < 4) continue;
        const rawS = it.subscale || it.s || it.dim || it.domain || it.trait || it.cat || it.factor || it.d;
        const sk = rawS ? ensureSub(String(rawS), String(it.subscaleName || rawS)) : defSub;
        const isNum = it.qType === 'number' || it.type === 'number' || it.inputType === 'number';
        let opts = toOpts(it.options || it.opts || it.o || it.choices || it.answers) || (typeof it.scale === 'string' ? scales[slugKey(it.scale, '')] : null);
        const ks = it.k || it.keys || it.scores || it.weights;
        if (opts && Array.isArray(ks) && ks.length === opts.length) opts = opts.map((op: any, i: number) => ({ ...op, v: Number(ks[i]) || 0 }));
        addQ({
          id: it.id ? String(it.id) : undefined, s: sk, t: tx, r: Boolean(it.r || it.rev || it.reverse || it.reversed),
          o: isNum ? null : opts || defOpts || firstScale,
          ...(isNum ? { qType: 'number', maxVal: Number(it.maxVal ?? it.max ?? 100) || 100 } : {}),
          form: it.form || it.f ? String(it.form || it.f) : defForm,
          ageGroup: it.ageGroup || it.a ? String(it.ageGroup || it.a) : defAge,
        });
      }
    }
  };

  for (const [k, v] of Object.entries(dataMap)) {
    if (/scale|likert|opt|choice|color|palette|level|rec|tip|advice|interp|grade|norm|faq|menu|nav/i.test(k)) continue;
    if (Array.isArray(v) && v.length >= 2) {
      if (v.length <= 12 && v.every((x: any) => typeof x === 'string' && x.trim().length <= 50)) continue;
      const before = questions.length;
      const sub = ensureSub(k, k);
      walk(v, sub, null);
      if (questions.length === before && !questions.some((q) => q.s === sub)) {
        const idx = subscales.findIndex((s) => s.key === sub);
        if (idx >= 0) { subscales.splice(idx, 1); subKeys.delete(sub); }
      }
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      // Multi-form object map e.g. { parent: [...], teacher: [...] } or { self: { items: [...] } }
      for (const [subK, subV] of Object.entries(v)) {
        const isFormKey = /^(self|parent|teacher|student|couple|partner|child|adult)$/i.test(subK);
        if (Array.isArray(subV) && subV.length >= 2) {
          const before = questions.length;
          const sKey = isFormKey ? ensureSub('general', 'شاخص کل') : ensureSub(subK, subK);
          walk(subV, sKey, null, isFormKey ? subK.toLowerCase() : undefined);
          if (questions.length === before && !questions.some((q) => q.s === sKey)) {
            const idx = subscales.findIndex((s) => s.key === sKey);
            if (idx >= 0) { subscales.splice(idx, 1); subKeys.delete(sKey); }
          }
        }
      }
    }
  }
  const forms = Array.from(new Set(questions.map((q) => q.form).filter(Boolean)));
  const ageGroups = Array.from(new Set(questions.map((q) => q.ageGroup).filter(Boolean)));
  return { subscales, questions, scales, forms: forms.length ? forms : ['self'], ageGroups: ageGroups.length ? ageGroups : ['all'] };
}

// Stage 2: Interactive Chromium Extractor (Table Matrices + Stepped Wizards + Multi-Form + Window)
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

    // Click Start button if landing screen hides questions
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

    const scrapeDomStep = () => page.evaluate(() => {
      const domQs: any[] = [], seen = new Set<string>();
      const secOf = (el: Element) => {
        const s = el.closest('fieldset, section, .section, .part, .domain, .group');
        return (s?.querySelector('legend, h2, h3, h4, .sec-title, .section-title')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
      };

      // A. Likert Matrix Tables (<th> scale headers + <tr> radio rows)
      document.querySelectorAll('table').forEach((tbl) => {
        const ths = Array.from(tbl.querySelectorAll('thead th, tr:first-child th')).map((th) => (th.textContent || '').replace(/\s+/g, ' ').trim());
        const rows = Array.from(tbl.querySelectorAll('tbody tr, tr')).filter((tr) => tr.querySelectorAll('input[type="radio"]').length >= 2);
        if (!rows.length) return;
        const firstRadios = rows[0].querySelectorAll('input[type="radio"]').length;
        const scaleHeaders = ths.length >= firstRadios ? ths.slice(ths.length - firstRadios) : [];
        rows.forEach((tr) => {
          const radios = Array.from(tr.querySelectorAll('input[type="radio"]')) as HTMLInputElement[];
          const textCells = Array.from(tr.querySelectorAll('td, th')).filter((c) => !c.querySelector('input[type="radio"]'));
          const t = textCells.map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter((x) => x.length >= 6).join(' ').slice(0, 500);
          if (t.length < 6 || seen.has(t)) return;
          seen.add(t);
          const o = radios.map((inp, i) => {
            const nv = Number(inp.value);
            const l = (scaleHeaders[i] || inp.title || inp.getAttribute('aria-label') || inp.value || String(i)).slice(0, 120);
            return { v: Number.isFinite(nv) ? nv : i, l };
          });
          domQs.push({ t, s: secOf(tbl) || undefined, o });
        });
      });

      // B. Standard Radio groups
      const rMap = new Map<string, HTMLInputElement[]>();
      document.querySelectorAll('input[type="radio"]').forEach((el) => {
        const inp = el as HTMLInputElement;
        if (!inp.name || inp.closest('table')) return;
        const arr = rMap.get(inp.name) || []; arr.push(inp); rMap.set(inp.name, arr);
      });
      rMap.forEach((inps) => {
        if (inps.length < 2) return;
        const box = inps[0].closest('fieldset, .question, .q-item, .q-card, .item, li, div');
        if (!box) return;
        const cl = box.cloneNode(true) as HTMLElement;
        cl.querySelectorAll('input, label, button, select').forEach((n) => n.remove());
        const t = (cl.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length < 6 || seen.has(t)) return;
        seen.add(t);
        const o = inps.map((inp, i) => {
          const l = inp.closest('label')?.textContent || (inp.id ? document.querySelector(`label[for="${inp.id}"]`)?.textContent : '') || inp.value || String(i);
          const nv = Number(inp.value);
          return { v: Number.isFinite(nv) ? nv : i, l: l.replace(/\s+/g, ' ').trim().slice(0, 140) };
        });
        domQs.push({ t: t.slice(0, 500), s: secOf(box) || undefined, o });
      });

      // C. Select dropdowns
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

      // D. Numeric / Range inputs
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

      // E. Button / Choice cards (including single-question wizard cards)
      if (domQs.length < 3) {
        document.querySelectorAll('.question, .q-card, .q-item, .step, .quiz-card, [data-question], [role="radiogroup"]').forEach((card) => {
          const style = getComputedStyle(card);
          if (style.display === 'none' || style.visibility === 'hidden') return;
          const btns = Array.from(card.querySelectorAll('button:not([data-nav]):not(.next):not(.prev), [data-val], [data-score], [role="radio"]'))
            .filter((b) => !/^(بعدی|قبلی|شروع|ثبت|نتیجه|پایان|next|prev|submit|finish)$/i.test((b.textContent || '').trim()));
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
      return domQs;
    });

    const titleDesc: any = await page.evaluate(() => ({
      title: (document.querySelector('h1')?.textContent || document.title || '').trim(),
      desc: (document.querySelector('header p, .subtitle, .desc, meta[name="description"]')?.textContent || '').trim(),
    }));

    // Collect window runtime data
    const winData: Record<string, any> = await page.evaluate(() => {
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
      const wd: Record<string, any> = {};
      const defs = new Set(Object.getOwnPropertyNames(Object.getPrototypeOf(window)));
      for (const k of Object.keys(window)) {
        if (defs.has(k) || /^(webkit|chrome|caches|cookieStore|speechSynthesis|localStorage|sessionStorage|performance|navigation|navigator|location|history|screen|document|window|self|frames|top|parent|opener|crypto|indexedDB|visualViewport|clientInformation|customElements|styleMedia|trustedTypes)$/i.test(k)) continue;
        try {
          const v = (window as any)[k];
          if (Array.isArray(v) && v.length >= 2) wd[k] = cloneVal(v);
          else if (v && typeof v === 'object' && !v.nodeType && !(v instanceof Window)) {
            const ks = Object.keys(v);
            if (ks.length >= 2 && ks.length <= 60) wd[k] = cloneVal(v);
          }
        } catch {}
      }
      return wd;
    });

    // Collect DOM questions + walk multi-step wizard if 1..4 visible questions and a Next/option click advances
    const allDomQs: any[] = [];
    const domSeen = new Set<string>();
    const pushStep = (stepQs: any[]) => {
      let added = 0;
      for (const q of stepQs) {
        const k = normQKey(q.t);
        if (k.length >= 4 && !domSeen.has(k)) { domSeen.add(k); allDomQs.push(q); added++; }
      }
      return added;
    };

    const initialStep = await scrapeDomStep();
    pushStep(initialStep);

    if (initialStep.length >= 1 && initialStep.length <= 4) {
      for (let step = 0; step < 120; step++) {
        const advanced = await page.evaluate(() => {
          // Pick an option on current visible step
          const r = document.querySelector('input[type="radio"]:not(:checked)') as HTMLInputElement | null;
          if (r) { r.click(); }
          else {
            const optBtn = Array.from(document.querySelectorAll('.question button, .q-card button, .q-item button, [data-val], [data-score]'))
              .find((b) => {
                const st = getComputedStyle(b);
                return st.display !== 'none' && !/^(بعدی|قبلی|شروع|ثبت|نتیجه|پایان|next|prev|submit|finish)$/i.test((b.textContent || '').trim());
              }) as HTMLElement | undefined;
            if (optBtn) optBtn.click();
          }
          const nextBtn = Array.from(document.querySelectorAll('button, input[type="button"], a.btn'))
            .find((b) => {
              const st = getComputedStyle(b);
              const txt = (b.textContent || (b as HTMLInputElement).value || '').trim();
              return st.display !== 'none' && !(b as HTMLButtonElement).disabled && /^(بعدی|سؤال بعدی|سوال بعدی|ادامه|مرحله بعد|next|continue)$/i.test(txt);
            }) as HTMLElement | undefined;
          if (nextBtn) { nextBtn.click(); return true; }
          return true;
        }).catch(() => false);
        if (!advanced) break;
        await page.waitForTimeout(90);
        const added = pushStep(await scrapeDomStep());
        if (added === 0) break;
      }
    }

    const cands: any[] = [];
    const mw = mergeMultipleJsArraysFromData(winData);
    if (mw.questions.length >= 2) {
      cands.push({ title_fa: cleanText(titleDesc?.title || filename.replace(/\.html?$/i, ''), 160), description_fa: cleanText(titleDesc?.desc || '', 1200), category: 'clinical', forms: mw.forms, ageGroups: mw.ageGroups, scales: mw.scales, subscales: mw.subscales.length ? mw.subscales : [{ key: 'general', name: 'شاخص کل', dir: 'direct' }], questions: mw.questions });
    }
    const wj = JSON.stringify(winData || {});
    if (wj.length > 80) {
      const loc = deps.extractAssessmentLocallyFromHtml(`<html><head><title>${cleanText(titleDesc.title || filename, 180)}</title></head><body><h1>${cleanText(titleDesc.title || '', 180)}</h1><script>var __RUNTIME_DATA__ = ${wj};</script></body></html>`, filename);
      if (loc && Array.isArray(loc.questions) && loc.questions.length >= 2) cands.push(loc);
    }
    if (allDomQs.length >= 2) {
      const subMap = new Map<string, any>(), nameToKey = new Map<string, string>();
      const qs = allDomQs.map((q: any, i: number) => {
        const sName = q.s || 'شاخص کل';
        let sk = nameToKey.get(sName);
        if (!sk) { sk = q.s ? slugKey(q.s, `sec_${subMap.size + 1}`) : 'general'; nameToKey.set(sName, sk); }
        if (!subMap.has(sk)) subMap.set(sk, { key: sk, name: sName, dir: 'direct' });
        return { id: `q_${i + 1}`, s: sk, t: q.t, r: false, ...(q.qType === 'number' ? { qType: 'number', maxVal: q.maxVal || 100 } : {}), ...(Array.isArray(q.o) && q.o.length >= 2 ? { o: q.o } : {}) };
      });
      cands.push({ title_fa: cleanText(titleDesc?.title || filename.replace(/\.html?$/i, ''), 160), description_fa: cleanText(titleDesc?.desc || '', 1200), category: 'clinical', forms: ['self'], ageGroups: ['all'], subscales: Array.from(subMap.values()), questions: qs });
    }
    if (!cands.length) return null;
    cands.sort((a, b) => qualityScore(b) - qualityScore(a));
    return cands[0];
  } catch (err: any) {
    console.warn('[universal-html-parser] chromium inspect error:', err?.message || err);
    return null;
  } finally {
    await browser.close().catch(() => {});
  }
}

function splitWithOverlap(text: string, size = 14500, overlap = 700, maxChunks = 12): string[] {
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
Rules: SJT/custom options per question in "o":[{"v":3,"l":"..."}] (duplicate scores like 0,0,1,3 allowed); numeric items use "qType":"number","maxVal":<num>; reverse items use "r":true.`;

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

  const chunks = splitWithOverlap(cleaned.combined, 14500, 700, 12);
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
  const formsBonus = Array.isArray(c.forms) && c.forms.length > 1 ? 12 : 0;
  return qn * 10 + named * 5 + Math.min(subs.length, 24) * 2 + (rich >= Math.floor(qn * 0.5) ? 15 : 0) + formsBonus;
};

export async function extractAssessmentUniversally(rawHtml: string, filename: string, deps: UniversalHtmlParserDeps) {
  const estimatedCount = estimateQuestionCountInHtml(rawHtml);
  const cleaned = cleanHtmlForUniversalAi(rawHtml);

  // Layer 1: Static regex parser
  let localRes: any = null;
  try { localRes = deps.extractAssessmentLocallyFromHtml(rawHtml, filename); } catch {}

  // Layer 2: Deep Lexer + Isolated Node VM (captures arrays/objects even inside IIFEs!)
  let vmRes: any = null;
  try {
    const vmData = extractDataObjectsViaVm(rawHtml);
    const mv = mergeMultipleJsArraysFromData(vmData);
    if (mv.questions.length >= 2) {
      vmRes = {
        title_fa: cleanText(cleaned.title || filename.replace(/\.html?$/i, ''), 160),
        description_fa: '',
        category: 'clinical',
        forms: mv.forms,
        ageGroups: mv.ageGroups,
        scales: mv.scales,
        subscales: mv.subscales.length ? mv.subscales : [{ key: 'general', name: 'شاخص کل', dir: 'direct' }],
        questions: mv.questions,
      };
    }
  } catch (e: any) { console.warn('[universal-html-parser] vm error:', e?.message || e); }

  // Layer 3: Interactive Chromium (Table matrices + Multi-step Wizards + DOM + Window)
  let chromRes: any = null;
  const preBestCnt = Math.max(localRes?.questions?.length || 0, vmRes?.questions?.length || 0);
  if (preBestCnt < Math.max(15, Math.floor(estimatedCount * 0.92)) || /<table|<select|<form|<input/i.test(rawHtml)) {
    chromRes = await extractViaChromiumUniversal(rawHtml, filename, deps);
  }

  const offlinePool: Array<{ res: any; src: 'local' | 'vm' | 'chromium' }> = [];
  if (localRes?.questions?.length >= 2) offlinePool.push({ res: localRes, src: 'local' });
  if (vmRes?.questions?.length >= 2) offlinePool.push({ res: vmRes, src: 'vm' });
  if (chromRes?.questions?.length >= 2) offlinePool.push({ res: chromRes, src: 'chromium' });
  offlinePool.sort((a, b) => qualityScore(b.res) - qualityScore(a.res));

  const bestOff = offlinePool[0]?.res || null;
  const offSrc: 'local' | 'vm' | 'chromium' = offlinePool[0]?.src || 'local';
  const bestOffCnt = bestOff?.questions?.length || 0;
  const offNamed = (bestOff?.subscales || []).filter((s: any) => s?.key && s.key !== 'general' && /[\u0600-\u06FF]/.test(String(s.name || ''))).length;

  // Layer 4: Universal AI (runs if offline looks incomplete or lacks Persian subscale names)
  const incomplete = !bestOff || bestOffCnt < 3 || (estimatedCount >= 6 && bestOffCnt < Math.floor(estimatedCount * 0.85)) || (bestOffCnt >= 15 && offNamed === 0 && /<script\b/i.test(rawHtml));
  let aiRes: any = null;
  if (incomplete) {
    try { aiRes = await extractViaUniversalAi(rawHtml, filename, estimatedCount, deps); }
    catch (e: any) { console.warn('[universal-html-parser] ai error:', e?.message || e); }
  }
  const aiCnt = aiRes?.questions?.length || 0;

  let chosen: any = null;
  let extractor: 'local' | 'vm' | 'chromium' | 'ai' | 'hybrid' = offSrc;
  if (aiRes && bestOff) {
    if (aiCnt > bestOffCnt || (aiCnt >= Math.floor(bestOffCnt * 0.92) && qualityScore(aiRes) > qualityScore(bestOff))) {
      chosen = aiRes; extractor = 'ai';
    } else {
      // Smart merge: keep complete verbatim offline questions + borrow richer Persian metadata from AI
      const aiSubNames = new Map<string, string>((aiRes.subscales || []).map((s: any) => [String(s.key), String(s.name || '')]));
      const upgradedSubs = (bestOff.subscales || []).map((s: any) => {
        const aiNm = aiSubNames.get(String(s.key));
        return (!/[\u0600-\u06FF]/.test(String(s.name || '')) && aiNm && /[\u0600-\u06FF]/.test(aiNm)) ? { ...s, name: aiNm } : s;
      });
      chosen = {
        ...bestOff,
        title_fa: bestOff.title_fa || aiRes.title_fa,
        title_en: bestOff.title_en || aiRes.title_en,
        description_fa: bestOff.description_fa || aiRes.description_fa,
        subscales: upgradedSubs,
        recommendations: (bestOff.recommendations?.length ? bestOff.recommendations : aiRes.recommendations) || [],
      };
      extractor = 'hybrid';
    }
  } else if (aiRes) { chosen = aiRes; extractor = 'ai'; }
  else if (bestOff) { chosen = bestOff; extractor = offSrc; }

  if (!chosen || !Array.isArray(chosen.questions) || chosen.questions.length < 1) {
    throw new Error('ساختار سؤالات در این فایل HTML قابل تشخیص نبود.');
  }
  if (extractor !== 'ai') {
    try { chosen = await deps.enrichExtractedAssessmentWithLocalAi(chosen, filename); } catch {}
  }
  return { extracted: chosen, extractor, estimatedCount };
}
