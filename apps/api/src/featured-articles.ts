import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { execFile } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { DataSource } from 'typeorm';
import { slugifyFromText } from './auto-translate';
import { clearCmsCache } from './cms';
import { ManagerGuard } from './panels';

const execFileAsync = promisify(execFile);

type UploadedPdf = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

type TranslatorJob = {
  id: string;
  createdAt: number;
  sourceType: 'url' | 'pdf';
  sourceUrl: string;
  originalTitle: string;
  authorNote: string;
  parts: string[];
  done: Record<number, string>;
};

const jobs = new Map<string, TranslatorJob>();
const JOB_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const TRANSLATOR_SETTING_KEY = 'article_translator_config';

const ACADEMIC_PSYCH_SYSTEM_PROMPT = `Translate the following text into fluent, natural, academic Persian for a specialist psychology institute website (مؤسسه روان‌شناسی آرامش بادصبا).
Rules:
1. Keep the exact structure: if a line starts with "## ", keep "## " at the start of the translated heading.
2. Do NOT use any HTML tags (no <p>, <h2>, <b>, etc.). Output clean plain text with "## " only for section headings and blank lines between paragraphs.
3. Put the original English technical term in parentheses at first occurrence of specialized psychology terms.
4. Keep numbers, statistics, years, and author citations accurate and unchanged.
5. Do NOT summarize, omit paragraphs, or add commentary. Output ONLY the translated Persian text.`;

function pruneJobs() {
  const now = Date.now();
  for (const [k, v] of jobs.entries()) {
    if (now - v.createdAt > JOB_TTL_MS) jobs.delete(k);
  }
}

function stripMarkup(s: string): string {
  return String(s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const c = Number(n);
      return Number.isFinite(c) && c > 0 && c < 0x10ffff ? String.fromCodePoint(c) : ' ';
    })
    .replace(/[ \t\r]+/g, ' ')
    .trim();
}

function isPrivateIp(ip: string): boolean {
  const s = ip.toLowerCase();
  if (s === '::1' || s === '::' || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80:')) return true;
  if (s.startsWith('::ffff:')) return isPrivateIp(s.slice(7));
  const m = s.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

async function assertSafePublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new BadRequestException('نشانی لینک مقاله معتبر نیست.');
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new BadRequestException('فقط لینک‌های http و https پشتیبانی می‌شوند.');
  }
  const host = u.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    isPrivateIp(host)
  ) {
    throw new BadRequestException('دسترسی به نشانی‌های داخلی مجاز نیست.');
  }
  try {
    const addrs = await lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) {
      throw new BadRequestException('نشانی واردشده به شبکهٔ داخلی اشاره می‌کند و مجاز نیست.');
    }
  } catch (e: any) {
    if (e instanceof BadRequestException) throw e;
    throw new BadRequestException('امکان دسترسی به دامنهٔ این لینک وجود ندارد.');
  }
  return u;
}

function extractBlocksFromHtml(html: string): { title: string; blocks: string[] } {
  const titleMatch =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) ||
    html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = stripMarkup(titleMatch?.[1] || '').slice(0, 220);

  let scope = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<(?:nav|footer|aside|header|form|svg|iframe)\b[^>]*>[\s\S]*?<\/(?:nav|footer|aside|header|form|svg|iframe)>/gi, ' ');

  const articleMatch = scope.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = !articleMatch ? scope.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) : null;
  if (articleMatch && articleMatch[1].length > 500) scope = articleMatch[1];
  else if (mainMatch && mainMatch[1].length > 500) scope = mainMatch[1];

  const blocks: string[] = [];
  const seen = new Set<string>();
  const blockRe = /<(h2|h3|h4|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(scope)) !== null) {
    const tag = m[1].toLowerCase();
    const txt = stripMarkup(m[2]);
    if (!txt) continue;
    if ((tag === 'p' || tag === 'li') && txt.length < 28) continue;
    if (/^(cookie|accept all|subscribe|sign in|log in|share this|advertisement|privacy policy)/i.test(txt)) continue;
    const sig = txt.slice(0, 100).toLowerCase();
    if (seen.has(sig)) continue;
    seen.add(sig);
    if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
      blocks.push(`## ${txt.slice(0, 180)}`);
    } else {
      blocks.push(txt);
    }
  }
  return { title, blocks };
}

