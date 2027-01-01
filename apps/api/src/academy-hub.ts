import {
  BadGatewayException, BadRequestException, Body, Controller, Delete, ForbiddenException, Get,
  Header, Headers, Inject, NotFoundException, OnModuleInit, Param, ParseUUIDPipe, Patch, Post,
  Query, Req, Res, ServiceUnavailableException, UnauthorizedException, UploadedFiles,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { createReadStream } from 'node:fs';
import { chmod, mkdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { digest } from './staff';
import { gateway, paymentEnabled, startPay } from './payments';
import { ManagerGuard } from './panels';

export const ACADEMY_CATEGORIES = [
  { key: 'child_psych', fa: 'روان‌شناسی کودک', en: 'Child Psychology' },
  { key: 'teen_psych', fa: 'روان‌شناسی نوجوان', en: 'Adolescent Psychology' },
  { key: 'academic_konkur', fa: 'مشاوره تحصیلی و کنکور', en: 'Academic & Exam Coaching' },
  { key: 'family_edu', fa: 'آموزش خانواده', en: 'Family Education' },
  { key: 'parenting', fa: 'تربیت فرزند', en: 'Parenting' },
  { key: 'life_skills', fa: 'مهارت‌های زندگی', en: 'Life Skills' },
  { key: 'general_psych', fa: 'روان‌شناسی عمومی', en: 'General Psychology' },
  { key: 'couples', fa: 'آموزش زوجین', en: 'Couples Education' },
  { key: 'specialist_training', fa: 'آموزش تخصصی مشاوران', en: 'Specialist Training' },
  { key: 'organizational', fa: 'آموزش‌های سازمانی', en: 'Organizational Training' },
] as const;

const VALID_CATS = new Set<string>(ACADEMY_CATEGORIES.map((c) => c.key));
const VALID_TYPES = new Set(['audio', 'video', 'pdf']);

type MulterFile = { originalname: string; mimetype: string; buffer: Buffer; size: number };

const mediaRoot = () =>
  resolve(process.env.PRIVATE_UPLOAD_DIR || (process.env.NODE_ENV === 'test' ? '/tmp/rahmani-private-uploads' : '../private-uploads'), 'academy-hub');

const cleanText = (v: unknown, max: number, multiline = false) =>
  String(v ?? '').trim().replace(multiline ? /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/g : /[<>\u0000-\u001f]/g, '').slice(0, max).trim();

function slugify(raw: unknown, fallbackPrefix = 'item'): string {
  const s = String(raw ?? '').toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 72);
  return s.length >= 3 ? s : `${fallbackPrefix}-${randomUUID().slice(0, 8)}`;
}

function parseCategories(raw: unknown): string[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) list = raw;
  else if (typeof raw === 'string' && raw.trim()) {
    try { const j = JSON.parse(raw); list = Array.isArray(j) ? j : raw.split(','); }
    catch { list = raw.split(','); }
  }
  const out = Array.from(new Set(list.map((x) => String(x || '').trim()).filter((x) => VALID_CATS.has(x))));
  return out.length ? out : ['general_psych'];
}

function detectImageMime(b: Buffer): { mime: string; ext: string } | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { mime: 'image/png', ext: 'png' };
  if (b.length >= 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  return null;
}

