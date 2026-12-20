import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Header,
  Headers,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { execFile } from 'node:child_process';
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { chmod, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { promisify } from 'node:util';
import { DataSource, MigrationInterface, QueryRunner } from 'typeorm';
import { autoFillObjectPairs, slugifyFromText } from './auto-translate';
import { clearCmsCache } from './cms';
import { ManagerGuard } from './panels';

const execFileAsync = promisify(execFile);

type UploadedPoster = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

const MAX_POSTER_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGES: Record<string, { mime: string; check: (b: Buffer) => boolean }> = {
  '.jpg': { mime: 'image/jpeg', check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  '.jpeg': { mime: 'image/jpeg', check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  '.png': { mime: 'image/png', check: (b) => b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  '.webp': { mime: 'image/webp', check: (b) => b.length >= 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
};

function mediaRoot() {
  const base = resolve(
    process.env.PRIVATE_UPLOAD_DIR ||
      (process.env.NODE_ENV === 'test' ? '/tmp/rahmani-private-uploads' : '../private-uploads'),
  );
  return resolve(base, 'social-media');
}

function stripMarkup(s: unknown, max = 20000): string {
  return String(s ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/javascript\s*:/gi, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}

function detectExtFromBuffer(buf: Buffer, fallbackExt = '.jpg'): string | null {
  for (const [ext, rule] of Object.entries(ALLOWED_IMAGES)) {
    if (rule.check(buf)) return ext === '.jpeg' ? '.jpg' : ext;
  }
  const f = fallbackExt.toLowerCase();
  if (ALLOWED_IMAGES[f] && ALLOWED_IMAGES[f].check(buf)) return f;
  return null;
}

async function savePosterBuffer(buf: Buffer, hintName = 'poster.jpg'): Promise<{ key: string; fullPath: string; mime: string }> {
  if (!buf.length || buf.length > MAX_POSTER_BYTES) {
    throw new BadRequestException('حجم تصویر باید کمتر از ۱۵ مگابایت باشد');
  }
  const ext = detectExtFromBuffer(buf, extname(hintName));
  if (!ext) throw new BadRequestException('فقط تصاویر JPG، PNG و WebP پشتیبانی می‌شوند');
  const dir = mediaRoot();
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await chmod(dir, 0o700).catch(() => {});
  const key = `${randomUUID()}${ext}`;
  const fullPath = resolve(dir, key);
  if (fullPath === dir || !fullPath.startsWith(dir + sep)) throw new BadRequestException('Invalid media path');
  await writeFile(fullPath, buf, { flag: 'wx', mode: 0o600 });
  return { key, fullPath, mime: ALLOWED_IMAGES[ext].mime };
}

async function runLocalOcr(filePath: string): Promise<string> {
  try {
    const { stdout } = await execFileAsync(
      'tesseract',
      [filePath, 'stdout', '-l', 'fas+eng', '--psm', '6'],
      { timeout: 20000, maxBuffer: 2 * 1024 * 1024 },
    );
    return stripMarkup(stdout, 8000);
  } catch {
    return '';
  }
}

async function isTesseractReady(): Promise<boolean> {
  try {
    await execFileAsync('tesseract', ['--version'], { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

function extractTitleAndSummary(
  caption: string,
  ocrText: string,
  aiData?: { title_fa?: string; summary_fa?: string; body_fa?: string; event_date?: string },
) {
  const cleanCaption = stripMarkup(caption, 15000);
  const cleanOcr = stripMarkup(ocrText, 8000);
  const aiTitle = stripMarkup(aiData?.title_fa, 180);
  const aiSummary = stripMarkup(aiData?.summary_fa, 450);
  const aiBody = stripMarkup(aiData?.body_fa, 15000);

  const combinedSource = aiBody || cleanCaption || cleanOcr;
  const lines = combinedSource
    .split('\n')
    .map((l) => l.replace(/^[#*\-•●▪🔹🔸📌📢🗓️✅\s]+/, '').trim())
    .filter((l) => l.length >= 4);

  const rawTitle = aiTitle || lines[0] || 'خبر و رویداد جدید مؤسسه آرامش بادصبا';
  const titleFa = rawTitle.length > 120 ? rawTitle.slice(0, 117).trim() + '…' : rawTitle;

  const summarySource = aiSummary || lines.slice(0, 2).join(' — ') || titleFa;
  const summaryFa = summarySource.length > 260 ? summarySource.slice(0, 257).trim() + '…' : summarySource;

  const bodyParts: string[] = [];
  if (aiBody) {
    bodyParts.push(aiBody);
  } else {
    if (cleanCaption) bodyParts.push(cleanCaption);
    if (cleanOcr && (!cleanCaption || cleanCaption.length < 180)) {
      bodyParts.push(`متن استخراج‌شده از پوستر:\n${cleanOcr}`);
    }
  }
  const bodyFa = bodyParts.join('\n\n') || titleFa;
  return { titleFa, summaryFa, bodyFa, cleanOcr };
}

function stripInstagramNoise(text: string): string {
  return stripMarkup(text, 6000)
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/@[A-Za-z0-9._]+/g, ' ')
    .replace(/#[\w\u0600-\u06FF\u200c]+/g, ' ')
    .replace(/(?:\+98|0098|0)?9[0-9۰-۹]{9}/g, ' ')
    .replace(/\b0[0-9۰-۹]{2,3}[-\s]?[0-9۰-۹]{7,8}\b/g, ' ')
    .replace(/\b[A-Za-z][A-Za-z0-9._]{2,}\.[A-Za-z0-9._]{2,}\b/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    .split('\n')
    .map((l) => l.replace(/^[*\-•●▪🔹🔸📌📢🗓️✅✨🔥👇⬇️🔗\s]+/, '').trim())
    .filter((l) => {
      if (l.length < 4) return false;
      if (/(دایرکت|لایک|سیو|فالو|لینک\s*(?:در|توی)?\s*بیو|کامنت\s*بذار|استوری\s*رو|اشتراک\s*بذار)/i.test(l)) return false;
      const persianChars = (l.match(/[\u0600-\u06FF]/g) || []).length;
      if (persianChars < 3 && l.length < 25) return false;
      return true;
    })
    .join('\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function trimToCleanBoundary(text: string, maxLen: number, preferSentence = true): string {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (s.length <= maxLen) {
    if (preferSentence && s.length > 40 && !/[.؟!…]$/.test(s)) {
      const lastEnd = Math.max(s.lastIndexOf('.'), s.lastIndexOf('؟'), s.lastIndexOf('!'));
      if (lastEnd >= Math.floor(s.length * 0.55)) return s.slice(0, lastEnd + 1).trim();
    }
    return s;
  }
  const cut = s.slice(0, maxLen);
  if (preferSentence) {
    const lastEnd = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('؟'), cut.lastIndexOf('!'));
    if (lastEnd >= Math.floor(maxLen * 0.45)) return cut.slice(0, lastEnd + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

export async function rewriteInstagramPostWithLocalAi(
  ocrText: string,
  captionRaw: string,
  titleOverride = '',
): Promise<{ titleFa: string; summaryFa: string; bodyFa: string; cleanOcr: string; aiUsed: boolean }> {
  const cleanOcr = stripInstagramNoise(ocrText);
  const cleanTopic = stripInstagramNoise(captionRaw);
  const sourceMaterial = [
    cleanOcr ? `نکات تصویر:\n${cleanOcr.slice(0, 420)}` : '',
    cleanTopic ? `موضوع پست (عیناً کپی نکن):\n${cleanTopic.slice(0, 600)}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const localUrl = (process.env.LOCAL_AI_URL || 'http://ollama:11434').trim().replace(/\/+$/, '');
  const localModel = (process.env.LOCAL_AI_MODEL || 'qwen2.5:1.5b').trim();
  const keepAlive = (process.env.OLLAMA_KEEP_ALIVE || '2m').trim();

  if (localUrl && localModel && sourceMaterial) {
    const sys = `تو سردبیر مجله علمی کلینیک روانشناسی آرامش بادصبا هستی.
بر اساس موضوع زیر، یک یادداشت کوتاه، کامل و خواندنی به فارسی رسمی بنویس. کپشن اینستاگرام را کپی نکن و هیچ ایموجی، هشتگ، آیدی یا شماره تماس نیاور.
پاسخ را دقیقاً با همین ۶ برچسب و جملات کامل و کوتاه بنویس:
عنوان: <یک عنوان رسمی فارسی، حداکثر ۱۰ کلمه>
چکیده: <یک جمله کامل و روان، حداکثر ۲۲ کلمه>
تیتر۱: <تیتر کوتاه، حداکثر ۶ کلمه>
متن۱: <۲ تا ۳ جمله کامل و علمی درباره موضوع>
تیتر۲: <تیتر کوتاه، حداکثر ۶ کلمه>
متن۲: <۲ تا ۳ جمله کامل و کاربردی برای مخاطب>`;

    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 160000);
    try {
      const r = await fetch(`${localUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: localModel,
          stream: false,
          keep_alive: keepAlive,
          options: {
            temperature: 0.3,
            num_ctx: 1536,
            num_predict: 650,
          },
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: sourceMaterial },
          ],
        }),
        signal: ac.signal,
      });
      if (r.ok) {
        const d: any = await r.json().catch(() => null);
        const raw = String(d?.message?.content || '')
          .replace(/[\u4E00-\u9FFF\u3400-\u4DBF]/g, '')
          .replace(/\*\*/g, '')
          .replace(/^#+\s*/gm, '')
          .trim();

        const pick = (re: RegExp) => {
          const m = raw.match(re);
          return m ? stripInstagramNoise(m[1]).replace(/\n+/g, ' ').trim() : '';
        };

        const parsedTitle = pick(/عنوان\s*[:：]\s*([^\n]+)/);
        const parsedSummary = pick(/چکیده\s*[:：]\s*([\s\S]*?)(?=\n\s*(?:تیتر\s*[۱1]|متن\s*[۱1])|$)/);
        const h1 = pick(/تیتر\s*[۱1]\s*[:：]\s*([^\n]+)/) || 'نگاه تخصصی به موضوع';
        const b1 = trimToCleanBoundary(
          pick(/متن\s*[۱1]\s*[:：]\s*([\s\S]*?)(?=\n\s*(?:تیتر\s*[۲2]|متن\s*[۲2])|$)/),
          1400,
          true,
        );
        const h2 = pick(/تیتر\s*[۲2]\s*[:：]\s*([^\n]+)/) || 'راهکار و پیشنهاد کاربردی';
        const b2 = trimToCleanBoundary(
          pick(/متن\s*[۲2]\s*[:：]\s*([\s\S]*?)$/),
          1400,
          true,
        );

        const sections: string[] = [];
        if (b1.length >= 35) sections.push(`${trimToCleanBoundary(h1, 90, false)}\n${b1}`);
        if (b2.length >= 35) sections.push(`${trimToCleanBoundary(h2, 90, false)}\n${b2}`);

        let aiBody = sections.join('\n\n');
        let aiTitle = trimToCleanBoundary(stripInstagramNoise(titleOverride || parsedTitle), 115, false);
        let aiSummary = trimToCleanBoundary(parsedSummary || b1, 240, true);

        if (aiBody.length < 90 && raw.length >= 110) {
          const cleanRaw = stripInstagramNoise(
            raw.replace(/^(?:عنوان|چکیده|تیتر\s*[۱1۲2]|متن\s*[۱1۲2])\s*[:：]\s*/gm, ''),
          );
          const paras = cleanRaw
            .split(/\n{2,}|\n/)
            .map((x) => trimToCleanBoundary(x, 1200, true))
            .filter((x) => x.length >= 25);
          if (paras.length >= 2) {
            if (!aiTitle) aiTitle = trimToCleanBoundary(paras[0], 110, false);
            if (!aiSummary) aiSummary = trimToCleanBoundary(paras[1], 240, true);
            aiBody = `نکات کلیدی یادداشت\n${paras.slice(1).join('\n\n')}`;
          }
        }

        if (aiTitle.length >= 6 && aiBody.length >= 90) {
          return {
            titleFa: aiTitle,
            summaryFa: aiSummary.length >= 18 ? aiSummary : trimToCleanBoundary(aiBody, 220, true),
            bodyFa: aiBody,
            cleanOcr,
            aiUsed: true,
          };
        }
      }
    } catch (err: any) {
      console.warn('[social-sync] local AI instagram rewrite failed:', err?.message || err);
    } finally {
      clearTimeout(timer);
    }
  }

  const fallbackBase = cleanOcr || cleanTopic || 'یادداشت آموزشی جدید مؤسسه آرامش بادصبا';
  const lines = fallbackBase.split('\n').filter((l) => (l.match(/[\u0600-\u06FF]/g) || []).length >= 5);
  const titleFa = trimToCleanBoundary(stripInstagramNoise(titleOverride) || lines[0] || 'یادداشت آموزشی مؤسسه آرامش بادصبا', 115, false);
  const summaryFa = trimToCleanBoundary(lines.slice(0, 2).join(' — ') || titleFa, 230, true);
  const bodyFa =
    cleanOcr.length >= 40
      ? `نکات کلیدی مطلب\n${cleanOcr}`
      : `مرور موضوع\n${fallbackBase}`;
  return { titleFa, summaryFa, bodyFa, cleanOcr, aiUsed: false };
}

function verifySecret(provided: string | undefined): boolean {
  const expected = (process.env.SOCIAL_SYNC_SECRET || '').trim();
  if (!expected || !provided) return false;
  const a = Buffer.from(provided.trim());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export class SocialSync1795046400056 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`
      CREATE TABLE IF NOT EXISTS social_ingest_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        platform text NOT NULL CHECK (platform IN ('telegram','instagram','poster')),
        external_id text NOT NULL,
        source_url text NOT NULL DEFAULT '',
        caption_raw text NOT NULL DEFAULT '',
        ocr_text text NOT NULL DEFAULT '',
        image_key text NOT NULL DEFAULT '',
        cms_entry_id uuid REFERENCES cms_entries(id) ON DELETE SET NULL,
        status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','draft','skipped','error')),
        ai_used boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (platform, external_id)
      )
    `);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_social_ingest_created ON social_ingest_logs(created_at DESC)`);
    await q.query(`
      INSERT INTO site_settings(key, value) VALUES
        ('telegram', 'https://t.me/moshaveranirandrrahmani'),
        ('instagram', 'https://instagram.com/dr.rahmani.psychologist')
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `);
  }

  async down(q: QueryRunner) {
    await q.query('DROP TABLE IF EXISTS social_ingest_logs');
  }
}

@Controller('api/v1/social')
export class SocialSyncPublicController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Get('media/:filename')
  async serveMedia(@Param('filename') filename: string, @Res() res: Response) {
    if (!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/i.test(filename)) {
      throw new NotFoundException();
    }
    const dir = mediaRoot();
    const fullPath = resolve(dir, filename);
    if (fullPath === dir || !fullPath.startsWith(dir + sep)) throw new NotFoundException();
    let data: Buffer;
    try {
      data = await readFile(fullPath);
    } catch {
      throw new NotFoundException();
    }
    const ext = extname(filename).toLowerCase();
    res.setHeader('Content-Type', ALLOWED_IMAGES[ext]?.mime || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(data);
  }

  @Post('webhook/telegram')
  @Header('Cache-Control', 'no-store')
  async telegramWebhook(
    @Headers('x-social-sync-secret') secretHeader: string | undefined,
    @Body() body: Record<string, any>,
  ) {
    if (!verifySecret(secretHeader)) {
      throw new ForbiddenException('Invalid social sync secret');
    }

    const post = body?.channel_post || body?.edited_channel_post || body?.post || body;
    const messageId = post?.message_id ?? body?.message_id;
    const chat = post?.chat || {};
    const chatId = chat?.id ?? body?.chat_id ?? 'moshaveranirandrrahmani';
    const username = String(chat?.username || body?.channel_username || 'moshaveranirandrrahmani').replace(/^@/, '');
    const externalId = `tg:${chatId}:${messageId || randomBytes(4).toString('hex')}`;
    const sourceUrl = messageId ? `https://t.me/${username}/${messageId}` : `https://t.me/${username}`;

    const captionRaw = stripMarkup(post?.caption ?? post?.text ?? body?.caption ?? body?.text ?? '', 15000);
    const aiExtracted = body?.ai_extracted && typeof body.ai_extracted === 'object' ? body.ai_extracted : undefined;
    const publishStatus = body?.status === 'draft' ? 'draft' : 'published';

    const [existing] = await this.db.query(
      `SELECT id, cms_entry_id FROM social_ingest_logs WHERE platform = 'telegram' AND external_id = $1`,
      [externalId],
    );
    if (existing) {
      return { ok: true, duplicate: true, cms_entry_id: existing.cms_entry_id };
    }

    let imageKey = '';
    let ocrText = '';
    const imgB64 = typeof body?.image_base64 === 'string' ? body.image_base64.trim() : '';
    if (imgB64) {
      const cleanedB64 = imgB64.replace(/^data:image\/[a-z+]+;base64,/i, '');
      const buf = Buffer.from(cleanedB64, 'base64');
      if (buf.length > 0 && buf.length <= MAX_POSTER_BYTES) {
        const saved = await savePosterBuffer(buf, String(body?.image_name || 'telegram.jpg'));
        imageKey = saved.key;
        if (!aiExtracted?.body_fa) {
          ocrText = await runLocalOcr(saved.fullPath);
        }
      }
    }

    if (!captionRaw && !ocrText && !aiExtracted?.title_fa && !imageKey) {
      return { ok: true, skipped: true, reason: 'empty_post' };
    }

    const { titleFa, summaryFa, bodyFa, cleanOcr } = extractTitleAndSummary(captionRaw, ocrText, aiExtracted);
    const pair = await autoFillObjectPairs(
      {
        title_fa: titleFa,
        title_en: stripMarkup(aiExtracted?.title_en, 200),
        summary_fa: summaryFa,
        summary_en: stripMarkup(aiExtracted?.summary_en, 1800),
        body_fa: bodyFa,
        body_en: stripMarkup(aiExtracted?.body_en, 45000),
      },
      [
        ['title_fa', 'title_en', 200],
        ['summary_fa', 'summary_en', 1800],
        ['body_fa', 'body_en', 45000],
      ],
      false,
    );

    const slug = `${slugifyFromText(pair.title_en || pair.title_fa, 'news')}-${randomBytes(3).toString('hex')}`;
    const cmsId = randomUUID();
    const meta: Record<string, unknown> = {
      category: 2,
      source_platform: 'telegram',
      source_handle: `@${username}`,
      source_url: sourceUrl,
      synced_at: new Date().toISOString(),
    };
    if (imageKey) meta.image = `/api/v1/social/media/${imageKey}`;
    if (cleanOcr) meta.ocr_text = cleanOcr.slice(0, 3000);
    if (aiExtracted?.event_date) meta.event_date = stripMarkup(aiExtracted.event_date, 80);

    await this.db.query(
      `INSERT INTO cms_entries(
        id, kind, slug, status, sort_order, category,
        title_fa, title_en, summary_fa, summary_en, body_fa, body_en, metadata_json
      ) VALUES($1,'article',$2,$3,-10,'2',$4,$5,$6,$7,$8,$9,$10::jsonb)`,
      [
        cmsId,
        slug,
        publishStatus,
        pair.title_fa || titleFa,
        pair.title_en || pair.title_fa || titleFa,
        pair.summary_fa || summaryFa,
        pair.summary_en || pair.summary_fa || summaryFa,
        pair.body_fa || bodyFa,
        pair.body_en || pair.body_fa || bodyFa,
        JSON.stringify(meta),
      ],
    );
    clearCmsCache();

    await this.db.query(
      `INSERT INTO social_ingest_logs(
        platform, external_id, source_url, caption_raw, ocr_text, image_key, cms_entry_id, status, ai_used
      ) VALUES('telegram',$1,$2,$3,$4,$5,$6,$7,$8)`,
      [externalId, sourceUrl, captionRaw, cleanOcr, imageKey, cmsId, publishStatus, Boolean(aiExtracted)],
    );

    return { ok: true, cms_entry_id: cmsId, slug, image: meta.image || null, ocr_length: cleanOcr.length };
  }

  @Post('webhook/instagram')
  @Header('Cache-Control', 'no-store')
  async instagramWebhook(
    @Headers('x-social-sync-secret') secretHeader: string | undefined,
    @Body() body: Record<string, any>,
  ) {
    if (!verifySecret(secretHeader)) {
      throw new ForbiddenException('Invalid social sync secret');
    }

    const mediaId = String(body?.external_id || body?.id || '').trim();
    const externalId = mediaId ? `ig:${mediaId}` : `ig:${randomBytes(6).toString('hex')}`;
    const handle = String(body?.username || 'dr.rahmani.psychologist').replace(/^@/, '');
    const sourceUrl = stripMarkup(
      body?.permalink || body?.source_url || `https://instagram.com/${handle}`,
      400,
    );
    const captionRaw = stripMarkup(body?.caption ?? body?.text ?? '', 15000);
    const aiExtracted =
      body?.ai_extracted && typeof body.ai_extracted === 'object' ? body.ai_extracted : undefined;
    const publishStatus = body?.status === 'draft' ? 'draft' : 'published';

    const [existing] = await this.db.query(
      `SELECT id, cms_entry_id FROM social_ingest_logs WHERE platform = 'instagram' AND external_id = $1`,
      [externalId],
    );
    if (existing) {
      return { ok: true, duplicate: true, cms_entry_id: existing.cms_entry_id };
    }

    let imageKey = '';
    let ocrText = '';
    const imgB64 = typeof body?.image_base64 === 'string' ? body.image_base64.trim() : '';
    if (imgB64) {
      const cleanedB64 = imgB64.replace(/^data:image\/[a-z+]+;base64,/i, '');
      const buf = Buffer.from(cleanedB64, 'base64');
      if (buf.length > 0 && buf.length <= MAX_POSTER_BYTES) {
        const saved = await savePosterBuffer(buf, String(body?.image_name || 'instagram.jpg'));
        imageKey = saved.key;
        if (!aiExtracted?.body_fa) {
          ocrText = await runLocalOcr(saved.fullPath);
        }
      }
    }

    if (!captionRaw && !ocrText && !aiExtracted?.title_fa && !imageKey) {
      return { ok: true, skipped: true, reason: 'empty_post' };
    }

    const igArticle = await rewriteInstagramPostWithLocalAi(
      ocrText,
      captionRaw,
      stripMarkup(aiExtracted?.title_fa, 180),
    );
    const { titleFa, summaryFa, bodyFa, cleanOcr } = igArticle;
    const pair = await autoFillObjectPairs(
      {
        title_fa: titleFa,
        title_en: stripMarkup(aiExtracted?.title_en, 200),
        summary_fa: summaryFa,
        summary_en: stripMarkup(aiExtracted?.summary_en, 1800),
        body_fa: bodyFa,
        body_en: stripMarkup(aiExtracted?.body_en, 45000),
      },
      [
        ['title_fa', 'title_en', 200],
        ['summary_fa', 'summary_en', 1800],
        ['body_fa', 'body_en', 45000],
      ],
      false,
    );

    const slug = `${slugifyFromText(pair.title_en || pair.title_fa, 'insta')}-${randomBytes(3).toString('hex')}`;
    const cmsId = randomUUID();
    const meta: Record<string, unknown> = {
      category: 2,
      source_platform: 'instagram',
      source_handle: `@${handle}`,
      source_url: sourceUrl,
      synced_at: new Date().toISOString(),
    };
    if (imageKey) meta.image = `/api/v1/social/media/${imageKey}`;
    if (cleanOcr) meta.ocr_text = cleanOcr.slice(0, 3000);
    if (igArticle.aiUsed) meta.ai_rewritten = true;
    if (aiExtracted?.event_date) meta.event_date = stripMarkup(aiExtracted.event_date, 80);

    await this.db.query(
      `INSERT INTO cms_entries(
        id, kind, slug, status, sort_order, category,
        title_fa, title_en, summary_fa, summary_en, body_fa, body_en, metadata_json
      ) VALUES($1,'article',$2,$3,-10,'2',$4,$5,$6,$7,$8,$9,$10::jsonb)`,
      [
        cmsId,
        slug,
        publishStatus,
        pair.title_fa || titleFa,
        pair.title_en || pair.title_fa || titleFa,
        pair.summary_fa || summaryFa,
        pair.summary_en || pair.summary_fa || summaryFa,
        pair.body_fa || bodyFa,
        pair.body_en || pair.body_fa || bodyFa,
        JSON.stringify(meta),
      ],
    );
    clearCmsCache();

    await this.db.query(
      `INSERT INTO social_ingest_logs(
        platform, external_id, source_url, caption_raw, ocr_text, image_key, cms_entry_id, status, ai_used
      ) VALUES('instagram',$1,$2,$3,$4,$5,$6,$7,$8)`,
      [externalId, sourceUrl, captionRaw, cleanOcr, imageKey, cmsId, publishStatus, igArticle.aiUsed || Boolean(aiExtracted)],
    );

    return { ok: true, cms_entry_id: cmsId, slug, image: meta.image || null, ocr_length: cleanOcr.length };
  }

}

@Controller('api/v1/manager/social-sync')
@UseGuards(ManagerGuard)
export class SocialSyncManagerController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Get('logs')
  @Header('Cache-Control', 'no-store')
  async statusAndLogs() {
    const logs = await this.db.query(`
      SELECT
        l.id, l.platform, l.external_id, l.source_url, l.caption_raw, l.ocr_text,
        l.image_key, l.cms_entry_id, l.status, l.ai_used, l.created_at,
        c.slug AS cms_slug, c.title_fa AS cms_title_fa, c.status AS cms_status
      FROM social_ingest_logs l
      LEFT JOIN cms_entries c ON c.id = l.cms_entry_id
      ORDER BY l.created_at DESC
      LIMIT 50
    `);
    const ocrReady = await isTesseractReady();
    return {
      ocr_ready: ocrReady,
      webhook_secret_set: Boolean((process.env.SOCIAL_SYNC_SECRET || '').trim()),
      telegram_channel: 'https://t.me/moshaveranirandrrahmani',
      instagram_page: 'https://instagram.com/dr.rahmani.psychologist',
      webhook_endpoint: '/api/v1/social/webhook/telegram',
      items: logs,
    };
  }

  @Post('poster')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_POSTER_BYTES } }))
  async importPoster(
    @UploadedFile() file: UploadedPoster | undefined,
    @Body() b: Record<string, unknown>,
  ) {
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('لطفاً تصویر پوستر را انتخاب کنید');
    }
    const platform = b?.platform === 'telegram' ? 'telegram' : b?.platform === 'instagram' ? 'instagram' : 'poster';
    const captionRaw = stripMarkup(b?.caption, 15000);
    const titleOverride = stripMarkup(b?.title_fa, 180);
    const sourceUrl = stripMarkup(
      b?.source_url ||
        (platform === 'instagram'
          ? 'https://instagram.com/dr.rahmani.psychologist'
          : platform === 'telegram'
            ? 'https://t.me/moshaveranirandrrahmani'
            : ''),
      300,
    );
    const status = b?.status === 'draft' ? 'draft' : 'published';

    const saved = await savePosterBuffer(file.buffer, file.originalname || 'poster.jpg');
    const ocrText = await runLocalOcr(saved.fullPath);

    const extracted =
      platform === 'instagram'
        ? await rewriteInstagramPostWithLocalAi(ocrText, captionRaw, titleOverride)
        : { ...extractTitleAndSummary(captionRaw, ocrText, titleOverride ? { title_fa: titleOverride } : undefined), aiUsed: false };
    const pair = await autoFillObjectPairs(
      {
        title_fa: extracted.titleFa,
        title_en: '',
        summary_fa: extracted.summaryFa,
        summary_en: '',
        body_fa: extracted.bodyFa,
        body_en: '',
      },
      [
        ['title_fa', 'title_en', 200],
        ['summary_fa', 'summary_en', 1800],
        ['body_fa', 'body_en', 45000],
      ],
      false,
    );

    const slug = `${slugifyFromText(pair.title_en || pair.title_fa, 'event')}-${randomBytes(3).toString('hex')}`;
    const cmsId = randomUUID();
    const meta: Record<string, unknown> = {
      category: 2,
      image: `/api/v1/social/media/${saved.key}`,
      source_platform: platform,
      source_handle: platform === 'instagram' ? '@dr.rahmani.psychologist' : '@moshaveranirandrrahmani',
      source_url: sourceUrl,
      ocr_text: extracted.cleanOcr.slice(0, 3000),
      synced_at: new Date().toISOString(),
    };

    await this.db.query(
      `INSERT INTO cms_entries(
        id, kind, slug, status, sort_order, category,
        title_fa, title_en, summary_fa, summary_en, body_fa, body_en, metadata_json
      ) VALUES($1,'article',$2,$3,-10,'2',$4,$5,$6,$7,$8,$9,$10::jsonb)`,
      [
        cmsId,
        slug,
        status,
        pair.title_fa || extracted.titleFa,
        pair.title_en || pair.title_fa || extracted.titleFa,
        pair.summary_fa || extracted.summaryFa,
        pair.summary_en || pair.summary_fa || extracted.summaryFa,
        pair.body_fa || extracted.bodyFa,
        pair.body_en || pair.body_fa || extracted.bodyFa,
        JSON.stringify(meta),
      ],
    );
    clearCmsCache();

    const extId = `${platform}:${randomUUID()}`;
    await this.db.query(
      `INSERT INTO social_ingest_logs(
        platform, external_id, source_url, caption_raw, ocr_text, image_key, cms_entry_id, status, ai_used
      ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [platform, extId, sourceUrl, captionRaw, extracted.cleanOcr, saved.key, cmsId, status, Boolean(extracted.aiUsed)],
    );

    return {
      ok: true,
      cms_entry_id: cmsId,
      slug,
      title_fa: pair.title_fa || extracted.titleFa,
      ocr_text: extracted.cleanOcr,
      image: meta.image,
    };
  }

  @Delete('logs/:id')
  async removeLog(@Param('id', ParseUUIDPipe) id: string) {
    const rows = await this.db.query(`DELETE FROM social_ingest_logs WHERE id = $1 RETURNING image_key`, [id]);
    if (!rows.length) throw new NotFoundException();
    return { deleted: true };
  }
}
