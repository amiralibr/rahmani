'use client';

import { useEffect, useState } from 'react';
import SiteHeader from './SiteHeader';
import Foot from './Foot';

type StageInfo = { key: string; fa: string; en: string };
type DomainInfo = { key: string; fa: string; en: string; tip_fa: string; tip_en: string; color: string };
type EvalItem = { fa: string; en: string; domainIndex: number };

const TOKEN_KEY = 'saba_rba_session_token_v1';

const LIKERT_FA = ['هرگز', 'به‌ندرت', 'گاهی', 'اغلب', 'همیشه'];
const LIKERT_EN = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];

function fmtToman(irr: number, en: boolean) {
  const toman = Math.round(Number(irr || 0) / 10);
  if (toman <= 0) return en ? 'Free' : 'رایگان';
  return en
    ? `${toman.toLocaleString('en-US')} Toman (${Number(irr).toLocaleString('en-US')} IRR)`
    : `${toman.toLocaleString('fa-IR')} تومان`;
}

function RadarChart({
  now,
  prev,
  en,
}: {
  now: number[];
  prev?: number[] | null;
  en: boolean;
}) {
  const poly = (sc: number[]) =>
    [[0, -1], [1, 0], [0, 1], [-1, 0]]
      .map(([dx, dy], i) => `${(150 + dx * (Number(sc[i] ?? 0) * 0.9)).toFixed(1)},${(120 + dy * (Number(sc[i] ?? 0) * 0.9)).toFixed(1)}`)
      .join(' ');
  return (
    <div style={{ margin: '6px 0 12px' }}>
      <svg viewBox="0 0 300 240" style={{ width: '100%', maxWidth: 340, display: 'block', margin: '0 auto', direction: 'ltr' }} role="img" aria-label={en ? 'Radar chart' : 'نمودار راداری'}>
        {[25, 50, 75, 100].map((g) => (
          <polygon key={g} points={poly([g, g, g, g])} fill="none" stroke="#9ab" strokeWidth="0.7" />
        ))}
        <line x1="150" y1="30" x2="150" y2="210" stroke="#ccd8df" strokeWidth="0.7" />
        <line x1="60" y1="120" x2="240" y2="120" stroke="#ccd8df" strokeWidth="0.7" />
        {prev && <polygon points={poly(prev)} fill="none" stroke="#d9822b" strokeDasharray="4" strokeWidth="2" />}
        <polygon points={poly(now)} fill="rgba(15,107,110,0.32)" stroke="#0f6b6e" strokeWidth="2.2" />
        {[[150, 18], [268, 124], [150, 232], [32, 124]].map(([x, y], i) => (
          <text key={i} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0d3a5c">{i + 1}</text>
        ))}
      </svg>
      {prev && (
        <p style={{ textAlign: 'center', fontSize: 12, color: '#9a5400', margin: '2px 0 0' }}>
          {en ? 'Dashed orange line: previous evaluation' : 'خط‌چین نارنجی: ارزیابی قبلی'}
        </p>
      )}
    </div>
  );
}

