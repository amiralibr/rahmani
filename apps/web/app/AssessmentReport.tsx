'use client';
import Bi from './Bi';
import React, { useState } from 'react';

type Props = {
  schema: any;
  result: any;
  meta?: any;
  form: string;
  age: string;
  en?: boolean;
  createdAt?: string;
  submissionId?: string;
  paymentId?: string;
};


function AiAssessmentInsightCard({
  schema,
  result,
  subs,
  en,
}: {
  schema: any;
  result: any;
  subs: any[];
  en: boolean;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [data, setData] = useState<{
    summary: string;
    priorities: string[];
    strengths: string[];
    next_steps: string[];
    links: { label: string; href: string; tag?: string }[];
    ai_powered: boolean;
  } | null>(null);

  async function runAnalysis() {
    setBusy(true);
    setErr('');
    try {
      const subscales = (subs || []).map((s: any) => {
        const entry = result?.subscales?.[s.key] ?? result?.scores?.[s.key];
        const score = typeof entry === 'object' ? Number(entry?.score ?? 0) : Number(entry ?? 0);
        const max = Number(s.max || s.maxScore || entry?.max || 100);
        const level = typeof entry === 'object' ? String(entry?.level_label || entry?.level || '') : '';
        return { name: en ? s.name_en || s.name : s.name, score, max, level };
      });
      const r = await fetch('/api/v1/ai/assessment-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          test_slug: schema?.slug || '',
          test_title: en ? schema?.title_en || schema?.title : schema?.title || '',
          overall_label: String(result?.overall?.label_en && en ? result.overall.label_en : result?.overall?.label || ''),
          subscales,
          lang: en ? 'en' : 'fa',
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Error');
      setData(d);
    } catch {
      setErr(t('دریافت تحلیل هوشمند ممکن نشد؛ دوباره تلاش کنید.', 'Could not generate AI insight; please retry.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ai-insight-card">
      <div className="ai-insight-head">
        <div className="ai-insight-title-wrap">
          <span className="ai-insight-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
              <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
            </svg>
          </span>
          <div>
            <span className="ai-badge-pill">
              {t('تحلیل هوشمند بدون ارسال اطلاعات هویتی', 'Privacy-First Smart Analysis')}
            </span>
            <h3>{t('جمع‌بندی هوشمند چندمتغیره و پیشنهاد مسیر', 'Multivariate Smart Summary & Next Steps')}</h3>
            <p>
              {t(
                'الگوی هم‌زمان همهٔ خرده‌مقیاس‌های این گزارش را تحلیل می‌کند و اولویت‌های پیگیری و گام بعدی را پیشنهاد می‌دهد.',
                'Synthesizes cross-subscale patterns across your report and suggests practical next steps.',
              )}
            </p>
          </div>
        </div>
        <button type="button" className="ai-cta-btn" disabled={busy} onClick={() => void runAnalysis()}>
          {busy
            ? t('در حال تحلیل نیمرخ…', 'Analyzing profile…')
            : data
              ? t('به‌روزرسانی تحلیل', 'Refresh analysis')
              : t('دریافت تحلیل هوشمند', 'Generate Smart Analysis')}
        </button>
      </div>

      {err && <p className="wbn-alert err">{err}</p>}

      {data && (
        <div className="ai-insight-body">
          <div className="ai-insight-summary">
            <p>{data.summary}</p>
          </div>

          <div className="ai-insight-grid">
            {data.priorities.length > 0 && (
              <div className="ai-insight-panel is-priority">
                <h4>{t('اولویت‌های پیگیری', 'Key Priorities')}</h4>
                <ul>{data.priorities.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
            {data.strengths.length > 0 && (
              <div className="ai-insight-panel is-strength">
                <h4>{t('نقاط مرجع و مقایسه', 'Baseline & Strengths')}</h4>
                <ul>{data.strengths.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            )}
          </div>

          {data.next_steps.length > 0 && (
            <div className="ai-insight-steps">
              <h4>{t('گام‌های پیشنهادی بعدی', 'Recommended Next Steps')}</h4>
              <ol>{data.next_steps.map((x, i) => <li key={i}>{x}</li>)}</ol>
            </div>
          )}

          {data.links.length > 0 && (
            <div className="ai-links ai-insight-links">
              {data.links.map((l) => (
                <a key={l.href} href={l.href} className="ai-link-chip">
                  <span className="ai-link-text">
                    {l.tag && <em className="ai-link-tag">{l.tag}</em>}
                    <span>{l.label}</span>
                  </span>
                  <span className="ai-link-arrow" aria-hidden="true">{en ? '→' : '←'}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function RadarChart({
  schema,
  scores,
  partnerScores,
  en = false,
}: {
  schema: any;
  scores: any;
  partnerScores?: any;
  en?: boolean;
}) {
  const extras = scores?.extras || {};
  const items: any[] =
    Array.isArray(extras?.domainRadar) && extras.domainRadar.length >= 3
      ? extras.domainRadar
      : (schema?.subscales || []).slice(0, 11);

  const n = Math.max(items.length, 3);
  const cx = 210;
  const cy = 190;
  const r = 110;
  const point = (i: number, scale: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * r * scale, cy + Math.sin(a) * r * scale];
  };
  const polygon = (scale: number) => items.map((_: any, i: number) => point(i, scale).join(',')).join(' ');

  const points = items.map((s: any, i: number) => {
    const rawScore = s.score !== undefined ? Number(s.score) : Number(scores?.[s.key]?.score ?? scores?.[s.key] ?? 0);
    const max = Number(s.max || s.maxScore) || 24;
    return { s, i, score: rawScore, max, p: point(i, Math.min(1, Math.max(0, rawScore / max))) };
  });

  const partnerPts =
    partnerScores && typeof partnerScores === 'object'
      ? items.map((s: any, i: number) => {
          const pVal = Number(partnerScores[s.key]?.score ?? partnerScores[s.key] ?? 0);
          const max = Number(s.max || s.maxScore) || 24;
          return { p: point(i, Math.min(1, Math.max(0, pVal / max))) };
        })
      : null;

  return (
    <svg
      className="assessment-radar"
      data-testid="radar-chart"
      role="img"
      aria-label={en ? 'Subscale radar chart' : 'نمودار رادار خرده‌مقیاس‌ها'}
      viewBox="0 0 420 390"
    >
      <title>{en ? 'Assessment subscale scores' : 'نمره خرده‌مقیاس‌های آزمون'}</title>
      {[0.25, 0.5, 0.75, 1].map((scale, i) => (
        <polygon key={scale} points={polygon(scale)} fill="none" stroke="#cbd5d1" strokeWidth="1" aria-label={`${(i + 1) * 25}%`} />
      ))}
      {items.map((s: any, i: number) => {
        const [x, y] = point(i, 1);
        return <line key={s.key || i} x1={cx} y1={cy} x2={x} y2={y} stroke="#9aa9a3" strokeWidth="1" />;
      })}
      <polygon
        points={points.map((x) => x.p.join(',')).join(' ')}
        fill="rgba(39,169,108,.22)"
        stroke="#1B5E8A"
        strokeWidth="2.5"
      />
      {partnerPts && (
        <polygon
          points={partnerPts.map((x: any) => x.p.join(',')).join(' ')}
          fill="rgba(201,69,94,.18)"
          stroke="#c9455e"
          strokeWidth="2.5"
          strokeDasharray="5 3"
        />
      )}
      {points.map(({ s, p, score, max }, idx: number) => (
        <g key={s.key || idx}>
          <circle cx={p[0]} cy={p[1]} r="4.5" fill={s.color || '#26765b'} stroke="white" strokeWidth="2">
            <title>{`${(en ? s.name_en || s.name : s.name) || s.key}: ${score}/${max}`}</title>
          </circle>
        </g>
      ))}
      {items.map((s: any, i: number) => {
        const [x, y] = point(i, 1.24);
        return (
          <text
            key={s.key || i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="11"
            fontWeight="700"
            fill="#0D3A5C"
          >
            {(en ? s.name_en || s.name : s.name) || s.key}
          </text>
        );
      })}
    </svg>
  );
}

export default function AssessmentReport({ schema, result, meta = {}, form, age, en = false, createdAt, submissionId, paymentId }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfErr, setPdfErr] = useState('');

  const subs: any[] = schema?.subscales || [];
  const scores: Record<string, any> = result?.subscales || {};
  const totalObj: any = result?.total || {};
  const extras: any = result?.extras || {};

  const formLabel =
    schema?.forms?.find((x: any) => x.key === form)?.[en ? 'label_en' : 'label'] ||
    schema?.forms?.find((x: any) => x.key === form)?.label ||
    form;
  const ageLabel =
    schema?.ageGroups?.find((x: any) => String(x.key) === String(age))?.[en ? 'label_en' : 'label'] ||
    schema?.ageGroups?.find((x: any) => String(x.key) === String(age))?.label ||
    age;

  const hp = Number(totalObj?.hp ?? 0);
  const rawLevel = String(totalObj?.level || '—');
  const levelColor =
    rawLevel.includes('مطلوب') || rawLevel.includes('سالم') || rawLevel.includes('خوب') || hp >= 75
      ? '#23875a'
      : rawLevel.includes('توجه') || rawLevel.includes('متوسط') || hp >= 55
        ? '#bd8509'
        : '#b42318';

  const when = createdAt ? new Date(createdAt) : new Date();
  const dateStr = when.toLocaleDateString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext');

  async function downloadPdf() {
    if (!submissionId) {
      window.print();
      return;
    }
    setPdfBusy(true);
    setPdfErr('');
    try {
      const r = await fetch(`/api/v1/assessments/submissions/${encodeURIComponent(submissionId)}/pdf?lang=${en ? 'en' : 'fa'}${paymentId ? `&paymentId=${encodeURIComponent(paymentId)}` : ''}`, {
        credentials: 'include',
      });
      if (!r.ok) throw new Error('PDF failed');
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aramesh-badsaba-report-${submissionId.slice(0, 8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setPdfErr(
        t(
          'تولید فایل PDF با خطا روبه‌رو شد. می‌توانید از دکمهٔ «چاپ / ذخیره PDF» استفاده کنید.',
          'Direct PDF export failed. You can use the Print / Save PDF button instead.'
        )
      );
    } finally {
      setPdfBusy(false);
    }
  }

  const actionsBar = (
    <div className="saba-report-actions assessment-no-print">
      <button type="button" className="solid" disabled={pdfBusy} onClick={downloadPdf}>
        {pdfBusy ? t('در حال ساخت فایل PDF…', 'Generating PDF…') : t('دانلود فایل PDF گزارش', 'Download PDF Report')}
      </button>
      <button type="button" className="outline" onClick={() => window.print()}>
        {t('چاپ صفحه', 'Print page')}
      </button>
      {pdfErr && (
        <p className="saba-assess-alert" role="alert">
          {pdfErr}
        </p>
      )}
    </div>
  );

  // Build partner scores map for couple mode radar
  const partnerRadarMap =
    extras?.couple?.needComparisons && Array.isArray(extras.couple.needComparisons)
      ? Object.fromEntries(extras.couple.needComparisons.map((c: any) => [c.key, { score: c.partner }]))
      : undefined;

  // Relevant subscales to show as cards
  const visibleSubs =
    schema?.scoringMode === 'talent_battery' && Array.isArray(extras?.sections)
      ? subs.filter((s: any) => extras.sections.includes(s.key))
      : subs;

  return (
    <section className="assessment-report saba-modern-report" dir={en ? 'ltr' : 'rtl'}>
      {actionsBar}

      {extras?.crisisAlert && (
        <div className="saba-crisis-banner" role="alert">
          <strong><Bi name="bi-exclamation-triangle-fill" /> {t('هشدار بالینی فوری', 'Urgent Clinical Alert')}</strong>
          <p>{extras.crisisAlert}</p>
        </div>
      )}

      {extras?.specialAlert && (
        <div className="saba-special-alert" role="note">
          <strong><Bi name="bi-clipboard2-pulse" /> {t('نکته افتراقی بالینی', 'Clinical Differential Note')}</strong>
          <p>{extras.specialAlert}</p>
        </div>
      )}

      <div className="assessment-letterhead">
        <img className="assessment-institute-logo" src="/brand/abs-logo.png" alt="Aramesh Badsaba Institute" />
        <strong>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Educational Psychology & Academic Services Institute')}</strong>
        <div>{t('دکتر ابوالفضل رحمانی | روان‌شناس و مدرس دانشگاه', 'Dr. Abolfazl Rahmani | Psychologist & University Lecturer')}</div>
        <small dir="auto">{t('۰۲۱-۴۴۸۹۳۰۰۵ · ۰۹۰۲۲۷۷۰۶۶۲ · info@saba-aramesh.ir · @psycho_a49', '+98 21 4489 3005 · +98 902 277 0662 · info@saba-aramesh.ir · @psycho_a49')}</small>
      </div>

      <header className="assessment-report-head">
        <div>
          <h1>{en ? result?.title_en || schema?.title_en || '' : result?.title_fa || schema?.title_fa || t('گزارش ارزیابی روان‌شناختی', 'Assessment Report')}</h1>
          <p>
            {formLabel} · {ageLabel} · {dateStr}
          </p>
        </div>
        <div className="assessment-total" style={{ borderColor: levelColor }}>
          <small>{en ? totalObj?.label_en || 'Overall index' : totalObj?.label_fa || 'شاخص کلی'}</small>
          <strong>{totalObj?.displayValue ?? (totalObj?.hp !== undefined ? `${totalObj.hp}/100` : '—')}</strong>
          <b style={{ color: levelColor }}>{en ? totalObj?.level_en || rawLevel : rawLevel}</b>
        </div>
      </header>

      <dl className="assessment-meta">
        {[
          [t('نام آزمودنی', 'Participant'), meta.child_name || meta.name],
          [t('سن', 'Age'), meta.age],
          [t('جنسیت', 'Gender'), meta.gender],
          [t('پایه / تحصیلات', 'Grade / Edu'), meta.grade],
          [t('پاسخ‌دهنده', 'Respondent'), en ? ({ خودش: 'Self', 'مادر': 'Mother', 'پدر': 'Father', 'معلم': 'Teacher', 'مراقب (مربی)': 'Caregiver (Coach)' } as Record<string, string>)[String(meta.respondent_name || meta.respondentName || '').trim()] || (meta.respondent_name || meta.respondentName) : (meta.respondent_name || meta.respondentName)],
        ].map(([label, value]) => (
          <div key={label as string}>
            <dt>{label}</dt>
            <dd>{value || '—'}</dd>
          </div>
        ))}
      </dl>

      {/* Special summary blocks for Couple, Talent Battery, Royesh Omid */}
      {extras?.couple && (
        <div className="saba-special-box">
          <h3><Bi name="bi-heart-pulse" /> {t('نتیجه تطبیق زوجین', 'Couple Compatibility Summary')}</h3>
          <p>
            {t('درصد سازگاری با', 'Compatibility with')} <strong>{extras.couple.partnerName}</strong>:{' '}
            <strong style={{ color: '#c9455e' }}>{extras.couple.overallCompat}{t('٪', '%')}</strong> ({extras.couple.compatLabel})
          </p>
          <div className="saba-couple-grid">
            {(extras.couple.needComparisons || []).map((c: any) => (
              <div className="saba-couple-cell" key={c.key}>
                <b style={{ color: c.color }}>{c.name}</b>
                <div>{t('شما', 'You')}: {c.mine}/5 · {t('همسر', 'Partner')}: {c.partner}/5</div>
                <small>{t(`هم‌خوانی: ${c.compat}٪`, `Match: ${c.compat}%`)}</small>
              </div>
            ))}
          </div>
        </div>
      )}

      {extras?.mbti && (
        <div className="saba-special-box">
          <h3><Bi name="bi-cpu" /> {t('تیپ شخصیتی MBTI', 'MBTI Personality Type')}: <span className="saba-pill-code">{extras.mbti.type}</span> {extras.mbti.info?.name ? `(${extras.mbti.info.name})` : ''}</h3>
          {extras.mbti.info?.desc && <p>{extras.mbti.info.desc}</p>}
        </div>
      )}

      {extras?.disc && (
        <div className="saba-special-box">
          <h3><Bi name="bi-bullseye" /> {t('سبک رفتاری DISC', 'DISC Behavioral Style')}: <span className="saba-pill-code">{extras.disc.code}</span> {extras.disc.info?.name ? `(${extras.disc.info.name})` : ''}</h3>
          {extras.disc.info?.traits && <p>{t('ویژگی‌ها:', 'Traits:')} {extras.disc.info.traits}</p>}
          {extras.disc.info?.careers && <p>{t('حوزه‌های پیشنهادی:', 'Suggested fields:')} {extras.disc.info.careers}</p>}
        </div>
      )}

      {extras?.gardner && (
        <div className="saba-special-box">
          <h3><Bi name="bi-lightbulb" /> {t('هوش‌های برتر گاردنر', 'Top Gardner Intelligences')}: {(extras.gardner.top3 || []).join('، ')}</h3>
          <div className="saba-tags-row">
            {(extras.gardner.sorted || []).map((g: any) => (
              <span className="saba-tag-chip" key={g.key}><Bi name={g.info?.icon || 'bi-stars'} /> {g.key}: {g.pct}{t('٪', '%')}</span>
            ))}
          </div>
        </div>
      )}

      {extras?.holland && (
        <div className="saba-special-box">
          <h3><Bi name="bi-compass" /> {t('کد رغبت شغلی هالند (RIASEC)', 'Holland Career Code')}: <span className="saba-pill-code">{extras.holland.code}</span></h3>
          <div className="saba-tags-row">
            {(extras.holland.sorted || []).map((h: any) => (
              <span className="saba-tag-chip" key={h.key}>{h.name} ({h.key}): {h.pct}{t('٪', '%')}</span>
            ))}
          </div>
        </div>
      )}

      {extras?.topTalent && (
        <div className="saba-special-box">
          <h3><Bi name="bi-flower1" /> {t('پروفایل رویش امید', 'Royesh Omid Profile')}</h3>
          <p>
            {t('استعداد برتر:', 'Top talent:')} <strong>{extras.topTalent}</strong> ·{' '}
            {t('رغبت غالب:', 'Top interest:')} <strong>{extras.topInterest}</strong> ·{' '}
            {t('تیپ MBTI:', 'MBTI:')} <strong>{extras.mbtiType}</strong> {extras.mbtiName ? `(${extras.mbtiName})` : ''}
          </p>
        </div>
      )}

      {Array.isArray(extras?.careers) && extras.careers.length > 0 && (
        <div className="saba-special-box">
          <h3><Bi name="bi-mortarboard" /> {t('پیشنهادات رشته تحصیلی و مسیر شغلی', 'Recommended Academic Majors & Careers')}</h3>
          <div className="saba-careers-grid">
            {extras.careers.slice(0, 6).map((c: any, idx: number) => (
              <div className="saba-career-item" key={idx}>
                <strong>{c.name}</strong>
                <div><small>{t('رشته‌ها:', 'Majors:')} {(c.majors || []).join('، ')}</small></div>
                <div><small>{t('مشاغل:', 'Careers:')} {(c.jobs || []).join('، ')}</small></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="assessment-chart-wrap">
        <h2>{t('نمای کلی خرده‌مقیاس‌ها', 'Subscale overview')}</h2>
        <RadarChart schema={schema} scores={scores} partnerScores={partnerRadarMap} en={en} />
      </div>

      <div className="assessment-score-cards">
        {visibleSubs.map((s: any) => {
          const scObj = scores[s.key];
          const scoreVal = typeof scObj === 'object' && scObj !== null ? Number(scObj.score ?? 0) : Number(scObj ?? 0);
          const max = Number(typeof scObj === 'object' && scObj !== null && scObj.max ? scObj.max : s.max || s.maxScore || 24);
          const pct = Math.min(100, Math.max(0, Math.round((scoreVal / Math.max(1, max)) * 100)));
          const interpretation = (s.levels || []).find((l: any) => scoreVal <= l.max);
          const lvlLabel = en ? ((typeof scObj === 'object' && (scObj?.level_en || scObj?.level)) || interpretation?.label_en || interpretation?.label || '—') : ((typeof scObj === 'object' && scObj?.level) || interpretation?.label || '—');

          return (
            <article
              className="assessment-score-card"
              key={s.key}
              style={{ '--scale-color': s.color || '#1B5E8A', '--level-bg': interpretation?.bg || '#f4f8fb' } as React.CSSProperties}
            >
              <header>
                <h3>{s.icon ? <><Bi name={s.icon} /> </> : null}{en ? s.name_en || s.name : s.name}</h3>
                <b>{pct}%</b>
              </header>
              {(en ? s.desc_en || s.desc : s.desc) && <p>{en ? s.desc_en || s.desc : s.desc}</p>}
              <div className="assessment-bar">
                <i style={{ width: `${pct}%` }} />
              </div>
              <div className="assessment-score-line">
                <strong>{scoreVal} / {max}</strong>
                <b>{lvlLabel}</b>
              </div>
              {(en ? interpretation?.text_en || interpretation?.text : interpretation?.text) && <p className="assessment-interpretation">{en ? interpretation?.text_en || interpretation?.text : interpretation?.text}</p>}
            </article>
          );
        })}
      </div>

      <section className="assessment-recommendations">
        <h2>{t('تحلیل و توصیه‌های مداخلاتی', 'Analysis & intervention recommendations')}</h2>
        {(result?.recommendations || []).map((r: any, i: number) =>
          typeof r === 'string' ? (
            <p key={i}>• {r}</p>
          ) : (
            <article key={r.subscale || i}>
              <h3>
                <i style={{ background: r.color || '#1B5E8A' }} />
                {((sub: any) => (en ? sub?.name_en || sub?.name : sub?.name))(subs.find((s: any) => s.key === r.subscale)) || r.subscale}
              </h3>
              <ul>
                {(r.items || []).map((x: string, j: number) => (
                  <li key={j}>{x}</li>
                ))}
              </ul>
            </article>
          )
        )}
      </section>

      <AiAssessmentInsightCard schema={schema} result={result} subs={subs} en={Boolean(en)} />

      <aside className="assessment-disclaimer">
        <strong>{t('یادآوری مهم', 'Important note')}</strong>
        <p>
          {t(
            'این ابزار صرفاً غربالگری است و جایگزین ارزیابی و تشخیص تخصصی روان‌شناس نیست.',
            'This is a screening tool only and is not a substitute for a psychologist’s professional assessment.'
          )}
        </p>
      </aside>
      {actionsBar}
    </section>
  );
}
