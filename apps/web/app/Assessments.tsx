'use client';
import Bi from './Bi';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import AssessmentReport from './AssessmentReport';
import SiteHeader from './SiteHeader';
import Foot from './Foot';

type Test = {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  version_label?: string;
  instructions_fa?: string;
  instructions_en?: string;
  is_paid: boolean;
  price_irr: number;
  category?: string;
  age_label_fa?: string;
  age_label_en?: string;
  duration_min?: number;
  icon?: string;
  accent?: string;
  scoring_mode?: string;
  schema_json?: any;
};

function toLatinDigits(v: string) {
  return v.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

function flatten(raw: any) {
  if (!raw) return null;
  const forms = Array.isArray(raw.forms)
    ? raw.forms.map((x: any) => (typeof x === 'string' ? { key: x, label: x, label_en: x } : { key: x.key, label: x.label || x.key, label_en: x.label_en || x.label || x.key }))
    : [];
  const ages = Array.isArray(raw.ageGroups)
    ? raw.ageGroups.map((x: any) => (typeof x === 'string' ? { key: String(x), label: String(x), label_en: String(x) } : { key: String(x.key), label: x.label || String(x.key), label_en: x.label_en || x.label || String(x.key) }))
    : [];
  const questions: any[] = [];
  if (Array.isArray(raw.questions)) {
    questions.push(...raw.questions);
  } else {
    for (const [fKey, groups] of Object.entries(raw.questions || {}) as any) {
      for (const [aKey, items] of Object.entries(groups) as any) {
        (items || []).forEach((q: any, i: number) => {
          questions.push({ id: `${fKey}-${aKey}-${i + 1}`, form: fKey, ageGroup: String(aKey), subscale: q.s, text_fa: q.t, text_en: q.t_en || q.text_en, options: raw.likert });
        });
      }
    }
  }
  return {
    ...raw,
    forms,
    ageGroups: ages,
    questions,
    subscales: (raw.subscales || []).map((s: any) => ({ ...s, max: s.max || s.maxScore || 24 })),
  };
}

function MatrixShape({ shape, color, scale }: { shape: string; color: string; scale: number }) {
  const size = 18 + scale * 10;
  const half = 50 - size / 2;
  return (
    <svg viewBox="0 0 100 100" style={{ width: '66%', height: '66%' }}>
      {shape === 'circle' && <circle cx="50" cy="50" r={size / 2} fill={color} />}
      {shape === 'square' && <rect x={half} y={half} width={size} height={size} fill={color} />}
      {shape === 'triangle' && (
        <polygon points={`50,${50 - size / 1.4} ${50 - size / 1.6},${50 + size / 1.8} ${50 + size / 1.6},${50 + size / 1.8}`} fill={color} />
      )}
      {shape === 'diamond' && (
        <polygon points={`50,${50 - size / 1.5} ${50 + size / 1.5},50 50,${50 + size / 1.5} ${50 - size / 1.5},50`} fill={color} />
      )}
    </svg>
  );
}

function SpeedSymbolGame({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const symbols: string[] = Array.isArray(q.symbols) && q.symbols.length ? q.symbols : ['bi-star-fill', 'bi-circle-fill', 'bi-triangle-fill', 'bi-square-fill', 'bi-diamond-fill', 'bi-heart-fill'];
  const duration = Number(q.durationSec || 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(value !== undefined);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [targetIdx, setTargetIdx] = useState(0);
  const [grid, setGrid] = useState<string[]>([]);
  const [doneIdx, setDoneIdx] = useState<number[]>([]);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const scoreRef = useRef(0);

  function makeBoard() {
    const tIdx = Math.floor(Math.random() * symbols.length);
    const cells: string[] = [];
    for (let i = 0; i < 24; i++) {
      if (Math.random() < 0.35) {
        cells.push(symbols[tIdx]);
      } else {
        let r = Math.floor(Math.random() * symbols.length);
        if (r === tIdx) r = (r + 1) % symbols.length;
        cells.push(symbols[r]);
      }
    }
    setTargetIdx(tIdx);
    setGrid(cells);
    setDoneIdx([]);
    setCorrect(0);
    setWrong(0);
    scoreRef.current = 0;
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          setFinished(true);
          onChange(Math.max(0, scoreRef.current));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, onChange]);

  function startRound() {
    makeBoard();
    setTimeLeft(duration);
    setFinished(false);
    setRunning(true);
  }

  function tapCell(idx: number) {
    if (!running || doneIdx.includes(idx)) return;
    const hit = grid[idx] === symbols[targetIdx];
    const nextCorrect = correct + (hit ? 1 : 0);
    const nextWrong = wrong + (!hit ? 1 : 0);
    const net = Math.max(0, nextCorrect - nextWrong);
    setCorrect(nextCorrect);
    setWrong(nextWrong);
    scoreRef.current = net;
    setDoneIdx((prev) => [...prev, idx]);
    onChange(net);
  }

  return (
    <div style={{ background: '#f4f9f8', border: '1px solid #cce0de', borderRadius: 12, padding: 14, marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <strong style={{ color: '#1c4f4f' }}>
          {en ? `Time left: ${timeLeft}s` : `زمان باقی‌مانده: ${timeLeft} ثانیه`}
        </strong>
        <span>
          {en ? `Correct: ${correct} | Errors: ${wrong}` : `درست: ${correct} | خطا: ${wrong}`}
        </span>
        {value !== undefined && (
          <span style={{ background: '#e3f5ea', color: '#2e8b57', padding: '2px 10px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
            {en ? `Recorded score: ${value}/24` : `نمره ثبت‌شده: ${value} از ۲۴`}
          </span>
        )}
      </div>
      {!running ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="solid" onClick={startRound}>
            {finished
              ? (en ? 'Play again (60s)' : 'اجرای مجدد بازی ۶۰ ثانیه‌ای')
              : (en ? 'Start 60s speed task' : 'شروع بازی ۶۰ ثانیه‌ای')}
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            {en ? 'Or enter raw score (0–24):' : 'یا ثبت مستقیم نمره خام (۰ تا ۲۴):'}
            <input
              type="number"
              min={0}
              max={24}
              value={value ?? ''}
              onChange={(e) => onChange(Math.max(0, Math.min(24, Number(e.target.value) || 0)))}
              style={{ width: 76, padding: '4px 8px' }}
            />
          </label>
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: 10, fontSize: 15 }}>
            {en ? 'Target symbol:' : 'نماد هدف را لمس کنید:'}{' '}
            <strong style={{ fontSize: 26, background: '#fff', padding: '2px 12px', borderRadius: 8, border: '2px solid #2a6f6f' }}>
              <Bi name={symbols[targetIdx]} />
            </strong>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }}>
            {grid.map((sym, idx) => {
              const isDone = doneIdx.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isDone}
                  onClick={() => tapCell(idx)}
                  style={{
                    aspectRatio: '1 / 1',
                    fontSize: 22,
                    borderRadius: 10,
                    border: '2px solid #d4e2e2',
                    background: isDone ? '#e9efef' : '#fff',
                    opacity: isDone ? 0.45 : 1,
                    cursor: isDone ? 'default' : 'pointer',
                  }}
                >
                  {sym}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function Assessments({ en = false }: { en?: boolean }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [item, setItem] = useState<Test | null>(null);
  const [code, setCode] = useState('');
  const [group, setGroup] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [form, setForm] = useState('');
  const [age, setAge] = useState('');
  const [pageIdx, setPageIdx] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [filter, setFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentBasis, setConsentBasis] = useState('self_screening');
  const t = (fa: string, eng: string) => (en ? eng : fa);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    fetch('/api/v1/assessments?lang=' + (en ? 'en' : 'fa'), { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (active && Array.isArray(data)) setTests(data);
        else if (active) throw Error();
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [en, retry]);

  useEffect(() => {
    if (typeof window === 'undefined' || !tests.length || item) return;
    const sp = new URLSearchParams(window.location.search);
    const qCode = sp.get('code');
    const qSlug = sp.get('slug');
    const qPay = sp.get('payment_id');
    const qPaid = sp.get('paid');
    if (qPaid === '0') setMessage(t('پرداخت آنلاین تکمیل نشد. می‌توانید دوباره تلاش کنید یا با کد گروهی وارد شوید.', 'Online payment was not completed. Please try again or use a group code.'));
    if (qCode) {
      setCode(qCode);
      void fetch('/api/v1/assessments/groups/lookup?code=' + encodeURIComponent(qCode))
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          const found = tests.find((x) => x.id === data.test_id) || ({ id: data.test_id, slug: data.slug, title_fa: data.title_fa, title_en: data.title_en, description_fa: '', description_en: '', is_paid: false, price_irr: 0 } as Test);
          void open(found, data);
        });
      return;
    }
    if (qSlug) {
      const found = tests.find((x) => x.slug === qSlug);
      if (found) void open(found, undefined, qPay || undefined);
    }
  }, [tests]);

  const open = async (x: Test, presetGroup?: any, presetPaymentId?: string) => {
    setMessage('');
    const r = await fetch('/api/v1/assessments/' + x.slug, { cache: 'no-store' });
    if (!r.ok) {
      setMessage(t('بارگذاری آزمون ممکن نشد.', 'Could not load assessment.'));
      return;
    }
    const a = await r.json();
    const flat = flatten(a.schema_json);
    const defaultForm = flat?.forms?.[0]?.key || 'parent';
    const defaultAge = flat?.ageGroups?.[0]?.key || '1';
    let resolvedPay: string | null = presetPaymentId || null;
    if (a.is_paid && !presetGroup?.is_paid_by_org && !resolvedPay) {
      const pr = await fetch('/api/v1/assessments/' + x.slug + '/my-payment', { credentials: 'include', cache: 'no-store' }).catch(() => null);
      if (pr && pr.ok) {
        const pd = await pr.json().catch(() => null);
        if (pd?.payment_id) resolvedPay = pd.payment_id;
      }
    }
    setItem(a);
    setGroup(presetGroup || null);
    setPaymentId(resolvedPay);
    setForm(defaultForm);
    setAge(defaultAge);
    setPageIdx(0);
    setAnswers({});
    setResult(null);
    setSubmissionId(null);
    setConsentAccepted(false);
    setShowMissing(false);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function startCheckout() {
    if (!item) return;
    setPaying(true);
    setMessage('');
    try {
      const r = await fetch('/api/v1/assessments/' + item.slug + '/checkout', { method: 'POST', credentials: 'include' });
      const data = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setMessage(t('برای پرداخت آنلاین، ابتدا از منوی بالای سایت وارد «حساب کاربری» خود شوید و سپس همین صفحه را باز کنید.', 'Please sign in to your Client Account first to pay online.'));
        return;
      }
      if (!r.ok) {
        setMessage(data.message || t('درگاه پرداخت آنلاین هنوز فعال نشده است. می‌توانید با کد گروهی وارد شوید.', 'Online payment gateway is not enabled yet. You can enter via a group code.'));
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.payment_id) {
        setPaymentId(data.payment_id);
        setMessage(t('پرداخت تأیید شد. اکنون می‌توانید آزمون را تکمیل و ثبت کنید.', 'Payment verified. You can now submit the assessment.'));
      }
    } catch {
      setMessage(t('خطا در اتصال به درگاه پرداخت.', 'Error connecting to payment gateway.'));
    } finally {
      setPaying(false);
    }
  }

  const schema = useMemo(() => flatten(item?.schema_json), [item]);
  const questions = useMemo(
    () => (schema?.questions || []).filter((q: any) => q.form === form && String(q.ageGroup) === String(age)),
    [schema, form, age]
  );

  // For talent_battery, subscales shown during answering match selected form/section
  const activeSubscales = useMemo(() => {
    const subs = schema?.subscales || [];
    if (schema?.scoringMode === 'talent_battery' && form !== 'full') {
      return subs.filter((s: any) => s.key === form);
    }
    return subs;
  }, [schema, form]);

  const pageSize = Number(schema?.pageSize || 20);
  const totalPages = Math.max(1, Math.ceil(questions.length / pageSize));
  const pagedQuestions = useMemo(
    () => questions.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize),
    [questions, pageIdx, pageSize]
  );

  const unanswered = useMemo(
    () => questions.filter((q: any) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === ''),
    [questions, answers]
  );
  const done = questions.length - unanswered.length;

  function jumpToFirstMissing() {
    const first = unanswered[0];
    if (!first) return;
    const idxInAll = questions.findIndex((q: any) => q.id === first.id);
    if (idxInAll >= 0) {
      const targetPage = Math.floor(idxInAll / pageSize);
      if (targetPage !== pageIdx) setPageIdx(targetPage);
    }
    setShowMissing(true);
    setTimeout(() => {
      const el = document.getElementById('q-' + first.id);
      if (el) {
        const det = el.closest('details');
        if (det) det.open = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    if (!String(meta.child_name || '').trim() || !String(meta.respondent_name || '').trim()) {
      if (pageIdx !== 0) setPageIdx(0);
      setMessage(
        t(
          'لطفاً نام آزمودنی / مراجع و نوع پاسخ‌دهنده / ارزیاب را در ابتدای صفحه اول انتخاب کنید.',
          'Please enter the participant name and select the respondent / assessor at the top of the first page.'
        )
      );
      setTimeout(() => {
        document.getElementById('respondent-fields-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return;
    }
    if (unanswered.length > 0) {
      setShowMissing(true);
      setMessage(
        t(
          `هنوز ${unanswered.length} سؤال بی‌پاسخ مانده است. به اولین سؤال بی‌پاسخ منتقل شدید.`,
          `${unanswered.length} question(s) are still unanswered. Jumped to the first missing item.`
        )
      );
      jumpToFirstMissing();
      return;
    }
    if (!consentAccepted) {
      if (pageIdx < totalPages - 1) setPageIdx(totalPages - 1);
      setMessage(
        t(
          'لطفاً تیک «رضایت آگاهانه» را در پایان آخرین صفحه فعال کنید.',
          'Please check the informed consent box at the end of the last page.'
        )
      );
      setTimeout(() => {
        document.getElementById('assessment-consent-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch('/api/v1/assessments/' + item?.slug + '/submit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: en ? 'en' : 'fa',
          formType: form,
          ageGroup: age,
          answers,
          groupCode: group ? code : undefined,
          paymentId: paymentId || undefined,
          respondentMeta: {
            ...meta,
            age: meta.age ? toLatinDigits(String(meta.age)) : undefined,
            consent_accepted: consentAccepted,
            consent_basis: consentBasis,
            test_version: item?.version_label || '1.0',
          },
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMessage(
          Array.isArray(data.message)
            ? data.message.join(' · ')
            : data.message || t('ثبت پاسخ‌ها ناموفق بود. لطفاً دوباره تلاش کنید.', 'Submission failed. Please try again.')
        );
        return;
      }
      setSubmissionId(data.id || null);
      setResult(data.result);
      setMessage('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setMessage(
        t(
          'خطا در ارتباط با سرور. اتصال اینترنت را بررسی و دوباره تلاش کنید.',
          'Network error. Please check your connection and try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  const categoryLabels: Record<string, [string, string]> = {
    all: ['همه دسته‌ها', 'All categories'],
    clinical: ['بالینی و شخصیت', 'Clinical & Personality'],
    child_teen: ['کودک و نوجوان', 'Child & Teen'],
    talent: ['استعداد و هدایت شغلی', 'Talent & Career'],
    cognitive: ['شناختی و هوش', 'Cognitive & IQ'],
    couple: ['زوجین و خانواده', 'Couples & Family'],
  };

  const filteredTests = tests.filter((x) => {
    const matchPrice = filter === 'all' || (filter === 'paid') === x.is_paid;
    const matchCat = catFilter === 'all' || (x.category || 'clinical') === catFilter;
    return matchPrice && matchCat;
  });

  return (
    <>
      <SiteHeader en={en} active="assessments" switchHref={(en ? '/' : '/en/') + 'assessments/'} />
      <main id="main" className="wrap assessments-page">
        <div className="saba-assess-hero">
          <span className="saba-assess-kicker">
            {t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Psychology & Educational Institute')}
          </span>
          <h1>{t('مرکز آزمون‌های روان‌شناختی و غربالگری', 'Psychological Assessments & Screening Center')}</h1>
          <p>
            {t(
              'ابزارهای ارزیابی و غربالگری روان‌شناختی با محاسبهٔ امن در سرور و گزارش تحلیلی و PDF رسمی. این ابزارها جایگزین تشخیص تخصصی روان‌شناس و روان‌پزشک نیستند.',
              'Structured screening instruments with server-side scoring, analytical reports, and official PDF export. Not a substitute for professional clinical diagnosis.'
            )}
          </p>
        </div>

        {!item ? (
          <>
            <div className="saba-assess-toolbar">
              <div className="saba-cat-pills" role="tablist" aria-label={t('دسته‌بندی آزمون‌ها', 'Assessment categories')}>
                {Object.entries(categoryLabels).map(([k, [faLbl, enLbl]]) => (
                  <button
                    key={k}
                    type="button"
                    className={'saba-cat-pill' + (catFilter === k ? ' active' : '')}
                    onClick={() => setCatFilter(k)}
                  >
                    {en ? enLbl : faLbl}
                  </button>
                ))}
              </div>
              <label className="saba-price-filter">
                <span>{t('نوع دسترسی:', 'Access:')}</span>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">{t('همه', 'All')}</option>
                  <option value="free">{t('رایگان', 'Free')}</option>
                  <option value="paid">{t('پولی', 'Paid')}</option>
                </select>
              </label>
            </div>

            <section className="saba-group-code-box">
              <div>
                <h2>{t('ورود با کد آزمون گروهی (مدارس و سازمان‌ها)', 'Join with Group Access Code')}</h2>
                <p>{t('اگر از مدرسه، مرکز یا مشاور خود کد گروهی دریافت کرده‌اید، اینجا وارد کنید.', 'Enter the group access code provided by your school or counselor.')}</p>
              </div>
              <div className="saba-group-code-form">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={t('کد گروهی را وارد کنید', 'Enter group code')}
                />
                <button
                  type="button"
                  className="outline"
                  onClick={async () => {
                    if (!code.trim()) {
                      setMessage(t('لطفاً کد گروهی را وارد کنید.', 'Please enter a group code.'));
                      return;
                    }
                    const r = await fetch('/api/v1/assessments/groups/lookup?code=' + encodeURIComponent(code.trim()));
                    if (r.ok) {
                      const data = await r.json();
                      const found = tests.find((x) => x.id === data.test_id) || { id: data.test_id, slug: data.slug, title_fa: data.title_fa, title_en: data.title_en, description_fa: '', description_en: '', is_paid: false, price_irr: 0 };
                      await open(found as Test, data);
                    } else {
                      setMessage(t('کد گروهی نامعتبر یا منقضی است.', 'Invalid or expired group code.'));
                    }
                  }}
                >
                  {t('ورود به گروه', 'Join group')}
                </button>
              </div>
            </section>

            {message && (
              <p className="saba-assess-alert" role="alert">
                {message}
              </p>
            )}

            <div className="saba-tests-grid">
              {filteredTests.map((x) => (
                <article
                  className="saba-test-card"
                  key={x.id}
                  style={{ '--card-accent': x.accent || '#1B5E8A' } as React.CSSProperties}
                >
                  <div className="saba-test-card-top">
                    <span className="saba-test-icon" aria-hidden="true">
                      <Bi name={x.icon || 'bi-clipboard2-pulse'} />
                    </span>
                    <span className={'saba-price-badge' + (x.is_paid ? ' paid' : ' free')}>
                      {x.is_paid
                        ? t(`${Number(x.price_irr || 0).toLocaleString('fa-IR')} ریال`, `${Number(x.price_irr || 0).toLocaleString()} IRR`)
                        : t('رایگان', 'Free')}
                    </span>
                  </div>
                  <h2>{en ? x.title_en : x.title_fa}</h2>
                  <p className="saba-test-desc">{en ? x.description_en : x.description_fa}</p>
                  <div className="saba-test-meta">
                    {(x.age_label_fa || x.age_label_en) && (
                      <span><Bi name="bi-person" /> {en ? x.age_label_en || x.age_label_fa : x.age_label_fa}</span>
                    )}
                    <span><Bi name="bi-clock" /> {t(`${x.duration_min || 10} دقیقه`, `~${x.duration_min || 10} min`)}</span>
                  </div>
                  <button type="button" className="solid saba-start-btn" onClick={() => open(x)}>
                    {t('شروع آزمون ←', 'Start assessment →')}
                  </button>
                </article>
              ))}
            </div>

            {!filteredTests.length && (
              <div className="empty-state" role={loading ? 'status' : failed ? 'alert' : 'status'}>
                <p>
                  {loading
                    ? t('در حال دریافت آزمون‌ها…', 'Loading assessments…')
                    : failed
                      ? t('دریافت آزمون‌ها ممکن نشد.', 'Assessments could not be loaded.')
                      : t('آزمونی با این فیلتر یافت نشد.', 'No assessments match this filter.')}
                </p>
                {failed && (
                  <button type="button" className="outline" onClick={() => setRetry((n) => n + 1)}>
                    {t('تلاش دوباره', 'Retry')}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="saba-runner-topbar assessment-no-print">
              <button
                type="button"
                className="outline"
                onClick={() => {
                  setItem(null);
                  setResult(null);
                  setSubmissionId(null);
                  setGroup(null);
                  setPageIdx(0);
                  setMessage('');
                }}
              >
                {t('← بازگشت به فهرست آزمون‌ها', '← Back to assessments')}
              </button>
              <span className="saba-ver-pill">
                {t('نسخه', 'v')} {item.version_label || '1.0'}
                {group?.title ? ` · ${group.title}` : ''}
              </span>
            </div>

            <h2 className="assessment-no-print saba-runner-title">{en ? item.title_en : item.title_fa}</h2>

            {(en ? item.instructions_en || item.instructions_fa : item.instructions_fa || item.instructions_en) && (
              <div className="saba-guide-banner assessment-no-print">
                <strong>{t('راهنما و دستورالعمل اجرا', 'Execution instructions')}</strong>
                <p>{en ? item.instructions_en || item.instructions_fa : item.instructions_fa || item.instructions_en}</p>
              </div>
            )}

            {result ? (
              <AssessmentReport
                schema={schema}
                result={result}
                meta={meta}
                form={form}
                age={age}
                en={en}
                submissionId={submissionId || undefined}
                paymentId={paymentId || undefined}
              />
            ) : (
              <>
              {item.is_paid && !group?.is_paid_by_org && !paymentId && (
                <div className="saba-guide-banner" style={{ borderInlineStartColor: '#C8860A', background: '#fffaf0' }}>
                  <strong><Bi name="bi-credit-card" /> {t('آزمون غیررایگان — پرداخت آنلاین از طریق زرین‌پال', 'Paid Assessment — Online Payment')}</strong>
                  <p>
                    {t(
                      `هزینه این آزمون ${Number(item.price_irr || 0).toLocaleString('fa-IR')} ریال (${Math.round(Number(item.price_irr || 0) / 10).toLocaleString('fa-IR')} تومان) است. برای ثبت و دریافت گزارش PDF، ابتدا پرداخت آنلاین را تکمیل کنید یا از صفحه قبل با کد گروهی وارد شوید.`,
                      `This assessment costs ${Number(item.price_irr || 0).toLocaleString()} IRR. Complete online payment first or join via a group access code.`
                    )}
                  </p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    <button type="button" className="solid" disabled={paying} onClick={startCheckout}>
                      {paying ? t('در حال انتقال به درگاه زرین‌پال…', 'Redirecting to payment gateway…') : t('پرداخت آنلاین و فعال‌سازی آزمون', 'Pay online & unlock assessment')}
                    </button>
                    <a className="outline" href={(en ? '/en' : '') + '/account/'}>
                      {t('ورود به حساب کاربری', 'Client login')}
                    </a>
                  </div>
                </div>
              )}
              {item.is_paid && paymentId && (
                <div className="saba-guide-banner" style={{ borderInlineStartColor: '#27A96C', background: '#eefaf3' }}>
                  <strong><Bi name="bi-check-circle-fill" /> {t('پرداخت شما تأیید شده است', 'Payment verified')}</strong>
                  <p>{t('پس از پاسخ‌دهی کامل به سؤالات، گزارش تحلیلی و فایل PDF رسمی برای شما صادر و ایمیل خواهد شد.', 'Complete the items below to generate and email your official PDF report.')}</p>
                </div>
              )}
              <form className="assessment-form saba-assess-form" onSubmit={submit} noValidate>
                {pageIdx === 0 && (
                  <>
                <div className="saba-selectors-grid">
                  {(schema?.forms?.length || 0) > 1 && (
                    <label>
                      <span>{t('نوع فرم / نسخه اجرا', 'Form / Edition')}</span>
                      <select
                        value={form}
                        onChange={(e) => {
                          setForm(e.target.value);
                          setAnswers({});
                          setPageIdx(0);
                          setShowMissing(false);
                          setMessage('');
                        }}
                      >
                        {(schema?.forms || []).map((f: any) => (
                          <option key={f.key} value={f.key}>
                            {en ? f.label_en || f.label : f.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {(schema?.ageGroups?.length || 0) > 1 && (
                    <label>
                      <span>{t('گروه سنی', 'Age group')}</span>
                      <select
                        value={age}
                        onChange={(e) => {
                          setAge(e.target.value);
                          setAnswers({});
                          setPageIdx(0);
                          setShowMissing(false);
                          setMessage('');
                        }}
                      >
                        {(schema?.ageGroups || []).map((a: any) => (
                          <option key={a.key} value={a.key}>
                            {en ? a.label_en || a.label : a.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <fieldset className="respondent-fields" id="respondent-fields-box">
                  <legend>{t('مشخصات آزمودنی و پاسخ‌دهنده', 'Participant and respondent details')}</legend>
                  <label>
                    {t('نام و نام خانوادگی آزمودنی *', 'Participant full name *')}
                    <input
                      value={meta.child_name || ''}
                      onChange={(e) => setMeta({ ...meta, child_name: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    {t('سن', 'Age')}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={meta.age || ''}
                      onChange={(e) => setMeta({ ...meta, age: toLatinDigits(e.target.value).replace(/[^\d]/g, '').slice(0, 2) })}
                    />
                  </label>
                  <label>
                    {t('جنسیت', 'Gender')}
                    <select value={meta.gender || ''} onChange={(e) => setMeta({ ...meta, gender: e.target.value })}>
                      <option value="">{t('انتخاب', 'Select')}</option>
                      <option value="زن">{t('زن / دختر', 'Female')}</option>
                      <option value="مرد">{t('مرد / پسر', 'Male')}</option>
                    </select>
                  </label>
                  <label>
                    {t('پایه / تحصیلات', 'Grade / Education')}
                    <input value={meta.grade || ''} onChange={(e) => setMeta({ ...meta, grade: e.target.value })} />
                  </label>
                  <label>
                    {t('پاسخ‌دهنده / ارزیاب *', 'Respondent / Assessor *')}
                    <select
                      value={meta.respondent_name || ''}
                      onChange={(e) => setMeta({ ...meta, respondent_name: e.target.value })}
                      required
                    >
                      <option value="">{t('انتخاب کنید…', 'Select…')}</option>
                      <option value="خودش">{t('خودش', 'Self')}</option>
                      <option value="مادر">{t('مادر', 'Mother')}</option>
                      <option value="پدر">{t('پدر', 'Father')}</option>
                      <option value="معلم">{t('معلم', 'Teacher')}</option>
                      <option value="مراقب (مربی)">{t('مراقب (مربی)', 'Caregiver (Coach)')}</option>
                    </select>
                  </label>
                  <label>
                    {t('ایمیل جهت ارسال فایل PDF گزارش (اختیاری)', 'Email to receive PDF report (optional)')}
                    <input
                      type="email"
                      dir="ltr"
                      value={meta.email || ''}
                      onChange={(e) => setMeta({ ...meta, email: e.target.value })}
                      placeholder="name@example.com"
                    />
                  </label>
                  {schema?.supportsCoupleCode && (
                    <label>
                      {t('کد زوج (برای تطبیق دو نفر)', 'Couple code (for partner matching)')}
                      <input
                        value={meta.couple_code || ''}
                        onChange={(e) => setMeta({ ...meta, couple_code: e.target.value.trim() })}
                        placeholder={t('مثال: ZOWJ-1404', 'e.g. COUPLE-01')}
                      />
                    </label>
                  )}
                </fieldset>
                  </>
                )}

                <div className="saba-progress-card">
                  <div className="saba-progress-top">
                    <span>
                      {t(
                        `پاسخ‌داده‌شده: ${done} از ${questions.length} سؤال`,
                        `Answered: ${done} of ${questions.length} items`
                      )}
                    </span>
                    {totalPages > 1 && (
                      <span>
                        {t(`صفحه ${pageIdx + 1} از ${totalPages}`, `Page ${pageIdx + 1} of ${totalPages}`)}
                      </span>
                    )}
                  </div>
                  <div className="assessment-progress">
                    <progress value={done} max={questions.length || 1} />
                    <strong>{Math.round((done / Math.max(1, questions.length)) * 100)}{t('٪', '%')}</strong>
                  </div>
                </div>

                {pageIdx < totalPages - 1 && message && (
                  <div className="saba-assess-alert" role="alert">
                    {message}
                  </div>
                )}

                {activeSubscales.map((s: any) => {
                  const subPaged = pagedQuestions.filter((q: any) => q.subscale === s.key);
                  if (!subPaged.length) return null;
                  const subAll = questions.filter((q: any) => q.subscale === s.key);
                  const subDone = subAll.filter((q: any) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== '').length;

                  return (
                    <details className="desk-item saba-subscale-box" key={s.key} open>
                      <summary className="saba-subscale-summary">
                        <span>
                          {s.icon ? <><Bi name={s.icon} /> </> : null}
                          {en ? s.name_en || s.name : s.name}
                        </span>
                        <small className={subDone === subAll.length ? 'ok' : ''}>
                          {subDone}/{subAll.length}
                          {subDone === subAll.length ? <> <Bi name="bi-check2" /></> : null}
                        </small>
                      </summary>
                      {subPaged.map((q: any) => {
                        const qNumber = questions.findIndex((x: any) => x.id === q.id) + 1;
                        const isEmpty = answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === '';
                        const missing = showMissing && isEmpty;

                        return (
                          <fieldset
                            id={'q-' + q.id}
                            className={'assessment-question' + (missing ? ' saba-q-missing' : '')}
                            key={q.id}
                          >
                            <legend>
                              {qNumber}. {en ? q.text_en || q.text_fa || q.id : q.text_fa || q.text_en || q.id}
                            </legend>

                            {q.qType === 'speed_game' ? (
                              <SpeedSymbolGame
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.qType === 'matrix' ? (
                              <div className="saba-matrix-row">
                                {[1, 2, 3].map((sz) => {
                                  const selected = Number(answers[q.id]) === sz;
                                  return (
                                    <button
                                      type="button"
                                      key={sz}
                                      className={'saba-matrix-choice' + (selected ? ' active' : '')}
                                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: sz }))}
                                    >
                                      <MatrixShape shape={q.shape} color={q.color} scale={sz} />
                                      <span>{sz === 1 ? t('کوچک', 'Small') : sz === 2 ? t('متوسط', 'Medium') : t('بزرگ', 'Large')}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : q.qType === 'number' ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                                <input
                                  type="number"
                                  min={0}
                                  max={Number(q.maxVal ?? 20)}
                                  value={answers[q.id] ?? ''}
                                  onChange={(e) => {
                                    const mx = Number(q.maxVal ?? 20);
                                    const val = e.target.value === '' ? undefined : Math.max(0, Math.min(mx, Number(e.target.value)));
                                    setAnswers((prev) => ({ ...prev, [q.id]: val }));
                                  }}
                                  style={{ maxWidth: 130 }}
                                />
                                <small>{t(`بازه مجاز: ۰ تا ${q.maxVal ?? 20}`, `Range: 0–${q.maxVal ?? 20}`)}</small>
                              </div>
                            ) : (
                              <div className="saba-likert-grid">
                                {(q.options || []).map((o: any) => {
                                  const checked = Number(answers[q.id]) === Number(o.value);
                                  return (
                                    <label key={o.value} className={'saba-likert-pill' + (checked ? ' selected' : '')}>
                                      <input
                                        type="radio"
                                        name={q.id}
                                        value={o.value}
                                        checked={checked}
                                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: Number(o.value) }))}
                                      />
                                      <span>{en ? o.label_en || o.label || o.label_fa || o.value : o.label || o.label_fa || o.label_en || o.value}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </fieldset>
                        );
                      })}
                    </details>
                  );
                })}

                {totalPages > 1 && (
                  <div className="saba-pagination-bar">
                    <button
                      type="button"
                      className="outline"
                      disabled={pageIdx === 0}
                      onClick={() => {
                        setPageIdx((p) => Math.max(0, p - 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                    >
                      {t('← صفحه قبل', '← Previous page')}
                    </button>
                    <span>
                      {t(`صفحه ${pageIdx + 1} از ${totalPages}`, `Page ${pageIdx + 1} of ${totalPages}`)}
                    </span>
                    <button
                      type="button"
                      className="outline"
                      disabled={pageIdx >= totalPages - 1}
                      onClick={() => {
                        setPageIdx((p) => Math.min(totalPages - 1, p + 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                    >
                      {t('صفحه بعد →', 'Next page →')}
                    </button>
                  </div>
                )}

                {pageIdx >= totalPages - 1 && (
                  <>
                <fieldset className="desk-item pro-consent-card" id="assessment-consent-box">
                  <legend>{t('رضایت آگاهانه و مبنای انجام ارزیابی', 'Informed consent & basis for assessment')}</legend>
                  <label>
                    {t('مبنای انجام آزمون', 'Purpose / basis')}
                    <select value={consentBasis} onChange={(e) => setConsentBasis(e.target.value)}>
                      <option value="self_screening">{t('غربالگری اولیه و آگاهی فردی/خانوادگی', 'Initial screening & personal/family insight')}</option>
                      <option value="specialist_referral">{t('به توصیهٔ متخصص مؤسسه', 'Recommended by an institute specialist')}</option>
                      <option value="school_group">{t('ارزیابی گروهی / مدرسه با مجوز', 'Authorized school / group assessment')}</option>
                    </select>
                  </label>
                  <label className="pro-consent-check">
                    <input type="checkbox" checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} />
                    <span>
                      {t(
                        'رضایت آگاهانه خود را برای ثبت پاسخ‌ها اعلام می‌کنم و می‌دانم نتیجهٔ خودکار این آزمون جایگزین تشخیص تخصصی روان‌شناس نیست.',
                        'I give informed consent to record these responses and understand that automated scoring is not a clinical diagnosis.'
                      )}
                    </span>
                  </label>
                </fieldset>

                <div className="saba-assess-submit-bar">
                  <div className="saba-assess-status-note">
                    <span>{t(`پاسخ‌داده‌شده: ${done} از ${questions.length}`, `Answered: ${done} of ${questions.length}`)}</span>
                    {unanswered.length > 0 && (
                      <button type="button" className="saba-jump-missing" onClick={jumpToFirstMissing}>
                        {t(`رفتن به اولین سؤال بی‌پاسخ (${unanswered.length} باقی‌مانده) ↑`, `Jump to first unanswered (${unanswered.length} left) ↑`)}
                      </button>
                    )}
                  </div>
                  {message && (
                    <div className="saba-assess-alert" role="alert">
                      {message}
                    </div>
                  )}
                  <button type="submit" className="solid" disabled={submitting || !questions.length}>
                    {submitting ? t('در حال ثبت و محاسبه نتیجه…', 'Submitting & scoring…') : t('ثبت و مشاهده نتیجه', 'Submit and view result')}
                  </button>
                </div>
                  </>
                )}
              </form>
              </>
            )}
          </>
        )}
      </main>
      <Foot en={en} />
    </>
  );
}