function TrendChart({
  evaluations,
  domains,
  en,
}: {
  evaluations: Array<{ id: string; scores: number[]; created_at: string }>;
  domains: DomainInfo[];
  en: boolean;
}) {
  if (evaluations.length < 2) return null;
  const asc = [...evaluations].reverse().slice(-8);
  const W = 620;
  const H = 240;
  const padL = 42;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xAt = (i: number) => padL + (asc.length === 1 ? plotW / 2 : (i / (asc.length - 1)) * plotW);
  const yAt = (v: number) => padT + plotH - (Math.max(0, Math.min(100, v)) / 100) * plotH;

  return (
    <div style={{ background: '#fff', border: '1px solid #d2e4e8', borderRadius: 14, padding: 16, marginBottom: 16 }}>
      <h3 style={{ margin: '0 0 8px', color: '#0d3a5c', fontSize: 16 }}>
        {en ? 'Month-to-Month Progress Trend' : 'نمودار روند پیشرفت ماه‌به‌ماه'}
      </h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 10, fontSize: 12.5 }}>
        {domains.map((d) => (
          <span key={d.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <i style={{ width: 12, height: 12, borderRadius: 3, background: d.color, display: 'inline-block' }} />
            {en ? d.en : d.fa}
          </span>
        ))}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 640, display: 'block', margin: '0 auto' }}>
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line x1={padL} x2={W - padR} y1={yAt(v)} y2={yAt(v)} stroke="#e3edf1" strokeWidth="1" />
              <text x={padL - 8} y={yAt(v) + 4} textAnchor="end" fontSize="10" fill="#5e7381">
                {v}
              </text>
            </g>
          ))}
          {domains.map((d, di) => {
            const pts = asc.map((ev, i) => `${xAt(i).toFixed(1)},${yAt(Number(ev.scores?.[di] ?? 0)).toFixed(1)}`).join(' ');
            return (
              <g key={d.key}>
                <polyline points={pts} fill="none" stroke={d.color} strokeWidth="2.5" />
                {asc.map((ev, i) => (
                  <circle key={`${d.key}-${ev.id}`} cx={xAt(i)} cy={yAt(Number(ev.scores?.[di] ?? 0))} r="4" fill={d.color} stroke="#fff" strokeWidth="1.5" />
                ))}
              </g>
            );
          })}
          {asc.map((ev, i) => {
            const dt = new Date(ev.created_at).toLocaleDateString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext', {
              timeZone: 'Asia/Tehran',
              month: 'short',
              day: 'numeric',
            });
            return (
              <text key={ev.id} x={xAt(i)} y={H - 14} textAnchor="middle" fontSize="10.5" fill="#3a5262">
                {dt}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function AcademicTracking({ en = false }: { en?: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const root = en ? '/en/' : '/';
  const loc = en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext';

  const [cfg, setCfg] = useState<{
    stages: StageInfo[];
    domains: DomainInfo[];
    settings: { fee_irr: number; specialist_share_pct: number; lock_days: number };
    payment_enabled: boolean;
    approved_specialists: Array<{ code: string; full_name: string }>;
  } | null>(null);

  const [token, setToken] = useState('');
  const [me, setMe] = useState<any>(null);
  const [authTab, setAuthTab] = useState<'login' | 'student' | 'specialist'>('student');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');

  // Evaluation answers (8 items, 1..5)
  const [answers, setAnswers] = useState<number[]>([]);
  // Specialist notes draft keyed by evaluation id
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  async function apiFetch(path: string, opts: RequestInit = {}, tokOverride?: string) {
    const tk = tokOverride !== undefined ? tokOverride : token;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(opts.headers as Record<string, string> | undefined),
    };
    if (tk) headers.Authorization = `Bearer ${tk}`;
    const r = await fetch(`/api/v1/academic-tracking${path}`, { ...opts, headers, cache: 'no-store' });
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      const m = Array.isArray(d?.message) ? d.message.join(' · ') : String(d?.message || '');
      throw new Error(m || t('خطایی رخ داد؛ لطفاً دوباره تلاش کنید.', 'An error occurred.'));
    }
    return d;
  }

  async function loadMe(tok: string) {
    if (!tok) {
      setMe(null);
      return;
    }
    try {
      const d = await apiFetch('/me', {}, tok);
      setMe(d);
      if (Array.isArray(d?.items)) setAnswers((prev) => prev.length === d.items.length ? prev : Array(d.items.length).fill(0));
      if (d?.students) {
        const drafts: Record<string, string> = {};
        for (const s of d.students) {
          for (const ev of s.evaluations || []) {
            drafts[ev.id] = ev.specialist_note || '';
          }
        }
        setNoteDrafts(drafts);
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken('');
      setMe(null);
    }
  }

  useEffect(() => {
    fetch('/api/v1/academic-tracking/config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setCfg(d); })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const paid = params.get('paid');
    const ref = params.get('ref');
    if (paid === '1') {
      setNotice(
        t(
          `پرداخت شما با موفقیت تأیید شد${ref ? ` (کد رهگیری: ${ref})` : ''}. تحلیل و برنامه متخصص برای ارزیابی‌های ۳۰ روز اخیر و آینده شما باز است.`,
          `Payment verified${ref ? ` (Ref: ${ref})` : ''}. Specialist analysis is now unlocked for evaluations within 30 days.`,
        ),
      );
    } else if (paid === '0') {
      setErr(t('پرداخت تکمیل نشد یا توسط کاربر لغو گردید.', 'Payment was not completed or cancelled.'));
    }

    const saved = localStorage.getItem(TOKEN_KEY) || '';
    if (saved) {
      setToken(saved);
      void loadMe(saved);
    }
  }, []);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>, role: 'student' | 'specialist') {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const payload: Record<string, any> = {
        role,
        full_name: String(fd.get('full_name') || '').trim(),
        mobile: String(fd.get('mobile') || '').trim(),
        password: String(fd.get('password') || ''),
        accept: fd.get('accept') === 'on',
      };
      if (role === 'student') {
        payload.stage = String(fd.get('stage') || 'm1');
        payload.pro_code = String(fd.get('pro_code') || '').trim();
      } else {
        payload.license_number = String(fd.get('license_number') || '').trim();
      }
      const d = await apiFetch('/register', { method: 'POST', body: JSON.stringify(payload) }, '');
      localStorage.setItem(TOKEN_KEY, d.token);
      setToken(d.token);
      setNotice(
        t(
          `ثبت‌نام با موفقیت انجام شد! کد ورود اختصاصی شما: ${d.code} — لطفاً این کد را یادداشت و نگهداری کنید.`,
          `Registered successfully! Your unique login code is: ${d.code} — please save it.`,
        ),
      );
      await loadMe(d.token);
    } catch (ex: any) {
      setErr(ex?.message || t('خطا در ثبت‌نام.', 'Registration error.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    setNotice('');
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const d = await apiFetch(
        '/login',
        {
          method: 'POST',
          body: JSON.stringify({
            code: String(fd.get('code') || '').trim(),
            password: String(fd.get('password') || ''),
          }),
        },
        '',
      );
      localStorage.setItem(TOKEN_KEY, d.token);
      setToken(d.token);
      await loadMe(d.token);
    } catch (ex: any) {
      setErr(ex?.message || t('ورود ناموفق بود.', 'Login failed.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    try {
      await apiFetch('/logout', { method: 'POST' });
    } catch {}
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setMe(null);
    setNotice('');
    setErr('');
    setBusy(false);
  }

  async function handleSubmitEvaluation(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setNotice('');
    const totalQ = Array.isArray(me?.items) ? me.items.length : answers.length;
    if (!totalQ || answers.length !== totalQ || answers.some((x) => x < 1 || x > 5)) {
      const rem = answers.filter((x) => x < 1 || x > 5).length;
      setErr(t(`لطفاً به همه ${totalQ} پرسش پاسخ دهید (${rem} پرسش باقی مانده است).`, `Please answer all ${totalQ} questions (${rem} remaining).`));
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/evaluations', { method: 'POST', body: JSON.stringify({ answers }) });
      setAnswers(Array(totalQ).fill(0));
      setNotice(t('ارزیابی ماهانه شما ثبت و کارنامه کوتاه آماده شد.', 'Monthly evaluation saved and report card generated.'));
      await loadMe(token);
    } catch (ex: any) {
      setErr(ex?.message || t('ثبت ارزیابی انجام نشد.', 'Could not save evaluation.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckout() {
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      const d = await apiFetch('/checkout', { method: 'POST', body: JSON.stringify({ lang: en ? 'en' : 'fa' }) });
      if (d?.url) {
        window.location.href = d.url;
        return;
      }
      await loadMe(token);
    } catch (ex: any) {
      setErr(ex?.message || t('اتصال به درگاه زرین‌پال برقرار نشد.', 'Could not connect to ZarinPal gateway.'));
      setBusy(false);
    }
  }

  async function handleSaveNote(evalId: string) {
    setErr('');
    setNotice('');
    setBusy(true);
    try {
      await apiFetch(`/evaluations/${evalId}/note`, {
        method: 'POST',
        body: JSON.stringify({ note: noteDrafts[evalId] || '' }),
      });
      setNotice(t('تحلیل و برنامه اختصاصی با موفقیت ذخیره شد.', 'Specialist analysis saved.'));
      await loadMe(token);
    } catch (ex: any) {
      setErr(ex?.message || t('ذخیره تحلیل انجام نشد.', 'Could not save analysis.'));
    } finally {
      setBusy(false);
    }
  }

  const domains = cfg?.domains || [];
  const stages = cfg?.stages || [];
  const sharePct = cfg?.settings?.specialist_share_pct ?? 60;
  const feeIrr = cfg?.settings?.fee_irr ?? 3_500_000;
  const stageName = (k: string) => {
    const f = stages.find((x) => x.key === k);
    return f ? (en ? f.en : f.fa) : k;
  };

  return (
    <>
      <SiteHeader en={en} active="tracking" switchHref={root + 'academic-tracking/'} />
      <main id="main" className="wrap" style={{ paddingTop: 28, paddingBottom: 48, maxWidth: 920 }}>
        <section
          style={{
            background: 'linear-gradient(135deg, #0d3a5c 0%, #0f6b6e 100%)',
            color: '#fff',
            borderRadius: 18,
            padding: '26px 24px',
            marginBottom: 22,
          }}
        >
          <span style={{ fontSize: 12.5, opacity: 0.9, letterSpacing: 0.3 }}>
            {t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Educational Psychology Institute')}
          </span>
          <h1 style={{ margin: '6px 0 8px', fontSize: 25, color: '#fff' }}>
            {t('سامانه رصد و پایش تحصیلی دانش‌آموزان', 'Student Academic Monitoring & Growth Portal')}
          </h1>
          <p style={{ margin: 0, opacity: 0.95, lineHeight: 1.85, fontSize: 14.5 }}>
            {t(
              'مسیر رشد تحصیلی فرزندتان را ماه‌به‌ماه در ۴ حوزه کلیدی (مهارت مطالعه، انگیزه و برنامه‌ریزی، آرامش و سلامت روان، محیط آموزشی و خانواده) ببینید. ارزیابی ماهانه و کارنامه کوتاه رایگان است و تحلیل اختصاصی متخصص با پرداخت آنلاین فعال می‌شود.',
              'Track academic growth month-by-month across 4 core domains. Monthly screening and short report cards are free; personalised specialist analysis unlocks via online payment.',
            )}
          </p>
        </section>

        {err && (
          <div
            role="alert"
            style={{
              background: '#fff2f0',
              border: '1px solid #e07a70',
              color: '#9c1c12',
              padding: '12px 16px',
              borderRadius: 12,
              marginBottom: 16,
              fontWeight: 600,
            }}
          >
            {err}
          </div>
        )}
        {notice && (
          <div
            role="status"
            style={{
              background: '#eaf7f0',
              border: '1px solid #27a96c',
              color: '#115a37',
              padding: '12px 16px',
              borderRadius: 12,
              marginBottom: 16,
              fontWeight: 600,
            }}
          >
            {notice}
          </div>
        )}

        {!me ? (
          <>
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
                marginBottom: 18,
              }}
            >
              {[
                ['۱', t('ثبت‌نام و دریافت کد اختصاصی', 'Register & get unique code')],
                ['۲', t('ارزیابی رایگان و کارنامه فوری', 'Free monthly evaluation & card')],
                ['۳', t('پرداخت آنلاین و تحلیل متخصص', 'Online unlock & specialist plan')],
                ['۴', t('رصد ماه‌به‌ماه و نمودار رشد', 'Monthly trend & progress tracking')],
              ].map(([num, label]) => (
                <div
                  key={num}
                  style={{
                    background: '#fff',
                    border: '1px solid #d5e5ec',
                    borderRadius: 12,
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: '#0f6b6e',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {num}
                  </span>
                  <strong style={{ fontSize: 13.5, color: '#0d3a5c' }}>{label}</strong>
                </div>
              ))}
            </section>

            <details
              style={{
                background: '#f6fafc',
                border: '1px solid #cde0e8',
                borderRadius: 12,
                padding: '12px 16px',
                marginBottom: 18,
              }}
            >
              <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#0d3a5c' }}>
                {t('قوانین، رازداری و مقررات سامانه رصد تحصیلی', 'Rules, Privacy & Terms of Use')}
              </summary>
              <ol style={{ margin: '10px 0 0', paddingInlineStart: 20, fontSize: 13.5, lineHeight: 1.9, color: '#2b4352' }}>
                <li>{t('ارزیابی‌های این سامانه جنبه پایش و غربالگری تحصیلی دارند و جایگزین تشخیص بالینی نیستند.', 'Evaluations are academic screening tools and do not replace clinical diagnosis.')}</li>
                <li>{t('برای دانش‌آموزان زیر ۱۸ سال، تکمیل ثبت‌نام و پذیرش قوانین با آگاهی و رضایت والد یا ولی قانونی انجام می‌شود.', 'For students under 18, registration requires parent or legal guardian consent.')}</li>
                <li>{t('اطلاعات دانش‌آموزان کاملاً محرمانه است و صرفاً برای متخصص مربوط و مدیریت علمی مؤسسه قابل دسترسی است.', 'Student data is confidential and accessible only to the assigned specialist and institute director.')}</li>
                <li>
                  {t(
                    `متخصصان موظف به داشتن پروانه معتبر و رعایت اصول اخلاق حرفه‌ای هستند؛ درصد سهم متخصص (${sharePct}٪) طبق ضوابط جاری مؤسسه در پنل مدیریت محاسبه می‌شود.`,
                    `Specialists must hold a valid licence; the current specialist revenue share (${sharePct}%) is managed via the institute portal.`,
                  )}
                </li>
                <li>{t('در شرایط اورژانسی و خطر فوری با اورژانس اجتماعی ۱۲۳ یا اورژانس ۱۱۵ تماس بگیرید.', 'In urgent emergencies contact local emergency services immediately.')}</li>
              </ol>
            </details>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {(
                [
                  ['student', t('ثبت‌نام دانش‌آموز / والد', 'Student / Parent Sign-up')],
                  ['login', t('ورود با کد اختصاصی یا موبایل', 'Sign in with Code / Mobile')],
                  ['specialist', t('ثبت‌نام متخصص رصد', 'Specialist Sign-up')],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={authTab === k ? 'solid' : 'outline'}
                  onClick={() => {
                    setAuthTab(k);
                    setErr('');
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {authTab === 'login' && (
              <form
                onSubmit={(e) => void handleLogin(e)}
                style={{ background: '#fff', border: '1px solid #d5e5ec', borderRadius: 14, padding: 20, display: 'grid', gap: 12, maxWidth: 480 }}
              >
                <h2 style={{ margin: 0, color: '#0d3a5c', fontSize: 18 }}>{t('ورود به سامانه رصد تحصیلی', 'Sign in')}</h2>
                <label>
                  {t('کد اختصاصی (مثلاً S123456 یا P100001) یا شماره موبایل', 'Unique code (e.g. S123456) or mobile')}
                  <input name="code" required dir="ltr" placeholder="S123456 / 09..." />
                </label>
                <label>
                  {t('رمز عبور', 'Password')}
                  <input name="password" type="password" required dir="ltr" />
                </label>
                <button type="submit" className="solid" disabled={busy}>
                  {busy ? t('در حال ورود…', 'Signing in…') : t('ورود به کارتابل', 'Sign in')}
                </button>
              </form>
            )}

            {authTab === 'student' && (
              <form
                onSubmit={(e) => void handleRegister(e, 'student')}
                style={{ background: '#fff', border: '1px solid #d5e5ec', borderRadius: 14, padding: 20, display: 'grid', gap: 12 }}
              >
                <h2 style={{ margin: 0, color: '#0d3a5c', fontSize: 18 }}>{t('ثبت‌نام دانش‌آموز و دریافت کد اختصاصی', 'Student Registration')}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  <label>
                    {t('نام و نام خانوادگی دانش‌آموز', 'Student full name')}
                    <input name="full_name" required maxLength={140} />
                  </label>
                  <label>
                    {t('شماره همراه دانش‌آموز یا والد', 'Mobile number')}
                    <input name="mobile" type="tel" required dir="ltr" placeholder="09123456789" />
                  </label>
                  <label>
                    {t('رمز عبور (حداقل ۸ نویسه)', 'Password (min 8 chars)')}
                    <input name="password" type="password" required minLength={8} dir="ltr" />
                  </label>
                  <label>
                    {t('دوره تحصیلی', 'Educational stage')}
                    <select name="stage" defaultValue="m1">
                      {stages.map((s) => (
                        <option key={s.key} value={s.key}>
                          {en ? s.en : s.fa}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('انتخاب متخصص یا وارد کردن کد متخصص (اختیاری)', 'Specialist code (optional)')}
                    <input name="pro_code" dir="ltr" list="rba-pros-list" placeholder={t('مثلاً P100001 (اختیاری)', 'e.g. P100001')} />
                    <datalist id="rba-pros-list">
                      {(cfg?.approved_specialists || []).map((sp) => (
                        <option key={sp.code} value={sp.code}>
                          {sp.full_name} ({sp.code})
                        </option>
                      ))}
                    </datalist>
                  </label>
                </div>
                <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5 }}>
                  <input type="checkbox" name="accept" required style={{ width: 18, height: 18 }} />
                  <span>{t('قوانین و مقررات سامانه را می‌پذیرم (برای زیر ۱۸ سال: والد یا قیم قانونی تأیید می‌کند).', 'I accept the portal rules (parent/guardian consent for under 18).')}</span>
                </label>
                <div>
                  <button type="submit" className="solid" disabled={busy}>
                    {busy ? t('در حال ثبت‌نام…', 'Registering…') : t('ثبت‌نام و دریافت کد ورود', 'Register & Get Code')}
                  </button>
                </div>
              </form>
            )}

            {authTab === 'specialist' && (
              <form
                onSubmit={(e) => void handleRegister(e, 'specialist')}
                style={{ background: '#fff', border: '1px solid #d5e5ec', borderRadius: 14, padding: 20, display: 'grid', gap: 12 }}
              >
                <h2 style={{ margin: 0, color: '#0d3a5c', fontSize: 18 }}>{t('ثبت‌نام متخصص در سامانه رصد تحصیلی', 'Specialist Registration')}</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  <label>
                    {t('نام و نام خانوادگی متخصص', 'Full name')}
                    <input name="full_name" required maxLength={140} />
                  </label>
                  <label>
                    {t('شماره همراه', 'Mobile')}
                    <input name="mobile" type="tel" required dir="ltr" placeholder="09123456789" />
                  </label>
                  <label>
                    {t('شماره پروانه نظام روان‌شناسی و مشاوره', 'Licence number')}
                    <input name="license_number" required dir="ltr" maxLength={80} />
                  </label>
                  <label>
                    {t('رمز عبور (حداقل ۸ نویسه)', 'Password (min 8 chars)')}
                    <input name="password" type="password" required minLength={8} dir="ltr" />
                  </label>
                </div>
                <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5 }}>
                  <input type="checkbox" name="accept" required style={{ width: 18, height: 18 }} />
                  <span>{t('قوانین، اصول اخلاق حرفه‌ای و شرایط مالی سامانه را می‌پذیرم.', 'I accept the rules, ethics and financial terms.')}</span>
                </label>
                <div>
                  <button type="submit" className="solid" disabled={busy}>
                    {busy ? t('در حال ارسال…', 'Submitting…') : t('ارسال درخواست و دریافت کد متخصص', 'Submit Specialist Application')}
                  </button>
                </div>
              </form>
            )}
          </>
        ) : me.user.role === 'student' ? (
          <div>
            <div
              style={{
                background: '#fff',
                border: '1px solid #cde0e8',
                borderRadius: 14,
                padding: '14px 18px',
                marginBottom: 18,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <strong style={{ fontSize: 17, color: '#0d3a5c' }}>{me.user.full_name}</strong>
                <div style={{ fontSize: 13.5, color: '#456073', marginTop: 4 }}>
                  {t('کد اختصاصی:', 'Code:')} <bdi style={{ fontWeight: 800, color: '#0f6b6e' }}>{me.user.code}</bdi> · {t('دوره:', 'Stage:')} {stageName(me.user.stage)}
                  {me.user.specialist_name && (
                    <> · {t('متخصص راهنما:', 'Specialist:')} <strong>{me.user.specialist_name}</strong></>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="outline" onClick={() => window.print()}>
                  {t('چاپ / ذخیره PDF کارنامه', 'Print / Save PDF')}
                </button>
                <button type="button" className="outline" onClick={() => void handleLogout()}>
                  {t('خروج', 'Sign out')}
                </button>
              </div>
            </div>

            {me.can_submit ? (
              <form
                onSubmit={(e) => void handleSubmitEvaluation(e)}
                style={{ background: '#fff', border: '2px solid #0f6b6e', borderRadius: 14, padding: 20, marginBottom: 20 }}
              >
                <h2 style={{ margin: '0 0 6px', color: '#0d3a5c', fontSize: 18 }}>{t('ارزیابی ماهانه این دوره (رایگان)', 'This Month’s Evaluation (Free)')}</h2>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#4a6274', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <span>{t(`بر اساس وضعیت یک ماه اخیر، به همه ${(me.items || []).length} گویه این دوره در ۴ حوزه پاسخ دهید:`, `Answer all ${(me.items || []).length} statements across 4 domains based on the past month:`)}</span>
                  <strong style={{ color: '#0f6b6e' }}>
                    {t('پاسخ‌داده‌شده:', 'Answered:')} {answers.filter((x) => x >= 1 && x <= 5).length} / {(me.items || []).length}
                  </strong>
                </p>
                {domains.map((dom, dIdx) => {
                  const domItems = (me.items as EvalItem[]).map((it, idx) => ({ it, idx })).filter((x) => x.it.domainIndex === dIdx);
                  if (!domItems.length) return null;
                  return (
                    <fieldset key={dom.key} style={{ border: '1px solid #cde0e8', borderRadius: 12, padding: '12px 16px', marginBottom: 14, background: '#fafdfe' }}>
                      <legend style={{ padding: '0 10px', fontWeight: 800, color: dom.color, fontSize: 14.5 }}>
                        {dIdx + 1}. {en ? dom.en : dom.fa} ({domItems.length} {t('پرسش', 'items')})
                      </legend>
                      {domItems.map(({ it, idx }) => (
                        <div key={idx} style={{ padding: '10px 0', borderBottom: '1px solid #e6eff3' }}>
                          <div style={{ fontWeight: 600, marginBottom: 8, color: '#173042', fontSize: 14 }}>
                            {idx + 1}. {en ? it.en : it.fa}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {[1, 2, 3, 4, 5].map((v) => {
                              const sel = answers[idx] === v;
                              return (
                                <button
                                  key={v}
                                  type="button"
                                  onClick={() => setAnswers((prev) => prev.map((x, i) => (i === idx ? v : x)))}
                                  style={{
                                    padding: '6px 13px',
                                    borderRadius: 99,
                                    border: sel ? `2px solid ${dom.color}` : '1px solid #c6dae2',
                                    background: sel ? dom.color : '#fff',
                                    color: sel ? '#fff' : '#1b3545',
                                    fontWeight: sel ? 700 : 500,
                                    cursor: 'pointer',
                                    fontSize: 12.5,
                                  }}
                                >
                                  {en ? LIKERT_EN[v - 1] : LIKERT_FA[v - 1]}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </fieldset>
                  );
                })}
                <div style={{ marginTop: 16 }}>
                  <button type="submit" className="solid" disabled={busy}>
                    {busy ? t('در حال ثبت…', 'Submitting…') : t('ثبت ارزیابی و مشاهده کارنامه فوری', 'Submit Evaluation & View Card')}
                  </button>
                </div>
              </form>
            ) : (
              <div
                style={{
                  background: '#f4f9fb',
                  border: '1px solid #c7dde6',
                  borderRadius: 12,
                  padding: '14px 18px',
                  marginBottom: 18,
                  color: '#1b4056',
                }}
              >
                <strong>{t('ارزیابی این ماه ثبت شده است.', 'This month’s evaluation is complete.')}</strong>{' '}
                {me.next_unlock_at && (
                  <span>
                    {t('ارزیابی ماه بعد از تاریخ', 'Next evaluation unlocks on')}{' '}
                    <strong>{new Date(me.next_unlock_at).toLocaleDateString(loc, { timeZone: 'Asia/Tehran', dateStyle: 'long' })}</strong>{' '}
                    {t('باز می‌شود.', '.')}
                  </span>
                )}
              </div>
            )}

            {me.needs_payment_for_latest && feeIrr > 0 && (
              <div
                style={{
                  background: '#fffaf0',
                  border: '2px solid #d99b26',
                  borderRadius: 14,
                  padding: '16px 20px',
                  marginBottom: 18,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <strong style={{ color: '#7a4f06', fontSize: 15.5, display: 'block', marginBottom: 4 }}>
                    {t('دریافت تحلیل کامل و برنامه اختصاصی متخصص', 'Unlock Full Specialist Analysis & Action Plan')}
                  </strong>
                  <span style={{ fontSize: 13.5, color: '#5c4314' }}>
                    {t(
                      `با یک بار پرداخت (${fmtToman(feeIrr, false)})، تحلیل و برنامه اختصاصی متخصص برای ارزیابی‌های ۳۰ روز اخیر و ۳۰ روز آینده شما باز می‌شود.`,
                      `One payment (${fmtToman(feeIrr, true)}) unlocks specialist analysis for evaluations within 30 days before and after payment.`,
                    )}
                  </span>
                </div>
                <button type="button" className="solid" disabled={busy || !me.payment_enabled} onClick={() => void handleCheckout()}>
                  {busy ? t('انتقال به زرین‌پال…', 'Redirecting…') : t(`پرداخت آنلاین با زرین‌پال (${fmtToman(feeIrr, false)})`, `Pay Online (${fmtToman(feeIrr, true)})`)}
                </button>
              </div>
            )}

            <TrendChart evaluations={me.evaluations || []} domains={domains} en={en} />

            <h2 style={{ color: '#0d3a5c', fontSize: 18, margin: '12px 0' }}>
              {t('کارنامه‌های ماهانه شما', 'Your Monthly Report Cards')}
            </h2>
            {(!me.evaluations || !me.evaluations.length) && (
              <p style={{ color: '#526878' }}>{t('هنوز ارزیابی ثبت نشده است. فرم بالا را تکمیل کنید.', 'No evaluations yet.')}</p>
            )}
            {(me.evaluations || []).map((ev: any, evIdx: number) => {
              const sc: number[] = Array.isArray(ev.scores) ? ev.scores : [0, 0, 0, 0];
              const prevEv = (me.evaluations || [])[evIdx + 1];
              const prevSc: number[] | null = Array.isArray(prevEv?.scores) ? prevEv.scores : null;
              const normSc: number[] | null = Array.isArray(ev.stage_norm) ? ev.stage_norm : null;
              const lowIdx = Number(ev.lowest_domain ?? 0);
              const lowDom = domains[lowIdx];
              return (
                <article
                  key={ev.id}
                  style={{
                    background: '#fff',
                    border: '1px solid #d2e3eb',
                    borderRadius: 14,
                    padding: 18,
                    marginBottom: 14,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <strong style={{ color: '#0d3a5c', fontSize: 15.5 }}>
                      {t('کارنامه ارزیابی', 'Evaluation Card')} ·{' '}
                      {new Date(ev.created_at).toLocaleDateString(loc, { timeZone: 'Asia/Tehran', dateStyle: 'medium' })}
                    </strong>
                    <span
                      style={{
                        fontSize: 12,
                        padding: '3px 10px',
                        borderRadius: 99,
                        background: ev.unlocked ? '#e6f6ee' : '#fff4e5',
                        color: ev.unlocked ? '#125434' : '#8a5200',
                        fontWeight: 700,
                      }}
                    >
                      {ev.unlocked ? t('تحلیل متخصص فعال ✓', 'Analysis Unlocked ✓') : t('کارنامه کوتاه (رایگان)', 'Free Summary')}
                    </span>
                  </div>

                  <RadarChart now={sc} prev={prevSc} en={en} />
                  {domains.map((d, di) => {
                    const val = Number(sc[di] ?? 0);
                    const delta = prevSc ? val - Number(prevSc[di] ?? 0) : null;
                    const normVal = normSc ? Number(normSc[di] ?? 0) : null;
                    return (
                      <div key={d.key} style={{ marginBottom: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 13.5, marginBottom: 4 }}>
                          <span>{di + 1}. {en ? d.en : d.fa}</span>
                          <span>
                            <strong style={{ color: d.color }}>{val} {t('از ۱۰۰', '/ 100')}</strong>
                            {delta !== null && (
                              <span style={{ marginInlineStart: 6, fontSize: 12.5, color: delta >= 0 ? '#116b3d' : '#b42318', fontWeight: 700 }}>
                                ({t('تغییر:', 'Δ')} <bdi>{delta >= 0 ? `+${delta}` : delta}</bdi>)
                              </span>
                            )}
                            {normVal !== null && (
                              <span style={{ marginInlineStart: 6, fontSize: 12, color: '#456073' }}>
                                | {t('میانگین همین دوره در سامانه:', 'Stage norm:')} {normVal}
                              </span>
                            )}
                          </span>
                        </div>
                        <div style={{ height: 10, background: '#e7f0f4', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ width: `${val}%`, height: '100%', background: d.color, borderRadius: 99 }} />
                        </div>
                      </div>
                    );
                  })}

                  {lowDom && (
                    <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: '#f2f8fb', border: '1px solid #d0e3ee', fontSize: 13.5 }}>
                      <strong style={{ color: '#0d3a5c' }}>
                        {t(`گام پیشنهادی این ماه (${lowDom.fa}): `, `Focus Step (${lowDom.en}): `)}
                      </strong>
                      {en ? lowDom.tip_en : lowDom.tip_fa}
                    </div>
                  )}

                  {ev.unlocked ? (
                    <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 10, background: '#eefaf3', border: '1px solid #a8dfc0' }}>
                      <strong style={{ display: 'block', color: '#115a37', marginBottom: 6 }}>
                        {t('تحلیل و برنامه اختصاصی متخصص', 'Specialist Analysis & Academic Plan')}
                      </strong>
                      {ev.specialist_note ? (
                        <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.9, fontSize: 14, color: '#1a3528' }}>{ev.specialist_note}</p>
                      ) : (
                        <p style={{ margin: 0, fontSize: 13.5, color: '#39614b' }}>
                          {t('پرداخت شما تأیید شده است؛ متخصص مربوط به‌زودی تحلیل و برنامه اختصاصی این ماه را اینجا ثبت خواهد کرد.', 'Payment confirmed; your assigned specialist will post your personalised plan here shortly.')}
                        </p>
                      )}
                    </div>
                  ) : (
                    feeIrr > 0 && (
                      <div style={{ marginTop: 10, fontSize: 13, color: '#6b5323' }}>
                        {ev.has_note
                          ? t('تحلیل متخصص برای این ارزیابی آماده است؛ با تکمیل پرداخت آنلاین، متن کامل تحلیل برای شما باز می‌شود.', 'Specialist analysis is ready; complete online payment to view it.')
                          : t('برای دریافت تحلیل و برنامه اختصاصی متخصص، گزینه پرداخت آنلاین در بالای صفحه را انتخاب کنید.', 'Complete online payment above to unlock specialist analysis.')}
                      </div>
                    )
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          /* Specialist Portal View */
          <div>
            <div
              style={{
                background: '#fff',
                border: '1px solid #cde0e8',
                borderRadius: 14,
                padding: '14px 18px',
                marginBottom: 18,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <strong style={{ fontSize: 17, color: '#0d3a5c' }}>{me.user.full_name}</strong>
                <div style={{ fontSize: 13.5, color: '#456073', marginTop: 4 }}>
                  {t('کد معرفی متخصص شما:', 'Your Specialist Code:')} <bdi style={{ fontWeight: 800, color: '#0f6b6e' }}>{me.user.code}</bdi>
                  {me.earnings && (
                    <> · {t('سهم ثبت‌شده:', 'Recorded Share:')} <strong>{fmtToman(me.earnings.total_share_irr, en)}</strong> ({me.earnings.paid_count} {t('پرداخت', 'paid')})</>
                  )}
                </div>
              </div>
              <button type="button" className="outline" onClick={() => void handleLogout()}>
                {t('خروج', 'Sign out')}
              </button>
            </div>

            {!me.user.is_approved ? (
              <div style={{ background: '#fff8eb', border: '1px solid #e6c27a', borderRadius: 12, padding: 18, color: '#7a4f06' }}>
                <strong>{t('درخواست شما در انتظار تأیید مدیریت علمی است.', 'Your specialist account is pending management approval.')}</strong>
                <p style={{ margin: '6px 0 0', fontSize: 13.5 }}>
                  {t('پس از بررسی پروانه و تأیید مدیریت در پنل، کد اختصاصی شما فعال و لیست دانش‌آموزان در این صفحه نمایش داده می‌شود.', 'Once approved by management, your code will become active and assigned students will appear here.')}
                </p>
              </div>
            ) : (
              <>
                <h2 style={{ color: '#0d3a5c', fontSize: 18 }}>{t('دانش‌آموزان تخصیص‌یافته به من', 'My Assigned Students')}</h2>
                {(!me.students || !me.students.length) && (
                  <p style={{ color: '#526878' }}>
                    {t(`هنوز دانش‌آموزی به کد ${me.user.code} متصل نشده است. می‌توانید کد ${me.user.code} را به دانش‌آموزان بدهید یا مدیریت از پنل تخصیص دهد.`, `No students assigned to ${me.user.code} yet.`)}
                  </p>
                )}
                {(me.students || []).map((st: any) => (
                  <details key={st.id} open style={{ background: '#fff', border: '1px solid #d2e3eb', borderRadius: 14, padding: 16, marginBottom: 14 }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#0d3a5c', fontSize: 15.5 }}>
                      {st.full_name} — <bdi>{st.code}</bdi> · {stageName(st.stage)} · <bdi>{st.mobile}</bdi>
                    </summary>
                    <div style={{ marginTop: 12 }}>
                      {(!st.evaluations || !st.evaluations.length) && (
                        <p style={{ fontSize: 13.5, color: '#526878' }}>{t('هنوز ارزیابی ثبت نکرده است.', 'No evaluations submitted yet.')}</p>
                      )}
                      {(st.evaluations || []).map((ev: any) => {
                        const sc: number[] = Array.isArray(ev.scores_json) ? ev.scores_json : [0, 0, 0, 0];
                        return (
                          <div key={ev.id} style={{ borderTop: '1px solid #e6eff3', paddingTop: 12, marginTop: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                              <strong>
                                {t('ارزیابی', 'Evaluation')}{' '}
                                {new Date(ev.created_at).toLocaleDateString(loc, { timeZone: 'Asia/Tehran', dateStyle: 'medium' })}
                              </strong>
                              <span style={{ fontSize: 12, color: ev.unlocked ? '#125434' : '#9a5400', fontWeight: 700 }}>
                                {ev.unlocked ? t('پرداخت‌شده ✓', 'Paid ✓') : t('در انتظار پرداخت خانواده', 'Unpaid')}
                              </span>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 13, marginBottom: 6 }}>
                              {domains.map((d, di) => (
                                <span key={d.key} style={{ background: '#f2f7fa', padding: '3px 9px', borderRadius: 8 }}>
                                  {en ? d.en : d.fa}: <strong>{sc[di] ?? 0}</strong>/100
                                </span>
                              ))}
                            </div>
                            <div style={{ fontSize: 12.5, color: '#587080', marginBottom: 8 }}>
                              {t('پاسخ گویه‌ها (۱ تا ۵):', 'Raw answers (1–5):')}{' '}
                              <bdi>{Array.isArray(ev.answers_json) ? ev.answers_json.join('، ') : ''}</bdi>
                            </div>
                            <label style={{ display: 'block', marginBottom: 8 }}>
                              {t('تحلیل، برنامه تحصیلی و توصیه‌ها', 'Specialist analysis & study plan')}
                              <textarea
                                rows={4}
                                value={noteDrafts[ev.id] ?? ''}
                                onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [ev.id]: e.target.value }))}
                                style={{ width: '100%', marginTop: 4 }}
                              />
                            </label>
                            <button type="button" className="solid" disabled={busy} onClick={() => void handleSaveNote(ev.id)}>
                              {t('ذخیره تحلیل متخصص', 'Save analysis')}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </details>
                ))}
              </>
            )}
          </div>
        )}
      </main>
      <Foot en={en} switchHref={root + 'academic-tracking/'} />
    </>
  );
}
