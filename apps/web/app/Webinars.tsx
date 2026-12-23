'use client';
import Bi from './Bi';
import { useEffect, useMemo, useState } from 'react';
import SiteHeader from './SiteHeader';
import Foot from './Foot';
import './webinars.css';

type WebinarItem = {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  speaker_fa: string;
  speaker_en: string;
  organization_name: string;
  starts_at: string;
  duration_minutes: number;
  capacity: number;
  fee_irr: number;
  has_access_code: boolean;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  allow_certificates: boolean;
  mute_on_entry: boolean;
  allow_guest?: boolean;
  registered_count: number;
  materials_count?: number;
};

type MaterialItem = {
  id: string;
  title: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  is_public: boolean;
};

type QuestionItem = {
  id: string;
  author_name: string;
  question_text: string;
  answer_text: string;
  is_answered: boolean;
  created_at: string;
};

type CertData = {
  code: string;
  participant_name: string;
  organization: string;
  webinar_title_fa: string;
  webinar_title_en: string;
  speaker_fa: string;
  speaker_en: string;
  starts_at: string;
  duration_minutes: number;
  joined_at: string | null;
};

function fmtDate(iso: string, en: boolean) {
  try {
    return new Date(iso).toLocaleString(
      en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext',
      { timeZone: 'Asia/Tehran', dateStyle: 'long', timeStyle: 'short' },
    );
  } catch {
    return iso;
  }
}