function extractBlocksFromPlainText(rawText: string, fallbackTitle: string): { title: string; blocks: string[] } {
  const normalized = String(rawText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\f/g, '\n\n')
    .replace(/-\n([a-z])/g, '$1');

  const rawParas = normalized
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').replace(/\s{2,}/g, ' ').trim())
    .filter((p) => p.length >= 15);

  let title = fallbackTitle;
  const blocks: string[] = [];
  for (let i = 0; i < rawParas.length; i++) {
    const p = rawParas[i];
    if (i === 0 && p.length >= 10 && p.length <= 200 && !/[.?!]$/.test(p)) {
      title = p;
      continue;
    }
    if (p.length <= 100 && !/[.,;:?!]$/.test(p) && /^[A-Z0-9\u0600-\u06FF]/.test(p) && p.split(' ').length <= 14) {
      blocks.push(`## ${p}`);
    } else {
      blocks.push(p);
    }
  }
  return { title: title.slice(0, 220), blocks };
}

function chunkBlocks(blocks: string[], maxChars = 3200, maxChunks = 24): string[] {
  const parts: string[] = [];
  let buf = '';
  for (const b of blocks) {
    const piece = b + '\n\n';
    if (buf && buf.length + piece.length > maxChars) {
      parts.push(buf.trim());
      buf = '';
      if (parts.length >= maxChunks) break;
    }
    if (piece.length > maxChars) {
      for (let i = 0; i < b.length && parts.length < maxChunks; i += maxChars) {
        parts.push(b.slice(i, i + maxChars).trim());
      }
      continue;
    }
    buf += piece;
  }
  if (buf.trim() && parts.length < maxChunks) parts.push(buf.trim());
  return parts;
}

