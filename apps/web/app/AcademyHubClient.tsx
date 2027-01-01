'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Bi from './Bi';

type HubItem = {
  id: string; slug: string; item_type: 'audio' | 'video' | 'pdf';
  title_fa: string; title_en: string; summary_fa: string; summary_en: string;
  description_fa: string; description_en: string; instructor_fa: string; instructor_en: string;
  duration_label: string; categories: string[]; is_paid: boolean; price_irr: number;
  is_featured: boolean; has_cover: boolean; has_media_file: boolean; has_subtitle: boolean;
  external_url: string; unlocked: boolean; locked: boolean; views_count: number;
  created_at: string; updated_at: string;
};

type Props = { en: boolean; coursesSlot: React.ReactNode; onScrollCourses?: () => void };

function toEmbedUrl(raw: string): string | null {
  const u = String(raw || '').trim();
  const ap = u.match(/aparat\.com\/v\/([A-Za-z0-9_-]+)/i);
  if (ap) return `https://www.aparat.com/video/video/embed/videohash/${ap[1]}/vt/frame`;
  const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,20})/i);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return null;
}

export default function AcademyHubClient({ en, coursesSlot }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const loc = en ? 'en-GB' : 'fa-IR';
  const [tab, setTab] = useState<'home' | 'audio' | 'video' | 'courses' | 'library' | 'purchases'>('home');
  const [categories, setCategories] = useState<Array<{ key: string; fa: string; en: string }>>([]);
  const [items, setItems] = useState<HubItem[]>([]);
  const [purchases, setPurchases] = useState<HubItem[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState('all');
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<HubItem | null>(null);
  const [related, setRelated] = useState<HubItem[]>([]);
  const [speed, setSpeed] = useState(1);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [buying, setBuying] = useState(false);
  const mediaRef = useRef<HTMLAudioElement | HTMLVideoElement | null>(null);

  async function loadCatalog() {
    setLoading(true);
    try {
      const r = await fetch('/api/v1/academy-hub/catalog', { credentials: 'include', cache: 'no-store' });
      const d = r.ok ? await r.json() : null;
      if (d) {
        setCategories(d.categories || []);
        setItems(d.items || []);
        setSignedIn(Boolean(d.signed_in));
      }
      const pr = await fetch('/api/v1/academy-hub/my-purchases', { credentials: 'include', cache: 'no-store' }).catch(() => null);
      if (pr && pr.ok) {
        const pd = await pr.json().catch(() => null);
        if (pd?.items) setPurchases(pd.items);
      }
    } finally {
      setLoading(false);
    }
  }

  async function openItem(slug: string) {
    setErr(''); setMsg('');
    const r = await fetch(`/api/v1/academy-hub/items/${encodeURIComponent(slug)}`, { credentials: 'include', cache: 'no-store' });
    if (!r.ok) { setErr(t('بارگذاری این آموزش انجام نشد.', 'Could not load this item.')); return; }
    const d = await r.json();
    setActive(d.item);
    setRelated(d.related || []);
    setSpeed(1);
    window.scrollTo({ top: 140, behavior: 'smooth' });
  }

  useEffect(() => {
    void loadCatalog();
    const sp = new URLSearchParams(window.location.search);
    const qTab = sp.get('tab');
    if (qTab && ['home', 'audio', 'video', 'courses', 'library', 'purchases'].includes(qTab)) setTab(qTab as any);
    const qCat = sp.get('cat');
    if (qCat) { setCat(qCat); if (!qTab) setTab('audio'); }
    const qItem = sp.get('item');
    if (qItem) void openItem(qItem);
    const paid = sp.get('paid');
    if (paid === '1') setMsg(t('پرداخت شما با موفقیت تأیید شد و دسترسی کامل به این آموزش برای همیشه فعال گردید.', 'Payment confirmed! Full access to this training is now unlocked.'));
    else if (paid === '0') setErr(t('پرداخت تکمیل نشد یا لغو گردید.', 'Payment was cancelled or did not complete.'));
  }, []);

  useEffect(() => {
    if (mediaRef.current) mediaRef.current.playbackRate = speed;
  }, [speed, active]);

  async function buyItem(item: HubItem) {
    setBuying(true); setErr(''); setMsg('');
    try {
      const r = await fetch(`/api/v1/academy-hub/items/${encodeURIComponent(item.slug)}/checkout`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: en ? 'en' : 'fa' }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setErr(t('برای خرید آموزش‌های ویژه، ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید تا خرید برای همیشه در پنل شما ذخیره شود.', 'Please sign in or register first so your purchase is saved to your account.'));
        return;
      }
      if (!r.ok) { setErr(String(d?.message || t('خطا در اتصال به درگاه پرداخت زرین‌پال.', 'Payment gateway error.'))); return; }
      if (d.url) { window.location.href = d.url; return; }
      if (d.unlocked) { await loadCatalog(); await openItem(item.slug); }
    } finally {
      setBuying(false);
    }
  }

  function shareItem(item: HubItem) {
    const url = `${window.location.origin}${en ? '/en' : ''}/academy/?item=${encodeURIComponent(item.slug)}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
      setMsg(t('لینک اختصاصی این آموزش کپی شد و آماده اشتراک‌گذاری است.', 'Direct link copied to clipboard.'));
    }
  }

  const catName = (k: string) => {
    const c = categories.find((x) => x.key === k);
    return c ? (en ? c.en : c.fa) : k;
  };

  const audios = useMemo(() => items.filter((x) => x.item_type === 'audio'), [items]);
  const videos = useMemo(() => items.filter((x) => x.item_type === 'video'), [items]);
  const pdfs = useMemo(() => items.filter((x) => x.item_type === 'pdf'), [items]);

  const filterList = (list: HubItem[]) => list.filter((it) => {
    if (cat !== 'all' && !it.categories.includes(cat)) return false;
    if (accessFilter === 'free' && it.is_paid) return false;
    if (accessFilter === 'paid' && !it.is_paid) return false;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      if (!`${it.title_fa} ${it.title_en} ${it.summary_fa} ${it.instructor_fa}`.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const renderCard = (it: HubItem) => {
    const ico = it.item_type === 'audio' ? 'bi-mic-fill' : it.item_type === 'video' ? 'bi-play-circle-fill' : 'bi-file-earmark-pdf-fill';
    const bgGrad = it.item_type === 'audio' ? 'linear-gradient(135deg,#0f6b6e,#1b5e8a)' : it.item_type === 'video' ? 'linear-gradient(135deg,#0d3a5c,#27758a)' : 'linear-gradient(135deg,#1d5c4c,#2c7a5b)';
    return (
      <article key={it.id} onClick={() => void openItem(it.slug)} style={{ cursor: 'pointer', background: '#fff', border: '1px solid #d5e4ec', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 6px 20px rgba(13,58,92,.06)' }}>
        <div style={{ position: 'relative', height: 148, background: bgGrad, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
          {it.has_cover ? (
            <img src={`/api/v1/academy-hub/items/${encodeURIComponent(it.slug)}/cover?v=${encodeURIComponent(it.updated_at || '')}`} alt={en ? it.title_en : it.title_fa} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ textAlign: 'center', padding: 14 }}>
              <span style={{ fontSize: 34, display: 'block', marginBottom: 4 }}><Bi name={ico} /></span>
              <small style={{ opacity: 0.92 }}>{it.item_type === 'audio' ? t('رادیو آرامش', 'Radio Aramesh') : it.item_type === 'video' ? t('مدرسه تصویری', 'Video School') : t('کتابخانه علمی', 'PDF Library')}</small>
            </div>
          )}
          <span style={{ position: 'absolute', top: 10, insetInlineStart: 10, padding: '3px 10px', borderRadius: 99, fontSize: 11.5, fontWeight: 700, background: it.is_paid ? (it.unlocked ? '#16804d' : '#c77700') : '#0f6b6e', color: '#fff' }}>
            {it.is_paid ? (it.unlocked ? t('خریداری‌شده ✓', 'Unlocked ✓') : `${Math.round(it.price_irr / 10).toLocaleString(loc)} ${t('تومان', 'Toman')}`) : t('رایگان', 'Free')}
          </span>
          {it.duration_label && (
            <span style={{ position: 'absolute', bottom: 8, insetInlineEnd: 10, padding: '2px 8px', borderRadius: 6, fontSize: 11.5, background: 'rgba(10,30,45,.78)', color: '#fff' }}>
              {it.duration_label}
            </span>
          )}
        </div>
        <div style={{ padding: '14px 16px', display: 'grid', gap: 8, flex: 1 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {it.categories.slice(0, 2).map((ck) => (
              <span key={ck} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: '#edf6fa', color: '#164d6e', fontWeight: 600 }}>{catName(ck)}</span>
            ))}
          </div>
          <h3 style={{ margin: 0, fontSize: 15.5, color: '#0d3a5c', lineHeight: 1.5 }}>{en ? it.title_en : it.title_fa}</h3>
          {(en ? it.summary_en : it.summary_fa) && <p style={{ margin: 0, fontSize: 13, color: '#4c6576', lineHeight: 1.7 }}>{en ? it.summary_en : it.summary_fa}</p>}
          <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #eef4f7', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#587182' }}>
            <span>{en ? it.instructor_en : it.instructor_fa}</span>
            <strong style={{ color: '#0f6b6e' }}>{it.item_type === 'audio' ? t('پخش صوت ←', 'Listen →') : it.item_type === 'video' ? t('مشاهده ویدئو ←', 'Watch →') : t('مشاهده / دریافت ←', 'Open PDF →')}</strong>
          </div>
        </div>
      </article>
    );
  };

  const renderFilterBar = () => (
    <div style={{ display: 'grid', gap: 10, margin: '14px 0 18px', padding: 14, borderRadius: 14, background: '#f5fafc', border: '1px solid #d5e6ee' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('جست‌وجو در عنوان، موضوع یا نام مدرس…', 'Search titles, topics, instructors…')} style={{ flex: '1 1 240px', padding: '9px 12px', borderRadius: 10, border: '1px solid #bdd4e0', background: '#fff' }} />
        {(['all', 'free', 'paid'] as const).map((af) => (
          <button key={af} type="button" onClick={() => setAccessFilter(af)} style={{ padding: '8px 14px', borderRadius: 99, border: accessFilter === af ? '2px solid #0f6b6e' : '1px solid #bdd4e0', background: accessFilter === af ? '#0f6b6e' : '#fff', color: accessFilter === af ? '#fff' : '#173447', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {af === 'all' ? t('همه (رایگان و ویژه)', 'All') : af === 'free' ? t('فقط رایگان', 'Free only') : t('فقط ویژه (پولی)', 'VIP / Paid')}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button type="button" onClick={() => setCat('all')} style={{ padding: '4px 11px', borderRadius: 99, border: cat === 'all' ? '2px solid #0d3a5c' : '1px solid #c6dce6', background: cat === 'all' ? '#0d3a5c' : '#fff', color: cat === 'all' ? '#fff' : '#1b3a50', fontSize: 12.5, cursor: 'pointer' }}>
          {t('همه موضوعات', 'All topics')}
        </button>
        {categories.map((c) => (
          <button key={c.key} type="button" onClick={() => setCat(c.key)} style={{ padding: '4px 11px', borderRadius: 99, border: cat === c.key ? '2px solid #0f6b6e' : '1px solid #c6dce6', background: cat === c.key ? '#0f6b6e' : '#fff', color: cat === c.key ? '#fff' : '#1b3a50', fontSize: 12.5, cursor: 'pointer' }}>
            {en ? c.en : c.fa}
          </button>
        ))}
      </div>
    </div>
  );

  const navTabs: Array<{ key: typeof tab; label: string; icon: string }> = [
    { key: 'home', label: t('صفحه اصلی آکادمی', 'Academy Home'), icon: 'bi-stars' },
    { key: 'audio', label: t(`رادیو آرامش (${audios.length})`, `Radio (${audios.length})`), icon: 'bi-mic-fill' },
    { key: 'video', label: t(`مدرسه تصویری (${videos.length})`, `Videos (${videos.length})`), icon: 'bi-play-btn-fill' },
    { key: 'courses', label: t('دوره‌های آموزشی', 'Courses'), icon: 'bi-mortarboard-fill' },
    { key: 'library', label: t(`کتابخانه علمی و کاربرگ‌ها (${pdfs.length})`, `PDF Library (${pdfs.length})`), icon: 'bi-book-half' },
    { key: 'purchases', label: t(`خریدهای من (${purchases.length})`, `My Library (${purchases.length})`), icon: 'bi-bag-check-fill' },
  ];

  return (
    <>
      <section className="study-hero" style={{ paddingBottom: 28 }}>
        <div className="wrap" style={{ display: 'grid', gap: 16 }}>
          <span className="study-label" style={{ width: 'fit-content' }}>
            {t('مؤسسه روان‌شناسی و آموزشی آرامش باد صبا · دانش بیشتر، مهارت بهتر، زندگی آرام‌تر', 'Aramesh Badsaba Institute · More Knowledge, Better Skills, Calmer Life')}
          </span>
          <h1 style={{ margin: 0 }}>{t('آکادمی آموزش آرامش باد صبا', 'Aramesh Badsaba Learning Academy')}</h1>
          <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f6b6e' }}>
            {t('آموزش علمی، مهارت‌آموزی و توانمندسازی برای زندگی بهتر', 'Scientific education, skill-building & empowerment for a better life')}
          </p>
          <p style={{ margin: 0, maxWidth: 820, lineHeight: 1.9 }}>
            {t(
              'در آکادمی آرامش باد صبا، مجموعه‌ای از آموزش‌های علمی و کاربردی روان‌شناسی، تربیت فرزند، مهارت‌های زندگی و موفقیت تحصیلی در قالب فایل‌های صوتی، ویدئوهای آموزشی، کاربرگ‌های علمی و دوره‌های تخصصی در اختیار شما قرار می‌گیرد.',
              'Explore practical psychology podcasts, short educational videos, downloadable worksheets, and structured courses led by Dr. Abolfazl Rahmani Badi.',
            )}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="solid" onClick={() => { setActive(null); setTab('video'); }}>{t('مشاهده آموزش‌ها', 'Explore trainings')}</button>
            <button type="button" className="outline" onClick={() => { setActive(null); setTab('audio'); }}>{t('ورود به رادیو آرامش', 'Enter Radio Aramesh')}</button>
            <button type="button" className="outline" onClick={() => { setActive(null); setTab('courses'); }}>{t('مشاهده دوره‌ها', 'View courses')}</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 8 }}>
            {navTabs.map((nt) => (
              <button key={nt.key} type="button" onClick={() => { setActive(null); setTab(nt.key); }} style={{ padding: '9px 15px', borderRadius: 12, border: tab === nt.key && !active ? '2px solid #0f6b6e' : '1px solid #c4dbe6', background: tab === nt.key && !active ? '#0f6b6e' : '#fff', color: tab === nt.key && !active ? '#fff' : '#0d3a5c', fontWeight: 700, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Bi name={nt.icon} /> {nt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap" style={{ paddingBlock: '24px 48px' }}>
        {msg && <div role="status" style={{ marginBottom: 14, padding: '12px 16px', borderRadius: 12, background: '#eefaf3', border: '1px solid #9ad9b6', color: '#115e38', fontWeight: 700 }}>{msg}</div>}
        {err && <div role="alert" style={{ marginBottom: 14, padding: '12px 16px', borderRadius: 12, background: '#fdecec', border: '1px solid #f0b6b6', color: '#9f1d1d', fontWeight: 700 }}>{err}</div>}

        {active ? (
          <section style={{ background: '#fff', border: '1px solid #cfe0e9', borderRadius: 18, padding: '20px clamp(16px,3vw,28px)', boxShadow: '0 10px 28px rgba(13,58,92,.07)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <button type="button" className="outline" onClick={() => setActive(null)}>{t('← بازگشت به فهرست آکادمی', '← Back to Academy')}</button>
              <button type="button" className="outline" onClick={() => shareItem(active)}><Bi name="bi-share" /> {t('اشتراک‌گذاری لینک آموزش', 'Share link')}</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {active.categories.map((ck) => <span key={ck} style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: '#edf6fa', color: '#164d6e', fontWeight: 700 }}>{catName(ck)}</span>)}
            </div>
            <h2 style={{ margin: '4px 0 8px', color: '#0d3a5c' }}>{en ? active.title_en : active.title_fa}</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13.5, color: '#4d6778' }}>
              {t('مدرس:', 'Instructor:')} <b>{en ? active.instructor_en : active.instructor_fa}</b>
              {active.duration_label ? ` · ${active.duration_label}` : ''}
              {' · '}{t('تعداد مشاهده/پخش:', 'Views:')} {active.views_count.toLocaleString(loc)}
            </p>

            {active.locked ? (
              <div style={{ padding: 20, borderRadius: 14, background: '#fffaf0', border: '2px solid #d99b26', marginBottom: 18 }}>
                <strong style={{ display: 'block', fontSize: 16, color: '#7a4b00', marginBottom: 8 }}>
                  <Bi name="bi-lock-fill" /> {t('این آموزش در بخش محتوای ویژه (غیررایگان) قرار دارد', 'Premium VIP Training — Purchase Required')}
                </strong>
                <p style={{ margin: '0 0 12px', lineHeight: 1.9 }}>
                  {t(
                    `بهای این آموزش ${Math.round(active.price_irr / 10).toLocaleString('fa-IR')} تومان است. پس از پرداخت آنلاین از طریق درگاه امن زرین‌پال، دسترسی کامل به فایل (پخش/دانلود) به‌صورت دائمی در حساب کاربری شما فعال می‌شود.`,
                    `Price: ${active.price_irr.toLocaleString()} IRR. Complete secure ZarinPal checkout to unlock permanent access.`,
                  )}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button type="button" className="solid" disabled={buying} onClick={() => void buyItem(active)}>
                    {buying ? t('در حال انتقال به درگاه زرین‌پال…', 'Redirecting…') : t('خرید آنلاین و باز کردن فوری آموزش', 'Buy & Unlock Now')}
                  </button>
                  {!signedIn && (
                    <a className="outline" href={(en ? '/en' : '') + '/account/'}>{t('ورود / ثبت‌نام در حساب کاربری', 'Sign in / Register')}</a>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: 18, padding: 16, borderRadius: 14, background: '#f4fafc', border: '1px solid #cce0ea' }}>
                {active.item_type === 'audio' && (
                  <>
                    <audio ref={mediaRef as any} controls preload="metadata" style={{ width: '100%' }} src={active.has_media_file ? `/api/v1/academy-hub/items/${encodeURIComponent(active.slug)}/media` : active.external_url} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 10, fontSize: 13 }}>
                      <span>{t('سرعت پخش:', 'Playback speed:')}</span>
                      {[0.75, 1, 1.25, 1.5, 2].map((sp) => (
                        <button key={sp} type="button" onClick={() => setSpeed(sp)} style={{ padding: '4px 10px', borderRadius: 8, border: speed === sp ? '2px solid #0f6b6e' : '1px solid #bdd4e0', background: speed === sp ? '#0f6b6e' : '#fff', color: speed === sp ? '#fff' : '#0d3a5c', cursor: 'pointer', fontSize: 12.5 }}>{sp}x</button>
                      ))}
                    </div>
                  </>
                )}
                {active.item_type === 'video' && (
                  active.has_media_file || !toEmbedUrl(active.external_url) ? (
                    <>
                      <video ref={mediaRef as any} controls playsInline style={{ width: '100%', maxHeight: 500, borderRadius: 12, background: '#071b29' }} poster={active.has_cover ? `/api/v1/academy-hub/items/${encodeURIComponent(active.slug)}/cover` : undefined} src={active.has_media_file ? `/api/v1/academy-hub/items/${encodeURIComponent(active.slug)}/media` : active.external_url}>
                        {active.has_subtitle && <track kind="subtitles" src={`/api/v1/academy-hub/items/${encodeURIComponent(active.slug)}/subtitle`} srcLang="fa" label="فارسی" default />}
                      </video>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 10, fontSize: 13 }}>
                        <span>{t('سرعت پخش:', 'Playback speed:')}</span>
                        {[0.75, 1, 1.25, 1.5, 2].map((sp) => (
                          <button key={sp} type="button" onClick={() => setSpeed(sp)} style={{ padding: '4px 10px', borderRadius: 8, border: speed === sp ? '2px solid #0f6b6e' : '1px solid #bdd4e0', background: speed === sp ? '#0f6b6e' : '#fff', color: speed === sp ? '#fff' : '#0d3a5c', cursor: 'pointer', fontSize: 12.5 }}>{sp}x</button>
                        ))}
                        {active.has_subtitle && <span style={{ marginInlineStart: 'auto', color: '#0f6b6e', fontWeight: 700 }}>{t('زیرنویس فارسی فعال است (CC)', 'Persian subtitles available')}</span>}
                      </div>
                    </>
                  ) : (
                    <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: 12, overflow: 'hidden', background: '#000' }}>
                      <iframe src={toEmbedUrl(active.external_url)!} title={active.title_fa} allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
                    </div>
                  )
                )}
                {active.item_type === 'pdf' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <strong>{t('فایل PDF علمی و کاربرگ قابل چاپ آماده دریافت است', 'Scientific PDF worksheet ready to download')}</strong>
                      <p style={{ margin: '4px 0 0', fontSize: 13, color: '#4c6576' }}>{t('می‌توانید فایل را مستقیم روی گوشی یا رایانه ذخیره و چاپ کنید.', 'Save or print this resource directly.')}</p>
                    </div>
                    <a className="solid" href={active.has_media_file ? `/api/v1/academy-hub/items/${encodeURIComponent(active.slug)}/media` : active.external_url} target="_blank" rel="noreferrer">
                      <Bi name="bi-download" /> {t('مشاهده و دانلود PDF', 'View / Download PDF')}
                    </a>
                  </div>
                )}
              </div>
            )}

            <div style={{ lineHeight: 2, color: '#1e3545', whiteSpace: 'pre-line', marginBottom: 20 }}>
              {en ? active.description_en : active.description_fa}
            </div>

            {related.length > 0 && (
              <div style={{ paddingTop: 18, borderTop: '1px solid #d9e6ee' }}>
                <h3 style={{ margin: '0 0 12px', color: '#0d3a5c' }}>{t('آموزش‌های مرتبط', 'Related trainings')}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
                  {related.map(renderCard)}
                </div>
              </div>
            )}
          </section>
        ) : (
          <>
            {tab === 'home' && (
              <div style={{ display: 'grid', gap: 34 }}>
                <section>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    <div><span className="eyebrow">{t('الف · رادیو آرامش باد صبا', 'A · Radio Aramesh')}</span><h2 style={{ margin: '4px 0 0' }}>{t('جدیدترین ویس‌ها و پادکست‌های آموزشی', 'Latest Educational Podcasts & Audios')}</h2></div>
                    <button type="button" className="outline" onClick={() => setTab('audio')}>{t('همه پادکست‌ها ←', 'All podcasts →')}</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                    {audios.slice(0, 4).map(renderCard)}
                  </div>
                </section>

                <section>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    <div><span className="eyebrow">{t('ب · مدرسه تصویری', 'B · Video School')}</span><h2 style={{ margin: '4px 0 0' }}>{t('جدیدترین ویدئوهای کوتاه آموزشی', 'Latest Short Educational Videos')}</h2></div>
                    <button type="button" className="outline" onClick={() => setTab('video')}>{t('همه ویدئوها ←', 'All videos →')}</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                    {videos.slice(0, 4).map(renderCard)}
                  </div>
                </section>

                <section>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    <div><span className="eyebrow">{t('ج · دسته‌بندی تخصصی موضوعات', 'C · Topic Pathways')}</span><h2 style={{ margin: '4px 0 0' }}>{t('مسیرهای آموزشی آکادمی (والدین، کودک و نوجوان، کنکور و متخصصان)', 'Learning Pathways')}</h2></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 10 }}>
                    {categories.map((c) => (
                      <button key={c.key} type="button" onClick={() => { setCat(c.key); setTab('audio'); }} style={{ padding: '14px 12px', borderRadius: 12, border: '1px solid #cce0ea', background: '#f7fbfd', color: '#0d3a5c', fontWeight: 700, cursor: 'pointer', textAlign: 'start' }}>
                        {en ? c.en : c.fa}
                      </button>
                    ))}
                  </div>
                </section>

                <section>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    <div><span className="eyebrow">{t('د · کتابخانه علمی و کاربرگ‌ها', 'D · Scientific Library')}</span><h2 style={{ margin: '4px 0 0' }}>{t('کاربرگ‌ها و راهنماهای علمی PDF', 'Downloadable PDF Guides & Worksheets')}</h2></div>
                    <button type="button" className="outline" onClick={() => setTab('library')}>{t('همه فایل‌های کتابخانه ←', 'All PDFs →')}</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                    {pdfs.slice(0, 4).map(renderCard)}
                  </div>
                </section>

                <section>{coursesSlot}</section>

                <section style={{ padding: '22px 24px', borderRadius: 18, background: 'linear-gradient(135deg,#0d3a5c,#0f6b6e)', color: '#fff', display: 'grid', gap: 10 }}>
                  <span style={{ fontSize: 12.5, opacity: 0.9 }}>{t('مدیر علمی و مسئول محتوایی آکادمی', 'Scientific Director')}</span>
                  <h2 style={{ margin: 0, color: '#fff' }}>{t('دکتر ابوالفضل رحمانی بادی — روان‌شناس، مشاور و مدرس دانشگاه', 'Dr. Abolfazl Rahmani Badi — Psychologist & University Lecturer')}</h2>
                  <p style={{ margin: 0, opacity: 0.94, lineHeight: 1.9 }}>
                    {t('تمامی محتواهای صوتی، ویدئویی، کاربرگ‌ها و دوره‌های آکادمی آرامش باد صبا مبتنی بر یافته‌های معتبر روان‌شناسی علمی و تجربهٔ بالینی طراحی می‌شوند. برای ذخیرهٔ آموزش‌ها و دسترسی دائمی به محتواهای ویژه، حساب کاربری رایگان خود را بسازید.', 'All content is scientifically curated. Create a free account to save trainings and access VIP courses.')}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                    <a className="solid" style={{ background: '#fff', color: '#0d3a5c' }} href={(en ? '/en' : '') + '/account/'}>{t('عضویت و ورود به حساب کاربری', 'Sign in / Create account')}</a>
                    <a className="outline" style={{ borderColor: '#fff', color: '#fff' }} href={(en ? '/en' : '') + '/profile/#calendar'}>{t('رزرو جلسه مشاوره تخصصی', 'Book a counselling session')}</a>
                  </div>
                </section>
              </div>
            )}

            {tab === 'audio' && (
              <section>
                <span className="eyebrow">{t('کتابخانه صوتی مستقل', 'Audio Library')}</span>
                <h2 style={{ margin: '4px 0' }}>{t('رادیو آرامش باد صبا (پادکست‌ها و ویس‌های تخصصی)', 'Radio Aramesh (Educational Podcasts)')}</h2>
                {renderFilterBar()}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 16 }}>
                  {filterList(audios).map(renderCard)}
                </div>
                {!loading && !filterList(audios).length && <p className="empty-state">{t('پادکستی با این فیلتر یافت نشد.', 'No podcasts match this filter.')}</p>}
              </section>
            )}

            {tab === 'video' && (
              <section>
                <span className="eyebrow">{t('کتابخانه ویدئویی', 'Video Library')}</span>
                <h2 style={{ margin: '4px 0' }}>{t('مدرسه تصویری (ویدئوهای کوتاه آموزشی)', 'Video School (Short Educational Videos)')}</h2>
                {renderFilterBar()}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 16 }}>
                  {filterList(videos).map(renderCard)}
                </div>
                {!loading && !filterList(videos).length && <p className="empty-state">{t('ویدئویی با این فیلتر یافت نشد.', 'No videos match this filter.')}</p>}
              </section>
            )}

            {tab === 'library' && (
              <section>
                <span className="eyebrow">{t('منابع علمی و تمرین‌ها', 'Scientific Resources')}</span>
                <h2 style={{ margin: '4px 0' }}>{t('کتابخانه علمی و کاربرگ‌های PDF', 'Scientific Library & Worksheets')}</h2>
                {renderFilterBar()}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 16 }}>
                  {filterList(pdfs).map(renderCard)}
                </div>
                {!loading && !filterList(pdfs).length && <p className="empty-state">{t('فایل علمی با این فیلتر یافت نشد.', 'No PDF resources match this filter.')}</p>}
              </section>
            )}

            {tab === 'courses' && coursesSlot}

            {tab === 'purchases' && (
              <section>
                <h2>{t('آموزش‌های ویژهٔ خریداری‌شده توسط من', 'My Purchased Trainings')}</h2>
                {!signedIn ? (
                  <p>{t('برای مشاهدهٔ آموزش‌های خریداری‌شده، ابتدا وارد حساب کاربری خود شوید:', 'Please sign in to see your purchased trainings:')} <a className="solid" href={(en ? '/en' : '') + '/account/'}>{t('ورود به حساب کاربری', 'Sign in')}</a></p>
                ) : purchases.length ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: 16 }}>
                    {purchases.map(renderCard)}
                  </div>
                ) : (
                  <p>{t('هنوز آموزش ویژه‌ای خریداری نکرده‌اید.', 'You have not purchased any VIP trainings yet.')}</p>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
