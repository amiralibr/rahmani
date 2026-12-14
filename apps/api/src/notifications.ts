import * as net from 'node:net';
import * as tls from 'node:tls';
import {Injectable,Logger,OnModuleDestroy,OnModuleInit} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {syncSpecialistSettlements} from './finance-advanced';

export type BrandEmailOptions = {
  title: string;
  intro: string;
  code?: string;
  rows?: [string, string][];
  ctaUrl?: string;
  ctaLabel?: string;
  note?: string;
  locale?: 'fa' | 'en';
};

function escHtml(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderBrandEmailHtml(opts: BrandEmailOptions): string {
  const en = opts.locale === 'en';
  const dir = en ? 'ltr' : 'rtl';
  const align = en ? 'left' : 'right';
  const inst = en
    ? 'Aramesh Badsaba Educational Psychology &amp; Academic Services Institute'
    : 'مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا';
  const sub = en
    ? 'Dr. Abolfazl Rahmani · In-person &amp; Online Counselling'
    : 'دکتر ابوالفضل رحمانی · مشاوره و خدمات آموزشی حضوری و آنلاین';
  const codeBlock = opts.code
    ? `<div style="margin:22px 0;padding:18px 20px;border-radius:14px;background:#eef6fb;border:1.5px dashed #1b5e8a;text-align:center;">
         <div style="font-size:12px;color:#4a6678;margin-bottom:8px;">${en ? 'Verification Code' : 'کد تأیید اختصاصی شما'}</div>
         <div dir="ltr" style="font-size:30px;font-weight:800;letter-spacing:8px;color:#0d3a5c;font-family:Consolas,Menlo,monospace;">${escHtml(opts.code)}</div>
       </div>`
    : '';
  const rowsBlock =
    opts.rows && opts.rows.length
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-collapse:collapse;border:1px solid #d9e5ee;border-radius:12px;overflow:hidden;">
          ${opts.rows
            .map(
              ([k, v], idx) =>
                `<tr style="background:${idx % 2 === 0 ? '#f8fbfd' : '#ffffff'};">
                   <td style="padding:10px 14px;font-size:13px;font-weight:700;color:#4a6678;border-bottom:1px solid #e6eff5;width:38%;text-align:${align};">${escHtml(k)}</td>
                   <td style="padding:10px 14px;font-size:13.5px;font-weight:600;color:#0d3a5c;border-bottom:1px solid #e6eff5;text-align:${align};word-break:break-word;">${escHtml(v)}</td>
                 </tr>`
            )
            .join('')}
         </table>`
      : '';
  const ctaBlock =
    opts.ctaUrl && opts.ctaLabel
      ? `<div style="margin:24px 0 8px;text-align:center;">
           <a href="${escHtml(opts.ctaUrl)}" style="display:inline-block;padding:12px 26px;border-radius:12px;background:#0d3a5c;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;">${escHtml(opts.ctaLabel)}</a>
         </div>`
      : '';
  const noteBlock = opts.note
    ? `<p style="margin:18px 0 0;padding:12px 14px;border-radius:10px;background:#f4f9f6;border-${align}:3px solid #27a96c;font-size:12.5px;line-height:1.8;color:#355264;">${escHtml(opts.note)}</p>`
    : '';
  return `<!doctype html><html lang="${en ? 'en' : 'fa'}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef3f8;font-family:Tahoma,Arial,sans-serif;color:#173247;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f8;padding:28px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #d4e1ea;box-shadow:0 12px 32px rgba(13,58,92,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#0d3a5c 0%,#1b5e8a 100%);padding:24px 26px;text-align:${align};border-bottom:4px solid #27a96c;">
            <div style="font-size:16px;font-weight:800;color:#ffffff;line-height:1.6;">${inst}</div>
            <div style="font-size:12px;color:#cde4f2;margin-top:4px;">${sub}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:26px;text-align:${align};">
            <h1 style="margin:0 0 12px;font-size:18px;line-height:1.5;color:#0d3a5c;">${escHtml(opts.title)}</h1>
            <p style="margin:0;font-size:14px;line-height:1.95;color:#2c4a5e;white-space:pre-line;">${escHtml(opts.intro)}</p>
            ${codeBlock}
            ${rowsBlock}
            ${ctaBlock}
            ${noteBlock}
          </td>
        </tr>
        <tr>
          <td style="background:#f6f9fc;padding:16px 24px;border-top:1px solid #e1ebf2;text-align:center;font-size:12px;color:#5a7587;line-height:1.9;">
            <div><a href="https://saba-aramesh.ir" style="color:#1b5e8a;text-decoration:none;font-weight:700;">saba-aramesh.ir</a> &nbsp;·&nbsp; <a href="mailto:info@saba-aramesh.ir" style="color:#1b5e8a;text-decoration:none;">info@saba-aramesh.ir</a> &nbsp;·&nbsp; <span dir="ltr">09022770662</span></div>
            <div style="margin-top:4px;font-size:11px;color:#7a93a3;">${en ? 'This message was sent automatically by Aramesh Badsaba Institute.' : 'این پیام به‌صورت خودکار از سامانهٔ رسمی مؤسسه آرامش بادصبا ارسال شده است.'}</div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function encodeMimeHeader(s: string): string {
  const clean = s.replace(/[\r\n]+/g, ' ').trim();
  return /[^\x20-\x7E]/.test(clean)
    ? `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`
    : clean;
}

export type EmailAttachment = { filename: string; content: Buffer; contentType?: string };

function wrapBase64(s: string): string {
  const b64 = Buffer.from(s, 'utf8').toString('base64');
  return (b64.match(/.{1,76}/g) || ['']).join('\r\n');
}

function wrapBase64Buf(buf: Buffer): string {
  const b64 = buf.toString('base64');
  return (b64.match(/.{1,76}/g) || ['']).join('\r\n');
}

async function sendSmtpEmail(to: string, subject: string, text: string, html?: string, attachments?: EmailAttachment[]) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  const from = process.env.SMTP_FROM || user;
  if (!host || !from) throw new Error('SMTP is not configured (SMTP_HOST / SMTP_FROM)');
  const useTls = process.env.SMTP_SECURE !== 'false' && (port === 465 || process.env.SMTP_SECURE === 'true');
  const safeAddr = (s: string) => {
    if (/[\r\n<>]/.test(s)) throw new Error('Invalid email address');
    return s.trim();
  };
  const fromAddr = safeAddr(from);
  const toAddr = safeAddr(to);
  const replyTo = safeAddr(process.env.ADMIN_NOTIFY_EMAIL || 'info@saba-aramesh.ir');
  const fromDisplay = encodeMimeHeader('مؤسسه آرامش بادصبا');
  const altBoundary = `----=_SabaAlt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const mixBoundary = `----=_SabaMix_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const finalHtml =
    html ||
    renderBrandEmailHtml({
      title: subject,
      intro: text,
      locale: 'fa',
    });
  const validAtts = (attachments || []).filter((a) => a && Buffer.isBuffer(a.content) && a.content.length > 0);
  const headers = [
    `From: ${fromDisplay} <${fromAddr}>`,
    `Reply-To: <${replyTo}>`,
    `To: <${toAddr}>`,
    `Subject: ${encodeMimeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
  ];
  const altLines = [
    `--${altBoundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(text),
    `--${altBoundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(finalHtml),
    `--${altBoundary}--`,
  ];
  let msg: string;
  if (!validAtts.length) {
    msg = [...headers, `Content-Type: multipart/alternative; boundary="${altBoundary}"`, '', ...altLines, '.'].join('\r\n');
  } else {
    const parts: string[] = [
      ...headers,
      `Content-Type: multipart/mixed; boundary="${mixBoundary}"`,
      '',
      `--${mixBoundary}`,
      `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
      '',
      ...altLines,
    ];
    for (const att of validAtts) {
      const safeName = String(att.filename || 'report.pdf').replace(/["\r\n\\/]/g, '_');
      parts.push(
        `--${mixBoundary}`,
        `Content-Type: ${att.contentType || 'application/pdf'}; name="${safeName}"`,
        `Content-Disposition: attachment; filename="${safeName}"`,
        'Content-Transfer-Encoding: base64',
        '',
        wrapBase64Buf(att.content)
      );
    }
    parts.push(`--${mixBoundary}--`, '.');
    msg = parts.join('\r\n');
  }

  await new Promise<void>((resolve, reject) => {
    const sock: net.Socket = useTls
      ? tls.connect({ host, port, servername: host, timeout: 25000 })
      : net.createConnection({ host, port, timeout: 25000 });
    let buf = '';
    let step = 0;
    const ehloHost = (process.env.PUBLIC_ORIGIN || 'saba-aramesh.ir').replace(/^https?:\/\//, '').split('/')[0];
    const cmds: string[] = [`EHLO ${ehloHost}`];
    if (user && pass) {
      cmds.push('AUTH LOGIN', Buffer.from(user).toString('base64'), Buffer.from(pass).toString('base64'));
    }
    cmds.push(`MAIL FROM:<${fromAddr}>`, `RCPT TO:<${toAddr}>`, 'DATA', msg, 'QUIT');
    const fail = (e: Error) => {
      try { sock.destroy(); } catch {}
      reject(e);
    };
    sock.on('error', fail);
    sock.on('timeout', () => fail(new Error('SMTP timeout')));
    sock.on('data', (chunk: Buffer | string) => {
      buf += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() || '';
      for (const line of lines) {
        if (!/^\d{3} /.test(line)) continue;
        const code = Number(line.slice(0, 3));
        if (code >= 400) return fail(new Error('SMTP error: ' + line));
        if (step >= cmds.length) {
          sock.end();
          return resolve();
        }
        sock.write(cmds[step++] + '\r\n');
      }
    });
  });
}


export const ADMIN_EMAIL = () => process.env.ADMIN_NOTIFY_EMAIL || 'info@saba-aramesh.ir';
export const PUB_ORIGIN = () => (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
export function fireEmail(to: string | null | undefined, template: string, data: Record<string, unknown>) {
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to.trim())) return;
  void new EnvNotificationProvider().sendEmail({ to: to.trim().toLowerCase(), template, data }).catch(() => {});
}

export type NotificationMessage = { to: string; template: string; data: Record<string, unknown> };
export interface NotificationProvider {
  sendSms(message: NotificationMessage): Promise<void>;
  sendEmail(message: NotificationMessage): Promise<void>;
}

@Injectable()
export class MockNotificationProvider implements NotificationProvider {
  private readonly log = new Logger('MockNotificationProvider');
  async sendSms(m: NotificationMessage) {
    this.log.log(`[MOCK SMS] template=${m.template} recipient=${m.to}`);
  }
  async sendEmail(m: NotificationMessage) {
    this.log.log(`[MOCK EMAIL] template=${m.template} recipient=${m.to}`);
  }
}

@Injectable()
export class EnvNotificationProvider implements NotificationProvider {
  private readonly mock = new MockNotificationProvider();
  private async send(kind: 'sms' | 'email', m: NotificationMessage) {
    if (process.env.NODE_ENV !== 'production' || process.env.NOTIFICATION_MODE === 'mock') {
      return kind === 'sms' ? this.mock.sendSms(m) : this.mock.sendEmail(m);
    }
    if (kind === 'sms' && process.env.SMS_PROVIDER === 'smsir' && process.env.SMSIR_API_KEY) {
      return new SmsIrProvider().sendSms(m);
    }
    if (kind === 'email' && process.env.EMAIL_API_URL && process.env.EMAIL_API_TOKEN) {
      const r = await fetch(process.env.EMAIL_API_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.EMAIL_API_TOKEN}` },
        body: JSON.stringify(m),
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(`Email API returned ${r.status}`);
      return;
    }
    if (kind === 'email' && process.env.SMTP_HOST) {
      const d = m.data || {};
      const subject = String(d.subject || `مؤسسه آرامش بادصبا — ${m.template}`);
      const title = String(d.title || subject);
      const intro = String(d.intro || d.text || '');
      const rows = Array.isArray(d.rows) ? (d.rows as [string, string][]) : undefined;
      const code = d.code ? String(d.code) : undefined;
      const ctaUrl = d.ctaUrl ? String(d.ctaUrl) : undefined;
      const ctaLabel = d.ctaLabel ? String(d.ctaLabel) : undefined;
      const note = d.note ? String(d.note) : undefined;
      const locale: 'fa' | 'en' = d.locale === 'en' ? 'en' : 'fa';
      const plainLines = [title, '', intro];
      if (code) plainLines.push('', `${locale === 'en' ? 'Code' : 'کد تأیید'}: ${code}`);
      if (rows?.length) {
        plainLines.push('');
        for (const [k, v] of rows) plainLines.push(`${k}: ${v}`);
      }
      if (ctaUrl) plainLines.push('', ctaUrl);
      if (note) plainLines.push('', note);
      const bodyText = String(d.text || plainLines.join('\n'));
      const html = d.html
        ? String(d.html)
        : renderBrandEmailHtml({ title, intro: intro || bodyText, code, rows, ctaUrl, ctaLabel, note, locale });
      const atts = Array.isArray(d.attachments) ? (d.attachments as EmailAttachment[]) : undefined;
      return sendSmtpEmail(m.to, subject, bodyText, html, atts);
    }
    const endpoint = process.env.NOTIFICATION_API_URL;
    const token = process.env.NOTIFICATION_API_TOKEN;
    if (!endpoint || !token) throw new Error('Notification provider is not configured');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ kind, ...m }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Notification provider returned ${response.status}`);
  }
  sendSms(m: NotificationMessage) { return this.send('sms', m); }
  sendEmail(m: NotificationMessage) { return this.send('email', m); }
}

@Injectable()
export class SmsIrProvider implements NotificationProvider {
  private readonly log = new Logger('SmsIrProvider');
  private readonly templates: Record<string, number> = {
    client_login_otp: Number(process.env.SMSIR_OTP_TEMPLATE_ID || 0),
    appointment_reminder_24h: Number(process.env.SMSIR_REMINDER_TEMPLATE_ID || 0),
  };
  async sendEmail(m: NotificationMessage) { new MockNotificationProvider().sendEmail(m); }
  async sendSms(m: NotificationMessage) {
    const key = process.env.SMSIR_API_KEY;
    const line = process.env.SMSIR_LINE_NUMBER;
    const base = (process.env.SMSIR_BASE_URL || 'https://api.sms.ir').replace(/\/+$/, '');
    const templateId = this.templates[m.template];
    if (!key || !line) throw new Error('sms.ir is not configured (SMSIR_API_KEY / SMSIR_LINE_NUMBER)');
    const numbers = m.to.replace(/^\+98/, '0').replace(/^\+/, '');
    if (templateId) {
      const params = Object.entries(m.data || {})
        .filter(([k]) => k !== 'quote_id')
        .map(([name, value]) => ({ name: name.toUpperCase(), value: String(value) }));
      const r = await fetch(base + '/v1/send/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, Accept: 'text/plain' },
        body: JSON.stringify({ mobile: numbers, templateId, parameters: params }),
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error('sms.ir verify returned ' + r.status);
      const vr: any = await r.json().catch(() => null);
      if (vr && typeof vr.status === 'number' && vr.status !== 1) throw new Error('sms.ir verify status ' + vr.status);
      return;
    }
    const text = `${String(m.data?.code ?? m.data?.starts_at ?? '')}`.trim();
    const r = await fetch(base + '/v1/send/bulk', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, Accept: 'text/plain' },
      body: JSON.stringify({ lineNumber: Number(line), messageText: text || m.template, mobiles: [numbers] }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error('sms.ir send returned ' + r.status);
    this.log.log(`sms.ir accepted template=${m.template}`);
  }
}

@Injectable()
export class Phase1Worker implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  constructor(private readonly db: DataSource, private readonly notify: EnvNotificationProvider) {}
  onModuleInit() {
    if (process.env.PHASE1_WORKER === 'disabled') return;
    this.timer = setInterval(
      () => void this.tick().catch(e => new Logger('Phase1Worker').error(String(e))),
      60_000,
    );
    this.timer.unref();
  }
  onModuleDestroy() { if (this.timer) clearInterval(this.timer); }
  async tick() {
    await this.db.query('UPDATE appointment_slots SET hold_hash=NULL,hold_until=NULL,held_by=NULL WHERE hold_until<=now() AND confirmed_quote IS NULL');

    // 1) 24-hour SMS reminder
    const due = await this.db.query(
      `SELECT q.id,q.client_id,c.phone_e164,s.starts_at
       FROM booking_quotes q
       JOIN appointment_slots s ON s.confirmed_quote=q.id
       JOIN client_accounts c ON c.id=q.client_id
       WHERE s.starts_at BETWEEN now()+interval '23 hours 59 minutes' AND now()+interval '24 hours 1 minute'
         AND c.phone_e164 IS NOT NULL
         AND NOT EXISTS(SELECT 1 FROM notification_jobs j WHERE j.kind='sms' AND j.template='appointment_reminder_24h' AND j.payload->>'quote_id'=q.id::text)`
    );
    for (const r of due) {
      const job = await this.db.query(
        `INSERT INTO notification_jobs(kind,recipient,template,payload) VALUES('sms',$1,'appointment_reminder_24h',jsonb_build_object('quote_id',$2::text,'starts_at',$3::text)) RETURNING id`,
        [r.phone_e164, r.id, r.starts_at],
      );
      try {
        await this.notify.sendSms({ to: r.phone_e164, template: 'appointment_reminder_24h', data: { quote_id: r.id, starts_at: r.starts_at } });
        await this.db.query("UPDATE notification_jobs SET state='sent',sent_at=now() WHERE id=$1", [job[0].id]);
      } catch {
        await this.db.query("UPDATE notification_jobs SET state='failed',attempts=attempts+1 WHERE id=$1", [job[0].id]);
      }
    }

    // 2) 24-hour Email reminder (client + centre inbox)
    try {
      const dueEmail = await this.db.query(
        `SELECT q.id,q.client_id,c.full_name,c.username,c.phone_e164,c.email,s.starts_at,s.mode,s.service
         FROM booking_quotes q
         JOIN appointment_slots s ON s.confirmed_quote=q.id
         JOIN client_accounts c ON c.id=q.client_id
         WHERE s.starts_at BETWEEN now()+interval '23 hours 50 minutes' AND now()+interval '24 hours 10 minutes'
           AND NOT EXISTS(SELECT 1 FROM notification_jobs j WHERE j.kind='email' AND j.template='appointment_reminder_24h_email' AND j.payload->>'quote_id'=q.id::text)`
      );
      const pub = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
      const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || 'info@saba-aramesh.ir';
      for (const r of dueEmail) {
        const whenFa = new Date(r.starts_at).toLocaleString('fa-IR-u-ca-persian-nu-arabext', { timeZone: 'Asia/Tehran', dateStyle: 'full', timeStyle: 'short' });
        const modeFa = r.mode === 'online' ? 'آنلاین (تصویری در پنل)' : 'حضوری در مرکز';
        const clientLabel = r.full_name || r.username;
        const recipient = r.email || adminEmail;
        const job = await this.db.query(
          `INSERT INTO notification_jobs(kind,recipient,template,payload) VALUES('email',$1,'appointment_reminder_24h_email',jsonb_build_object('quote_id',$2::text,'starts_at',$3::text)) RETURNING id`,
          [recipient, r.id, r.starts_at],
        );
        try {
          if (r.email) {
            await this.notify.sendEmail({
              to: r.email,
              template: 'appointment_reminder_24h_email',
              data: {
                subject: 'یادآوری جلسه مشاوره فردا — مؤسسه آرامش بادصبا',
                title: 'یادآوری نوبت مشاوره (۲۴ ساعت مانده)',
                intro: `${clientLabel} عزیز، یادآوری می‌شود جلسهٔ مشاورهٔ شما فردا برگزار خواهد شد.`,
                rows: [
                  ['زمان جلسه (به وقت تهران)', whenFa],
                  ['شیوهٔ برگزاری', modeFa],
                  ['نام کاربری', '@' + r.username],
                ],
                ctaUrl: pub + '/account/',
                ctaLabel: r.mode === 'online' ? 'مشاهده نوبت و لینک اتاق آنلاین' : 'مشاهده جزئیات نوبت در پنل',
                note: 'لطفاً چند دقیقه پیش از شروع جلسه آماده باشید.',
              },
            });
          }
          await this.notify.sendEmail({
            to: adminEmail,
            template: 'appointment_reminder_24h_admin',
            data: {
              subject: `یادآوری جلسه فردا (${clientLabel})`,
              title: 'گزارش یادآوری نوبت فردا برای پذیرش و متخصص',
              intro: 'یک جلسهٔ قطعی ظرف ۲۴ ساعت آینده برنامه‌ریزی شده است:',
              rows: [
                ['مراجع', `${clientLabel} (@${r.username})`],
                ['شماره تماس', r.phone_e164 || 'ثبت نشده'],
                ['ایمیل مراجع', r.email || 'ثبت نشده'],
                ['زمان جلسه', whenFa],
                ['شیوهٔ برگزاری', modeFa],
              ],
              ctaUrl: pub + '/reception/',
              ctaLabel: 'ورود به پنل پذیرش و مدیریت',
            },
          });
          await this.db.query("UPDATE notification_jobs SET state='sent',sent_at=now() WHERE id=$1", [job[0].id]);
        } catch {
          await this.db.query("UPDATE notification_jobs SET state='failed',attempts=attempts+1 WHERE id=$1", [job[0].id]);
        }
      }
    } catch {}


    // 3) 1-hour Email reminder (with direct room/panel link)
    try {
      const due1h = await this.db.query(
        `SELECT q.id,c.full_name,c.username,c.email,s.starts_at,s.mode
         FROM booking_quotes q
         JOIN appointment_slots s ON s.confirmed_quote=q.id
         JOIN client_accounts c ON c.id=q.client_id
         WHERE s.starts_at BETWEEN now()+interval '50 minutes' AND now()+interval '70 minutes'
           AND c.email IS NOT NULL
           AND NOT EXISTS(SELECT 1 FROM notification_jobs j WHERE j.kind='email' AND j.template='appointment_reminder_1h_email' AND j.payload->>'quote_id'=q.id::text)`
      );
      const pub = PUB_ORIGIN();
      for (const r of due1h) {
        const whenFa = new Date(r.starts_at).toLocaleString('fa-IR-u-ca-persian-nu-arabext', { timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short' });
        const modeFa = r.mode === 'online' ? 'آنلاین (اتاق تصویری در پنل)' : 'حضوری در مرکز';
        const job = await this.db.query(
          `INSERT INTO notification_jobs(kind,recipient,template,payload) VALUES('email',$1,'appointment_reminder_1h_email',jsonb_build_object('quote_id',$2::text,'starts_at',$3::text)) RETURNING id`,
          [r.email, r.id, r.starts_at],
        );
        try {
          await this.notify.sendEmail({
            to: r.email,
            template: 'appointment_reminder_1h_email',
            data: {
              subject: 'یادآوری: ۱ ساعت تا شروع جلسه مشاوره — آرامش بادصبا',
              title: 'جلسه مشاوره شما تا ۱ ساعت دیگر آغاز می‌شود',
              intro: `${r.full_name || r.username} عزیز، یادآوری می‌شود زمان جلسهٔ شما نزدیک است.`,
              rows: [['زمان شروع (تهران)', whenFa], ['شیوه برگزاری', modeFa]],
              ctaUrl: pub + '/account/',
              ctaLabel: r.mode === 'online' ? 'ورود به پنل و اتاق جلسه آنلاین' : 'مشاهده جزئیات نوبت در پنل',
              note: r.mode === 'online' ? 'لطفاً ۵ دقیقه قبل از شروع، اینترنت و میکروفون/دوربین خود را بررسی کنید.' : 'لطفاً چند دقیقه پیش از زمان مقرر در مرکز حضور داشته باشید.',
            },
          });
          await this.db.query("UPDATE notification_jobs SET state='sent',sent_at=now() WHERE id=$1", [job[0].id]);
        } catch {
          await this.db.query("UPDATE notification_jobs SET state='failed',attempts=attempts+1 WHERE id=$1", [job[0].id]);
        }
      }
    } catch {}

    // 4) Installment due reminder (due today or tomorrow)
    try {
      const dueInst = await this.db.query(
        `SELECT i.id,i.seq_no,i.amount_irr,i.due_date,c.full_name,c.username,c.email
         FROM installment_items i
         JOIN installment_plans p ON p.id=i.plan_id
         JOIN client_accounts c ON c.id=p.client_id
         WHERE i.status='pending'
           AND i.due_date BETWEEN current_date AND current_date + 1
           AND c.email IS NOT NULL
           AND NOT EXISTS(SELECT 1 FROM notification_jobs j WHERE j.kind='email' AND j.template='installment_due_reminder' AND j.payload->>'item_id'=i.id::text)`
      );
      const pub = PUB_ORIGIN();
      for (const r of dueInst) {
        const toman = Math.round(Number(r.amount_irr || 0) / 10).toLocaleString('fa-IR-u-ca-persian-nu-arabext') + ' تومان';
        const job = await this.db.query(
          `INSERT INTO notification_jobs(kind,recipient,template,payload) VALUES('email',$1,'installment_due_reminder',jsonb_build_object('item_id',$2::text,'due_date',$3::text)) RETURNING id`,
          [r.email, r.id, String(r.due_date)],
        );
        try {
          await this.notify.sendEmail({
            to: r.email,
            template: 'installment_due_reminder',
            data: {
              subject: `یادآوری سررسید قسط شماره ${r.seq_no} — مؤسسه آرامش بادصبا`,
              title: 'یادآوری سررسید قسط',
              intro: `${r.full_name || r.username} عزیز، سررسید قسط شماره ${r.seq_no} طرح اقساط شما فرا رسیده یا نزدیک است.`,
              rows: [['شماره قسط', String(r.seq_no)], ['مبلغ قسط', toman], ['تاریخ سررسید', new Date(r.due_date).toLocaleDateString('fa-IR-u-ca-persian-nu-arabext', { timeZone: 'Asia/Tehran', dateStyle: 'full' })]],
              ctaUrl: pub + '/account/',
              ctaLabel: 'مشاهده وضعیت اقساط در پنل',
            },
          });
          await this.db.query("UPDATE notification_jobs SET state='sent',sent_at=now() WHERE id=$1", [job[0].id]);
        } catch {
          await this.db.query("UPDATE notification_jobs SET state='failed',attempts=attempts+1 WHERE id=$1", [job[0].id]);
        }
      }
    } catch {}

    await this.db.query(`INSERT INTO settlement_candidates(slot_id,professional_id,eligible_at) SELECT s.id,s.specialist_id,s.ends_at+interval '72 hours' FROM appointment_slots s WHERE s.confirmed_quote IS NOT NULL AND s.specialist_id IS NOT NULL AND s.ends_at+interval '72 hours'<=now() ON CONFLICT(slot_id) DO NOTHING`);
    await syncSpecialistSettlements(this.db);
    await this.db.query(`INSERT INTO clinical_archive_candidates(client_id,last_session_at) SELECT q.client_id,max(s.ends_at) FROM booking_quotes q JOIN appointment_slots s ON s.confirmed_quote=q.id WHERE s.ends_at BETWEEN now()-interval '3 years' AND now()-interval '2 years' GROUP BY q.client_id ON CONFLICT(client_id) DO UPDATE SET last_session_at=EXCLUDED.last_session_at WHERE clinical_archive_candidates.state='review'`);
  }
}
