'use client';
import { useEffect, useState } from 'react';

type ShareBarProps = {
  en: boolean;
  title: string;
  text?: string;
  path: string;
};

export default function ShareBar({ en, title, text, path }: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [fullUrl, setFullUrl] = useState(
    'https://saba-aramesh.ir' + (path.startsWith('/') ? path : '/' + path),
  );

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : 'https://saba-aramesh.ir';
    setFullUrl(origin + (path.startsWith('/') ? path : '/' + path));
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function',
    );
  }, [path]);

  const t = (fa: string, eng: string) => (en ? eng : fa);
  const shareSummary = (text ? `${title} — ${text}` : title).slice(0, 260);
  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedText = encodeURIComponent(shareSummary);
  const encodedWa = encodeURIComponent(`${shareSummary}\n${fullUrl}`);

  async function handleCopy() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      } else {
        const ta = document.createElement('textarea');
        ta.value = fullUrl;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  async function handleNativeShare() {
    try {
      await (navigator as any).share({
        title,
        text: shareSummary,
        url: fullUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  }

  return (
    <section
      className="share-bar"
      aria-label={t('ارسال و اشتراک‌گذاری این مطلب', 'Share this article')}
    >
      <div className="share-bar-head">
        <span className="share-bar-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
        </span>
        <div>
          <strong>{t('ارسال و اشتراک‌گذاری این مطلب', 'Share this post')}</strong>
          <small>{t('اگر این نوشته برایتان مفید بود، با دیگران به اشتراک بگذارید.', 'Found this helpful? Send it to someone who might benefit.')}</small>
        </div>
      </div>

      <div className="share-actions">
        {canNativeShare && (
          <button
            type="button"
            className="share-btn share-btn-native"
            onClick={handleNativeShare}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            <span>{t('ارسال سریع', 'Share')}</span>
          </button>
        )}

        <a
          className="share-btn share-btn-tg"
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M21.9 4.2c.3-1.2-.8-2.1-1.9-1.7L2.6 9.2c-1.2.5-1.1 2.2.1 2.5l4.4 1.4 1.7 5.3c.3 1 1.6 1.2 2.3.4l2.4-2.6 4.6 3.4c.9.7 2.2.2 2.4-.9L21.9 4.2zM8.4 12.6l9.4-5.9-7.5 7.4-.3 3.2-1.2-3.8-.4-.9z" />
          </svg>
          <span>{t('تلگرام', 'Telegram')}</span>
        </a>

        <a
          className="share-btn share-btn-wa"
          href={`https://wa.me/?text=${encodedWa}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.3 4.7 4.8-1.3A9.94 9.94 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3a8.2 8.2 0 1 1 6.8 3.7zm4.5-6.1c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8 1-.2.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.3 0-.5 0-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.5 1.1 2.7c.1.2 1.9 3 4.7 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3z" />
          </svg>
          <span>{t('واتساپ', 'WhatsApp')}</span>
        </a>

        <a
          className="share-btn share-btn-eitaa"
          href={`https://eitaa.com/share/url?url=${encodedUrl}&text=${encodedText}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22 11 13 2 9 22 2z" />
          </svg>
          <span>{t('ایتا', 'Eitaa')}</span>
        </a>

        <button
          type="button"
          className={`share-btn share-btn-copy${copied ? ' is-copied' : ''}`}
          onClick={handleCopy}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {copied ? (
              <polyline points="20 6 9 17 4 12" />
            ) : (
              <>
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </>
            )}
          </svg>
          <span>
            {copied
              ? t('لینک کپی شد', 'Link copied')
              : t('کپی لینک', 'Copy link')}
          </span>
        </button>
      </div>
    </section>
  );
}
