'use client';
import React, { useEffect, useRef, useState } from 'react';
import './ai-assistant-widget.css';

type NavLink = { label: string; href: string; tag?: string };
type ChatMsg = {
  id: string;
  role: 'user' | 'bot';
  text: string;
  links?: NavLink[];
  ai?: boolean;
};

function safeClientHref(raw: string): string | null {
  let h = raw.trim().replace(/^https?:\/\/(www\.)?saba-aramesh\.ir/i, '');
  if (!h.startsWith('/') || h.startsWith('//')) return null;
  if (/^\/(en\/)?(reception|manager|staff|admin)/i.test(h)) return null;
  h = h.replace('/assessments/?test=', '/assessments/?slug=');
  return h;
}

function renderInlineRich(line: string, onNavigate: () => void): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = tokenRe.exec(line)) !== null) {
    if (m.index > last) {
      nodes.push(<React.Fragment key={`t-${k++}`}>{line.slice(last, m.index)}</React.Fragment>);
    }
    if (m[1] && m[2]) {
      const href = safeClientHref(m[2]);
      if (href) {
        nodes.push(
          <a key={`a-${k++}`} href={href} className="ai-inline-link" onClick={onNavigate}>
            {m[1]}
          </a>,
        );
      } else {
        nodes.push(<strong key={`s-${k++}`}>{m[1]}</strong>);
      }
    } else if (m[3]) {
      nodes.push(<strong key={`b-${k++}`}>{m[3]}</strong>);
    }
    last = m.index + m[0].length;
  }

  if (last < line.length) {
    nodes.push(<React.Fragment key={`e-${k++}`}>{line.slice(last)}</React.Fragment>);
  }
  return nodes;
}

