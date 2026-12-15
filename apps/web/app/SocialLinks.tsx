import './social-footer.css';

export type SocialSettings = {
  eitaa?: string;
  bale?: string;
  telegram?: string;
  instagram?: string;
};

function safeHttps(val: string | undefined, fallback: string) {
  return val && /^https:\/\//i.test(val.trim()) ? val.trim() : fallback;
}

function handleFromUrl(url: string) {
  const m = url.replace(/\/+$/, '').split('/').pop();
  return m ? '@' + m.replace(/^@/, '') : '@psycho_a49';
}

export default function SocialLinks({
  en,
  variant = 'dark',
  settings,
}: {
  en: boolean;
  variant?: 'dark' | 'light';
  settings?: SocialSettings;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const channels = [
    {
      key: 'eitaa',
      label: t('ایتا', 'Eitaa'),
      href: safeHttps(settings?.eitaa, 'https://eitaa.com/psycho_a49'),
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.2C6.9 2.2 2.8 6.3 2.8 11.4c0 2.5 1 4.8 2.6 6.5-.2 1.4-.9 2.9-1.5 3.7 1.8-.2 3.7-.9 5-1.7 1 .3 2 .5 3.1.5 5.1 0 9.2-4.1 9.2-9.2S17.1 2.2 12 2.2zm3.7 7.1-4.8 6.4c-.3.4-.9.4-1.2 0l-2-2.4c-.3-.4-.2-1 .2-1.3.4-.3 1-.2 1.3.2l1.3 1.6 4.1-5.5c.3-.4.9-.5 1.3-.2.4.3.5.9.2 1.2z" />
        </svg>
      ),
    },
    {
      key: 'bale',
      label: t('بله', 'Bale'),
      href: safeHttps(settings?.bale, 'https://ble.ir/psycho_a49'),
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.5c-5.2 0-9.5 4-9.5 9 0 2.1.8 4.1 2.1 5.6L3.4 21l4.2-1.1c1.3.7 2.8 1.1 4.4 1.1 5.2 0 9.5-4 9.5-9s-4.3-9.5-9.5-9.5zm-1.1 13.1-3.3-3.3a1 1 0 1 1 1.4-1.4l1.9 1.9 4.5-4.5a1 1 0 1 1 1.4 1.4l-5.9 5.9z" />
        </svg>
      ),
    },
    {
      key: 'telegram',
      label: t('تلگرام', 'Telegram'),
      href: safeHttps(settings?.telegram, 'https://t.me/moshaveranirandrrahmani'),
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.4 4.3c.3-1.1-.7-2-1.8-1.5L3.1 9.4c-1.1.4-1.1 2 .1 2.4l4.1 1.3 1.6 5c.3 1 1.6 1.2 2.3.5l2.3-2.3 4.3 3.2c.9.7 2.2.2 2.4-.9l2.2-14.3zM9.4 12.6l8.3-5.2-6.5 6.8-.3 2.8-1.5-4.4z" />
        </svg>
      ),
    },
    {
      key: 'instagram',
      label: t('اینستاگرام', 'Instagram'),
      href: safeHttps(settings?.instagram, 'https://instagram.com/dr.rahmani.psychologist'),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
  ];

  return (
    <div className={`social-box is-${variant}`} aria-label={t('شبکه‌های اجتماعی رسمی', 'Official social channels')}>
      <div className="social-grid">
        {channels.map((ch) => (
          <a
            key={ch.key}
            className={`social-chip ch-${ch.key}`}
            href={ch.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${ch.label} ${handleFromUrl(ch.href)}`}
          >
            <span className="social-chip-ico">{ch.icon}</span>
            <span className="social-chip-meta">
              <span className="social-chip-name">{ch.label}</span>
              <span className="social-chip-handle">{handleFromUrl(ch.href)}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