function detectMediaMime(itemType: string, f: MulterFile): { mime: string; ext: string } | null {
  const b = f.buffer;
  const ext = extname(String(f.originalname || '')).toLowerCase().replace('.', '');
  if (itemType === 'pdf') {
    if (b.length >= 5 && b.subarray(0, 5).toString('ascii') === '%PDF-') return { mime: 'application/pdf', ext: 'pdf' };
    return null;
  }
  if (itemType === 'audio') {
    if ((b.length >= 3 && b.subarray(0, 3).toString('ascii') === 'ID3') || (b.length >= 2 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0) || ext === 'mp3') return { mime: 'audio/mpeg', ext: 'mp3' };
    if (b.length >= 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WAVE') return { mime: 'audio/wav', ext: 'wav' };
    if (b.length >= 4 && b.subarray(0, 4).toString('ascii') === 'OggS') return { mime: 'audio/ogg', ext: 'ogg' };
    if (b.length >= 12 && b.subarray(4, 8).toString('ascii') === 'ftyp') return { mime: 'audio/mp4', ext: 'm4a' };
    return null;
  }
  if (itemType === 'video') {
    if (b.length >= 12 && b.subarray(4, 8).toString('ascii') === 'ftyp') return { mime: 'video/mp4', ext: 'mp4' };
    if (b.length >= 4 && b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return { mime: 'video/webm', ext: 'webm' };
    return null;
  }
  return null;
}

function normalizeSubtitleToVtt(raw: Buffer): Buffer {
  let txt = raw.toString('utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!/^WEBVTT/i.test(txt)) {
    // Convert SRT timestamps 00:00:01,500 --> 00:00:04,000 to WebVTT
    txt = 'WEBVTT\n\n' + txt.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  }
  return Buffer.from(txt + '\n', 'utf8');
}

function safeHttpsUrl(raw: unknown): string {
  const u = String(raw ?? '').trim();
  if (!u) return '';
  if (!/^https:\/\/[^\s<>"]{6,800}$/i.test(u)) throw new BadRequestException('نشانی اینترنتی باید با https:// آغاز شود.');
  return u;
}

async function resolveClientId(db: DataSource, cookie?: string): Promise<string | null> {
  const token = cookie?.split(';').map((x) => x.trim()).find((x) => x.startsWith('rahmani_client='))?.slice('rahmani_client='.length);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [r] = await db.query('SELECT client_id FROM client_sessions WHERE token_hash=$1 AND expires_at>now()', [digest(token)]);
  return r?.client_id || null;
}

async function resolveStaff(db: DataSource, auth?: string): Promise<{ id: string; role: string } | null> {
  if (typeof auth !== 'string' || !/^Bearer [a-f0-9]{64}$/.test(auth)) return null;
  const [s] = await db.query(
    "SELECT a.id,a.role FROM staff_accounts a JOIN staff_sessions ss ON ss.staff_id=a.id WHERE a.active AND ss.expires_at>now() AND ss.token_hash=$1 AND a.role IN ('manager','super_admin','specialist')",
    [digest(auth.slice(7))],
  );
  return s || null;
}

async function streamFileWithRange(fullPath: string, mimeType: string, req: Request, res: Response, downloadName?: string) {
  let info;
  try { info = await stat(fullPath); } catch { throw new NotFoundException(); }
  const total = info.size;
  res.setHeader('Content-Type', mimeType);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=60');
  if (downloadName) {
    res.setHeader('Content-Disposition', `inline; filename="resource"; filename*=UTF-8''${encodeURIComponent(downloadName)}`);
  }
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
    if (!m) { res.status(416).setHeader('Content-Range', `bytes */${total}`).end(); return; }
    const start = m[1] ? Number(m[1]) : 0;
    const end = m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
    if (start >= total || start > end) { res.status(416).setHeader('Content-Range', `bytes */${total}`).end(); return; }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', String(end - start + 1));
    createReadStream(fullPath, { start, end }).pipe(res);
    return;
  }
  res.setHeader('Content-Length', String(total));
  createReadStream(fullPath).pipe(res);
}

@Controller('api/v1/academy-hub')
export class AcademyHubPublicController implements OnModuleInit {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  async onModuleInit() {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS academy_media_items (
        id uuid PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        item_type text NOT NULL CHECK(item_type IN ('audio','video','pdf')),
        title_fa text NOT NULL,
        title_en text NOT NULL DEFAULT '',
        summary_fa text NOT NULL DEFAULT '',
        summary_en text NOT NULL DEFAULT '',
        description_fa text NOT NULL DEFAULT '',
        description_en text NOT NULL DEFAULT '',
        instructor_fa text NOT NULL DEFAULT 'دکتر ابوالفضل رحمانی بادی',
        instructor_en text NOT NULL DEFAULT 'Dr. Abolfazl Rahmani Badi',
        duration_label text NOT NULL DEFAULT '',
        categories jsonb NOT NULL DEFAULT '["general_psych"]'::jsonb,
        is_paid boolean NOT NULL DEFAULT false,
        price_irr integer NOT NULL DEFAULT 0 CHECK(price_irr >= 0),
        is_featured boolean NOT NULL DEFAULT false,
        status text NOT NULL DEFAULT 'published' CHECK(status IN ('draft','published')),
        media_storage_key text,
        media_mime text,
        media_size_bytes bigint NOT NULL DEFAULT 0,
        external_url text NOT NULL DEFAULT '',
        cover_storage_key text,
        cover_mime text,
        subtitle_storage_key text,
        views_count integer NOT NULL DEFAULT 0,
        created_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS academy_media_type_status ON academy_media_items(item_type, status, created_at DESC);
      CREATE TABLE IF NOT EXISTS academy_media_purchases (
        id uuid PRIMARY KEY,
        item_id uuid NOT NULL REFERENCES academy_media_items(id) ON DELETE CASCADE,
        client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,
        amount_irr integer NOT NULL CHECK(amount_irr > 0),
        authority text UNIQUE,
        payment_ref text,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed')),
        locale text NOT NULL DEFAULT 'fa',
        paid_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS academy_media_purchases_client ON academy_media_purchases(client_id, item_id, status);
    `);
  }

  private async hasAccess(item: any, clientId: string | null, staff: any): Promise<boolean> {
    if (!item.is_paid || Number(item.price_irr || 0) <= 0) return true;
    if (staff) return true;
    if (!clientId) return false;
    const [p] = await this.db.query(
      `SELECT id FROM academy_media_purchases WHERE item_id=$1 AND client_id=$2 AND status='paid' LIMIT 1`,
      [item.id, clientId],
    );
    return Boolean(p);
  }

  private mapPublic(r: any, unlocked: boolean) {
    return {
      id: r.id,
      slug: r.slug,
      item_type: r.item_type,
      title_fa: r.title_fa,
      title_en: r.title_en || r.title_fa,
      summary_fa: r.summary_fa,
      summary_en: r.summary_en || r.summary_fa,
      description_fa: r.description_fa,
      description_en: r.description_en || r.description_fa,
      instructor_fa: r.instructor_fa,
      instructor_en: r.instructor_en || r.instructor_fa,
      duration_label: r.duration_label,
      categories: Array.isArray(r.categories) ? r.categories : ['general_psych'],
      is_paid: Boolean(r.is_paid),
      price_irr: Number(r.price_irr || 0),
      is_featured: Boolean(r.is_featured),
      has_cover: Boolean(r.cover_storage_key),
      has_media_file: Boolean(r.media_storage_key),
      has_subtitle: Boolean(r.subtitle_storage_key),
      external_url: unlocked ? (r.external_url || '') : '',
      unlocked,
      locked: !unlocked,
      views_count: Number(r.views_count || 0),
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }

  @Get('catalog')
  @Header('Cache-Control', 'no-store')
  async catalog(
    @Query('type') type?: string,
    @Query('category') category?: string,
    @Query('q') q?: string,
    @Query('access') access?: string,
    @Headers('cookie') cookie?: string,
    @Headers('authorization') auth?: string,
  ) {
    const clientId = await resolveClientId(this.db, cookie);
    const staff = await resolveStaff(this.db, auth);
    const paidIds = new Set<string>();
    if (clientId) {
      const prs = await this.db.query(`SELECT item_id FROM academy_media_purchases WHERE client_id=$1 AND status='paid'`, [clientId]);
      for (const p of prs) paidIds.add(p.item_id);
    }
    const validType = type && VALID_TYPES.has(type) ? type : null;
    const validCat = category && VALID_CATS.has(category) ? category : null;
    const term = cleanText(q || '', 80).toLowerCase();
    const rows = await this.db.query(
      `SELECT * FROM academy_media_items WHERE status='published' AND ($1::text IS NULL OR item_type=$1) ORDER BY is_featured DESC, created_at DESC`,
      [validType],
    );
    const filtered = rows.filter((r: any) => {
      if (validCat && (!Array.isArray(r.categories) || !r.categories.includes(validCat))) return false;
      if (access === 'free' && r.is_paid) return false;
      if (access === 'paid' && !r.is_paid) return false;
      if (term) {
        const hay = `${r.title_fa} ${r.title_en} ${r.summary_fa} ${r.description_fa} ${r.instructor_fa}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    return {
      categories: ACADEMY_CATEGORIES,
      payment_enabled: paymentEnabled(),
      signed_in: Boolean(clientId),
      items: filtered.map((r: any) => this.mapPublic(r, !r.is_paid || Number(r.price_irr || 0) <= 0 || Boolean(staff) || paidIds.has(r.id))),
    };
  }

  @Get('my-purchases')
  @Header('Cache-Control', 'no-store')
  async myPurchases(@Headers('cookie') cookie?: string) {
    const clientId = await resolveClientId(this.db, cookie);
    if (!clientId) return { signed_in: false, items: [] };
    const rows = await this.db.query(
      `SELECT i.*, p.paid_at, p.payment_ref, p.amount_irr AS paid_amount_irr
       FROM academy_media_purchases p
       JOIN academy_media_items i ON i.id = p.item_id
       WHERE p.client_id=$1 AND p.status='paid'
       ORDER BY p.paid_at DESC`,
      [clientId],
    );
    return {
      signed_in: true,
      items: rows.map((r: any) => ({ ...this.mapPublic(r, true), paid_at: r.paid_at, payment_ref: r.payment_ref })),
    };
  }

  @Get('items/:slug')
  @Header('Cache-Control', 'no-store')
  async detail(@Param('slug') slug: string, @Headers('cookie') cookie?: string, @Headers('authorization') auth?: string) {
    const [r] = await this.db.query(`SELECT * FROM academy_media_items WHERE slug=$1 AND status='published' LIMIT 1`, [slug]);
    if (!r) throw new NotFoundException();
    const clientId = await resolveClientId(this.db, cookie);
    const staff = await resolveStaff(this.db, auth);
    const unlocked = await this.hasAccess(r, clientId, staff);
    await this.db.query(`UPDATE academy_media_items SET views_count = views_count + 1 WHERE id=$1`, [r.id]).catch(() => {});
    const cats = Array.isArray(r.categories) ? r.categories : ['general_psych'];
    const rel = await this.db.query(
      `SELECT * FROM academy_media_items WHERE status='published' AND id<>$1 AND item_type=$2 ORDER BY is_featured DESC, created_at DESC LIMIT 8`,
      [r.id, r.item_type],
    );
    const related = rel
      .sort((a: any, b: any) => {
        const ac = (Array.isArray(a.categories) ? a.categories : []).some((c: string) => cats.includes(c)) ? 1 : 0;
        const bc = (Array.isArray(b.categories) ? b.categories : []).some((c: string) => cats.includes(c)) ? 1 : 0;
        return bc - ac;
      })
      .slice(0, 4)
      .map((x: any) => this.mapPublic(x, !x.is_paid));
    return { item: this.mapPublic({ ...r, views_count: Number(r.views_count || 0) + 1 }, unlocked), related };
  }

  @Get('items/:slug/cover')
  @Header('Cache-Control', 'public, max-age=300')
  async cover(@Param('slug') slug: string, @Res() res: Response) {
    const [r] = await this.db.query(`SELECT cover_storage_key, cover_mime FROM academy_media_items WHERE slug=$1 AND cover_storage_key IS NOT NULL LIMIT 1`, [slug]);
    if (!r) throw new NotFoundException();
    const root = mediaRoot(), full = resolve(root, r.cover_storage_key);
    if (!full.startsWith(root + sep)) throw new NotFoundException();
    let data: Buffer;
    try { data = await readFile(full); } catch { throw new NotFoundException(); }
    res.setHeader('Content-Type', r.cover_mime || 'image/jpeg');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(data);
  }

  @Get('items/:slug/media')
  async media(
    @Param('slug') slug: string,
    @Headers('cookie') cookie: string | undefined,
    @Headers('authorization') auth: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const [r] = await this.db.query(`SELECT * FROM academy_media_items WHERE slug=$1 AND status='published' LIMIT 1`, [slug]);
    if (!r || !r.media_storage_key) throw new NotFoundException();
    const clientId = await resolveClientId(this.db, cookie);
    const staff = await resolveStaff(this.db, auth);
    if (!(await this.hasAccess(r, clientId, staff))) {
      throw new ForbiddenException('برای دسترسی به این محتوای ویژه، ابتدا ثبت‌نام و خرید آن را تکمیل کنید.');
    }
    const root = mediaRoot(), full = resolve(root, r.media_storage_key);
    if (!full.startsWith(root + sep)) throw new NotFoundException();
    await streamFileWithRange(full, r.media_mime || 'application/octet-stream', req, res, r.item_type === 'pdf' ? `${r.slug}.pdf` : undefined);
  }

  @Get('items/:slug/subtitle')
  async subtitle(
    @Param('slug') slug: string,
    @Headers('cookie') cookie: string | undefined,
    @Headers('authorization') auth: string | undefined,
    @Res() res: Response,
  ) {
    const [r] = await this.db.query(`SELECT * FROM academy_media_items WHERE slug=$1 AND status='published' LIMIT 1`, [slug]);
    if (!r || !r.subtitle_storage_key) throw new NotFoundException();
    const clientId = await resolveClientId(this.db, cookie);
    const staff = await resolveStaff(this.db, auth);
    if (!(await this.hasAccess(r, clientId, staff))) throw new ForbiddenException('ابتدا خرید این آموزش را تکمیل کنید.');
    const root = mediaRoot(), full = resolve(root, r.subtitle_storage_key);
    if (!full.startsWith(root + sep)) throw new NotFoundException();
    let data: Buffer;
    try { data = await readFile(full); } catch { throw new NotFoundException(); }
    res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.send(data);
  }

  @Post('items/:slug/checkout')
  @Header('Cache-Control', 'no-store')
  async checkout(@Param('slug') slug: string, @Body() b: any, @Headers('cookie') cookie?: string) {
    const clientId = await resolveClientId(this.db, cookie);
    if (!clientId) throw new UnauthorizedException('ابتدا وارد حساب کاربری خود شوید یا ثبت‌نام کنید تا خرید در حساب شما ثبت شود.');
    const [item] = await this.db.query(`SELECT * FROM academy_media_items WHERE slug=$1 AND status='published' LIMIT 1`, [slug]);
    if (!item) throw new NotFoundException('آموزش موردنظر یافت نشد.');
    if (!item.is_paid || Number(item.price_irr || 0) <= 0) return { free: true, unlocked: true };
    const [already] = await this.db.query(
      `SELECT id FROM academy_media_purchases WHERE item_id=$1 AND client_id=$2 AND status='paid' LIMIT 1`,
      [item.id, clientId],
    );
    if (already) return { already_paid: true, unlocked: true };
    if (!paymentEnabled()) throw new ServiceUnavailableException('درگاه پرداخت آنلاین در حال حاضر غیرفعال است.');
    const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
    const data = await gateway('request', {
      amount: Number(item.price_irr),
      currency: 'IRR',
      description: `خرید آموزش آکادمی آرامش بادصبا: ${item.title_fa}`.slice(0, 120),
      callback_url: `${origin}/api/v1/academy-hub/payment-return`,
    });
    if (data.code !== 100 || typeof data.authority !== 'string' || !/^A[A-Za-z0-9]{35}$/.test(data.authority)) {
      throw new BadGatewayException('درگاه پرداخت زرین‌پال درخواست را تأیید نکرد.');
    }
    await this.db.query(
      `INSERT INTO academy_media_purchases(id,item_id,client_id,amount_irr,authority,status,locale) VALUES($1,$2,$3,$4,$5,'pending',$6)`,
      [randomUUID(), item.id, clientId, Number(item.price_irr), data.authority, b?.lang === 'en' ? 'en' : 'fa'],
    );
    return { url: startPay + data.authority };
  }

  @Get('payment-return')
  async paymentReturn(@Query('Authority') authority: string, @Query('Status') status: string, @Res() res: Response) {
    let target = '/academy/?paid=0';
    const auth = typeof authority === 'string' ? authority.trim() : '';
    if (auth && /^A[A-Za-z0-9]{35}$/.test(auth)) {
      const [p] = await this.db.query(
        `SELECT p.*, i.slug FROM academy_media_purchases p JOIN academy_media_items i ON i.id=p.item_id WHERE p.authority=$1 LIMIT 1`,
        [auth],
      );
      if (p) {
        const pfx = p.locale === 'en' ? '/en/academy/' : '/academy/';
        if (p.status === 'paid') target = `${pfx}?item=${encodeURIComponent(p.slug)}&paid=1`;
        else if (status === 'OK') {
          try {
            const v = await gateway('verify', { amount: Number(p.amount_irr), authority: auth });
            if ([100, 101].includes(v.code) && /^\d{1,24}$/.test(String(v.ref_id)) && String(v.ref_id) !== '0') {
              await this.db.query(`UPDATE academy_media_purchases SET status='paid', payment_ref=$2, paid_at=now() WHERE id=$1`, [p.id, String(v.ref_id)]);
              target = `${pfx}?item=${encodeURIComponent(p.slug)}&paid=1&ref=${encodeURIComponent(String(v.ref_id))}`;
            } else {
              await this.db.query(`UPDATE academy_media_purchases SET status='failed' WHERE id=$1`, [p.id]);
              target = `${pfx}?item=${encodeURIComponent(p.slug)}&paid=0`;
            }
          } catch {
            target = `${pfx}?item=${encodeURIComponent(p.slug)}&paid=0`;
          }
        } else {
          await this.db.query(`UPDATE academy_media_purchases SET status='failed' WHERE id=$1`, [p.id]);
          target = `${pfx}?item=${encodeURIComponent(p.slug)}&paid=0`;
        }
      }
    }
    res.redirect(303, target);
  }
}

@Controller('api/v1/manager/academy-hub')
@UseGuards(ManagerGuard)
export class AcademyHubManagerController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Get('items')
  @Header('Cache-Control', 'no-store')
  async listAll() {
    const items = await this.db.query(`
      SELECT i.*,
        (SELECT count(*)::int FROM academy_media_purchases p WHERE p.item_id=i.id AND p.status='paid') AS sales_count,
        (SELECT COALESCE(sum(p.amount_irr),0)::bigint FROM academy_media_purchases p WHERE p.item_id=i.id AND p.status='paid') AS sales_irr
      FROM academy_media_items i
      ORDER BY i.created_at DESC
    `);
    const [totals] = await this.db.query(`
      SELECT
        count(*)::int AS total_items,
        COALESCE(sum(views_count),0)::int AS total_views,
        (SELECT count(*)::int FROM academy_media_purchases WHERE status='paid') AS total_sales,
        (SELECT COALESCE(sum(amount_irr),0)::bigint FROM academy_media_purchases WHERE status='paid') AS total_revenue_irr
      FROM academy_media_items
    `);
    return {
      categories: ACADEMY_CATEGORIES,
      stats: {
        total_items: totals?.total_items || 0,
        total_views: totals?.total_views || 0,
        total_sales: totals?.total_sales || 0,
        total_revenue_irr: Number(totals?.total_revenue_irr || 0),
      },
      items: items.map((r: any) => ({
        ...r,
        has_cover: Boolean(r.cover_storage_key),
        has_media_file: Boolean(r.media_storage_key),
        has_subtitle: Boolean(r.subtitle_storage_key),
        sales_irr: Number(r.sales_irr || 0),
      })),
    };
  }

  @Post('items')
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: 'media', maxCount: 1 }, { name: 'cover', maxCount: 1 }, { name: 'subtitle', maxCount: 1 }],
      { limits: { fileSize: 42 * 1024 * 1024 } },
    ),
  )
  async create(
    @Body() b: Record<string, any>,
    @UploadedFiles() files: { media?: MulterFile[]; cover?: MulterFile[]; subtitle?: MulterFile[] } = {},
    @Req() req: any,
  ) {
    const itemType = String(b.item_type || '').trim();
    if (!VALID_TYPES.has(itemType)) throw new BadRequestException('نوع محتوا باید صوت (audio)، ویدئو (video) یا کاربرگ (pdf) باشد.');
    const titleFa = cleanText(b.title_fa, 180);
    if (titleFa.length < 3) throw new BadRequestException('عنوان فارسی آموزش الزامی است.');
    const titleEn = cleanText(b.title_en || '', 180);
    const summaryFa = cleanText(b.summary_fa || '', 500, true);
    const summaryEn = cleanText(b.summary_en || '', 500, true);
    const descFa = cleanText(b.description_fa || summaryFa, 4000, true);
    const descEn = cleanText(b.description_en || summaryEn, 4000, true);
    const instructorFa = cleanText(b.instructor_fa || 'دکتر ابوالفضل رحمانی بادی', 140) || 'دکتر ابوالفضل رحمانی بادی';
    const instructorEn = cleanText(b.instructor_en || 'Dr. Abolfazl Rahmani Badi', 140) || 'Dr. Abolfazl Rahmani Badi';
    const durationLabel = cleanText(b.duration_label || '', 40);
    const categories = parseCategories(b.categories);
    const isPaid = b.is_paid === true || b.is_paid === 'true' || b.is_paid === '1';
    const priceIrr = isPaid ? Math.max(10000, Math.min(500_000_000, Math.round(Number(b.price_irr || 0)))) : 0;
    const isFeatured = b.is_featured === true || b.is_featured === 'true' || b.is_featured === '1';
    const status = b.status === 'draft' ? 'draft' : 'published';
    const externalUrl = safeHttpsUrl(b.external_url || '');

    const mediaFile = files?.media?.[0];
    const coverFile = files?.cover?.[0];
    const subFile = files?.subtitle?.[0];
    if (!mediaFile && !externalUrl) {
      throw new BadRequestException('لطفاً فایل آموزشی را بارگذاری کنید یا لینک https ویدئو/فایل میزبانی‌شده را وارد نمایید.');
    }

    const id = randomUUID();
    const slug = slugify(b.slug || `${itemType}-${id.slice(0, 8)}`, itemType);
    const root = mediaRoot();
    await mkdir(root, { recursive: true, mode: 0o700 });

    let mediaKey: string | null = null, mediaMime: string | null = null, mediaSize = 0;
    if (mediaFile?.buffer?.length) {
      const det = detectMediaMime(itemType, mediaFile);
      if (!det) throw new BadRequestException('فرمت فایل بارگذاری‌شده با نوع محتوا سازگار نیست (صوت: MP3/WAV/M4A/OGG · ویدئو: MP4/WebM · کتابخانه: PDF).');
      mediaKey = `${id}-media.${det.ext}`;
      const full = resolve(root, mediaKey);
      if (!full.startsWith(root + sep)) throw new BadRequestException('Invalid storage path');
      await writeFile(full, mediaFile.buffer, { mode: 0o600 });
      await chmod(full, 0o600).catch(() => {});
      mediaMime = det.mime;
      mediaSize = mediaFile.buffer.length;
    }

    let coverKey: string | null = null, coverMime: string | null = null;
    if (coverFile?.buffer?.length) {
      if (coverFile.buffer.length > 5 * 1024 * 1024) throw new BadRequestException('حجم تصویر شاخص باید حداکثر ۵ مگابایت باشد.');
      const cdet = detectImageMime(coverFile.buffer);
      if (!cdet) throw new BadRequestException('تصویر شاخص فقط در قالب JPG، PNG یا WebP مجاز است.');
      coverKey = `${id}-cover.${cdet.ext}`;
      await writeFile(resolve(root, coverKey), coverFile.buffer, { mode: 0o600 });
      coverMime = cdet.mime;
    }

    let subKey: string | null = null;
    if (subFile?.buffer?.length) {
      if (subFile.buffer.length > 2 * 1024 * 1024) throw new BadRequestException('حجم فایل زیرنویس بیش از حد مجاز است.');
      subKey = `${id}-sub.vtt`;
      await writeFile(resolve(root, subKey), normalizeSubtitleToVtt(subFile.buffer), { mode: 0o600 });
    }

    const [created] = await this.db.query(
      `INSERT INTO academy_media_items(
        id,slug,item_type,title_fa,title_en,summary_fa,summary_en,description_fa,description_en,
        instructor_fa,instructor_en,duration_label,categories,is_paid,price_irr,is_featured,status,
        media_storage_key,media_mime,media_size_bytes,external_url,cover_storage_key,cover_mime,subtitle_storage_key,created_by
      ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25) RETURNING *`,
      [
        id, slug, itemType, titleFa, titleEn, summaryFa, summaryEn, descFa, descEn,
        instructorFa, instructorEn, durationLabel, JSON.stringify(categories), isPaid, priceIrr, isFeatured, status,
        mediaKey, mediaMime, mediaSize, externalUrl, coverKey, coverMime, subKey, req.staff?.id || null,
      ],
    );
    return { ok: true, item: created };
  }

  @Patch('items/:id')
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: 'media', maxCount: 1 }, { name: 'cover', maxCount: 1 }, { name: 'subtitle', maxCount: 1 }],
      { limits: { fileSize: 42 * 1024 * 1024 } },
    ),
  )
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: Record<string, any>,
    @UploadedFiles() files: { media?: MulterFile[]; cover?: MulterFile[]; subtitle?: MulterFile[] } = {},
  ) {
    const [cur] = await this.db.query(`SELECT * FROM academy_media_items WHERE id=$1`, [id]);
    if (!cur) throw new NotFoundException();
    const sets: string[] = [];
    const vals: any[] = [id];
    const add = (col: string, val: any, cast = '') => { vals.push(val); sets.push(`${col}=$${vals.length}${cast}`); };

    if (b.title_fa !== undefined) add('title_fa', cleanText(b.title_fa, 180) || cur.title_fa);
    if (b.title_en !== undefined) add('title_en', cleanText(b.title_en, 180));
    if (b.summary_fa !== undefined) add('summary_fa', cleanText(b.summary_fa, 500, true));
    if (b.summary_en !== undefined) add('summary_en', cleanText(b.summary_en, 500, true));
    if (b.description_fa !== undefined) add('description_fa', cleanText(b.description_fa, 4000, true));
    if (b.description_en !== undefined) add('description_en', cleanText(b.description_en, 4000, true));
    if (b.instructor_fa !== undefined) add('instructor_fa', cleanText(b.instructor_fa, 140) || cur.instructor_fa);
    if (b.instructor_en !== undefined) add('instructor_en', cleanText(b.instructor_en, 140));
    if (b.duration_label !== undefined) add('duration_label', cleanText(b.duration_label, 40));
    if (b.categories !== undefined) add('categories', JSON.stringify(parseCategories(b.categories)), '::jsonb');
    if (b.is_paid !== undefined) {
      const ip = b.is_paid === true || b.is_paid === 'true' || b.is_paid === '1';
      add('is_paid', ip);
      if (!ip) add('price_irr', 0);
    }
    if (b.price_irr !== undefined) add('price_irr', Math.max(0, Math.min(500_000_000, Math.round(Number(b.price_irr || 0)))));
    if (b.is_featured !== undefined) add('is_featured', b.is_featured === true || b.is_featured === 'true' || b.is_featured === '1');
    if (b.status !== undefined && (b.status === 'draft' || b.status === 'published')) add('status', b.status);
    if (b.external_url !== undefined) add('external_url', safeHttpsUrl(b.external_url));

    const root = mediaRoot();
    await mkdir(root, { recursive: true, mode: 0o700 });
    const mediaFile = files?.media?.[0];
    if (mediaFile?.buffer?.length) {
      const det = detectMediaMime(cur.item_type, mediaFile);
      if (!det) throw new BadRequestException('فرمت فایل جایگزین معتبر نیست.');
      const key = `${id}-media.${det.ext}`;
      await writeFile(resolve(root, key), mediaFile.buffer, { mode: 0o600 });
      add('media_storage_key', key); add('media_mime', det.mime); add('media_size_bytes', mediaFile.buffer.length);
    }
    const coverFile = files?.cover?.[0];
    if (coverFile?.buffer?.length) {
      const cdet = detectImageMime(coverFile.buffer);
      if (!cdet) throw new BadRequestException('فرمت تصویر شاخص معتبر نیست.');
      const key = `${id}-cover.${cdet.ext}`;
      await writeFile(resolve(root, key), coverFile.buffer, { mode: 0o600 });
      add('cover_storage_key', key); add('cover_mime', cdet.mime);
    }
    const subFile = files?.subtitle?.[0];
    if (subFile?.buffer?.length) {
      const key = `${id}-sub.vtt`;
      await writeFile(resolve(root, key), normalizeSubtitleToVtt(subFile.buffer), { mode: 0o600 });
      add('subtitle_storage_key', key);
    }
    if (!sets.length) throw new BadRequestException('تغییری برای ذخیره ارسال نشده است.');
    sets.push('updated_at=now()');
    const [updated] = await this.db.query(`UPDATE academy_media_items SET ${sets.join(',')} WHERE id=$1 RETURNING *`, vals);
    return { ok: true, item: updated };
  }

  @Delete('items/:id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const [r] = await this.db.query(`DELETE FROM academy_media_items WHERE id=$1 RETURNING media_storage_key,cover_storage_key,subtitle_storage_key`, [id]);
    if (!r) throw new NotFoundException();
    const root = mediaRoot();
    for (const k of [r.media_storage_key, r.cover_storage_key, r.subtitle_storage_key]) {
      if (k) { const full = resolve(root, k); if (full.startsWith(root + sep)) await unlink(full).catch(() => {}); }
    }
    return { ok: true, id };
  }
}
