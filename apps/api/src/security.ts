import { NextFunction, Request, Response } from 'express';
import { randomBytes } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const htmlCache = new Map<string, string>();
const webRoot = fs.existsSync(path.resolve(process.cwd(), 'public'))
  ? path.resolve(process.cwd(), 'public')
  : path.resolve(__dirname, '../public');

/** Strict security headers: per-request CSP3 nonce + strict-dynamic + Trusted Types. */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  const https = (process.env.PUBLIC_ORIGIN || '').startsWith('https://');
  const nonce = randomBytes(16).toString('base64');
  let analyticsOrigin = '';
  try {
    if (process.env.NEXT_PUBLIC_ANALYTICS_URL) {
      analyticsOrigin = new URL(process.env.NEXT_PUBLIC_ANALYTICS_URL).origin;
    }
  } catch {}
  const extraSrc = analyticsOrigin ? ' ' + analyticsOrigin : '';
  const csp = [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self'" + extraSrc,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "worker-src 'self'",
    "require-trusted-types-for 'script'",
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

  if (
    typeof res.send === 'function' &&
    (req.method === 'GET' || req.method === 'HEAD') &&
    !req.path.startsWith('/api/')
  ) {
    let rel = '';
    try {
      rel = decodeURIComponent(req.path);
    } catch {
      next();
      return;
    }
    if (!rel.includes('\0') && !rel.includes('..') && (rel.endsWith('/') || rel.endsWith('.html'))) {
      const targetRel = rel.endsWith('/') ? rel + 'index.html' : rel;
      const candidate = path.resolve(webRoot, '.' + targetRel);
      if (candidate.startsWith(webRoot + path.sep)) {
        let raw = htmlCache.get(candidate);
        if (raw === undefined) {
          try {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
              raw = fs.readFileSync(candidate, 'utf8');
              htmlCache.set(candidate, raw);
            }
          } catch {}
        }
        if (raw !== undefined) {
          const fontPreload =
            raw.includes('rel="preload"') && raw.includes('Vazirmatn-Regular.woff2')
              ? ''
              : '<link rel="preload" href="/assets/Vazirmatn-Regular.woff2" as="font" type="font/woff2" crossorigin="anonymous">';
          const ttBoot = `<script nonce="${nonce}">if(window.trustedTypes&&trustedTypes.createPolicy&&!trustedTypes.defaultPolicy){trustedTypes.createPolicy('default',{createHTML:function(s){return s},createScript:function(s){return s},createScriptURL:function(s){return s}});}</script>`;
          let out = raw.replace(/<script\b(?![^>]*\bnonce=)(?=[\s>])/gi, `<script nonce="${nonce}"`);
          out = out.replace(/<head\b[^>]*>/i, (m) => m + fontPreload + ttBoot);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'private, no-cache');
          if (req.method === 'HEAD') {
            res.status(200).end();
            return;
          }
          res.status(200).send(out);
          return;
        }
      }
    }
  }
  next();
}
