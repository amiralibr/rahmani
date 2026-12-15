'use client';
import { useEffect, useRef, useState } from 'react';

type NavLink = { label: string; href: string; tag?: string };
type ChatMsg = {
  id: string;
  role: 'user' | 'bot';
  text: string;
  links?: NavLink[];
  ai?: boolean;
};

export default function AiAssistantWidget({ en = false }: { en?: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [hiddenRoute, setHiddenRoute] = useState(true);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [acct, setAcct] = useState<{ signed_in: boolean; display_name?: string; upcoming_count?: number } | null>(null);
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'bot',
      text: t(
        'سلام! دستیار هوشمند مؤسسه آرامش بادصبا هستم. به کل بخش‌های عمومی سایت (خدمات، آزمون‌ها، وبینارها، آکادمی، متخصصان، اخبار و نوبت‌دهی) دسترسی دارم. هر سؤالی دارید بپرسید تا مستقیم به صفحهٔ مناسب راهنمایی‌تان کنم.',
        'Hello! I am the AI Guide of Aramesh Badsaba Institute. I have access to all public sections (services, assessments, webinars, academy, specialists, news, and booking). Ask anything and I will guide you with direct links.',
      ),
      links: [
        { label: t('رزرو نوبت مشاوره', 'Book an Appointment'), href: en ? '/en/profile/#calendar' : '/profile/#calendar' },
        { label: t('آزمون‌های روان‌شناختی', 'Psychological Tests'), href: en ? '/en/assessments/' : '/assessments/' },
        { label: t('وبینارها و کارگاه‌ها', 'Live Webinars'), href: en ? '/en/webinars/' : '/webinars/' },
      ],
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = window.location.pathname.toLowerCase();
    // Strictly hide on management/reception routes
    setHiddenRoute(p.startsWith('/reception') || p.startsWith('/en/reception'));
  }, []);

  useEffect(() => {
    if (!open || hiddenRoute) return;
    fetch('/api/v1/ai/me', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setAcct(d);
      })
      .catch(() => {});
  }, [open, hiddenRoute]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [msgs, open]);

  if (hiddenRoute) return null;

  const quickPrompts = acct?.signed_in
    ? en
      ? ['My upcoming sessions', 'My assessments & packages', 'My support tickets', 'Upcoming webinars']
      : ['نوبت‌های آینده من کدام است؟', 'آزمون‌ها و بسته‌های من', 'وضعیت تیکت‌ها و دوره‌های من', 'وبینارها و کارگاه‌های پیش‌رو']
    : en
      ? ['Which psychological test fits me?', 'How do I book a session?', 'Upcoming webinars', 'Address & phone number']
      : ['کدام آزمون برای من یا فرزندم مناسب است؟', 'چطور نوبت مشاوره رزرو کنم؟', 'وبینارها و کارگاه‌های پیش‌رو', 'آدرس و شماره تماس مرکز'];

  async function sendText(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setInput('');
    setMsgs((prev) => [...prev, { id: 'u-' + Date.now(), role: 'user', text: clean }]);
    setBusy(true);
    try {
      const r = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          lang: en ? 'en' : 'fa',
          current_path: window.location.pathname,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Error');
      setMsgs((prev) => [
        ...prev,
        {
          id: 'b-' + Date.now(),
          role: 'bot',
          text: d.reply || '',
          links: Array.isArray(d.links) ? d.links : [],
          ai: Boolean(d.ai_powered),
        },
      ]);
    } catch {
      setMsgs((prev) => [
        ...prev,
        {
          id: 'e-' + Date.now(),
          role: 'bot',
          text: t(
            'پاسخ‌گویی موقتاً با اختلال روبه‌رو شد. می‌توانید مستقیماً از لینک‌های زیر استفاده کنید یا با ۰۹۰۲۲۷۷۰۶۶۲ تماس بگیرید.',
            'Temporarily unable to reply. Please use the links below or call 09022770662.',
          ),
          links: [
            { label: t('تماس با مرکز', 'Contact Us'), href: en ? '/en/contact/' : '/contact/' },
            { label: t('رزرو نوبت', 'Book Now'), href: en ? '/en/profile/#calendar' : '/profile/#calendar' },
          ],
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={'ai-root ' + (en ? 'is-ltr' : 'is-rtl')} dir={en ? 'ltr' : 'rtl'}>
      {open && (
        <section className="ai-drawer" aria-label={t('دستیار هوشمند سایت', 'Site AI Guide')}>
          <header className="ai-drawer-head">
            <div>
              <strong>{t('راهنمای هوشمند آرامش بادصبا', 'Aramesh Badsaba AI Guide')}</strong>
              <small>{acct?.signed_in ? t(`متصل به حساب کاربری${acct.display_name ? ' ' + acct.display_name : ''}`, `Connected to your account${acct.display_name ? ' (' + acct.display_name + ')' : ''}`) : t('راهنمایی و لینک مستقیم تمام بخش‌های سایت', 'Direct links to all public sections')}</small>
            </div>
            <button type="button" className="ai-close" onClick={() => setOpen(false)} aria-label={t('بستن', 'Close')}>
              ×
            </button>
          </header>

          <div className="ai-messages" ref={listRef}>
            {msgs.map((m) => (
              <div key={m.id} className={'ai-msg ' + (m.role === 'user' ? 'is-user' : 'is-bot')}>
                <p>{m.text}</p>
                {m.links && m.links.length > 0 && (
                  <div className="ai-links">
                    {m.links.map((l) => (
                      <a key={l.href} href={l.href} className="ai-link-chip" onClick={() => setOpen(false)}>
                        <span>{l.label}</span>
                        <span aria-hidden="true">{en ? '→' : '←'}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="ai-msg is-bot"><p>{t('در حال بررسی بخش‌های سایت…', 'Checking site sections…')}</p></div>}
          </div>

          <div className="ai-quick">
            {quickPrompts.map((q) => (
              <button key={q} type="button" disabled={busy} onClick={() => void sendText(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="ai-form"
            onSubmit={(e) => {
              e.preventDefault();
              void sendText(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('سؤال یا بخش مورد نظرتان را بنویسید…', 'Ask a question or page you need…')}
              maxLength={600}
            />
            <button type="submit" disabled={busy || !input.trim()}>
              {t('ارسال', 'Send')}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('باز کردن دستیار هوشمند سایت', 'Open AI Guide')}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </svg>
        <span>{t('راهنمای هوشمند', 'AI Guide')}</span>
      </button>
    </div>
  );
}