function fmtSize(bytes: number, en: boolean) {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} ${en ? 'MB' : 'مگابایت'}`;
  return `${Math.max(1, Math.round(bytes / 1024))} ${en ? 'KB' : 'کیلوبایت'}`;
}

function effectiveStatus(w: WebinarItem): WebinarItem['status'] {
  if (w.status === 'cancelled' || w.status === 'completed') return w.status;
  const start = new Date(w.starts_at).getTime();
  if (!Number.isFinite(start)) return w.status;
  const now = Date.now();
  const durMs = Math.max(15, Number(w.duration_minutes) || 90) * 60_000;
  if (now < start) return 'scheduled';
  if (now <= start + durMs) return 'live';
  if (w.status === 'live' && now <= start + durMs + 30 * 60_000) return 'live';
  return 'completed';
}

export default function Webinars({ en = false }: { en?: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [items, setItems] = useState<WebinarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [detail, setDetail] = useState<{
    webinar: WebinarItem;
    materials: MaterialItem[];
    questions: QuestionItem[];
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Registration form
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regAccessCode, setRegAccessCode] = useState('');
  const [regBusy, setRegBusy] = useState(false);
  const [regMsg, setRegMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Enter room / saved credentials
  const [enterPhone, setEnterPhone] = useState('');
  const [enterCode, setEnterCode] = useState('');
  const [enterBusy, setEnterBusy] = useState(false);
  const [enterErr, setEnterErr] = useState('');
  const [roomUrl, setRoomUrl] = useState('');
  const [embedRoom, setEmbedRoom] = useState(false);

  // Q&A form
  const [qAuthor, setQAuthor] = useState('');
  const [qText, setQText] = useState('');
  const [qBusy, setQBusy] = useState(false);

  // Certificate modal
  const [cert, setCert] = useState<CertData | null>(null);

  async function loadList() {
    setLoading(true);
    try {
      const r = await fetch('/api/v1/webinars', { cache: 'no-store' });
      const d = await r.json();
      const list: WebinarItem[] = Array.isArray(d.items) ? d.items : [];
      setItems(list);
      const sp = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const urlSlug = sp?.get('slug') || '';
      const urlCode = sp?.get('code') || '';
      if (urlCode) {
        setQuickCode(urlCode);
        setRegAccessCode(urlCode);
        setEnterCode(urlCode);
      }
      const urlPaid = sp?.get('paid') || '';
      const urlRef = sp?.get('ref') || '';
      const urlPhone = sp?.get('phone') || '';
      const urlJoinCode = sp?.get('join_code') || '';
      if (urlPaid === '1') {
        if (urlPhone) setEnterPhone(urlPhone);
        if (urlJoinCode) setEnterCode(urlJoinCode);
        if (urlSlug && urlPhone && urlJoinCode && typeof window !== 'undefined') {
          try {
            const prev = JSON.parse(window.localStorage.getItem(`saba_wbn_${urlSlug}`) || '{}');
            window.localStorage.setItem(`saba_wbn_${urlSlug}`, JSON.stringify({ ...prev, phone: urlPhone, code: urlJoinCode, paid: true }));
          } catch {}
        }
        setPayBanner({
          ok: true,
          text: t(
            `پرداخت آنلاین شما با موفقیت تأیید شد!${urlRef ? ` (شماره پیگیری بانکی: ${urlRef})` : ''}${urlJoinCode ? ` — کد ورود اختصاصی شما: ${urlJoinCode}` : ''} — از ۱۵ دقیقه پیش از شروع وبینار می‌توانید وارد اتاق شوید.`,
            `Online payment confirmed!${urlRef ? ` (Reference: ${urlRef})` : ''}${urlJoinCode ? ` — Your join code: ${urlJoinCode}` : ''} — Room entry opens 15 minutes before start.`,
          ),
        });
      } else if (urlPaid === '0') {
        setPayBanner({
          ok: false,
          text: t(
            'پرداخت آنلاین تکمیل نشد یا لغو شد. می‌توانید دوباره روی «پرداخت آنلاین با زرین‌پال» بزنید یا با پذیرش (۰۹۰۲۲۷۷۰۶۶۲) هماهنگ کنید.',
            'Online payment was cancelled or could not be verified. You may retry with Zarinpal or contact reception.',
          ),
        });
      }
      if (urlSlug && list.some((x) => x.slug === urlSlug)) {
        setSelectedSlug(urlSlug);
      } else if (list.length && !selectedSlug) {
        setSelectedSlug(list[0].slug);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadDetail(slug: string) {
    if (!slug) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    setRoomUrl('');
    setEmbedRoom(false);
    setCert(null);
    setRegMsg(null);
    setPendingPay(null);
    setEnterErr('');
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(slug)}`, { cache: 'no-store' });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setDetail(d);
      if (typeof window !== 'undefined') {
        const saved = window.localStorage.getItem(`saba_wbn_${slug}`);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.phone) setEnterPhone(parsed.phone);
            if (parsed.code) setEnterCode(parsed.code);
            if (parsed.name) setQAuthor((prev) => prev || parsed.name);
          } catch {}
        }
      }
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    void loadList();
  }, []);

  useEffect(() => {
    if (selectedSlug) void loadDetail(selectedSlug);
  }, [selectedSlug]);

  const jsonLd = useMemo(() => {
    if (!items.length) return '';
    const events = items.slice(0, 12).map((w) => ({
      '@context': 'https://schema.org',
      '@type': 'EducationEvent',
      name: en ? w.title_en || w.title_fa : w.title_fa,
      description: en ? w.description_en || w.description_fa : w.description_fa,
      startDate: w.starts_at,
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      eventStatus:
        w.status === 'cancelled'
          ? 'https://schema.org/EventCancelled'
          : 'https://schema.org/EventScheduled',
      location: {
        '@type': 'VirtualLocation',
        url: `https://saba-aramesh.ir${en ? '/en' : ''}/webinars/?slug=${encodeURIComponent(w.slug)}`,
      },
      organizer: {
        '@type': 'Organization',
        name: en ? 'Aramesh Badsaba Educational Psychology Institute' : 'مؤسسه روان‌شناسی آرامش بادصبا',
        url: 'https://saba-aramesh.ir',
      },
    }));
    return JSON.stringify(events);
  }, [items, en]);

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setRegBusy(true);
    setRegMsg(null);
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: regName,
          phone: regPhone,
          email: regEmail,
          organization: regOrg,
          access_code: regAccessCode,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || t('ثبت‌نام انجام نشد', 'Registration failed'));
      const reg = d.registration;
      setEnterPhone(reg.phone);
      setQAuthor(reg.full_name);
      if (reg.payment_status === 'pending') {
        setEnterCode('');
        setPendingPay({ phone: reg.phone, code: '' });
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            `saba_wbn_${detail.webinar.slug}`,
            JSON.stringify({ phone: reg.phone, code: '', name: reg.full_name, paid: false }),
          );
        }
        setRegMsg({
          ok: true,
          text: t(
            'ثبت‌نام اولیه انجام شد. کد ورود پس از تکمیل پرداخت آنلاین صادر می‌شود — در حال انتقال به درگاه پرداخت زرین‌پال…',
            'Pre-registration saved. Your join code will be issued after payment — redirecting to Zarinpal…',
          ),
        });
        try {
          const redirected = await startWebinarCheckout(detail.webinar.slug, reg.phone, '');
          if (redirected) return;
        } catch {
          setRegMsg({
            ok: true,
            text: t(
              'ثبت‌نام اولیه ذخیره شد اما هنوز پرداخت نشده است. برای دریافت کد ورود، روی دکمه «پرداخت آنلاین با زرین‌پال» زیر کلیک کنید.',
              'Pre-registration saved (unpaid). Click "Pay Online with Zarinpal" below to complete payment and receive your join code.',
            ),
          });
        }
      } else {
        setEnterCode(reg.join_code);
        setPendingPay(null);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            `saba_wbn_${detail.webinar.slug}`,
            JSON.stringify({ phone: reg.phone, code: reg.join_code, name: reg.full_name, paid: true }),
          );
        }
        setRegMsg({
          ok: true,
          text: t(
            `ثبت‌نام شما با موفقیت تأیید شد! کد ورود شما: ${reg.join_code} — از ۱۵ دقیقه پیش از شروع وبینار می‌توانید وارد اتاق شوید.`,
            `Registration confirmed! Your join code is ${reg.join_code} — room entry opens 15 minutes before start.`,
          ),
        });
      }
      void loadDetail(detail.webinar.slug);
    } catch (err: any) {
      setRegMsg({ ok: false, text: err?.message || t('خطا در ثبت‌نام', 'Error') });
    } finally {
      setRegBusy(false);
    }
  }

  const [payBanner, setPayBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [pendingPay, setPendingPay] = useState<{ phone: string; code: string } | null>(null);
  const [payBusy, setPayBusy] = useState(false);

  async function startWebinarCheckout(slug: string, phone: string, joinCode: string): Promise<boolean> {
    setPayBusy(true);
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(slug)}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, join_code: joinCode }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        throw new Error(d.message || t('اتصال به درگاه زرین‌پال ممکن نشد', 'Could not connect to Zarinpal gateway'));
      }
      if (d.already_paid) {
        setPendingPay(null);
        setRegMsg({
          ok: true,
          text: t(
            `شهریه این ثبت‌نام قبلاً تأیید شده است. کد ورود شما: ${joinCode} — اکنون می‌توانید وارد اتاق وبینار شوید.`,
            `This registration is already paid. Your join code is ${joinCode} — you can enter the room now.`,
          ),
        });
        return true;
      }
      if (d.url) {
        window.location.href = d.url;
        return true;
      }
      return false;
    } finally {
      setPayBusy(false);
    }
  }

  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickCode, setQuickCode] = useState('');
  const [quickBusy, setQuickBusy] = useState(false);
  const [quickErr, setQuickErr] = useState('');
  const [quickInfo, setQuickInfo] = useState('');

  async function quickEnterWebinar(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setQuickBusy(true);
    setQuickErr('');
    setQuickInfo('');
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/quick-enter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: quickName.trim(),
          phone: quickPhone.trim(),
          access_code: quickCode.trim(),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || t('ورود سریع ممکن نشد', 'Could not enter room'));
      setRoomUrl(d.url);
      if (d.join_code && quickPhone.trim()) {
        setEnterPhone(quickPhone.trim());
        setEnterCode(d.join_code);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            `saba_wbn_${detail.webinar.slug}`,
            JSON.stringify({ phone: quickPhone.trim(), code: d.join_code, name: d.participant?.full_name || quickName.trim() }),
          );
        }
        setQuickInfo(
          t(
            `ورود شما ثبت شد (کد ذخیره شده برای گواهی حضور: ${d.join_code}). روی دکمهٔ سبز زیر بزنید تا سالن وبینار باز شود.`,
            `Entry confirmed (saved certificate code: ${d.join_code}). Click the button below to open the webinar room.`,
          ),
        );
      } else {
        setQuickInfo(
          t(
            'اتاق امن وبینار آماده است! روی دکمهٔ زیر بزنید تا مستقیم وارد سالن شوید.',
            'Your webinar room is ready! Click the button below to enter directly.',
          ),
        );
      }
      setTimeout(() => document.getElementById('wbn-room-ready-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    } catch (err: any) {
      setQuickErr(err?.message || t('خطا در ورود به اتاق وبینار', 'Error entering webinar room'));
    } finally {
      setQuickBusy(false);
    }
  }

  const [guestName, setGuestName] = useState('');
  const [guestBusy, setGuestBusy] = useState(false);
  const [guestErr, setGuestErr] = useState('');

  async function enterAsGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setGuestBusy(true);
    setGuestErr('');
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/guest-enter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: guestName.trim() }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || t('ورود میهمان ممکن نشد', 'Could not enter as guest'));
      setRoomUrl(d.url);
    } catch (err: any) {
      setGuestErr(err?.message || t('خطا در ورود میهمان', 'Guest room access error'));
    } finally {
      setGuestBusy(false);
    }
  }

  async function enterWebinar(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;
    setEnterBusy(true);
    setEnterErr('');
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/enter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: enterPhone, join_code: enterCode }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || t('ورود ممکن نشد', 'Could not enter room'));
      setRoomUrl(d.url);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          `saba_wbn_${detail.webinar.slug}`,
          JSON.stringify({ phone: enterPhone, code: enterCode, name: d.participant?.full_name || qAuthor }),
        );
      }
    } catch (err: any) {
      setEnterErr(err?.message || t('خطا در ورود به اتاق', 'Room access error'));
    } finally {
      setEnterBusy(false);
    }
  }

  async function submitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!detail || !qAuthor.trim() || !qText.trim()) return;
    setQBusy(true);
    try {
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author_name: qAuthor, question_text: qText }),
      });
      if (r.ok) {
        setQText('');
        void loadDetail(detail.webinar.slug);
      }
    } finally {
      setQBusy(false);
    }
  }

  async function loadCertificate() {
    if (!detail) return;
    setEnterErr('');
    try {
      const qs = new URLSearchParams({ phone: enterPhone, code: enterCode }).toString();
      const r = await fetch(`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/certificate?${qs}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || t('گواهی در دسترس نیست', 'Certificate unavailable'));
      setCert(d.certificate);
    } catch (err: any) {
      setEnterErr(err?.message || t('خطا در دریافت گواهی', 'Could not load certificate'));
    }
  }

  const statusBadge = (s: WebinarItem['status']) => {
    const map = {
      live: { cls: 'wbn-badge live', text: t('در حال برگزاری (زنده)', 'Live now') },
      scheduled: { cls: 'wbn-badge scheduled', text: t('ثبت‌نام باز', 'Registration open') },
      completed: { cls: 'wbn-badge completed', text: t('برگزار شده', 'Completed') },
      cancelled: { cls: 'wbn-badge', text: t('لغو شده', 'Cancelled') },
    };
    const item = map[s] || map.scheduled;
    return <span className={item.cls}>{item.text}</span>;
  };

  return (
    <div dir={en ? 'ltr' : 'rtl'}>
      <SiteHeader en={en} active="webinars" switchHref={en ? '/webinars/' : '/en/webinars/'} />
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}

      <main className="wrap wbn-page">
        <section className="wbn-hero">
          <span className="eyebrow">{t('سامانه اختصاصی وبینار و کارگاه‌های آنلاین', 'Dedicated Online Workshops & Webinars')}</span>
          <h1>{t('وبینارها و کارگاه‌های زنده مؤسسه آرامش بادصبا', 'Aramesh Badsaba Live Webinars & Workshops')}</h1>
          <p>
            {t(
              'برگزاری کارگاه‌های تخصصی روان‌شناسی، جلسات آموزشی والدین و وبینارهای اختصاصی مدارس روی سرور امن داخلی بدون نیاز به نصب برنامه؛ همراه با صدا و تصویر زنده، چت، اشتراک‌گذاری اسلاید، دانلود جزوه‌های پاورپوینت و PDF، حضوروغیاب و گواهی رسمی.',
              'Interactive psychology workshops, parenting seminars, and dedicated school webinars hosted on our secure in-house server — live audio/video, real-time chat, slide sharing, downloadable PPTX/PDF materials, attendance tracking, and official certificates.',
            )}
          </p>
          <div className="wbn-features-strip">
            <span>{t('صدا و تصویر زنده (HD)', 'Live HD Video & Audio')}</span>
            <span>{t('چت و پرسش‌وپاسخ هم‌زمان', 'Real-time Chat & Q&A')}</span>
            <span>{t('پاورپوینت، PDF و جزوه‌ها', 'PowerPoint, PDF & Handouts')}</span>
            <span>{t('حضوروغیاب و گواهی حضور', 'Attendance & Certificates')}</span>
          </div>
        </section>

        {loading ? (
          <p role="status" className="wbn-empty">{t('در حال بارگذاری فهرست وبینارها…', 'Loading webinars…')}</p>
        ) : items.length === 0 ? (
          <section className="wbn-empty-card">
            <h2>{t('هنوز وبینار فعالی منتشر نشده است', 'No active webinars published yet')}</h2>
            <p>
              {t(
                'به‌زودی زمان‌بندی کارگاه‌ها و وبینارهای جدید مؤسسه و مدارس همکار در این صفحه قرار می‌گیرد. برای هماهنگی برگزاری وبینار اختصاصی مدرسه یا سازمان خود با شماره ۰۹۰۲۲۷۷۰۶۶۲ تماس بگیرید.',
                'Upcoming workshops and school webinars will appear here soon. To host a dedicated webinar for your school or organization, please contact us.',
              )}
            </p>
          </section>
        ) : (
          <div className="wbn-layout">
            <aside className="wbn-sidebar" aria-label={t('فهرست وبینارها', 'Webinars list')}>
              {items.map((w) => {
                const active = w.slug === selectedSlug;
                const rem = Math.max(0, w.capacity - w.registered_count);
                return (
                  <button
                    key={w.id}
                    type="button"
                    className={'wbn-card-btn' + (active ? ' active' : '')}
                    onClick={() => setSelectedSlug(w.slug)}
                  >
                    <div className="wbn-card-top">
                      {statusBadge(effectiveStatus(w))}
                      <span className="wbn-fee" style={w.fee_irr > 0 ? { display: 'inline-flex', alignItems: 'center', gap: 5 } : undefined}>
                        {w.fee_irr > 0 ? (
                          <>
                            <Bi name="bi-credit-card-2-front" />
                            <span>
                              {en
                                ? `${Number(w.fee_irr).toLocaleString('en-GB')} IRR`
                                : `${Math.round(Number(w.fee_irr) / 10).toLocaleString('fa-IR-u-ca-persian-nu-arabext')} تومان`}
                            </span>
                          </>
                        ) : (
                          t('رایگان', 'Free')
                        )}
                      </span>
                    </div>
                    <h3>{en ? w.title_en || w.title_fa : w.title_fa}</h3>
                    <p className="wbn-meta">
                      {en ? w.speaker_en || w.speaker_fa : w.speaker_fa}
                      {w.organization_name ? ` · ${w.organization_name}` : ''}
                    </p>
                    <p className="wbn-meta">
                      {fmtDate(w.starts_at, en)} · {w.duration_minutes} {t('دقیقه', 'min')}{w.allow_guest && w.fee_irr === 0 ? ` · ${t('ورود میهمان فعال', 'Guest entry')}` : ''}
                    </p>
                    <small className="wbn-seats">
                      {t(`ظرفیت باقیمانده: ${rem} از ${w.capacity} نفر`, `Seats left: ${rem}/${w.capacity}`)}
                    </small>
                  </button>
                );
              })}
            </aside>

            <section className="wbn-main">
              {detailLoading || !detail ? (
                <p role="status">{t('در حال دریافت جزئیات وبینار…', 'Loading webinar details…')}</p>
              ) : (
                <>
                  <article className="wbn-panel">
                    <div className="wbn-panel-head">
                      <div>
                        {statusBadge(effectiveStatus(detail.webinar))}
                        <h2>{en ? detail.webinar.title_en || detail.webinar.title_fa : detail.webinar.title_fa}</h2>
                        <p className="wbn-speaker">
                          <strong>{t('مدرس / ارائه‌دهنده:', 'Speaker:')}</strong>{' '}
                          {en ? detail.webinar.speaker_en || detail.webinar.speaker_fa : detail.webinar.speaker_fa}
                          {detail.webinar.organization_name && (
                            <>
                              {' '}· <strong>{t('مخاطب / مدرسه:', 'Organization:')}</strong> {detail.webinar.organization_name}
                            </>
                          )}
                        </p>
                      </div>
                      <div className="wbn-time-box">
                        <div>{fmtDate(detail.webinar.starts_at, en)}</div>
                        <small>
                          {detail.webinar.duration_minutes} {t('دقیقه', 'minutes')} ·{' '}
                          {detail.webinar.fee_irr > 0 ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: '#0f7a49' }}>
                              <Bi name="bi-credit-card-2-front" />
                              {en
                                ? `${Number(detail.webinar.fee_irr).toLocaleString('en-GB')} IRR (Online Payment)`
                                : `${Math.round(Number(detail.webinar.fee_irr) / 10).toLocaleString('fa-IR-u-ca-persian-nu-arabext')} تومان (${Number(detail.webinar.fee_irr).toLocaleString('fa-IR-u-ca-persian-nu-arabext')} ریال) · پرداخت آنلاین`}
                            </span>
                          ) : (
                            t('رایگان', 'Free')
                          )}
                        </small>
                      </div>
                    </div>
                    {(detail.webinar.description_fa || detail.webinar.description_en) && (
                      <p className="wbn-desc">
                        {en
                          ? detail.webinar.description_en || detail.webinar.description_fa
                          : detail.webinar.description_fa}
                      </p>
                    )}
                  </article>

                  {payBanner && (
                    <p className={payBanner.ok ? 'wbn-alert ok' : 'wbn-alert err'} role="status" style={{ marginBottom: 14 }}>
                      {payBanner.text}
                    </p>
                  )}

                  {detail.webinar.fee_irr === 0 && effectiveStatus(detail.webinar) === 'live' && (
                    <article
                      className="wbn-panel"
                      style={{
                        border: '2px solid #27a96c',
                        background: 'linear-gradient(135deg,#f4fbf7 0%,#eef6fb 100%)',
                        marginBottom: 16,
                      }}
                    >
                      <h3 style={{ color: '#0d3a5c', marginTop: 0 }}>
                        {t('ورود سریع و آسان به سالن وبینار (یک مرحله)', 'Quick One-Step Webinar Entry')}
                      </h3>
                      <p className="wbn-hint" style={{ marginBottom: 12 }}>
                        {detail.webinar.allow_guest
                          ? t(
                              'فقط نام خود را وارد کنید و با یک کلیک مستقیم وارد وبینار شوید (شماره موبایل فقط برای ثبت حضور و دریافت گواهی لازم است).',
                              'Just enter your name and join in one click (mobile number is optional, only needed for attendance & certificate).',
                            )
                          : t(
                              'نام و شماره موبایل خود را وارد کنید تا بدون مراحل اضافه، هم‌زمان ثبت‌نام و مستقیم وارد سالن وبینار شوید.',
                              'Enter your name and mobile number to register and join the webinar room in one step.',
                            )}
                      </p>
                      <form className="wbn-form" onSubmit={quickEnterWebinar}>
                        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
                          <label>
                            {t('نام و نام خانوادگی *', 'Full name *')}
                            <input
                              required
                              value={quickName}
                              onChange={(e) => setQuickName(e.target.value)}
                              placeholder={t('مثلاً: سارا محمدی', 'e.g. Sara Mohammadi')}
                              maxLength={80}
                            />
                          </label>
                          <label>
                            {detail.webinar.allow_guest
                              ? t('شماره موبایل (اختیاری — برای گواهی حضور)', 'Mobile (optional — for certificate)')
                              : t('شماره موبایل *', 'Mobile number *')}
                            <input
                              required={!detail.webinar.allow_guest}
                              dir="ltr"
                              value={quickPhone}
                              onChange={(e) => setQuickPhone(e.target.value)}
                              placeholder="09123456789"
                              maxLength={20}
                            />
                          </label>
                          {detail.webinar.has_access_code && (
                            <label>
                              {t('رمز ورود وبینار / کد مدرسه *', 'Webinar / School access code *')}
                              <input
                                required
                                dir="ltr"
                                value={quickCode}
                                onChange={(e) => setQuickCode(e.target.value)}
                                placeholder="CODE"
                                maxLength={32}
                              />
                            </label>
                          )}
                        </div>
                        <div className="wbn-btn-row" style={{ marginTop: 6 }}>
                          <button type="submit" className="solid" style={{ background: '#1f8f5b', borderColor: '#1f8f5b' }} disabled={quickBusy}>
                            {quickBusy ? t('در حال آماده‌سازی سالن…', 'Preparing room…') : t('ورود مستقیم به سالن وبینار', 'Enter Webinar Room Directly')}
                          </button>
                        </div>
                      </form>
                      {quickErr && <p className="wbn-alert err" role="alert">{quickErr}</p>}
                      {quickInfo && <p className="wbn-alert ok" role="status">{quickInfo}</p>}
                      {roomUrl && (
                        <div id="wbn-room-ready-box" className="wbn-room-ready" style={{ marginTop: 12 }}>
                          <div className="wbn-btn-row">
                            <a className="solid" href={roomUrl} target="_blank" rel="noopener noreferrer">
                              {t('باز کردن سالن وبینار در صفحه کامل (پیشنهادی)', 'Open Full-Screen Webinar Room (Recommended)')}
                            </a>
                            <button type="button" className="outline" onClick={() => setEmbedRoom((v) => !v)}>
                              {embedRoom ? t('بستن نمای داخل صفحه', 'Close embedded view') : t('نمایش داخل همین صفحه', 'Open inside this page')}
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  )}

                  <div className="wbn-two-col">
                    {/* Register */}
                    <article className="wbn-panel">
                      <h3>{t('۱. ثبت‌نام در وبینار', '1. Register for this Webinar')}</h3>
                      <form className="wbn-form" onSubmit={submitRegister}>
                        <label>
                          {t('نام و نام خانوادگی *', 'Full name *')}
                          <input required value={regName} onChange={(e) => setRegName(e.target.value)} maxLength={120} />
                        </label>
                        <label>
                          {t('شماره موبایل *', 'Mobile number *')}
                          <input
                            required
                            dir="ltr"
                            placeholder="09123456789"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            maxLength={20}
                          />
                        </label>
                        <label>
                          {t('ایمیل (اختیاری — برای ارسال کد ورود)', 'Email (optional — for join code)')}
                          <input type="email" dir="ltr" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                        </label>
                        <label>
                          {t('نام مدرسه / سازمان (اختیاری)', 'School / Organization (optional)')}
                          <input value={regOrg} onChange={(e) => setRegOrg(e.target.value)} maxLength={120} />
                        </label>
                        {detail.webinar.has_access_code && (
                          <label>
                            {t('کد اختصاصی مدرسه / سازمان', 'School / Organization access code')}
                            <input
                              dir="ltr"
                              value={regAccessCode}
                              onChange={(e) => setRegAccessCode(e.target.value)}
                              maxLength={32}
                            />
                          </label>
                        )}
                        <button type="submit" className="solid" style={detail.webinar.fee_irr > 0 ? { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, background: '#0f7a49', borderColor: '#0f7a49' } : undefined} disabled={regBusy || payBusy || effectiveStatus(detail.webinar) === 'completed'}>
                          {detail.webinar.fee_irr > 0 && <Bi name="bi-credit-card-2-front" />}
                          {regBusy || payBusy
                            ? t('در حال پردازش…', 'Processing…')
                            : detail.webinar.fee_irr > 0
                              ? t('ثبت‌نام و پرداخت آنلاین (زرین‌پال)', 'Register & Pay Online (Zarinpal)')
                              : t('ثبت‌نام و دریافت کد ورود', 'Register & get join code')}
                        </button>
                      </form>
                      {regMsg && (
                        <p className={regMsg.ok ? 'wbn-alert ok' : 'wbn-alert err'} role="status">
                          {regMsg.text}
                        </p>
                      )}
                      {pendingPay && detail.webinar.fee_irr > 0 && (
                        <div className="wbn-btn-row" style={{ marginTop: 10 }}>
                          <button
                            type="button"
                            className="solid"
                            disabled={payBusy}
                            onClick={() =>
                              void startWebinarCheckout(detail.webinar.slug, pendingPay.phone, pendingPay.code).catch((err: any) =>
                                setRegMsg({
                                  ok: false,
                                  text: err?.message || t('اتصال به درگاه زرین‌پال برقرار نشد؛ لطفاً دقایقی دیگر تلاش کنید یا با پذیرش هماهنگ کنید.', 'Could not connect to Zarinpal gateway.'),
                                }),
                              )
                            }
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <Bi name="bi-credit-card-2-front" />
                              {payBusy ? t('در حال انتقال به زرین‌پال…', 'Redirecting to Zarinpal…') : t('پرداخت آنلاین با زرین‌پال', 'Pay Online with Zarinpal')}
                            </span>
                          </button>
                        </div>
                      )}
                    </article>

                    {/* Enter Room */}
                    <article className="wbn-panel">
                      <h3>{t('۲. ورود به اتاق آنلاین و گواهی حضور', '2. Enter Live Room & Certificate')}</h3>
                      {effectiveStatus(detail.webinar) === 'scheduled' && (
                        <p className="wbn-alert" style={{ background: '#fff8e6', border: '1px solid #f0c36d', color: '#7a4f01', marginBottom: 10 }}>
                          <Bi name="bi-clock" />{' '}
                          {t(
                            `این وبینار هنوز شروع نشده است. ورود به اتاق از ۱۵ دقیقه پیش از زمان شروع (${fmtDate(detail.webinar.starts_at, false)}) فعال می‌شود.`,
                            `This webinar has not started yet. Room entry opens 15 minutes before ${fmtDate(detail.webinar.starts_at, true)}.`,
                          )}
                        </p>
                      )}
                      {detail.webinar.fee_irr > 0 && (
                        <p className="wbn-hint" style={{ color: '#0f5c3a', fontWeight: 600 }}>
                          <Bi name="bi-credit-card-2-front" />{' '}
                          {t(
                            'برای وبینارهای دارای شهریه، کد ورود تنها پس از پرداخت موفق در درگاه زرین‌پال فعال می‌شود.',
                            'For paid webinars, your join code is activated only after completing online payment.',
                          )}
                        </p>
                      )}
                      <p className="wbn-hint">
                        {t(
                          'در زمان برگزاری، شماره موبایل و کد ورود خود را وارد کنید. گواهی حضور تنها پس از پایان وبینار و در صورت شرکت در جلسه صادر می‌شود.',
                          'Enter your mobile number and join code at start time. Certificates are issued only after the webinar ends for attendees.',
                        )}
                      </p>
                      <form className="wbn-form" onSubmit={enterWebinar}>
                        <label>
                          {t('شماره موبایل ثبت‌نامی', 'Registered mobile')}
                          <input
                            required
                            dir="ltr"
                            value={enterPhone}
                            onChange={(e) => setEnterPhone(e.target.value)}
                            placeholder="09123456789"
                          />
                        </label>
                        <label>
                          {t('کد ورود (یا کد اختصاصی مدرسه)', 'Join code (or school code)')}
                          <input
                            required
                            dir="ltr"
                            value={enterCode}
                            onChange={(e) => setEnterCode(e.target.value)}
                            placeholder="ABC123"
                          />
                        </label>
                        <div className="wbn-btn-row">
                          <button type="submit" className="solid" disabled={enterBusy}>
                            {enterBusy ? t('در حال اتصال…', 'Connecting…') : t('ورود به اتاق وبینار', 'Enter Webinar Room')}
                          </button>
                          {detail.webinar.allow_certificates && (
                            <button
                              type="button"
                              className="outline"
                              disabled={!enterPhone || !enterCode || effectiveStatus(detail.webinar) !== 'completed'}
                              title={
                                effectiveStatus(detail.webinar) !== 'completed'
                                  ? t('گواهی حضور پس از پایان وبینار و در صورت شرکت در جلسه فعال می‌شود', 'Certificate is available after the webinar ends for attendees')
                                  : ''
                              }
                              onClick={() => void loadCertificate()}
                            >
                              {effectiveStatus(detail.webinar) === 'completed'
                                ? t('دریافت گواهی حضور', 'Get Certificate')
                                : t('گواهی حضور (پس از پایان وبینار)', 'Certificate (after webinar)')}
                            </button>
                          )}
                        </div>
                      </form>
                      {enterErr && <p className="wbn-alert err" role="alert">{enterErr}</p>}
                      {roomUrl && (
                        <div className="wbn-room-ready">
                          <p>
                            {t(
                              'اتاق امن وبینار با توکن اختصاصی شما آماده است. برای بهترین کیفیت صدا و تصویر، ورود در پنجره تمام‌صفحه پیشنهاد می‌شود:',
                              'Your authenticated webinar room is ready. Opening in full screen is recommended for best quality:',
                            )}
                          </p>
                          <div className="wbn-btn-row">
                            <a className="solid" href={roomUrl} target="_blank" rel="noopener noreferrer">
                              {t('باز کردن اتاق در صفحه کامل (پیشنهادی)', 'Open Full-Screen Room (Recommended)')}
                            </a>
                            <button type="button" className="outline" onClick={() => setEmbedRoom((v) => !v)}>
                              {embedRoom ? t('بستن نمای داخل صفحه', 'Close embedded view') : t('نمایش داخل همین صفحه', 'Open inside this page')}
                            </button>
                          </div>
                        </div>
                      )}
                    
                      {detail.webinar.allow_guest && detail.webinar.fee_irr === 0 && effectiveStatus(detail.webinar) === 'live' && (
                        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed #c8dae6' }}>
                          <h4 style={{ margin: '0 0 6px', fontSize: 15, color: '#0d3a5c' }}>
                            {t('ورود سریع به‌عنوان میهمان (اختیاری)', 'Quick Guest Entry (Optional)')}
                          </h4>
                          <p className="wbn-hint" style={{ marginBottom: 10 }}>
                            {t(
                              'برای این وبینار ورود میهمان فعال است؛ بدون ثبت‌نام می‌توانید مستقیم وارد اتاق شوید (صدور گواهی حضور فقط برای ثبت‌نام‌کنندگان است).',
                              'Guest entry is enabled for this webinar. You can join directly without registering (certificates require registration).',
                            )}
                          </p>
                          <form className="wbn-form" onSubmit={enterAsGuest}>
                            <label>
                              {t('نام نمایشی در اتاق (اختیاری)', 'Display name (optional)')}
                              <input
                                value={guestName}
                                onChange={(e) => setGuestName(e.target.value)}
                                placeholder={t('مثلاً: سارا محمدی (خالی = میهمان)', 'e.g. Sara Mohammadi (blank = Guest)')}
                                maxLength={80}
                              />
                            </label>
                            <button type="submit" className="outline" disabled={guestBusy}>
                              {guestBusy ? t('در حال اتصال…', 'Connecting…') : t('ورود به وبینار به‌عنوان میهمان', 'Join Webinar as Guest')}
                            </button>
                          </form>
                          {guestErr && (
                            <p className="wbn-alert err" role="status">
                              {guestErr}
                            </p>
                          )}
                        </div>
                      )}
</article>
                  </div>

                  {roomUrl && embedRoom && (
                    <article className="wbn-panel wbn-embed-wrap">
                      <iframe
                        src={roomUrl}
                        title={detail.webinar.title_fa}
                        allow="camera; microphone; fullscreen; display-capture; autoplay"
                        className="wbn-iframe"
                      />
                    </article>
                  )}

                  {cert && (
                    <article className="wbn-panel wbn-cert-box">
                      <div className="wbn-cert-outer">
                        <div className="wbn-cert-frame">
                          <span className="wbn-cert-corner c-tl" aria-hidden="true" />
                          <span className="wbn-cert-corner c-tr" aria-hidden="true" />
                          <span className="wbn-cert-corner c-bl" aria-hidden="true" />
                          <span className="wbn-cert-corner c-br" aria-hidden="true" />
                          <img className="wbn-cert-watermark" src="/brand/abs-logo.png" alt="" aria-hidden="true" />

                          <div className="wbn-cert-head">
                            <div className="wbn-cert-brand">
                              <img src="/brand/abs-logo.png" alt={t('آرم مؤسسه آرامش بادصبا', 'Aramesh Badsaba Logo')} className="wbn-cert-logo" />
                              <div>
                                <strong>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Educational Psychology Institute')}</strong>
                                <small>{t('شماره ثبت ۵۴۳۴۶ · سامانه رسمی آموزش آنلاین', 'Reg. No. 54346 · Official Online Academy')}</small>
                              </div>
                            </div>
                            <div className="wbn-cert-head-meta">
                              <span>{t('تاریخ:', 'Date:')} <strong>{fmtDate(cert.starts_at, en)}</strong></span>
                              <span>{t('شماره گواهی:', 'Cert ID:')} <strong dir="ltr">{cert.code}</strong></span>
                            </div>
                          </div>

                          <div className="wbn-cert-body">
                            <span className="wbn-cert-ribbon">{t('گواهی‌نامه رسمی حضور در وبینار تخصصی', 'Official Certificate of Attendance')}</span>
                            <h3>{t('گواهی حضور در کارگاه و وبینار آنلاین', 'Certificate of Webinar Attendance')}</h3>
                            <p className="wbn-cert-lead">{t('بدین‌وسیله گواهی می‌شود سرکار خانم / جناب آقای', 'This is to certify that')}</p>
                            <div className="wbn-cert-name">{cert.participant_name}</div>
                            {cert.organization && <div className="wbn-cert-org">{cert.organization}</div>}
                            <p className="wbn-cert-text">
                              {t(
                                `در وبینار تخصصی «${cert.webinar_title_fa}» با تدریس ${cert.speaker_fa} به مدت ${cert.duration_minutes} دقیقه در سامانه آموزش آنلاین مؤسسه آرامش بادصبا حضور فعال داشته‌اند.`,
                                `actively attended the online webinar "${cert.webinar_title_en}" led by ${cert.speaker_en} (${cert.duration_minutes} minutes) at Aramesh Badsaba Institute.`,
                              )}
                            </p>
                          </div>

                          <div className="wbn-cert-foot">
                            <div className="wbn-cert-verify">
                              <small>{t('شناسه یکتای استعلام گواهی', 'Unique Verification Code')}</small>
                              <strong dir="ltr">{cert.code}</strong>
                              <span dir="ltr">saba-aramesh.ir</span>
                            </div>
                            <div className="wbn-cert-sign">
                              <img
                                src="/api/v1/webinars/assets/official-stamp"
                                alt={t('مهر و امضای رسمی مؤسسه آرامش بادصبا', 'Official Stamp & Signature')}
                                className="wbn-cert-stamp"
                                onError={(e) => {
                                  const el = e.currentTarget;
                                  if (!el.dataset.fb) {
                                    el.dataset.fb = '1';
                                    el.src = '/brand/abs-stamp-signature.svg';
                                  }
                                }}
                              />
                              <strong>{t('دکتر ابوالفضل رحمانی بادی', 'Dr. Abolfazl Rahmani Badi')}</strong>
                              <small>{t('مؤسس و مدیر مؤسسه آرامش بادصبا', 'Founder & Director, Aramesh Badsaba')}</small>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="wbn-btn-row wbn-cert-actions" style={{ marginTop: 14 }}>
                        <a
                          className="solid"
                          href={`/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/certificate/pdf?${new URLSearchParams({ phone: enterPhone, code: enterCode }).toString()}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {t('دانلود مستقیم فایل PDF گواهی', 'Download Official PDF Certificate')}
                        </a>
                        <button type="button" className="outline" onClick={() => window.print()}>
                          {t('چاپ گواهی', 'Print Certificate')}
                        </button>
                        <button type="button" className="outline" onClick={() => setCert(null)}>
                          {t('بستن', 'Close')}
                        </button>
                      </div>
                    </article>
                  )}

                  {/* Materials (PPTX, PDF, Images) */}
                  <article className="wbn-panel">
                    <h3>{t('فایل‌ها، پاورپوینت‌ها و جزوه‌های وبینار', 'Slides, PowerPoint, PDF & Images')}</h3>
                    {detail.materials.length === 0 ? (
                      <p className="wbn-hint">{t('هنوز فایل یا اسلایدی برای این وبینار بارگذاری نشده است.', 'No slides or files uploaded yet.')}</p>
                    ) : (
                      <div className="wbn-materials-grid">
                        {detail.materials.map((m) => {
                          const canDl = m.is_public || (Boolean(enterPhone) && Boolean(enterCode));
                          const qs = new URLSearchParams({ phone: enterPhone, code: enterCode }).toString();
                          const href = `/api/v1/webinars/${encodeURIComponent(detail.webinar.slug)}/materials/${m.id}/download${
                            m.is_public ? '' : `?${qs}`
                          }`;
                          return (
                            <div key={m.id} className="wbn-material-card">
                              <div>
                                <strong>{m.title}</strong>
                                <small>
                                  {m.original_name} · {fmtSize(m.size_bytes, en)}
                                </small>
                              </div>
                              {canDl ? (
                                <a className="outline" href={href} target="_blank" rel="noopener noreferrer">
                                  {t('مشاهده / دانلود', 'View / Download')}
                                </a>
                              ) : (
                                <small className="wbn-lock">{t('نیازمند ورود کد ثبت‌نام', 'Enter join code to unlock')}</small>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>

                  {/* Live Q&A */}
                  <article className="wbn-panel">
                    <h3>{t('تالار پرسش‌وپاسخ وبینار (مکمل چت زنده)', 'Webinar Q&A Board (Alongside Live Chat)')}</h3>
                    <form className="wbn-qa-form" onSubmit={submitQuestion}>
                      <input
                        required
                        placeholder={t('نام شما', 'Your name')}
                        value={qAuthor}
                        onChange={(e) => setQAuthor(e.target.value)}
                        maxLength={100}
                      />
                      <input
                        required
                        placeholder={t('سؤال خود را برای مدرس بنویسید…', 'Write your question for the speaker…')}
                        value={qText}
                        onChange={(e) => setQText(e.target.value)}
                        maxLength={1000}
                      />
                      <button type="submit" className="solid" disabled={qBusy}>
                        {t('ارسال پرسش', 'Ask')}
                      </button>
                    </form>
                    <div className="wbn-qa-list">
                      {detail.questions.length === 0 ? (
                        <p className="wbn-hint">{t('هنوز پرسشی ثبت نشده است.', 'No questions posted yet.')}</p>
                      ) : (
                        detail.questions.map((q) => (
                          <div key={q.id} className="wbn-qa-item">
                            <div className="wbn-qa-head">
                              <strong>{q.author_name}</strong>
                              <small>{fmtDate(q.created_at, en)}</small>
                            </div>
                            <p>{q.question_text}</p>
                            {q.answer_text && (
                              <div className="wbn-qa-answer">
                                <strong>{t('پاسخ مدرس:', 'Speaker reply:')}</strong> {q.answer_text}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </article>
                </>
              )}
            </section>
          </div>
        )}
      </main>
      <Foot en={en} />
    </div>
  );
}
