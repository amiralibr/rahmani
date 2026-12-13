import { NextFunction, Request, Response } from 'express';

/** Baseline security headers (OWASP secure headers). CSP allows inline scripts/styles for Next.js static export chunks. */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  const https = (process.env.PUBLIC_ORIGIN || '').startsWith('https://');
  let analyticsOrigin = '';
  try {
    if (process.env.NEXT_PUBLIC_ANALYTICS_URL) {
      analyticsOrigin = new URL(process.env.NEXT_PUBLIC_ANALYTICS_URL).origin;
    }
  } catch {}
  const extraSrc = analyticsOrigin ? ' ' + analyticsOrigin : '';
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'" + extraSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self'" + extraSrc,
    "frame-src 'self' https://www.openstreetmap.org https://neshan.org https://nshn.ir",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "worker-src 'self'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');

  res.setHeader('Content-Security-Policy', csp);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-XSS-Protection', '0');
  if (https) {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }
  next();
}
