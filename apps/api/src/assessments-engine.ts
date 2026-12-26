import { BadRequestException } from '@nestjs/common';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function scoreUniversalAssessment(
  schema: any,
  form: string,
  ageGroup: string,
  answers: Record<string, any>,
  partnerSubmission?: any
) {
  const mode = schema?.scoringMode || 'default';
  const qs = (schema.questions || []).filter((q: any) => q.form === form && String(q.ageGroup) === String(ageGroup));
  if (!qs.length) throw new BadRequestException('No questions found for selected form/age group');

  // Validate all required questions answered
  for (const q of qs) {
    const rawVal = answers[q.id];
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      throw new BadRequestException('All questions must be answered');
    }
    const numVal = Number(rawVal);
    if (!Number.isFinite(numVal)) throw new BadRequestException('Invalid numeric answer');
    if (q.qType === 'number' || q.qType === 'speed_game') {
      const mx = Number(q.maxVal ?? 100);
      if (numVal < 0 || numVal > mx) throw new BadRequestException('Answer out of range');
    } else if (Array.isArray(q.options) && q.options.length) {
      const ok = q.options.some((o: any) => Number(o.value) === numVal);
      if (!ok) throw new BadRequestException('Invalid option selected');
    }
  }

  // Helper: sum by subscale
  const rawSums: Record<string, number> = {};
  const counts: Record<string, number> = {};
  for (const q of qs) {
    const v = Number(answers[q.id]);
    rawSums[q.subscale] = (rawSums[q.subscale] || 0) + v;
    counts[q.subscale] = (counts[q.subscale] || 0) + 1;
  }

  // 0a) Konkur & Grade 12 Success Pathway Assessment (konkur_pathway)
  if (mode === 'konkur_pathway') {
    const num = (id: string, fallback = 0) => {
      const v = Number(answers[id]);
      return Number.isFinite(v) ? v : fallback;
    };
    const e1 = clamp(num('kp_e1', 5500), 0, 10000);
    const e2 = clamp(num('kp_e2', 5500), 0, 10000);
    const e3 = clamp(num('kp_e3', 5500), 0, 10000);
    const tGoal = clamp(num('kp_t', 7000), 5050, 10000);
    const nRem = clamp(num('kp_n', 6), 0, 50);
    const ad = clamp(num('kp_ad', 60), 0, 100);
    const cv = clamp(num('kp_cv', 60), 0, 100);
    const hr = clamp(num('kp_hr', 30), 0, 110);

    const slope = Math.round((e3 - e1) / 2);
    const proj = Math.min(10000, Math.round(e3 + slope * nRem));
    const den = Math.max(100, tGoal - 5000);
    const att = clamp(((e3 - 5000) / den) * 100, 0, 100);
    const prj = clamp(((proj - 5000) / den) * 100, 0, 100);
    const perf = Math.round(0.5 * att + 0.5 * prj);
    const beh = Math.round((ad + cv) / 2);

    const psychSubs = (schema.subscales || []).filter((s: any) => s.key !== 'perf_inputs');
    const subscales: Record<string, any> = {};
    const dimArr: Array<{ key: string; name: string; short: string; pct: number; rec: string }> = [];

    const pctLvl = (p: number) => (p < 40 ? 'نیازمند مداخله' : p < 60 ? 'متوسط' : p < 80 ? 'خوب' : 'عالی');
    const pctCol = (p: number) => (p < 40 ? '#d64545' : p < 60 ? '#e5a21f' : p < 80 ? '#3b9a5a' : '#0b7d6e');

    for (const sub of psychSubs) {
      const cnt = Math.max(1, counts[sub.key] || 4);
      const sum = rawSums[sub.key] || 0;
      const pct = clamp(Math.round((sum / (cnt * 4)) * 100), 0, 100);
      subscales[sub.key] = { score: pct, raw: sum, max: 100, level: pctLvl(pct) };
      dimArr.push({ key: sub.key, name: sub.name, short: sub.short || sub.name, pct, rec: sub.rec || '' });
    }

    const psy = dimArr.length ? Math.round(dimArr.reduce((a, b) => a + b.pct, 0) / dimArr.length) : 0;
    const overall = clamp(Math.round(0.5 * psy + 0.2 * beh + 0.3 * perf), 0, 100);
    const gap = tGoal - e3;
    const need = nRem > 0 ? Math.round(gap / nRem) : gap;
    const pathStatus =
      proj >= tGoal
        ? { label: 'در مسیر هدف', color: '#3b9a5a' }
        : proj >= tGoal - 300
          ? { label: 'انحراف جزئی', color: '#e5a21f' }
          : { label: 'انحراف قابل‌توجه', color: '#d64545' };

    subscales.perf_inputs = { score: perf, raw: e3, max: 100, level: pathStatus.label };

    const sortedAsc = [...dimArr].sort((a, b) => a.pct - b.pct);
    const lowItems = sortedAsc.filter((x) => x.pct < 70).slice(0, 3);
    const hiItems = sortedAsc.slice(-2).reverse();
    const slSign = slope >= 0 ? '+' : '';

    const recommendations: any[] = [
      {
        subscale: `تحلیل روند تراز و پیش‌بینی مسیر کنکور (${pathStatus.label})`,
        color: pathStatus.color,
        items: [
          `ترکیب وزنی شاخص کلی (${overall}٪): عوامل روان‌شناختی ${psy}٪ (وزن ۵۰٪) · رفتار مطالعه ${beh}٪ (پایبندی ${ad}٪، پوشش منابع ${cv}٪، مطالعه هفتگی ${hr} ساعت — وزن ۲۰٪) · عملکرد و روند آزمون‌ها ${perf}٪ (وزن ۳۰٪).`,
          `روند تراز سه آزمون اخیر: ${e1} → ${e2} → ${e3} (شیب رشد: ${slSign}${slope} تراز در هر آزمون).`,
          `تراز هدف: ${tGoal} | پیش‌بینی تراز در کنکور بر پایه روند فعلی (${nRem} آزمون باقی‌مانده): ${proj}.`,
          gap > 0
            ? `فاصله فعلی تا هدف: ${gap} تراز${nRem > 0 ? ` (نیاز به رشد میانگین حدود ${need} تراز در هر آزمون)` : ''}.`
            : 'تراز فعلی به سطح هدف رسیده یا از آن فراتر رفته است — تثبیت روند فعلی توصیه می‌شود.',
          ...(proj < tGoal
            ? ['انحراف از مسیر: بر پایه روند فعلی، تراز پیش‌بینی‌شده کمتر از هدف است؛ علاوه بر اصلاح مؤلفه‌های ضعیف، هدف را مرحله‌ای کنید و با مشاور تحصیلی برنامه را بازنگری نمایید.']
            : []),
        ],
      },
      {
        subscale: 'نقاط قوت اصلی شما',
        color: '#0b7d6e',
        items: [hiItems.map((x) => `${x.short} (${x.pct}٪)`).join(' · ')],
      },
    ];

    if (lowItems.length) {
      for (const l of lowItems) {
        recommendations.push({
          subscale: `اولویت بهبود: ${l.short} (${l.pct}٪ — ${pctLvl(l.pct)})`,
          color: pctCol(l.pct),
          items: [l.rec],
        });
      }
    } else {
      recommendations.push({
        subscale: 'وضعیت مؤلفه‌های روان‌شناختی',
        color: '#3b9a5a',
        items: ['همه‌ی مؤلفه‌ها در سطح مطلوب است؛ روند فعلی مطالعه و مرور را حفظ کنید.'],
      });
    }

    if (schema.scientificBasis_fa) {
      recommendations.push({
        subscale: 'مبانی علمی و راهنمای تکرار ارزیابی',
        color: '#0b4a8f',
        items: [schema.scientificBasis_fa],
      });
    }

    return {
      subscales,
      total: {
        hp: overall,
        overall,
        psy,
        beh,
        perf,
        slope,
        proj,
        gap,
        need,
        level: `${pathStatus.label} (${pctLvl(overall)})`,
        displayValue: `${overall}%`,
        label_fa: 'شاخص کلی آمادگی و مسیر موفقیت کنکور',
      },
      recommendations,
      extras: { mode, pathStatus, e1, e2, e3, tGoal, nRem, ad, cv, hr, psy, beh, perf, slope, proj },
    };
  }

  // 0b) Employee Behavioral Competency & Organizational Health Battery (employee_competency)
  if (mode === 'employee_competency') {
    const lvl3 = (v: number) => (v >= 70 ? 'بالا' : v >= 40 ? 'متوسط' : 'نیازمند توجه');
    const avgArr = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

    const secTraitBuckets: Record<string, Record<string, number[]>> = {
      big5: {},
      uwes: {},
      self_comp: {},
      copsoq: {},
    };
    let whoSum = 0;
    let sjtScoreSum = 0;
    let sjtCount = 0;

    for (const q of qs) {
      const selVal = Number(answers[q.id]);
      const opt = (q.options || []).find((o: any) => Number(o.value) === selVal);
      if (q.subscale === 'big5') {
        const pct = clamp((selVal / 4) * 100, 0, 100);
        const tr = q.trait || 'عمومی';
        (secTraitBuckets.big5[tr] = secTraitBuckets.big5[tr] || []).push(pct);
      } else if (q.subscale === 'who5') {
        whoSum += selVal;
      } else if (q.subscale === 'uwes') {
        const pct = clamp((selVal / 6) * 100, 0, 100);
        const tr = q.trait || 'عمومی';
        (secTraitBuckets.uwes[tr] = secTraitBuckets.uwes[tr] || []).push(pct);
      } else if (q.subscale === 'sjt') {
        const sc = typeof opt?.score === 'number' ? opt.score : selVal;
        sjtScoreSum += sc;
        sjtCount++;
      } else if (q.subscale === 'self_comp') {
        const pct = clamp((selVal / 4) * 100, 0, 100);
        const tr = q.trait || 'عمومی';
        (secTraitBuckets.self_comp[tr] = secTraitBuckets.self_comp[tr] || []).push(pct);
      } else if (q.subscale === 'copsoq') {
        const pct = clamp((selVal / 4) * 100, 0, 100);
        const tr = q.trait || 'عمومی';
        (secTraitBuckets.copsoq[tr] = secTraitBuckets.copsoq[tr] || []).push(pct);
      }
    }

    const traitAvgMap = (bucket: Record<string, number[]>) => {
      const out: Record<string, number> = {};
      for (const [k, arr] of Object.entries(bucket)) out[k] = Math.round(avgArr(arr));
      return out;
    };

    const bigMap = traitAvgMap(secTraitBuckets.big5);
    const uwesMap = traitAvgMap(secTraitBuckets.uwes);
    const selfMap = traitAvgMap(secTraitBuckets.self_comp);
    const copMap = traitAvgMap(secTraitBuckets.copsoq);

    const sBig = Math.round(avgArr(Object.values(bigMap)));
    const sWho = clamp(Math.round(whoSum * 4), 0, 100);
    const sUwes = Math.round(avgArr(Object.values(uwesMap)));
    const sSjt = sjtCount ? clamp(Math.round((sjtScoreSum / (sjtCount * 3)) * 100), 0, 100) : 0;
    const sSelf = Math.round(avgArr(Object.values(selfMap)));
    const sCop = Math.round(avgArr(Object.values(copMap)));

    const competencyLayer = Math.round((sBig + sSjt + sSelf) / 3);
    const orgHealthLayer = Math.round((sWho + sUwes + sCop) / 3);
    const overall = Math.round((competencyLayer + orgHealthLayer) / 2);

    const subscales: Record<string, any> = {
      big5: { score: sBig, raw: sBig, max: 100, level: lvl3(sBig) },
      who5: { score: sWho, raw: whoSum, max: 100, level: lvl3(sWho) },
      uwes: { score: sUwes, raw: sUwes, max: 100, level: lvl3(sUwes) },
      sjt: { score: sSjt, raw: sjtScoreSum, max: 100, level: lvl3(sSjt) },
      self_comp: { score: sSelf, raw: sSelf, max: 100, level: lvl3(sSelf) },
      copsoq: { score: sCop, raw: sCop, max: 100, level: lvl3(sCop) },
    };

    const fmtMap = (m: Record<string, number>) => Object.entries(m).map(([k, v]) => `${k}: ${v} از ۱۰۰ (${lvl3(v)})`);

    const recommendations: any[] = [
      {
        subscale: 'جمع‌بندی دو لایه کلیدی (شایستگی/صفت و سلامت سازمانی)',
        color: '#0f766e',
        items: [
          `لایه شایستگی و صفت (شخصیت ${sBig}، قضاوت موقعیتی ${sSjt}، خودارزیابی شایستگی‌ها ${sSelf}): میانگین ${competencyLayer} از ۱۰۰ (${lvl3(competencyLayer)}).`,
          `لایه سلامت سازمانی (بهزیستی روانی ${sWho}، تعامل شغلی ${sUwes}، محیط کار ${sCop}): میانگین ${orgHealthLayer} از ۱۰۰ (${lvl3(orgHealthLayer)}).`,
          ...(sWho <= 50
            ? ['هشدار تخصصی بهزیستی: نمره بهزیستی روانی (WHO-5) ۵۰ یا کمتر است؛ بررسی تکمیلی توسط روان‌شناس یا مشاور متخصص توصیه می‌شود.']
            : []),
        ],
      },
      {
        subscale: 'نیمرخ پنج عامل بزرگ شخصیت (Big Five)',
        color: '#1b5e8a',
        items: fmtMap(bigMap),
      },
      {
        subscale: 'مؤلفه‌های خودارزیابی ۸ شایستگی رفتاری',
        color: '#0f766e',
        items: fmtMap(selfMap),
      },
      {
        subscale: 'مؤلفه‌های تعامل شغلی (UWES-9) و محیط کار (COPSOQ)',
        color: '#3b6ea5',
        items: [...fmtMap(uwesMap), ...fmtMap(copMap)],
      },
      {
        subscale: 'راهنمای تفسیر حرفه‌ای و محدودیت‌ها',
        color: '#64748b',
        items: schema.defaultRecommendations || [],
      },
    ];

    return {
      subscales,
      total: {
        hp: overall,
        competencyLayer,
        orgHealthLayer,
        level: `شایستگی: ${competencyLayer}/۱۰۰ · سلامت سازمانی: ${orgHealthLayer}/۱۰۰`,
        displayValue: `${overall}/100`,
        label_fa: 'شاخص تلفیقی شایستگی و سلامت سازمانی',
      },
      recommendations,
      extras: {
        mode,
        competencyLayer,
        orgHealthLayer,
        crisisAlert: sWho <= 50 ? 'نمره بهزیستی روانی (WHO-5) ۵۰ یا کمتر است؛ بررسی تکمیلی توسط متخصص توصیه می‌شود.' : '',
        details: { big5: bigMap, uwes: uwesMap, self_comp: selfMap, copsoq: copMap },
      },
    };
  }

  // 1) Adolescent & Adult Emotional-Behavioral (health_index)
  if (mode === 'health_index') {
    const subscales: Record<string, any> = {};
    for (const sub of schema.subscales || []) {
      const score = rawSums[sub.key] || 0;
      const lvl = (sub.levels || []).find((l: any) => score <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score, raw: score, max: sub.max || 40, level: lvl?.label || lvl?.key || null };
    }
    const anx = subscales.anx?.score || 0;
    const dep = subscales.dep?.score || 0;
    const str = subscales.str?.score || 0;
    const soc = subscales.soc?.score || 0;
    const slf = subscales.slf?.score || 0;
    const tc = anx + dep + str + (40 - soc) + (40 - slf);
    const hp = clamp(100 - Math.round((tc / 200) * 100), 0, 100);
    const level = hp >= 75 ? 'وضعیت مطلوب' : hp >= 55 ? 'نیاز به توجه' : hp >= 35 ? 'نیاز به مداخله' : 'نیاز به مداخله فوری';

    let crisisAlert = '';
    const rule = schema.crisisRule;
    if (rule) {
      const q9Hit = qs.some((q: any) => q.crisis && Number(answers[q.id]) >= Number(rule.itemThreshold ?? 2));
      if (q9Hit || dep >= Number(rule.depThreshold ?? 30)) crisisAlert = rule.message_fa || '';
    }
    const recommendations: any[] = [];
    for (const r of schema.recommendations || []) {
      const sc = subscales[r.subscale]?.score;
      if (sc === undefined) continue;
      const hit = r.op === '>=' ? sc >= r.threshold : r.op === '<=' ? sc <= r.threshold : false;
      if (hit) recommendations.push({ subscale: r.subscale, color: r.color, items: r.items });
    }
    if (!recommendations.length) recommendations.push(...(schema.defaultRecommendations || []));
    return { subscales, total: { tc, hp, level, displayValue: `${hp}/100`, label_fa: 'نمره سلامت هیجانی-رفتاری' }, recommendations, extras: { mode, crisisAlert } };
  }

  // 2) Eleven Life Skills (sum_total)
  if (mode === 'sum_total') {
    const subscales: Record<string, any> = {};
    let totalRaw = 0;
    for (const sub of schema.subscales || []) {
      const score = rawSums[sub.key] || 0;
      totalRaw += score;
      const lvl = (sub.levels || []).find((l: any) => score <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score, raw: score, max: sub.max || 50, level: lvl?.label || lvl?.key || null };
    }
    const totalMax = Number(schema.totalMax || 550);
    const hp = clamp(Math.round((totalRaw / totalMax) * 100), 0, 100);
    const tLvl = (schema.totalLevels || []).find((l: any) => totalRaw <= l.max) || schema.totalLevels?.[schema.totalLevels.length - 1];
    const recommendations: any[] = [];
    for (const r of schema.recommendations || []) {
      const sc = subscales[r.subscale]?.score;
      if (sc === undefined) continue;
      if (r.op === '<=' && sc <= r.threshold) recommendations.push({ subscale: r.subscale, color: r.color, items: r.items });
    }
    if (!recommendations.length) recommendations.push(...(schema.defaultRecommendations || []));
    return {
      subscales,
      total: { raw: totalRaw, max: totalMax, hp, level: tLvl?.label || 'متوسط', displayValue: `${totalRaw}/${totalMax}`, label_fa: schema.totalLabel_fa || 'نمره کل' },
      recommendations,
      extras: { mode }
    };
  }

  // 3) SUPIQ Screen Addiction (risk_percent)
  if (mode === 'risk_percent') {
    const subscales: Record<string, any> = {};
    let totalRaw = 0;
    for (const sub of schema.subscales || []) {
      const score = rawSums[sub.key] || 0;
      totalRaw += score;
      const lvl = (sub.levels || []).find((l: any) => score <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score, raw: score, max: sub.max || 16, level: lvl?.label || lvl?.key || null };
    }
    const totalMax = Number(schema.totalMax || 112);
    const riskPct = clamp(Math.round((totalRaw / totalMax) * 100), 0, 100);
    const hp = 100 - riskPct;
    const band = (schema.riskBands || []).find((b: any) => riskPct <= b.maxPct) || schema.riskBands?.[schema.riskBands.length - 1];
    const recommendations: any[] = [];
    if (band?.tips?.length) recommendations.push({ subscale: 'توصیه‌های اختصاصی سطح ریسک', color: band.color, items: band.tips });
    if (schema.generalTips?.length) recommendations.push({ subscale: 'توصیه‌های عمومی مدیریت صفحه‌نمایش', color: '#1B5E8A', items: schema.generalTips });
    return {
      subscales,
      total: { raw: totalRaw, max: totalMax, riskPct, hp, level: band?.label || '—', displayValue: `${riskPct}%`, label_fa: 'درصد ریسک وابستگی به صفحه‌نمایش' },
      recommendations,
      extras: { mode, interpretation: band?.interp || '', riskColor: band?.color || '#1B5E8A' }
    };
  }

  // 4) Young Schema Assessment (schema_domains)
  if (mode === 'schema_domains') {
    const subscales: Record<string, any> = {};
    const domTotals: Record<number, { sum: number; count: number }> = { 1: { sum: 0, count: 0 }, 2: { sum: 0, count: 0 }, 3: { sum: 0, count: 0 }, 4: { sum: 0, count: 0 }, 5: { sum: 0, count: 0 } };
    const activeSchemas: any[] = [];
    let highCount = 0;
    let midCount = 0;
    for (const sub of schema.subscales || []) {
      const score = rawSums[sub.key] || 3;
      const lvl = (sub.levels || []).find((l: any) => score <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score, raw: score, max: 18, level: lvl?.label || null, domain: sub.domain };
      if (domTotals[sub.domain]) {
        domTotals[sub.domain].sum += score;
        domTotals[sub.domain].count += 1;
      }
      if (score > 12) highCount++;
      else if (score >= 8) midCount++;
      if (score >= 8) {
        activeSchemas.push({ key: sub.key, name: sub.name, domainName: sub.domainName, score, level: score > 12 ? 'بالا (فعال)' : 'متوسط', color: score > 12 ? '#E74C3C' : '#F39C12', desc: sub.desc, recs: sub.recs || [] });
      }
    }
    activeSchemas.sort((a, b) => b.score - a.score);
    const domainRadar = (schema.domains || []).map((d: any) => {
      const dt = domTotals[d.id] || { sum: 0, count: 1 };
      const pct = clamp(Math.round(((dt.sum - dt.count * 3) / Math.max(1, dt.count * 15)) * 100), 0, 100);
      return { key: d.key, name: d.name, color: d.color, score: pct, max: 100 };
    });
    const worstDomain = [...domainRadar].sort((a, b) => b.score - a.score)[0];
    const hp = clamp(Math.round(100 - domainRadar.reduce((a: number, b: any) => a + b.score, 0) / Math.max(1, domainRadar.length)), 0, 100);
    const level = highCount === 0 && midCount <= 2 ? 'محدوده سالم' : highCount <= 2 ? `${highCount} طرحواره فعال` : `${highCount} طرحواره فعال (نیازمند پیگیری)`;
    const recommendations = activeSchemas.length
      ? activeSchemas.map((s) => ({ subscale: `${s.name} (نمره ${s.score}/۱۸ — ${s.level})`, color: s.color, items: s.recs }))
      : ['هیچ طرحواره فعالی شناسایی نشد. نمرات در محدوده سالم قرار دارند.'];
    return {
      subscales,
      total: { hp, highCount, midCount, worstDomain: worstDomain?.name || '—', level, displayValue: `${highCount} فعال`, label_fa: 'طرحواره‌های فعال (سطح بالا)' },
      recommendations,
      extras: { mode, domainRadar, activeSchemas }
    };
  }

  // 5) SWAP-200 Personality (percentage_profile)
  if (mode === 'percentage_profile') {
    const subscales: Record<string, any> = {};
    const highScales: string[] = [];
    for (const sub of schema.subscales || []) {
      const raw = rawSums[sub.key] || 0;
      const n = Number(sub.itemCount || counts[sub.key] || 1);
      const pct = clamp(Math.round((raw / (n * 4)) * 100), 0, 100);
      const lvl = (sub.levels || []).find((l: any) => pct <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score: pct, raw, max: 100, level: lvl?.label || null };
      if (sub.key !== 'PHF' && pct >= 65) highScales.push(sub.name);
    }
    const phf = subscales.PHF?.score ?? 50;
    const specialAlert = schema.specialAlert && (subscales[schema.specialAlert.subscale]?.score || 0) >= schema.specialAlert.threshold
      ? schema.specialAlert.message_fa : '';
    const summaryText = !highScales.length
      ? 'نیمرخ شخصیتی مراجع در هیچ مقیاس آسیب‌شناختی نمره بالینی برجسته‌ای نشان نمی‌دهد.'
      : `نمرات بالینی برجسته در مقیاس‌های: ${highScales.join('، ')}. تمرکز بالینی بر این حوزه‌ها پیشنهاد می‌شود.`;
    const recommendations: any[] = [summaryText];
    if (specialAlert) recommendations.push(specialAlert);
    return {
      subscales,
      total: { hp: phf, highCount: highScales.length, level: highScales.length ? `${highScales.length} مقیاس برجسته` : 'بدون الگوی برجسته', displayValue: `${phf}%`, label_fa: 'شاخص سلامت روان‌شناختی (PHF)' },
      recommendations,
      extras: { mode, highScales, specialAlert, summaryText }
    };
  }

  // 6) Talent & Personality Battery 14+ (talent_battery)
  if (mode === 'talent_battery') {
    const mt = schema.metaTables || {};
    const sectionsPresent = new Set(qs.map((q: any) => q.section));
    const subscales: Record<string, any> = {};
    const extras: any = { mode, sections: Array.from(sectionsPresent) };

    let discPrimary = '';
    if (sectionsPresent.has('disc')) {
      const dims: Record<string, number> = { D: 0, I: 0, S: 0, C: 0 };
      qs.filter((q: any) => q.section === 'disc').forEach((q: any) => { dims[q.dim] = (dims[q.dim] || 0) + Number(answers[q.id]); });
      const pcts = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, Math.round((v / 24) * 100)]));
      const sorted = Object.entries(dims).sort((a, b) => b[1] - a[1]);
      discPrimary = sorted[0][0];
      const secondary = sorted[1][0];
      extras.disc = { dims, pcts, primary: discPrimary, secondary, code: discPrimary + secondary, info: mt.DISC_INFO?.[discPrimary] || null, secondaryInfo: mt.DISC_INFO?.[secondary] || null };
      subscales.disc = { score: pcts[discPrimary], max: 100, level: `${discPrimary}${secondary}` };
    }

    let mbtiType = '';
    if (sectionsPresent.has('mbti')) {
      const sc: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
      qs.filter((q: any) => q.section === 'mbti').forEach((q: any) => {
        const a = Number(answers[q.id]);
        if (q.dim === 'EI') a === 0 ? sc.E++ : sc.I++;
        else if (q.dim === 'SN') a === 0 ? sc.S++ : sc.N++;
        else if (q.dim === 'TF') a === 0 ? sc.T++ : sc.F++;
        else if (q.dim === 'JP') a === 0 ? sc.J++ : sc.P++;
      });
      mbtiType = (sc.E >= sc.I ? 'E' : 'I') + (sc.S >= sc.N ? 'S' : 'N') + (sc.T >= sc.F ? 'T' : 'F') + (sc.J >= sc.P ? 'J' : 'P');
      const pcts = {
        EI: Math.round((sc.E / Math.max(1, sc.E + sc.I)) * 100),
        SN: Math.round((sc.S / Math.max(1, sc.S + sc.N)) * 100),
        TF: Math.round((sc.T / Math.max(1, sc.T + sc.F)) * 100),
        JP: Math.round((sc.J / Math.max(1, sc.J + sc.P)) * 100)
      };
      extras.mbti = { type: mbtiType, scores: sc, pcts, info: mt.MBTI_INFO?.[mbtiType] || null };
      subscales.mbti = { score: 100, max: 100, level: mbtiType };
    }

    let gardnerTop: string[] = [];
    if (sectionsPresent.has('gardner')) {
      const sc: Record<string, number> = {};
      qs.filter((q: any) => q.section === 'gardner').forEach((q: any) => { sc[q.dim] = (sc[q.dim] || 0) + Number(answers[q.id]); });
      const sorted = Object.entries(sc).sort((a, b) => b[1] - a[1]);
      gardnerTop = sorted.slice(0, 3).map((x) => x[0]);
      const pcts = Object.fromEntries(Object.entries(sc).map(([k, v]) => [k, Math.round((v / 20) * 100)]));
      extras.gardner = { scores: sc, pcts, top3: gardnerTop, sorted: sorted.map(([k, v]) => ({ key: k, score: v, pct: pcts[k], info: mt.GARDNER_INFO?.[k] || null })) };
      subscales.gardner = { score: pcts[gardnerTop[0]] || 0, max: 100, level: gardnerTop[0] || '—' };
    }

    let hollandCode = '';
    if (sectionsPresent.has('holland')) {
      const dims: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
      qs.filter((q: any) => q.section === 'holland').forEach((q: any) => { dims[q.dim] = (dims[q.dim] || 0) + Number(answers[q.id]); });
      const sorted = Object.entries(dims).sort((a, b) => b[1] - a[1]);
      hollandCode = sorted.slice(0, 3).map((x) => x[0]).join('');
      const pcts = Object.fromEntries(Object.entries(dims).map(([k, v]) => [k, Math.round((v / 14) * 100)]));
      extras.holland = { dims, pcts, code: hollandCode, sorted: sorted.map(([k, v]) => ({ key: k, name: mt.HOLLAND_NAMES?.[k] || k, color: mt.HOLLAND_COLORS?.[k] || '#00695C', score: v, pct: pcts[k] })) };
      subscales.holland = { score: pcts[sorted[0][0]] || 0, max: 100, level: hollandCode };
    }

    const careers = (mt.CAREER_DB || []).map((c: any) => {
      let score = 0;
      if (hollandCode) (c.h || []).forEach((h: string, i: number) => { if (hollandCode.includes(h)) score += 3 - i; });
      if (gardnerTop.length) (c.g || []).forEach((g: string) => { if (gardnerTop.includes(g)) score += 2; });
      if (mbtiType && (c.m || []).includes(mbtiType)) score += 3;
      if (discPrimary && (c.d || []).includes(discPrimary)) score += 2;
      return { ...c, score };
    }).filter((c: any) => c.score > 0).sort((a: any, b: any) => b.score - a.score).slice(0, 8);
    extras.careers = careers;

    const badgeParts = [extras.mbti?.type, extras.disc?.code, extras.holland?.code].filter(Boolean);
    const recommendations: any[] = careers.slice(0, 4).map((c: any) => ({
      subscale: `پیشنهاد مسیر: ${c.name}`,
      color: '#1A237E',
      items: [`رشته‌های تحصیلی: ${(c.majors || []).join('، ')}`, `مشاغل متناسب: ${(c.jobs || []).join('، ')}`]
    }));
    return {
      subscales,
      total: { hp: 100, level: badgeParts.join(' · ') || (gardnerTop[0] || 'پروفایل کامل'), displayValue: badgeParts[0] || (gardnerTop[0] || 'تکمیل'), label_fa: 'کد پروفایل شخصیت و استعداد' },
      recommendations,
      extras
    };
  }

  // 7) Royesh Omid Student Assessment (royesh_omid)
  if (mode === 'royesh_omid') {
    const mt = schema.metaTables || {};
    const scoreOf = (idx: number) => [4, 3, 2, 1][idx] ?? 2;
    const talent: Record<string, number> = {};
    const ability: Record<string, number> = {};
    const interest: Record<string, number> = {};
    const mbtiDims: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    const big5: Record<string, number> = {};

    for (const q of qs) {
      const a = Number(answers[q.id]);
      if (q.section === 'talent') talent[q.category] = (talent[q.category] || 0) + scoreOf(a);
      else if (q.section === 'ability') ability[q.category] = (ability[q.category] || 0) + scoreOf(a);
      else if (q.section === 'interest') interest[q.category] = (interest[q.category] || 0) + scoreOf(a);
      else if (q.section === 'personality') {
        if (String(q.category).includes('/')) {
          const [pA, pB] = String(q.category).split('/');
          if (a <= 1) mbtiDims[pA] += 2;
          else if (a === 2) { mbtiDims[pA] += 1; mbtiDims[pB] += 1; }
          else mbtiDims[pB] += 2;
        } else {
          big5[q.category] = (big5[q.category] || 0) + scoreOf(a);
        }
      }
    }
    const topTalent = Object.entries(talent).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    const topInterest = Object.entries(interest).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    const mbtiType = (mbtiDims.E >= mbtiDims.I ? 'E' : 'I') + (mbtiDims.S >= mbtiDims.N ? 'S' : 'N') + (mbtiDims.T >= mbtiDims.F ? 'T' : 'F') + (mbtiDims.J >= mbtiDims.P ? 'J' : 'P');
    const mbtiName = mt.MBTI_NAMES?.[mbtiType] || '';
    const mbtiDesc = mt.MBTI_DESCS?.[mbtiType] || '';
    const talentRecs = mt.TALENT_RECOMMENDATIONS?.[topTalent] || [];
    const interestCareers = mt.INTEREST_CAREERS?.[topInterest] || [];

    const subscales = {
      talent: { score: Math.round(((talent[topTalent] || 0) / 16) * 100), max: 100, level: topTalent },
      ability: { score: Math.round((Object.values(ability).reduce((a, b) => a + b, 0) / 80) * 100), max: 100, level: 'تحلیل‌شده' },
      interest: { score: Math.round(((interest[topInterest] || 0) / 16) * 100), max: 100, level: topInterest },
      personality: { score: 100, max: 100, level: `${mbtiType} (${mbtiName})` }
    };
    const recommendations: any[] = [];
    if (talentRecs.length) recommendations.push({ subscale: `پرورش استعداد برتر (${topTalent})`, color: '#2eaa3f', items: talentRecs });
    if (interestCareers.length) recommendations.push({ subscale: `مسیرهای شغلی پیشنهادی (${topInterest})`, color: '#2a7abf', items: [`مسیرهای متناسب: ${interestCareers.join('، ')}`] });
    if (mbtiDesc) recommendations.push({ subscale: `تیپ شخصیتی ${mbtiType} — ${mbtiName}`, color: '#7c3aed', items: [mbtiDesc] });

    return {
      subscales,
      total: { hp: subscales.ability.score, level: `${topTalent} · ${mbtiType}`, displayValue: mbtiType, label_fa: `تیپ شخصیتی (${mbtiName})` },
      recommendations,
      extras: { mode, talent, ability, interest, mbtiDims, big5, topTalent, topInterest, mbtiType, mbtiName, mbtiDesc, interestCareers }
    };
  }

  // 8) Sahebi Couple Compatibility (sahebi_couple)
  if (mode === 'sahebi_couple') {
    const subscales: Record<string, any> = {};
    const recommendations: any[] = [];
    for (const sub of schema.subscales || []) {
      const avg = Number(((rawSums[sub.key] || 0) / Math.max(1, counts[sub.key] || 5)).toFixed(2));
      const lvl = (sub.levels || []).find((l: any) => avg <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score: avg, raw: rawSums[sub.key] || 0, max: 5, level: lvl?.label || null };
      if (lvl?.text) recommendations.push({ subscale: `${sub.name} (${avg}/۵ — ${lvl.label})`, color: sub.color, items: [lvl.text] });
    }
    let couple: any = null;
    if (partnerSubmission?.scores_json) {
      const pScores = partnerSubmission.scores_json;
      const pMeta = partnerSubmission.respondent_meta || {};
      let diffSum = 0;
      const needComparisons: any[] = [];
      const lowTips: string[] = [];
      for (const sub of schema.subscales || []) {
        const myVal = Number(subscales[sub.key]?.score || 0);
        const pVal = Number(pScores[sub.key]?.score ?? pScores[sub.key] ?? 0);
        const diff = Number(Math.abs(myVal - pVal).toFixed(2));
        diffSum += diff;
        const compat = clamp(Math.round((1 - diff / 4) * 100), 0, 100);
        needComparisons.push({ key: sub.key, name: sub.name, color: sub.color, mine: myVal, partner: pVal, diff, compat });
        if (diff >= 1.2 && schema.metaTables?.RECOMMEND_LOW?.[sub.key]) {
          lowTips.push(schema.metaTables.RECOMMEND_LOW[sub.key]);
        }
      }
      const overallCompat = clamp(Math.round((1 - diffSum / (5 * 4)) * 100), 0, 100);
      const compatLabel = overallCompat >= 80 ? 'سازگاری بسیار بالا' : overallCompat >= 65 ? 'سازگاری خوب' : overallCompat >= 50 ? 'سازگاری متوسط (نیازمند گفت‌وگو)' : 'تفاوت چشمگیر (نیازمند مشاوره تخصصی)';
      couple = {
        partnerName: pMeta.child_name || pMeta.name || 'همسر / شریک زندگی',
        partnerGender: pMeta.gender || '',
        overallCompat,
        compatLabel,
        needComparisons,
        lowTips
      };
      if (lowTips.length) recommendations.unshift({ subscale: 'توصیه‌های اختصاصی سازگاری زوجین', color: '#c9455e', items: lowTips });
    }
    const meanAll = Number((Object.values(subscales).reduce((a: number, b: any) => a + b.score, 0) / Math.max(1, Object.keys(subscales).length)).toFixed(2));
    return {
      subscales,
      total: couple
        ? { hp: couple.overallCompat, level: couple.compatLabel, displayValue: `${couple.overallCompat}%`, label_fa: 'درصد سازگاری زوجین' }
        : { hp: Math.round((meanAll / 5) * 100), level: 'گزارش فردی (در انتظار ثبت پاسخ همسر با همین کد زوج)', displayValue: `${meanAll}/5`, label_fa: 'میانگین شدت نیازهای اساسی' },
      recommendations,
      extras: { mode, couple }
    };
  }

  // 9) Child Cognitive & Intelligence Screening (cognitive_screening)
  if (mode === 'cognitive_screening') {
    const toScaled = (raw: number, maxRaw: number) => clamp(Math.round(1 + (maxRaw > 0 ? raw / maxRaw : 0) * 18), 1, 19);
    const rawDomain: Record<string, number> = {
      verbal: qs.filter((q: any) => q.subscale === 'verbal').reduce((s: number, q: any) => s + Number(answers[q.id] || 0), 0),
      working_memory: Number(answers['wm-forward'] || 0) + Number(answers['wm-backward'] || 0),
      processing_speed: Number(answers['speed-net'] || 0),
      visual_reasoning: qs.filter((q: any) => q.subscale === 'visual_reasoning').reduce((s: number, q: any) => s + (Number(answers[q.id]) === Number(q.correctValue) ? 1 : 0), 0),
      attention: Math.max(0, Number(answers['att-hits'] || 0) - Math.round(Number(answers['att-comm'] || 0) / 2)),
      executive: qs.filter((q: any) => q.subscale === 'executive').reduce((s: number, q: any) => s + (Number(answers[q.id]) === Number(q.correctValue) ? 1 : 0), 0),
      general_knowledge: qs.filter((q: any) => q.subscale === 'general_knowledge').reduce((s: number, q: any) => s + (Number(answers[q.id]) === Number(q.correctValue) ? 1 : 0), 0)
    };
    const maxRaw: Record<string, number> = { verbal: 16, working_memory: 9, processing_speed: 24, visual_reasoning: 6, attention: 20, executive: 6, general_knowledge: 6 };
    const subscales: Record<string, any> = {};
    const scaledVals: number[] = [];
    const weakNames: string[] = [];
    const strongNames: string[] = [];
    const domainTips: string[] = [];

    for (const sub of schema.subscales || []) {
      const raw = rawDomain[sub.key] || 0;
      const scaled = toScaled(raw, maxRaw[sub.key] || 10);
      scaledVals.push(scaled);
      const tier = scaled < 7 ? 'low' : scaled < 13 ? 'mid' : 'high';
      const lvl = (sub.levels || []).find((l: any) => scaled <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = { score: scaled, raw, max: 19, level: lvl?.label || null };
      if (scaled < 7) weakNames.push(sub.name);
      if (scaled >= 13) strongNames.push(sub.name);
      if (sub.tips?.[tier]) domainTips.push(`${sub.name}: ${sub.tips[tier]}`);
    }
    const avgScaled = scaledVals.reduce((a, b) => a + b, 0) / Math.max(1, scaledVals.length);
    const composite = Math.round(100 + (avgScaled - 10) * 5);
    const clsLabel = composite < 70 ? 'نیازمند ارزیابی تخصصی بیشتر' : composite < 85 ? 'پایین‌تر از میانگین' : composite < 115 ? 'میانگین' : composite < 130 ? 'بالاتر از میانگین' : 'برجسته';
    const hp = clamp(Math.round(((composite - 55) / 90) * 100), 10, 100);
    const recommendations: any[] = [
      { subscale: 'توصیه‌ها برای والدین', color: '#2a6f6f', items: [
        weakNames.length ? `در حیطه‌های ${weakNames.join('، ')} عملکرد پایین‌تری دیده شد؛ پیگیری با روان‌شناس کودک توصیه می‌شود.` : 'روند رشد شناختی کودک در حیطه‌های اصلی متعادل است.',
        ...(strongNames.length ? [`نقاط قوت برجسته در: ${strongNames.join('، ')} — از این توانمندی‌ها برای تقویت اعتمادبه‌نفس کودک بهره بگیرید.`] : []),
        ...domainTips.slice(0, 4)
      ] },
      { subscale: 'توصیه‌ها برای معلم و مربی', color: '#1b5e8a', items: ['تکالیف کلاسی را متناسب با نقاط قوت و ضعف شناختی کودک تنظیم کنید.', 'در صورت ضعف حافظه فعال یا توجه، دستورالعمل‌ها را کوتاه و مرحله‌به‌مرحله ارائه دهید.'] }
    ];
    return {
      subscales,
      total: { composite, hp, level: clsLabel, displayValue: String(composite), label_fa: 'نمره ترکیبی غربالگری شناختی (میانگین ۱۰۰)' },
      recommendations,
      extras: { mode, composite, weakNames, strongNames }
    };
  }

  // 10) Konkur Comprehensive Battery (Raven Visual Matrices + Holland RIASEC + CDDQ)
  if (mode === 'konkur_battery') {
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const lv = (p: number) => (p < 35 ? 'کم' : p < 60 ? 'متوسط' : 'زیاد');

    const rvQs = qs.filter((q: any) => q.subscale === 'raven');
    const rv = rvQs.filter((q: any) => Number(answers[q.id]) === Number(q.correctValue)).length;
    const rvMax = rvQs.length || 10;

    const HK = ['R', 'I', 'A', 'S', 'E', 'C'] as const;
    const HL: Record<string, string> = {
      R: 'واقع‌گرا (R)',
      I: 'پژوهشی (I)',
      A: 'هنری (A)',
      S: 'اجتماعی (S)',
      E: 'متهور (E)',
      C: 'قراردادی (C)',
    };
    const HD: Record<string, string> = {
      R: 'مهندسی مکانیک/برق/عمران، فنی‌حرفه‌ای، کشاورزی و منابع طبیعی',
      I: 'پزشکی، داروسازی، علوم پایه، ریاضی و فیزیک، مهندسی کامپیوتر و پژوهش‌محور',
      A: 'معماری، هنر و طراحی، گرافیک، ادبیات، رسانه و سینما',
      S: 'روان‌شناسی، مشاوره، علوم تربیتی، پرستاری، مددکاری و آموزش',
      E: 'مدیریت، حقوق، بازرگانی، علوم سیاسی و کارآفرینی',
      C: 'حسابداری، مدیریت مالی، آمار، کتابداری و امور اداری',
    };

    const hoPcts: number[] = HK.map((letter) => {
      const subKey = `ho_${letter.toLowerCase()}`;
      const subQs = qs.filter((q: any) => q.subscale === subKey);
      const mean = avg(subQs.map((q: any) => Number(answers[q.id] || 0)));
      return clamp(Math.round((mean / 4) * 100), 0, 100);
    });

    const rankedHo = HK.map((l, i) => ({ l, v: hoPcts[i] })).sort((a, b) => b.v - a.v);
    const code = rankedHo.slice(0, 3).map((x) => x.l).join('');
    const d = Math.abs(HK.indexOf(code[0] as any) - HK.indexOf(code[1] as any));
    const cons = d === 1 || d === 5 ? 'بالا' : d === 3 ? 'پایین' : 'متوسط';
    const diff = Math.max(...hoPcts) - Math.min(...hoPcts);

    const CL = [
      'انگیزه',
      'دودلی',
      'باور ناکارآمد',
      'ناآگاهی فرایند',
      'ناآگاهی از خود',
      'ناآگاهی شغل',
      'منابع اطلاعات',
      'اطلاعات نامطمئن',
      'تعارض درونی',
      'تعارض بیرونی',
    ];
    const CC = [
      'هدف‌های کوچک و زمان‌دار بگذارید و ارزش‌های شخصی‌تان را با رشته‌ها تطبیق دهید (نظریه خودتعیین‌گری).',
      'از ماتریس تصمیم وزن‌دار (معیارها × گزینه‌ها) و ضرب‌الاجل مشخص استفاده کنید؛ اگر دودلی در سایر حوزه‌ها هم پایدار است، ارزیابی تخصصی مفید است.',
      'باورهای مطلق را با شواهد بسنجید: مسیرهای شغلی معمولاً چندمرحله‌ای‌اند و انتخاب اولیه برگشت‌ناپذیر مطلق نیست.',
      'فرایند را مرحله‌بندی کنید: شناخت خود ← فهرست گزینه‌ها ← جمع‌آوری اطلاعات ← مقایسه ← تصمیم ← برنامه اجرا.',
      'علایق، توانایی‌ها و ارزش‌های کاری خود را مکتوب کنید و از معلم یا مشاور بازخورد بگیرید.',
      'برای هر رشته نامزد چهار مورد را بررسی کنید: محتوای درسی، مسیر شغلی، بازار کار و ظرفیت پذیرش.',
      'از دفترچه رسمی سازمان سنجش، سایت دانشگاه‌ها و مصاحبه با ۲ تا ۳ شاغل یا دانشجوی همان رشته استفاده کنید.',
      'هر اطلاعات مهم را با دو منبع رسمی تطبیق دهید و شنیده‌های غیررسمی را جدا نگه دارید.',
      'گزینه‌ها را بر اساس سه ملاک علاقه، توانایی و ارزش‌ها رتبه‌بندی کنید؛ گاهی علاقه دوم را می‌توان در فعالیت‌های فوق‌برنامه پی گرفت.',
      'گفت‌وگوی ساختاریافته با خانواده داشته باشید و داده‌های این گزارش را با هم مرور کنید؛ جلسه مشاوره خانوادگی توصیه می‌شود.',
    ];

    const cdCats: number[] = CL.map((_, k) => {
      const catQs = qs.filter((q: any) => Number(q.cddqCat) === k);
      const mean = avg(catQs.map((q: any) => Number(answers[q.id] || 1)));
      return clamp(Math.round(((mean - 1) / 4) * 100), 0, 100);
    });
    const cl0 = Math.round(avg(cdCats.slice(0, 3)));
    const cl1 = Math.round(avg(cdCats.slice(3, 7)));
    const cl2 = Math.round(avg(cdCats.slice(7)));

    const sum5 = [
      Math.round((rv / rvMax) * 100),
      100 - cl0,
      100 - cl1,
      100 - cl2,
      Math.min(100, Math.round(diff * 1.25)),
    ];
    const hp = clamp(Math.round(avg(sum5)), 0, 100);

    const computedScores: Record<string, { score: number; raw: number; max: number }> = {
      raven: { score: rv, raw: rv, max: rvMax },
      ho_r: { score: hoPcts[0], raw: rawSums.ho_r || 0, max: 100 },
      ho_i: { score: hoPcts[1], raw: rawSums.ho_i || 0, max: 100 },
      ho_a: { score: hoPcts[2], raw: rawSums.ho_a || 0, max: 100 },
      ho_s: { score: hoPcts[3], raw: rawSums.ho_s || 0, max: 100 },
      ho_e: { score: hoPcts[4], raw: rawSums.ho_e || 0, max: 100 },
      ho_c: { score: hoPcts[5], raw: rawSums.ho_c || 0, max: 100 },
      cddq_ready: { score: cl0, raw: cl0, max: 100 },
      cddq_info: { score: cl1, raw: cl1, max: 100 },
      cddq_incons: { score: cl2, raw: cl2, max: 100 },
    };

    const subscales: Record<string, any> = {};
    for (const sub of schema.subscales || []) {
      const c = computedScores[sub.key] || { score: rawSums[sub.key] || 0, raw: rawSums[sub.key] || 0, max: sub.max || 100 };
      const lvl = (sub.levels || []).find((l: any) => c.score <= l.max) || sub.levels?.[sub.levels.length - 1];
      subscales[sub.key] = {
        score: c.score,
        raw: c.raw,
        max: c.max,
        level: lvl?.label || lvl?.key || null,
      };
    }

    const recommendations: any[] = [];
    recommendations.push({
      subscale: 'استدلال غیرکلامی',
      color: rv >= 7 ? '#2f855a' : rv >= 4 ? '#d69e2e' : '#c53030',
      items: [
        `نمره ${rv} از ${rvMax} (فرم کوتاه و غیراستاندارد؛ بهره هوشی نیست). ` +
          (rv >= 7
            ? 'نشان‌دهنده توان خوب استدلال انتزاعی است؛ در رشته‌هایی با بار تحلیلی بالا می‌تواند پشتوانه باشد، به‌شرط هم‌خوانی با علایق.'
            : rv >= 4
              ? 'در محدوده میانی است؛ تمرین منظم و فاصله‌دار مسئله‌های استدلالی و آزمون‌های تحلیلی کمک‌کننده است.'
              : 'این نمره به‌تنهایی دلیل ضعف نیست؛ خستگی، اضطراب یا بی‌دقتی را بررسی کنید و برای ارزیابی دقیق، آزمون استاندارد را نزد روان‌شناس انجام دهید.'),
      ],
    });

    recommendations.push({
      subscale: `علایق شغلی هلند — کد سه‌حرفی ${code}`,
      color: '#1b5e8a',
      items: [
        `تیپ غالب شما «${HL[code[0]]}» با رشته‌های هم‌خوان: ${HD[code[0]]}.`,
        `تیپ دوم شما «${HL[code[1]]}» با رشته‌های هم‌خوان: ${HD[code[1]]}.`,
        `سازگاری (Consistency) دو تیپ اول ${cons} و تمایز (Differentiation) ${diff >= 40 ? 'مناسب' : 'کم'} (${diff}٪) است. ` +
          (diff < 40
            ? 'پروفایل علایق هنوز متمایز نیست؛ تجربه‌های عملی (کارگاه، بازدید، پروژه کوچک) پیش از تصمیم توصیه می‌شود.'
            : cons === 'پایین'
              ? 'ترکیب علایق ناهمسو است؛ رشته‌های میان‌رشته‌ای یا گزینه‌های ترکیبی را بررسی کنید.'
              : 'پروفایل علایق نسبتاً روشن است؛ تصمیم را با توانایی و ظرفیت پذیرش تطبیق دهید.'),
      ],
    });

    const topCd = cdCats
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 3)
      .filter((x) => x.val >= 50);

    recommendations.push({
      subscale: 'دشواری‌های تصمیم‌گیری شغلی (CDDQ)',
      color: Math.max(cl0, cl1, cl2) >= 60 ? '#c53030' : '#8e44ad',
      items: [
        `عدم آمادگی تصمیم: ${lv(cl0)} (${cl0}٪) · کمبود اطلاعات: ${lv(cl1)} (${cl1}٪) · ناسازگاری اطلاعات: ${lv(cl2)} (${cl2}٪).`,
        topCd.length
          ? `بیشترین دشواری‌ها: ${topCd.map((x) => `${CL[x.idx]} (${x.val}٪)`).join('، ')}.`
          : 'دشواری برجسته‌ای در فرایند تصمیم‌گیری شغلی مشاهده نشد.',
        ...topCd.map((x) => `راهکار ${CL[x.idx]}: ${CC[x.idx]}`),
      ],
    });

    const maxCl = Math.max(cl0, cl1, cl2);
    recommendations.push({
      subscale: 'جمع‌بندی و گام بعد',
      color: '#0f6b6b',
      items: [
        (cl0 === maxCl && maxCl >= 50
          ? 'ابتدا روی آمادگی تصمیم (انگیزه، دودلی و باورها) کار کنید، سپس سراغ مقایسه رشته‌ها بروید. '
          : cl1 === maxCl && maxCl >= 50
            ? 'اولویت با جمع‌آوری اطلاعات رسمی درباره رشته‌ها و بازار کار است. '
            : cl2 === maxCl && maxCl >= 50
              ? 'اولویت با رفع تعارض‌ها و راستی‌آزمایی اطلاعات است. '
              : 'آمادگی تصمیم شما مناسب است؛ فهرست کوتاه ۳ تا ۵ رشته بسازید و آن‌ها را مقایسه کنید. ') +
          'تصمیم نهایی را با نمرات درسی، رتبه محتمل و ظرفیت پذیرش بسنجید و در صورت نیاز با مشاور تحصیلی گفت‌وگو کنید.',
        'مبانی علمی: نظریه انتخاب شغل هلند (۱۹۹۷)، طبقه‌بندی دشواری‌های تصمیم‌گیری شغلی گاتی و همکاران (۱۹۹۶، ۲۰۱۰). بخش استدلال، فرم کوتاه تصویری است و جایگزین آزمون هوش استاندارد نیست.',
      ],
    });

    const overallLevel =
      hp >= 75
        ? `آمادگی کلی: ${hp}٪ (مطلوب)`
        : hp >= 55
          ? `آمادگی کلی: ${hp}٪ (متوسط — نیازمند راهنمایی)`
          : `آمادگی کلی: ${hp}٪ (نیازمند مشاوره تخصصی)`;

    return {
      subscales,
      total: {
        hp,
        rv,
        code,
        consistency: cons,
        differentiation: diff,
        level: overallLevel,
        displayValue: `${code} | ${rv}/${rvMax}`,
        label_fa: 'کد سه‌حرفی هلند و استدلال غیرکلامی',
      },
      recommendations,
      extras: {
        mode,
        hollandCode: code,
        consistency: cons,
        differentiation: diff,
        cddqClusters: { readiness: cl0, info: cl1, inconsistent: cl2 },
        cddqCategories: CL.map((name, i) => ({ name, pct: cdCats[i] })),
      },
    };
  }

  // Fallback generic sum (used for HTML-imported and custom assessments)
  const subscales: Record<string, any> = {};
  let totalRaw = 0;
  let totalMax = 0;
  for (const sub of schema.subscales || []) {
    const score = rawSums[sub.key] || 0;
    const mx = Number(sub.max || sub.maxScore || 100);
    totalRaw += score;
    totalMax += mx;
    const lvl = (sub.levels || []).find((l: any) => score <= l.max) || sub.levels?.[sub.levels.length - 1];
    subscales[sub.key] = { score, raw: score, max: mx, level: lvl?.label || lvl?.key || null };
  }
  const hp = totalMax > 0 ? clamp(Math.round((totalRaw / totalMax) * 100), 0, 100) : 0;
  const recommendations: any[] = [];
  for (const r of schema.recommendations || []) {
    const sc = subscales[r.subscale]?.score;
    if (sc === undefined) continue;
    const hit = r.op === '>=' ? sc >= r.threshold : r.op === '<=' ? sc <= r.threshold : false;
    if (hit) recommendations.push({ subscale: r.subscale, color: r.color || '#1b5e8a', items: r.items || [] });
  }
  if (!recommendations.length && Array.isArray(schema.defaultRecommendations) && schema.defaultRecommendations.length) {
    recommendations.push({ subscale: 'جمع‌بندی', color: '#0f6b6b', items: schema.defaultRecommendations });
  }
  const level = hp >= 70 ? 'سطح بالا' : hp >= 40 ? 'سطح متوسط' : 'سطح پایین';
  return {
    subscales,
    total: {
      raw: totalRaw,
      max: totalMax,
      hp,
      level,
      displayValue: `${totalRaw}/${totalMax} (${hp}%)`,
      label_fa: schema.totalLabel_fa || 'شاخص کلی آزمون',
    },
    recommendations,
    extras: { mode: 'default' },
  };
}
