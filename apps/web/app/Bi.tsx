import React from 'react';

export default function Bi({ name, className = '' }: { name?: string; className?: string }) {
  const raw = String(name || 'bi-clipboard2-pulse').trim();
  const cls = raw.startsWith('bi-') ? `bi ${raw}` : `bi bi-${raw}`;
  return <i className={`${cls}${className ? ' ' + className : ''}`} aria-hidden="true" />;
}