function RichMessageBody({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  return (
    <div className="ai-rich">
      {lines.map((line, i) => {
        const isBullet = /^([•\-*])\s+/.test(line);
        const content = isBullet ? line.replace(/^([•\-*])\s+/, '') : line;
        return isBullet ? (
          <div key={i} className="ai-bullet-line">
            <span className="ai-bullet-dot" aria-hidden="true" />
            <span>{renderInlineRich(content, onNavigate)}</span>
          </div>
        ) : (
          <p key={i}>{renderInlineRich(content, onNavigate)}</p>
        );
      })}
    </div>
  );
}

export default function AiAssistantWidget({ en = false }: { en?: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const welcomeMsg = (): ChatMsg => ({
    id: 'welcome',
    role: 'bot',
    text: t(
      'سلام! دستیار هوشمند مؤسسه **آرامش بادصبا** هستم. در انتخاب آزمون مناسب، رزرو نوبت حضوری/آنلاین، وبینارها، دوره‌های آکادمی و اطلاعات تماس کنارتان هستم. سؤالتان را بپرسید تا مستقیم به صفحهٔ درست راهنمایی‌تان کنم.',
      'Hello! I am the AI Guide of **Aramesh Badsaba Institute**. Ask me about counseling sessions, psychological tests, live webinars, academy courses, or contact info and I will guide you with direct links.',
    ),
    links: [
      { label: t('رزرو نوبت مشاوره', 'Book an Appointment'), href: en ? '/en/profile/#calendar' : '/profile/#calendar', tag: t('نوبت‌دهی', 'Booking') },
      { label: t('آزمون‌های روان‌شناختی', 'Psychological Tests'), href: en ? '/en/assessments/' : '/assessments/', tag: t('آزمون‌ها', 'Tests') },
      { label: t('وبینارها و کارگاه‌ها', 'Live Webinars'), href: en ? '/en/webinars/' : '/webinars/', tag: t('وبینارها', 'Live') },
    ],
  });

  const [hiddenRoute, setHiddenRoute] = useState(true);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [acct, setAcct] = useState<{ signed_in: boolean; display_name?: string; upcoming_count?: number } | null>(null);
  const [msgs, setMsgs] = useState<ChatMsg[]>([welcomeMsg()]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = window.location.pathname.toLowerCase();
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
  }, [msgs, open, busy]);

  if (hiddenRoute) return null;

  const quickPrompts = acct?.signed_in
    ? en
      ? ['My upcoming sessions', 'My assessments & packages', 'My support tickets', 'Upcoming webinars']
      : ['نوبت‌های آینده من', 'آزمون‌ها و بسته‌های من', 'وضعیت تیکت‌ها و دوره‌ها', 'وبینارهای پیش‌رو']
    : en
      ? ['Best test for my child?', 'How to book a session?', 'Upcoming webinars', 'Address & phone']
      : ['آزمون مناسب کودک و نوجوان', 'چطور نوبت رزرو کنم؟', 'وبینارها و کارگاه‌ها', 'آدرس و شماره تماس'];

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
            'پاسخ‌گویی موقتاً با اختلال روبه‌رو شد. می‌توانید مستقیماً از لینک‌های زیر استفاده کنید یا با شماره **۰۹۰۲۲۷۷۰۶۶۲** تماس بگیرید.',
            'Temporarily unable to reply. Please use the links below or call **09022770662**.',
          ),
          links: [
            { label: t('تماس با مرکز', 'Contact Us'), href: en ? '/en/contact/' : '/contact/', tag: t('تماس', 'Contact') },
            { label: t('رزرو نوبت', 'Book Now'), href: en ? '/en/profile/#calendar' : '/profile/#calendar', tag: t('نوبت‌دهی', 'Booking') },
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
            <div className="ai-head-brand">
              <span className="ai-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
                  <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
                </svg>
              </span>
              <div className="ai-head-meta">
                <strong>{t('راهنمای هوشمند آرامش بادصبا', 'Aramesh Badsaba AI Guide')}</strong>
                <small className="ai-status-line">
                  <i className="ai-online-dot" aria-hidden="true" />
                  {acct?.signed_in
                    ? t(
                        `متصل به حساب ${acct.display_name || 'شما'}`,
                        `Connected to ${acct.display_name || 'your account'}`,
                      )
                    : t('آنلاین • راهنمای تمام بخش‌های سایت', 'Online • Guide to all public sections')}
                </small>
              </div>
            </div>
            <div className="ai-head-actions">
              {msgs.length > 1 && (
                <button
                  type="button"
                  className="ai-icon-btn"
                  title={t('شروع گفت‌وگوی جدید', 'New chat')}
                  aria-label={t('شروع گفت‌وگوی جدید', 'New chat')}
                  onClick={() => setMsgs([welcomeMsg()])}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setOpen(false)}
                aria-label={t('بستن', 'Close')}
              >
                ×
              </button>
            </div>
          </header>

          <div className="ai-messages" ref={listRef}>
            {msgs.map((m) => (
              <div key={m.id} className={'ai-msg ' + (m.role === 'user' ? 'is-user' : 'is-bot')}>
                <RichMessageBody text={m.text} onNavigate={() => setOpen(false)} />
                {m.links && m.links.length > 0 && (
                  <div className="ai-links">
                    {m.links.map((l) => (
                      <a key={l.href} href={l.href} className="ai-link-chip" onClick={() => setOpen(false)}>
                        <span className="ai-link-text">
                          {l.tag && <em className="ai-link-tag">{l.tag}</em>}
                          <span>{l.label}</span>
                        </span>
                        <span className="ai-link-arrow" aria-hidden="true">
                          {en ? '→' : '←'}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="ai-msg is-bot ai-typing-wrap" aria-live="polite">
                <div className="ai-typing" aria-label={t('در حال پاسخ‌گویی…', 'Typing…')}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          <div className="ai-quick" aria-label={t('پیشنهادهای سریع', 'Quick prompts')}>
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
            <button type="submit" className="ai-send-btn" disabled={busy || !input.trim()} aria-label={t('ارسال', 'Send')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="16" height="16">
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
              <span>{t('ارسال', 'Send')}</span>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={'ai-fab' + (open ? ' is-open' : '')}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('باز کردن دستیار هوشمند سایت', 'Open AI Guide')}
      >
        <span className="ai-fab-pulse" aria-hidden="true" />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </svg>
        <span>{open ? t('بستن راهنما', 'Close Guide') : t('راهنمای هوشمند', 'AI Guide')}</span>
      </button>
    </div>
  );
}
