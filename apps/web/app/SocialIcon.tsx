export type SocialKind = 'instagram' | 'telegram' | 'eitaa' | 'bale' | 'phone' | 'mail';

export default function SocialIcon({ name }: { name: SocialKind }) {
  return (
    <span className={`social-badge is-${name}`} aria-hidden="true">
      {name === 'instagram' && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      )}
      {name === 'telegram' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.7 4.2a1 1 0 0 0-1.08-.15L3.3 10.45a.9.9 0 0 0 .06 1.7l4.15 1.4 1.6 4.82a.9.9 0 0 0 1.52.36l2.38-2.28 4.1 3.02a1 1 0 0 0 1.58-.62l2.36-13.52a1 1 0 0 0-.35-1.13ZM9.6 14.15l-.55 2.75-.98-2.96 9.1-6.58-7.57 6.79Z" />
        </svg>
      )}
      {name === 'eitaa' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.2 3.2c-4.7 0-8.2 3.4-8.2 7.8 0 2.3 1 4.4 2.7 5.8-.1 1.3-.6 2.7-1.4 3.7 1.8-.2 3.5-.9 4.8-1.8.7.2 1.4.3 2.1.3 4.7 0 8.2-3.4 8.2-7.8 0-1.1-.2-2.1-.6-3-1.6 2.8-4.5 5.2-8.2 6.2-1.4.4-2.8.1-3.3-.8-.5-.9.1-2.2 1.6-2.9 1.7-.8 3.6-1.9 5.1-3.7-1.7.8-3.6 1.2-5.4 1.1 1.6-2.7 4.4-4.2 7.7-4.2.5 0 1 .1 1.5.2-1.4-1.2-3.3-1.9-5.6-1.9Z" />
        </svg>
      )}
      {name === 'bale' && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3.5c-4.9 0-8.5 3.4-8.5 7.9 0 2.1.8 4 2.2 5.4L4.4 20.5l4.1-1.3c1.1.4 2.3.6 3.5.6 4.9 0 8.5-3.4 8.5-7.9S16.9 3.5 12 3.5Z" />
          <path d="m8.6 11.7 2.4 2.4 4.8-4.8" />
        </svg>
      )}
      {name === 'phone' && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13.8 16.6a1 1 0 0 0 1.2-.3l.4-.5a2 2 0 0 1 1.6-.8h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2A17.5 17.5 0 0 1 2.5 4.5a2 2 0 0 1 2-2H7a2 2 0 0 1 2 2V7a2 2 0 0 1-.8 1.6l-.5.4a1 1 0 0 0-.3 1.2 13.5 13.5 0 0 0 6.4 6.4Z" />
        </svg>
      )}
      {name === 'mail' && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
          <path d="m21 7-8.1 5.3a1.6 1.6 0 0 1-1.8 0L3 7" />
        </svg>
      )}
    </span>
  );
}