async function extractPdfTextWithPoppler(pdfBuf: Buffer): Promise<string> {
  if (pdfBuf.length < 8 || pdfBuf.subarray(0, 4).toString('ascii') !== '%PDF') {
    throw new BadRequestException('فایل ارسال‌شده PDF معتبر نیست.');
  }
  const dir = await mkdtemp(join(tmpdir(), 'saba-pdf-'));
  const pdfPath = join(dir, 'article.pdf');
  try {
    await writeFile(pdfPath, pdfBuf);
    const { stdout } = await execFileAsync('pdftotext', ['-enc', 'UTF-8', '-nopgbrk', pdfPath, '-'], {
      timeout: 30000,
      maxBuffer: 15 * 1024 * 1024,
    });
    return String(stdout || '').trim();
  } catch (e: any) {
    throw new BadRequestException(`استخراج متن از PDF ناموفق بود (${String(e?.message || '').slice(0, 80)}).`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

@Controller('api/v1/manager/featured-articles')
@UseGuards(ManagerGuard)
export class FeaturedArticlesController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  private async getTranslatorConfig(): Promise<{ url: string; model: string; key: string }> {
    try {
      const [row] = await this.db.query(`SELECT value FROM site_settings WHERE key=$1`, [TRANSLATOR_SETTING_KEY]);
      if (row?.value) {
        const parsed = JSON.parse(row.value);
        return {
          url: String(parsed?.url || '').trim(),
          model: String(parsed?.model || '').trim(),
          key: String(parsed?.key || '').trim(),
        };
      }
    } catch {}
    return { url: '', model: '', key: '' };
  }

  private async translateChunk(text: string, isTitle = false): Promise<string> {
    const cleanInput = String(text || '').trim();
    if (!cleanInput) return '';
    const sysPrompt = isTitle
      ? 'Translate this academic psychology article title into natural, concise Persian. Output ONLY the Persian title without quotes, HTML tags, or explanations.'
      : ACADEMIC_PSYCH_SYSTEM_PROMPT;

    // 1. Custom OpenAI-compatible API if explicitly configured by manager (like abs-translator.php)
    const cfg = await this.getTranslatorConfig();
    if (cfg.url && cfg.model && cfg.key) {
      const r = await fetch(cfg.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.key}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: cleanInput },
          ],
        }),
        signal: AbortSignal.timeout(120000),
      });
      const j: any = await r.json().catch(() => null);
      const out = String(j?.choices?.[0]?.message?.content || '').trim();
      if (!r.ok || !out) {
        throw new BadRequestException(`سرویس ترجمهٔ سفارشی پاسخ معتبر نداد (کد ${r.status}).`);
      }
      return this.sanitizeTranslatedOutput(out);
    }

    // 2. Built-in Gemini Cloudflare Worker Proxy (AI_PROXY_URL) — best quality & zero extra setup
    const proxyUrl = (process.env.AI_PROXY_URL || '').trim();
    const secret = (process.env.SOCIAL_SYNC_SECRET || '').trim();
    if (proxyUrl && secret) {
      try {
        const r = await fetch(proxyUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-social-sync-secret': secret,
          },
          body: JSON.stringify({
            system: sysPrompt,
            prompt: cleanInput,
            expect_json: false,
          }),
          signal: AbortSignal.timeout(75000),
        });
        if (r.ok) {
          const d: any = await r.json().catch(() => null);
          const out = String(d?.text || '').trim();
          if (out) return this.sanitizeTranslatedOutput(out);
        }
      } catch (err: any) {
        console.warn('[featured-articles] AI_PROXY_URL failed, falling back to local:', err?.message || err);
      }
    }

    // 3. Local Ollama fallback
    const localUrl = (process.env.LOCAL_AI_URL || 'http://ollama:11434').trim().replace(/\/+$/, '');
    const localModel = (process.env.LOCAL_AI_MODEL || 'qwen2.5:1.5b').trim();
    if (localUrl && localModel) {
      try {
        const r = await fetch(`${localUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: localModel,
            stream: false,
            options: { temperature: 0.2, num_ctx: 6144, num_predict: isTitle ? 120 : 2200 },
            messages: [
              { role: 'system', content: sysPrompt },
              { role: 'user', content: cleanInput },
            ],
          }),
          signal: AbortSignal.timeout(120000),
        });
        if (r.ok) {
          const d: any = await r.json().catch(() => null);
          const out = String(d?.message?.content || '').trim();
          if (out) return this.sanitizeTranslatedOutput(out);
        }
      } catch (err: any) {
        console.warn('[featured-articles] Ollama fallback failed:', err?.message || err);
      }
    }

    throw new BadRequestException('سرویس ترجمه در دسترس نیست. اتصال هوش مصنوعی یا تنظیمات سرویس ترجمه را بررسی کنید.');
  }

  private sanitizeTranslatedOutput(raw: string): string {
    return raw
      .replace(/^```(?:markdown|text|html)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, '\n\n## $1\n\n')
      .replace(/<\/(?:p|div|li|blockquote)>/gi, '\n\n')
      .replace(/<[^>]*>/g, '')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  @Get('settings')
  @Header('Cache-Control', 'no-store')
  async getSettings() {
    const cfg = await this.getTranslatorConfig();
    return {
      url: cfg.url,
      model: cfg.model,
      has_key: Boolean(cfg.key),
      builtin_ai_ready: Boolean((process.env.AI_PROXY_URL && process.env.SOCIAL_SYNC_SECRET) || process.env.LOCAL_AI_URL),
    };
  }

  @Post('settings')
  @Header('Cache-Control', 'no-store')
  async saveSettings(@Body() b: Record<string, unknown>) {
    const prev = await this.getTranslatorConfig();
    const url = String(b.url ?? '').trim().slice(0, 400);
    const model = String(b.model ?? '').trim().slice(0, 120);
    const clearKey = b.clear_key === true;
    const keyInput = String(b.key ?? '').trim().slice(0, 400);
    const key = clearKey ? '' : keyInput || prev.key;
    if (url && !/^https?:\/\//i.test(url)) {
      throw new BadRequestException('آدرس API باید با https:// شروع شود.');
    }
    const payload = JSON.stringify({ url, model, key });
    await this.db.query(
      `INSERT INTO site_settings(key, value) VALUES($1, $2)
       ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value`,
      [TRANSLATOR_SETTING_KEY, payload],
    );
    return { ok: true, url, model, has_key: Boolean(key) };
  }

  @Get('list')
  @Header('Cache-Control', 'no-store')
  async listFeatured() {
    const rows = await this.db.query(
      `SELECT id, slug, status, category, title_fa, title_en, summary_fa, metadata_json, created_at, updated_at
       FROM cms_entries
       WHERE kind='article' AND (category='3' OR (metadata_json->>'featured_top')='true')
       ORDER BY created_at DESC LIMIT 80`,
    );
    return { items: rows };
  }

  @Post('prepare-url')
  @Header('Cache-Control', 'no-store')
  async prepareFromUrl(@Body() b: Record<string, unknown>) {
    pruneJobs();
    const rawUrl = String(b.url || '').trim();
    const safeUrl = await assertSafePublicUrl(rawUrl);

    const r = await fetch(safeUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ArameshBadsabaAcademicReader/1.0; +https://saba-aramesh.ir)',
        Accept: 'text/html,application/pdf,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(35000),
    });
    if (!r.ok) {
      throw new BadRequestException(`دریافت مقاله از این لینک ناموفق بود (کد HTTP ${r.status}).`);
    }

    const ct = String(r.headers.get('content-type') || '').toLowerCase();
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_PDF_BYTES) {
      throw new BadRequestException('حجم فایل یا صفحه بیش از ۲۰ مگابایت است.');
    }

    let title = '';
    let blocks: string[] = [];
    let sourceType: 'url' | 'pdf' = 'url';

    if (ct.includes('application/pdf') || safeUrl.pathname.toLowerCase().endsWith('.pdf') || buf.subarray(0, 4).toString('ascii') === '%PDF') {
      sourceType = 'pdf';
      const txt = await extractPdfTextWithPoppler(buf);
      const parsed = extractBlocksFromPlainText(txt, safeUrl.hostname);
      title = parsed.title;
      blocks = parsed.blocks;
    } else {
      const html = buf.toString('utf-8');
      const parsed = extractBlocksFromHtml(html);
      title = parsed.title;
      blocks = parsed.blocks;
    }

    const parts = chunkBlocks(blocks);
    const totalChars = parts.reduce((acc, p) => acc + p.length, 0);
    if (!parts.length || totalChars < 300) {
      throw new BadRequestException('متن کامل مقاله در این لینک قابل استخراج نبود (احتمالاً صفحه اشتراکی یا نیازمند ورود است؛ در این صورت فایل PDF مقاله را آپلود کنید).');
    }

    const id = randomBytes(8).toString('hex');
    jobs.set(id, {
      id,
      createdAt: Date.now(),
      sourceType,
      sourceUrl: safeUrl.toString(),
      originalTitle: title || safeUrl.hostname,
      authorNote: String(b.author_note || '').trim().slice(0, 180),
      parts,
      done: {},
    });

    return {
      ok: true,
      job_id: id,
      source_type: sourceType,
      original_title: title || safeUrl.hostname,
      total_parts: parts.length,
      total_chars: totalChars,
    };
  }

  @Post('prepare-pdf')
  @Header('Cache-Control', 'no-store')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_PDF_BYTES } }))
  async prepareFromPdf(
    @UploadedFile() file: UploadedPdf | undefined,
    @Body() b: Record<string, unknown>,
  ) {
    pruneJobs();
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('فایل PDF انتخاب نشده است.');
    }
    const text = await extractPdfTextWithPoppler(file.buffer);
    if (text.length < 200) {
      throw new BadRequestException('متن قابل استخراج در این فایل PDF بسیار کم است (اگر فایل صرفاً اسکن تصویری است، نسخهٔ متنی PDF را بارگذاری کنید).');
    }

    const baseTitle = String(file.originalname || 'article.pdf')
      .replace(/\.pdf$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    const parsed = extractBlocksFromPlainText(text, baseTitle);
    const parts = chunkBlocks(parsed.blocks);
    const totalChars = parts.reduce((acc, p) => acc + p.length, 0);
    if (!parts.length || totalChars < 200) {
      throw new BadRequestException('ساختار متنی قابل ترجمه در این فایل PDF یافت نشد.');
    }

    const sourceUrl = String(b?.source_url || '').trim().slice(0, 500);
    const id = randomBytes(8).toString('hex');
    jobs.set(id, {
      id,
      createdAt: Date.now(),
      sourceType: 'pdf',
      sourceUrl: /^https?:\/\//i.test(sourceUrl) ? sourceUrl : '',
      originalTitle: parsed.title || baseTitle,
      authorNote: String(b?.author_note || '').trim().slice(0, 180),
      parts,
      done: {},
    });

    return {
      ok: true,
      job_id: id,
      source_type: 'pdf',
      original_title: parsed.title || baseTitle,
      total_parts: parts.length,
      total_chars: totalChars,
    };
  }

  @Post('translate-part')
  @Header('Cache-Control', 'no-store')
  async translatePart(@Body() b: Record<string, unknown>) {
    pruneJobs();
    const jobId = String(b.job_id || '').trim();
    const idx = Number(b.index);
    const job = jobs.get(jobId);
    if (!job) throw new NotFoundException('فرآیند ترجمه منقضی شده است؛ لطفاً دوباره شروع کنید.');
    if (!Number.isInteger(idx) || idx < 0 || idx >= job.parts.length) {
      throw new BadRequestException('شماره بخش نامعتبر است.');
    }
    const translated = await this.translateChunk(job.parts[idx], false);
    job.done[idx] = translated;
    return {
      ok: true,
      index: idx,
      total_parts: job.parts.length,
      done_count: Object.keys(job.done).length,
    };
  }

  @Post('finalize')
  @Header('Cache-Control', 'no-store')
  async finalize(@Body() b: Record<string, unknown>, @Req() req: any) {
    pruneJobs();
    const jobId = String(b.job_id || '').trim();
    const job = jobs.get(jobId);
    if (!job) throw new NotFoundException('فرآیند ترجمه منقضی شده است؛ لطفاً دوباره شروع کنید.');

    const translatedParts: string[] = [];
    for (let i = 0; i < job.parts.length; i++) {
      if (!job.done[i]) {
        throw new BadRequestException(`بخش ${i + 1} هنوز ترجمه نشده است.`);
      }
      translatedParts.push(job.done[i]);
    }

    const customTitleFa = String(b.title_fa || '').trim();
    const titleFa = (customTitleFa || (await this.translateChunk(job.originalTitle, true)) || job.originalTitle)
      .replace(/<[^>]*>/g, '')
      .slice(0, 195);
    const titleEn = job.originalTitle.replace(/<[^>]*>/g, '').slice(0, 195) || 'Featured Psychology Article';

    const bodyFa = translatedParts.join('\n\n').slice(0, 145000);
    const bodyEn = job.parts.join('\n\n').slice(0, 145000);

    const firstParaFa = bodyFa
      .split(/\n{2,}/)
      .map((x) => x.replace(/^##\s*/, '').trim())
      .find((x) => x.length >= 35) || titleFa;
    const firstParaEn = bodyEn
      .split(/\n{2,}/)
      .map((x) => x.replace(/^##\s*/, '').trim())
      .find((x) => x.length >= 35) || titleEn;

    const summaryFa = firstParaFa.slice(0, 320);
    const summaryEn = firstParaEn.slice(0, 320);

    const publishNow = b.publish !== false;
    const status = publishNow ? 'published' : 'draft';
    const baseSlug = slugifyFromText(titleEn || titleFa, 'featured-article').slice(0, 90);
    const slug = `${baseSlug}-${randomBytes(3).toString('hex')}`;

    const metadata = {
      category: 3,
      featured_top: true,
      source_type: job.sourceType,
      source_url: job.sourceUrl || '',
      original_title: titleEn,
      source_handle: job.sourceUrl ? (() => { try { return new URL(job.sourceUrl).hostname.replace(/^www\./, ''); } catch { return ''; } })() : 'PDF علمی',
      ...(job.authorNote ? { translator_note: job.authorNote } : {}),
    };

    const [row] = await this.db.query(
      `INSERT INTO cms_entries(id,kind,slug,status,sort_order,category,title_fa,title_en,summary_fa,summary_en,body_fa,body_en,metadata_json,updated_by)
       VALUES($1,'article',$2,$3,-10,'3',$4,$5,$6,$7,$8,$9,$10::jsonb,$11)
       RETURNING id,slug,status,category,title_fa,title_en,summary_fa,metadata_json,created_at`,
      [randomUUID(), slug, status, titleFa, titleEn, summaryFa, summaryEn, bodyFa, bodyEn, JSON.stringify(metadata), req.staff?.id || null],
    );

    jobs.delete(jobId);
    clearCmsCache();

    return {
      ok: true,
      article: row,
      public_url: `/journal/${row.slug}/`,
    };
  }

  @Patch(':id/status')
  @Header('Cache-Control', 'no-store')
  async toggleStatus(@Param('id', ParseUUIDPipe) id: string, @Body() b: Record<string, unknown>, @Req() req: any) {
    const st = String(b.status || '').trim();
    if (!['draft', 'published', 'archived'].includes(st)) throw new BadRequestException('وضعیت نامعتبر است');
    const [row] = await this.db.query(
      `UPDATE cms_entries SET status=$2, updated_by=$3, updated_at=now() WHERE id=$1 AND kind='article' RETURNING id,slug,status`,
      [id, st, req.staff?.id || null],
    );
    if (!row) throw new NotFoundException('مقاله یافت نشد');
    clearCmsCache();
    return row;
  }

  @Delete(':id')
  @Header('Cache-Control', 'no-store')
  async deleteArticle(@Param('id', ParseUUIDPipe) id: string) {
    const rows = await this.db.query(`DELETE FROM cms_entries WHERE id=$1 AND kind='article' RETURNING id`, [id]);
    if (!rows.length) throw new NotFoundException('مقاله یافت نشد');
    clearCmsCache();
    return { deleted: true, id: rows[0].id };
  }
}
