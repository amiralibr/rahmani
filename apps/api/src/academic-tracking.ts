import {
  BadGatewayException, BadRequestException, Body, Controller, ForbiddenException, Get, Header, Headers,
  Inject, NotFoundException, OnModuleInit, Param, ParseUUIDPipe, Patch, Post, Query, Req, Res,
  ServiceUnavailableException, UnauthorizedException, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { DataSource } from 'typeorm';
import { createHash, randomBytes, randomInt, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { gateway, paymentEnabled, startPay } from './payments';
import { ManagerGuard, SpecialistGuard } from './panels';

export type RbaStage = 'p' | 'm1' | 'm2' | 'k';

export const RBA_STAGES: Array<{ key: RbaStage; fa: string; en: string; count: number }> = [
  { key: 'p', fa: 'ابتدایی (با همراهی والد)', en: 'Elementary (with parent)', count: 20 },
  { key: 'm1', fa: 'متوسطه اول', en: 'Lower Secondary (Grades 7–9)', count: 30 },
  { key: 'm2', fa: 'متوسطه دوم', en: 'Upper Secondary (Grades 10–12)', count: 36 },
  { key: 'k', fa: 'کنکور', en: 'University Entrance (Konkur)', count: 40 },
];

export const RBA_DOMAINS: Array<{ key: string; fa: string; en: string; tip_fa: string; tip_en: string; color: string }> = [
  { key: 'study_skills', fa: 'مهارت مطالعه', en: 'Study Skills', tip_fa: 'پس از هر ۳۰ دقیقه مطالعه، کتاب را ببندید و آموخته‌ها را بازگو کنید.', tip_en: 'After every 30 minutes of study, close the book and recall what you learned.', color: '#0f6b6e' },
  { key: 'motivation_planning', fa: 'انگیزه و برنامه‌ریزی', en: 'Motivation & Planning', tip_fa: 'هر شب سه هدف کوچک و مشخص برای فردا بنویسید.', tip_en: 'Write down three small, concrete goals every night for tomorrow.', color: '#1b5e8a' },
  { key: 'mental_calm', fa: 'آرامش و سلامت روان', en: 'Calmness & Mental Health', tip_fa: 'خواب منظم و روزانه چند دقیقه تنفس آرام را در برنامه بگذارید.', tip_en: 'Keep a regular sleep schedule and practice a few minutes of slow breathing daily.', color: '#27a96c' },
  { key: 'environment_family', fa: 'محیط آموزشی و خانواده', en: 'Learning Environment & Family', tip_fa: 'هفته‌ای یک گفت‌وگوی بدون سرزنش درباره درس داشته باشید.', tip_en: 'Hold one blame-free weekly conversation about schoolwork.', color: '#c98212' },
];

export const RBA_COUNT: Record<RbaStage, [number, number, number, number]> = {
  p: [5, 5, 5, 5],
  m1: [8, 8, 7, 7],
  m2: [9, 9, 9, 9],
  k: [10, 10, 10, 10],
};

const RBA_BANK_FA: Record<'s' | 'p', string[][]> = {
  s: [
    ['مطلب خوانده‌شده را با زبان خودم توضیح می‌دهم', 'درس‌ها را در فاصله‌های منظم مرور می‌کنم', 'هنگام مطالعه نکته‌های اصلی را خلاصه می‌کنم', 'با حل تمرین و پرسش خودم را می‌آزمایم', 'هنگام مطالعه تمرکزم را حفظ می‌کنم', 'روش مطالعه را با نوع درس تنظیم می‌کنم', 'اشتباه‌های آزمون را بررسی و اصلاح می‌کنم', 'زمان امتحان را درست مدیریت می‌کنم', 'از نقشه ذهنی یا نمودار برای یادگیری استفاده می‌کنم', 'مباحث آزمون را با زمان‌بندی مرور و جمع‌بندی می‌کنم'],
    ['برای درس خواندن هدف مشخصی دارم', 'برنامه هفتگی دارم و آن را اجرا می‌کنم', 'کارها را بدون عقب انداختن شروع می‌کنم', 'باور دارم با تلاش پیشرفت می‌کنم', 'پس از نمره ضعیف دوباره تلاش می‌کنم', 'استفاده از تلفن همراه را هنگام مطالعه کنترل می‌کنم', 'به یادگیری درس‌ها علاقه دارم', 'درس‌های سخت را هم ادامه می‌دهم', 'می‌دانم درس‌هایم به کدام هدف آینده کمک می‌کنند', 'درباره رشته یا شغل آینده اطلاعات جمع می‌کنم'],
    ['هنگام امتحان آرامشم را حفظ می‌کنم', 'خواب من منظم و کافی است', 'بیشتر روزها حال خوبی دارم', 'وقتی نگران می‌شوم می‌توانم خودم را آرام کنم', 'به توانایی‌هایم اعتماد دارم', 'برای استراحت و تحرک وقت می‌گذارم', 'مقایسه با دیگران مرا از کار نمی‌اندازد', 'اشتباه کردن را بخشی از یادگیری می‌دانم', 'با دوستانم رابطه خوبی دارم', 'نگرانی از آینده مانع کار روزانه‌ام نمی‌شود'],
    ['جای مناسبی برای مطالعه دارم', 'خانواده‌ام بدون فشار زیاد از من حمایت می‌کنند', 'می‌توانم مشکلاتم را با خانواده در میان بگذارم', 'وقتی مشکل درسی دارم کسی کمکم می‌کند', 'از معلمانم راحت سؤال می‌پرسم', 'در مدرسه یا محل مطالعه احساس امنیت می‌کنم', 'همکلاسی‌ها و دوستانم مانع درسم نمی‌شوند', 'انتظارات خانواده از من واقع‌بینانه است', 'منابع آموزشی لازم را در اختیار دارم', 'برای انتخاب مسیر تحصیلی راهنمایی دریافت می‌کنم'],
  ],
  p: [
    ['درس را با زبان خودش تعریف می‌کند', 'درس‌های قبلی را مرور می‌کند', 'هنگام تکلیف تمرکز دارد', 'دستور تکلیف را می‌فهمد و دنبال می‌کند', 'اشتباه‌هایش را اصلاح می‌کند'],
    ['ساعت مشخصی برای تکالیف دارد', 'تکالیف را بدون اصرار زیاد شروع می‌کند', 'کار را تا پایان ادامه می‌دهد', 'وسایل مدرسه‌اش را خودش آماده می‌کند', 'از یاد گرفتن چیزهای تازه لذت می‌برد'],
    ['درباره مدرسه و امتحان آرام است', 'خواب منظم و کافی دارد', 'بیشتر روزها شاد است', 'پس از ناراحتی زود آرام می‌شود', 'احساساتش را بیان می‌کند'],
    ['جای آرامی برای تکلیف دارد', 'از رفتن به مدرسه استقبال می‌کند', 'با همسالان رابطه خوبی دارد', 'درباره مدرسه با ما گفت‌وگو می‌کند', 'در خانه بدون مقایسه و سرزنش تشویق می‌شود'],
  ],
};

const RBA_BANK_EN: Record<'s' | 'p', string[][]> = {
  s: [
    ['I explain what I have read in my own words', 'I review lessons at regular intervals', 'I summarize key points while studying', 'I test myself with exercises and questions', 'I stay focused while studying', 'I adapt my study method to each subject', 'I review and correct my exam mistakes', 'I manage my time well during exams', 'I use mind maps or diagrams for learning', 'I review and consolidate exam topics on schedule'],
    ['I have a clear goal for studying', 'I follow a weekly study plan', 'I start schoolwork without procrastinating', 'I believe effort leads to improvement', 'I try again after a low grade', 'I control mobile phone use during study', 'I enjoy learning my subjects', 'I persist even with difficult lessons', 'I know how my studies support future goals', 'I gather information about future majors or careers'],
    ['I stay calm during exams', 'My sleep is regular and sufficient', 'I feel good on most days', 'I can calm myself when worried', 'I trust my own abilities', 'I make time for rest and physical activity', 'Comparing myself with others does not stop me', 'I see mistakes as part of learning', 'I have good relationships with friends', 'Worry about the future does not disrupt my daily work'],
    ['I have a suitable place to study', 'My family supports me without excessive pressure', 'I can share my problems with my family', 'Someone helps me when I face a study difficulty', 'I feel comfortable asking teachers questions', 'I feel safe at school or my study space', 'Classmates and friends do not hinder my studies', 'My family’s expectations are realistic', 'I have the learning resources I need', 'I receive guidance for choosing my academic path'],
  ],
  p: [
    ['Explains the lesson in their own words', 'Reviews previous lessons', 'Stays focused during homework', 'Understands and follows homework instructions', 'Corrects their own mistakes'],
    ['Has a regular daily time for homework', 'Starts homework without heavy prompting', 'Finishes tasks to completion', 'Prepares their own school supplies', 'Enjoys learning new things'],
    ['Feels calm about school and tests', 'Gets regular and sufficient sleep', 'Is cheerful on most days', 'Calms down quickly after getting upset', 'Expresses their feelings'],
    ['Has a quiet place for homework', 'Welcomes going to school', 'Gets along well with peers', 'Talks with us about school', 'Is encouraged at home without comparison or blame'],
  ],
};

function safeStage(s: unknown): RbaStage {
  return s === 'p' || s === 'm1' || s === 'm2' || s === 'k' ? s : 'm1';
}

export function rbaItemsForStage(stageRaw: string): Array<{ fa: string; en: string; domainIndex: number }> {
  const st = safeStage(stageRaw);
  const bankKey: 'p' | 's' = st === 'p' ? 'p' : 's';
  const out: Array<{ fa: string; en: string; domainIndex: number }> = [];
  RBA_COUNT[st].forEach((n, d) => {
    for (let j = 0; j < n; j++) {
      out.push({ fa: RBA_BANK_FA[bankKey][d][j] + '.', en: RBA_BANK_EN[bankKey][d][j] + '.', domainIndex: d });
    }
  });
  return out;
}

export function rbaScoreForStage(stageRaw: string, answers: number[]): number[] {
  const st = safeStage(stageRaw);
  const scores: number[] = [];
  let at = 0;
  for (const n of RBA_COUNT[st]) {
    const slice = answers.slice(at, at + n);
    const sum = slice.reduce((a, b) => a + b, 0);
    scores.push(Math.max(0, Math.min(100, Math.round((sum / n - 1) * 25))));
    at += n;
  }
  return scores;
}

const toEnDigits = (raw: unknown) =>
  String(raw ?? '').replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));

const cleanText = (raw: unknown, max: number, multiline = false) =>
  String(raw ?? '').trim().replace(multiline ? /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/g : /[<>\u0000-\u001f]/g, '').slice(0, max).trim();

function normalizeMobile(raw: unknown): string {
  const d = toEnDigits(raw).replace(/[^0-9+]/g, '');
  if (/^09[0-9]{9}$/.test(d)) return d;
  if (/^9[0-9]{9}$/.test(d)) return '0' + d;
  if (/^\+989[0-9]{9}$/.test(d)) return '0' + d.slice(3);
  if (/^989[0-9]{9}$/.test(d)) return '0' + d.slice(2);
  return d.slice(0, 16);
}

const hashPassword = (pw: string) => { const s = randomBytes(16).toString('hex'); return `${s}:${scryptSync(pw, s, 64).toString('hex')}`; };
function verifyPassword(pw: string, stored: string): boolean {
  const p = String(stored || '').split(':');
  if (p.length !== 2) return false;
  try {
    const a = scryptSync(pw, p[0], 64), b = Buffer.from(p[1], 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  } catch { return false; }
}
const hashTok = (t: string) => createHash('sha256').update(t, 'utf8').digest('hex');

function csvSafeCell(v: unknown): string {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

// Pure-Node OpenXML RTL .xlsx generator (zero external dependencies)
const CRC_TBL = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TBL[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function buildZip(entries: Array<{ name: string; data: Buffer }>): Buffer {
  const locals: Buffer[] = [], centrals: Buffer[] = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const comp = deflateRawSync(e.data);
    const crc = crc32(e.data);
    const lh = Buffer.alloc(30 + nameBuf.length);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0, 12); lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(e.data.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26); lh.writeUInt16LE(0, 28); nameBuf.copy(lh, 30);
    locals.push(lh, comp);

    const ch = Buffer.alloc(46 + nameBuf.length);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0, 8);
    ch.writeUInt16LE(8, 10); ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0, 14); ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(e.data.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt16LE(0, 30); ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34); ch.writeUInt16LE(0, 36); ch.writeUInt32LE(0, 38); ch.writeUInt32LE(offset, 42);
    nameBuf.copy(ch, 46);
    centrals.push(ch);
    offset += lh.length + comp.length;
  }
  const cdBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(0, 4); eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12); eocd.writeUInt32LE(offset, 16); eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, cdBuf, eocd]);
}
function buildRtlXlsx(rows: Array<Array<string | number>>): Buffer {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const body = rows.map((row) => '<row>' + row.map((v) => typeof v === 'number' && Number.isFinite(v) ? `<c><v>${v}</v></c>` : `<c t="inlineStr"><is><t>${esc(String(v ?? ''))}</t></is></c>`).join('') + '</row>').join('');
  const h = '<?xml version="1.0" encoding="UTF-8"?>';
  const m = 'http://schemas.openxmlformats.org/';
  const rel = (t: string, to: string) => `${h}<Relationships xmlns="${m}package/2006/relationships"><Relationship Id="rId1" Type="${m}officeDocument/2006/relationships/${t}" Target="${to}"/></Relationships>`;
  return buildZip([
    { name: '[Content_Types].xml', data: Buffer.from(`${h}<Types xmlns="${m}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`, 'utf8') },
    { name: '_rels/.rels', data: Buffer.from(rel('officeDocument', 'xl/workbook.xml'), 'utf8') },
    { name: 'xl/_rels/workbook.xml.rels', data: Buffer.from(rel('worksheet', 'worksheets/sheet1.xml'), 'utf8') },
    { name: 'xl/workbook.xml', data: Buffer.from(`${h}<workbook xmlns="${m}spreadsheetml/2006/main" xmlns:r="${m}officeDocument/2006/relationships"><sheets><sheet name="report" sheetId="1" r:id="rId1"/></sheets></workbook>`, 'utf8') },
    { name: 'xl/worksheets/sheet1.xml', data: Buffer.from(`${h}<worksheet xmlns="${m}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><sheetData>${body}</sheetData></worksheet>`, 'utf8') },
  ]);
}

async function getRbaSettings(db: DataSource) {
  const rows = await db.query(`SELECT key, value FROM rba_settings`);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    fee_irr: Math.max(0, Math.round(Number(map.fee_irr ?? 3_500_000) || 0)),
    specialist_share_pct: Math.max(0, Math.min(100, Math.round(Number(map.specialist_share_pct ?? 60) || 0))),
    lock_days: Math.max(0, Math.min(90, Math.round(Number(map.lock_days ?? 30) || 0))),
  };
}

function isEvaluationUnlocked(evalCreatedAt: Date | string, paidDates: Date[], feeIrr: number): boolean {
  if (feeIrr <= 0) return true;
  const evMs = new Date(evalCreatedAt).getTime();
  return paidDates.some((d) => Math.abs(evMs - d.getTime()) <= 30 * 24 * 60 * 60 * 1000);
}

async function computeLatestStageGroups(db: DataSource) {
  const latestRows = await db.query(`
    SELECT DISTINCT ON (student_id) student_id, stage, scores_json
    FROM rba_evaluations
    ORDER BY student_id, created_at DESC, id DESC
  `);
  const byStage: Record<RbaStage, number[][]> = { p: [], m1: [], m2: [], k: [] };
  for (const r of latestRows) {
    const st = safeStage(r.stage);
    if (Array.isArray(r.scores_json) && r.scores_json.length === 4) {
      byStage[st].push(r.scores_json.map((v: any) => Number(v || 0)));
    }
  }
  const result: Record<RbaStage, { count: number; averages: number[]; eligible: boolean }> = {
    p: { count: 0, averages: [0, 0, 0, 0], eligible: false },
    m1: { count: 0, averages: [0, 0, 0, 0], eligible: false },
    m2: { count: 0, averages: [0, 0, 0, 0], eligible: false },
    k: { count: 0, averages: [0, 0, 0, 0], eligible: false },
  };
  for (const st of ['p', 'm1', 'm2', 'k'] as RbaStage[]) {
    const list = byStage[st];
    const cnt = list.length;
    const sums = [0, 0, 0, 0];
    for (const sc of list) for (let i = 0; i < 4; i++) sums[i] += sc[i];
    result[st] = {
      count: cnt,
      averages: sums.map((v) => (cnt ? Math.round(v / cnt) : 0)),
      eligible: cnt >= 30,
    };
  }
  return result;
}

@Controller('api/v1/academic-tracking')
export class AcademicTrackingPublicController implements OnModuleInit {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  async onModuleInit() {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS rba_settings (key text PRIMARY KEY, value text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS rba_users (
        id uuid PRIMARY KEY, code text NOT NULL UNIQUE, role text NOT NULL CHECK(role IN ('student','specialist')),
        full_name text NOT NULL, mobile text NOT NULL, password_hash text NOT NULL,
        stage text CHECK(stage IS NULL OR stage IN ('p','m1','m2','k')), license_number text NOT NULL DEFAULT '',
        is_approved boolean NOT NULL DEFAULT false, assigned_specialist_id uuid REFERENCES rba_users(id) ON DELETE SET NULL,
        linked_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
        rules_accepted_at timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_users_role_created ON rba_users(role, created_at DESC);
      CREATE INDEX IF NOT EXISTS rba_users_assigned_sp ON rba_users(assigned_specialist_id);
      CREATE TABLE IF NOT EXISTS rba_sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
      CREATE TABLE IF NOT EXISTS rba_evaluations (
        id uuid PRIMARY KEY, student_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE,
        stage text NOT NULL CHECK(stage IN ('p','m1','m2','k')), answers_json jsonb NOT NULL, scores_json jsonb NOT NULL,
        lowest_domain integer NOT NULL DEFAULT 0, specialist_note text NOT NULL DEFAULT '',
        note_by_rba_id uuid REFERENCES rba_users(id) ON DELETE SET NULL, note_by_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
        note_updated_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_evals_student_created ON rba_evaluations(student_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS rba_payments (
        id uuid PRIMARY KEY, student_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE,
        specialist_id uuid REFERENCES rba_users(id) ON DELETE SET NULL, amount_irr integer NOT NULL CHECK(amount_irr > 0),
        specialist_share_pct integer NOT NULL DEFAULT 60 CHECK(specialist_share_pct BETWEEN 0 AND 100),
        specialist_share_irr integer NOT NULL DEFAULT 0, authority text UNIQUE, payment_ref text,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed')), locale text NOT NULL DEFAULT 'fa',
        paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_payments_student ON rba_payments(student_id, paid_at DESC);
      INSERT INTO rba_settings(key, value) VALUES ('fee_irr','3500000'),('specialist_share_pct','60'),('lock_days','30') ON CONFLICT (key) DO NOTHING;
    `);
    const [exDr] = await this.db.query(`SELECT id FROM rba_users WHERE code = 'P100001' LIMIT 1`);
    if (!exDr) {
      const [staffDr] = await this.db.query(`SELECT id FROM staff_accounts WHERE username = 'dr_rahmani' LIMIT 1`);
      await this.db.query(
        `INSERT INTO rba_users(id,code,role,full_name,mobile,password_hash,license_number,is_approved,linked_staff_id) VALUES($1,'P100001','specialist','دکتر ابوالفضل رحمانی بادی','09022770662',$2,'5797',true,$3) ON CONFLICT (code) DO NOTHING`,
        [randomUUID(), hashPassword(randomBytes(24).toString('hex')), staffDr?.id || null],
      );
    }
  }

  private extractBearer(h?: string) { const m = String(h || '').trim().match(/^Bearer\s+([a-f0-9]{64})$/i); return m ? m[1] : ''; }

  private async requireRbaUser(auth?: string) {
    const tok = this.extractBearer(auth);
    if (!tok) throw new UnauthorizedException('لطفاً ابتدا با کد اختصاصی خود وارد شوید.');
    const [u] = await this.db.query(
      `SELECT u.*, sp.code AS specialist_code, sp.full_name AS specialist_name FROM rba_sessions s JOIN rba_users u ON u.id=s.user_id LEFT JOIN rba_users sp ON sp.id=u.assigned_specialist_id WHERE s.token_hash=$1 AND s.expires_at>now() LIMIT 1`,
      [hashTok(tok)],
    );
    if (!u) throw new UnauthorizedException('نشست شما منقضی شده است؛ لطفاً دوباره وارد شوید.');
    return u;
  }

  private async createSession(userId: string) {
    const raw = randomBytes(32).toString('hex');
    await this.db.query(`INSERT INTO rba_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '14 days')`, [hashTok(raw), userId]);
    return raw;
  }

  private async generateUniqueCode(prefix: 'S' | 'P') {
    for (let i = 0; i < 12; i++) {
      const code = `${prefix}${randomInt(100000, 999999)}`;
      const [ex] = await this.db.query(`SELECT 1 FROM rba_users WHERE code=$1`, [code]);
      if (!ex) return code;
    }
    return `${prefix}${Date.now().toString().slice(-6)}`;
  }

  @Get('config')
  @Header('Cache-Control', 'no-store')
  async config() {
    const settings = await getRbaSettings(this.db);
    const specialists = await this.db.query(`SELECT code, full_name FROM rba_users WHERE role='specialist' AND is_approved=true ORDER BY created_at ASC`);
    return { version: '1.1', stages: RBA_STAGES, counts: RBA_COUNT, domains: RBA_DOMAINS, settings, payment_enabled: paymentEnabled(), approved_specialists: specialists };
  }

  @Post('register')
  @Header('Cache-Control', 'no-store')
  async register(@Body() b: Record<string, any>) {
    const role = b.role === 'specialist' ? 'specialist' : 'student';
    const fullName = cleanText(b.full_name, 140), mobile = normalizeMobile(b.mobile), password = String(b.password ?? '');
    const accept = b.accept === true || b.accept === 'true' || b.accept === '1';
    if (fullName.length < 2) throw new BadRequestException('نام و نام خانوادگی را کامل وارد کنید.');
    if (mobile.length < 10) throw new BadRequestException('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).');
    if (password.length < 8 || password.length > 100) throw new BadRequestException('رمز عبور باید حداقل ۸ نویسه باشد.');
    if (!accept) throw new BadRequestException('پذیرش قوانین و مقررات سامانه الزامی است.');

    let stage: RbaStage | null = null, licenseNumber = '', assignedSp: string | null = null;
    if (role === 'specialist') {
      licenseNumber = cleanText(b.license_number, 80);
      if (!licenseNumber) throw new BadRequestException('شماره نظام روان‌شناسی و مشاوره الزامی است.');
    } else {
      stage = safeStage(b.stage);
      const pc = cleanText(b.pro_code, 32).toUpperCase();
      if (pc) {
        const [sp] = await this.db.query(`SELECT id FROM rba_users WHERE UPPER(code)=$1 AND role='specialist' AND is_approved=true LIMIT 1`, [pc]);
        if (!sp) throw new BadRequestException('کد متخصص واردشده معتبر یا تأییدشده نیست.');
        assignedSp = sp.id;
      }
    }
    const code = await this.generateUniqueCode(role === 'specialist' ? 'P' : 'S'), id = randomUUID();
    await this.db.query(
      `INSERT INTO rba_users(id,code,role,full_name,mobile,password_hash,stage,license_number,is_approved,assigned_specialist_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, code, role, fullName, mobile, hashPassword(password), stage, licenseNumber, role === 'student', assignedSp],
    );
    return { ok: true, token: await this.createSession(id), code, role, full_name: fullName, is_approved: role === 'student' };
  }

  @Post('login')
  @Header('Cache-Control', 'no-store')
  async login(@Body() b: Record<string, any>) {
    const idf = cleanText(b.code || b.identifier, 64), pw = String(b.password ?? '');
    if (!idf || !pw) throw new BadRequestException('کد اختصاصی (یا موبایل) و رمز عبور را وارد کنید.');
    const rows = await this.db.query(`SELECT * FROM rba_users WHERE UPPER(code)=$1 OR ($2<>'' AND mobile=$2) ORDER BY created_at DESC LIMIT 5`, [toEnDigits(idf).trim().toUpperCase(), normalizeMobile(idf)]);
    const m = rows.find((u: any) => verifyPassword(pw, u.password_hash));
    if (!m) throw new UnauthorizedException('کد اختصاصی/موبایل یا رمز عبور نادرست است.');
    return { ok: true, token: await this.createSession(m.id), code: m.code, role: m.role, full_name: m.full_name, is_approved: Boolean(m.is_approved) };
  }

  @Post('logout')
  @Header('Cache-Control', 'no-store')
  async logout(@Headers('authorization') auth?: string) {
    const tok = this.extractBearer(auth);
    if (tok) await this.db.query(`DELETE FROM rba_sessions WHERE token_hash=$1`, [hashTok(tok)]);
    return { ok: true };
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  async me(@Headers('authorization') auth?: string) {
    const u = await this.requireRbaUser(auth);
    const settings = await getRbaSettings(this.db);
    const stageNorms = await computeLatestStageGroups(this.db);

    if (u.role === 'student') {
      const st = safeStage(u.stage);
      const evals = await this.db.query(`SELECT id,stage,answers_json,scores_json,lowest_domain,specialist_note,note_updated_at,created_at FROM rba_evaluations WHERE student_id=$1 ORDER BY created_at DESC`, [u.id]);
      const pays = await this.db.query(`SELECT id,amount_irr,payment_ref,paid_at FROM rba_payments WHERE student_id=$1 AND status='paid' AND paid_at IS NOT NULL ORDER BY paid_at DESC`, [u.id]);
      const paidDates = pays.map((p: any) => new Date(p.paid_at));
      const lockMs = settings.lock_days * 86400_000;
      const nextUnlock = evals[0] && lockMs > 0 ? new Date(new Date(evals[0].created_at).getTime() + lockMs) : null;
      const canSubmit = !nextUnlock || Date.now() >= nextUnlock.getTime();
      const mapped = evals.map((ev: any) => {
        const unlocked = isEvaluationUnlocked(ev.created_at, paidDates, settings.fee_irr);
        const evNorm = stageNorms[safeStage(ev.stage)];
        return {
          id: ev.id, stage: ev.stage, scores: ev.scores_json, lowest_domain: ev.lowest_domain, created_at: ev.created_at,
          unlocked, has_note: Boolean(ev.specialist_note && String(ev.specialist_note).trim()),
          specialist_note: unlocked ? ev.specialist_note || '' : '', note_updated_at: unlocked ? ev.note_updated_at : null,
          stage_norm: evNorm?.eligible ? evNorm.averages : null,
        };
      });
      return {
        user: { id: u.id, code: u.code, role: u.role, full_name: u.full_name, mobile: u.mobile, stage: st, specialist_code: u.specialist_code || null, specialist_name: u.specialist_name || null },
        settings, payment_enabled: paymentEnabled(), items: rbaItemsForStage(st), domain_counts: RBA_COUNT[st],
        can_submit: canSubmit, next_unlock_at: canSubmit ? null : nextUnlock?.toISOString() || null,
        needs_payment_for_latest: Boolean(mapped.length && !mapped[0].unlocked && settings.fee_irr > 0),
        evaluations: mapped, payments: pays,
      };
    }

    if (!u.is_approved) {
      return { user: { id: u.id, code: u.code, role: u.role, full_name: u.full_name, mobile: u.mobile, license_number: u.license_number, is_approved: false }, settings, students: [] };
    }
    const students = await this.db.query(`SELECT id,code,full_name,mobile,stage,created_at FROM rba_users WHERE role='student' AND assigned_specialist_id=$1 ORDER BY created_at DESC`, [u.id]);
    const ids = students.map((s: any) => s.id);
    const evals = ids.length ? await this.db.query(`SELECT id,student_id,stage,answers_json,scores_json,lowest_domain,specialist_note,note_updated_at,created_at FROM rba_evaluations WHERE student_id=ANY($1::uuid[]) ORDER BY created_at DESC`, [ids]) : [];
    const pays = ids.length ? await this.db.query(`SELECT student_id,paid_at FROM rba_payments WHERE student_id=ANY($1::uuid[]) AND status='paid' AND paid_at IS NOT NULL`, [ids]) : [];
    const payBy: Record<string, Date[]> = {}; for (const p of pays) (payBy[p.student_id] = payBy[p.student_id] || []).push(new Date(p.paid_at));
    const evBy: Record<string, any[]> = {};
    for (const ev of evals) {
      const evNorm = stageNorms[safeStage(ev.stage)];
      (evBy[ev.student_id] = evBy[ev.student_id] || []).push({ ...ev, unlocked: isEvaluationUnlocked(ev.created_at, payBy[ev.student_id] || [], settings.fee_irr), stage_norm: evNorm?.eligible ? evNorm.averages : null });
    }
    const [sr] = await this.db.query(`SELECT count(*)::int AS paid_count, COALESCE(sum(specialist_share_irr),0)::bigint AS total_share_irr FROM rba_payments WHERE specialist_id=$1 AND status='paid'`, [u.id]);
    return {
      user: { id: u.id, code: u.code, role: u.role, full_name: u.full_name, mobile: u.mobile, license_number: u.license_number, is_approved: true },
      settings, earnings: { paid_count: sr?.paid_count || 0, total_share_irr: Number(sr?.total_share_irr || 0) },
      students: students.map((s: any) => ({ ...s, evaluations: evBy[s.id] || [] })),
    };
  }

  @Post('evaluations')
  @Header('Cache-Control', 'no-store')
  async submitEvaluation(@Headers('authorization') auth: string | undefined, @Body() b: Record<string, any>) {
    const u = await this.requireRbaUser(auth);
    if (u.role !== 'student') throw new ForbiddenException('ثبت ارزیابی فقط برای حساب دانش‌آموز مجاز است.');
    const settings = await getRbaSettings(this.db);
    const [last] = await this.db.query(`SELECT created_at FROM rba_evaluations WHERE student_id=$1 ORDER BY created_at DESC LIMIT 1`, [u.id]);
    if (last && settings.lock_days > 0 && Date.now() - new Date(last.created_at).getTime() < settings.lock_days * 86400_000) {
      throw new BadRequestException(`ارزیابی بعدی ${settings.lock_days} روز پس از ارزیابی قبلی باز می‌شود.`);
    }
    const st = safeStage(u.stage);
    const expected = rbaItemsForStage(st).length;
    const rawAns = Array.isArray(b.answers) ? b.answers.map((x: any) => Number(x)) : [];
    if (rawAns.length !== expected || rawAns.some((x) => !Number.isInteger(x) || x < 1 || x > 5)) {
      throw new BadRequestException(`لطفاً به همه ${expected} پرسش این دوره پاسخ دهید (امتیاز ۱ تا ۵).`);
    }
    const scores = rbaScoreForStage(st, rawAns);
    let lowest = 0; for (let d = 1; d < 4; d++) if (scores[d] < scores[lowest]) lowest = d;
    const id = randomUUID();
    await this.db.query(`INSERT INTO rba_evaluations(id,student_id,stage,answers_json,scores_json,lowest_domain) VALUES($1,$2,$3,$4::jsonb,$5::jsonb,$6)`, [id, u.id, st, JSON.stringify(rawAns), JSON.stringify(scores), lowest]);
    return { ok: true, id, stage: st, expected_count: expected, scores, lowest_domain: lowest };
  }

  @Post('evaluations/:id/note')
  @Header('Cache-Control', 'no-store')
  async saveSpecialistNote(@Headers('authorization') auth: string | undefined, @Param('id', ParseUUIDPipe) evalId: string, @Body() b: Record<string, any>) {
    const u = await this.requireRbaUser(auth);
    if (u.role !== 'specialist' || !u.is_approved) throw new ForbiddenException('دسترسی متخصص تأییدشده لازم است.');
    const [ev] = await this.db.query(`SELECT e.id, s.assigned_specialist_id FROM rba_evaluations e JOIN rba_users s ON s.id=e.student_id WHERE e.id=$1`, [evalId]);
    if (!ev) throw new NotFoundException('ارزیابی یافت نشد.');
    if (ev.assigned_specialist_id !== u.id) throw new ForbiddenException('این دانش‌آموز به شما تخصیص داده نشده است.');
    await this.db.query(`UPDATE rba_evaluations SET specialist_note=$2, note_by_rba_id=$3, note_updated_at=now() WHERE id=$1`, [evalId, cleanText(b.note, 8000, true), u.id]);
    return { ok: true };
  }

  @Post('checkout')
  @Header('Cache-Control', 'no-store')
  async checkout(@Headers('authorization') auth: string | undefined, @Body() b: Record<string, any>) {
    const u = await this.requireRbaUser(auth);
    if (u.role !== 'student') throw new ForbiddenException('پرداخت فقط برای حساب دانش‌آموز است.');
    const settings = await getRbaSettings(this.db);
    if (settings.fee_irr <= 0) return { free: true, ok: true };
    if (!paymentEnabled()) throw new ServiceUnavailableException('درگاه پرداخت آنلاین در حال حاضر غیرفعال است.');
    const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
    const data = await gateway('request', { amount: settings.fee_irr, currency: 'IRR', description: `تحلیل و برنامه ۳۰ روزه سامانه رصد تحصیلی آرامش بادصبا (${u.code})`, callback_url: `${origin}/api/v1/academic-tracking/payment-return` });
    if (data.code !== 100 || typeof data.authority !== 'string' || !/^A[A-Za-z0-9]{35}$/.test(data.authority)) throw new BadGatewayException('درگاه پرداخت درخواست را تأیید نکرد.');
    const shareIrr = Math.round((settings.fee_irr * settings.specialist_share_pct) / 100);
    await this.db.query(
      `INSERT INTO rba_payments(id,student_id,specialist_id,amount_irr,specialist_share_pct,specialist_share_irr,authority,status,locale) VALUES($1,$2,$3,$4,$5,$6,$7,'pending',$8)`,
      [randomUUID(), u.id, u.assigned_specialist_id || null, settings.fee_irr, settings.specialist_share_pct, shareIrr, data.authority, b?.lang === 'en' ? 'en' : 'fa'],
    );
    return { url: startPay + data.authority };
  }

  @Get('payment-return')
  async paymentReturn(@Query('Authority') authority: string, @Query('Status') status: string, @Res() res: Response) {
    let target = '/academic-tracking/?paid=0';
    const auth = typeof authority === 'string' ? authority.trim() : '';
    if (auth && /^A[A-Za-z0-9]{35}$/.test(auth)) {
      const [p] = await this.db.query(`SELECT * FROM rba_payments WHERE authority=$1`, [auth]);
      if (p) {
        const pfx = p.locale === 'en' ? '/en/academic-tracking/' : '/academic-tracking/';
        if (p.status === 'paid') target = `${pfx}?paid=1&ref=${encodeURIComponent(String(p.payment_ref || ''))}`;
        else if (status === 'OK') {
          try {
            const v = await gateway('verify', { amount: Number(p.amount_irr), authority: auth });
            if ([100, 101].includes(v.code) && /^\d{1,24}$/.test(String(v.ref_id)) && String(v.ref_id) !== '0') {
              await this.db.query(`UPDATE rba_payments SET status='paid', payment_ref=$2, paid_at=now() WHERE id=$1`, [p.id, String(v.ref_id)]);
              target = `${pfx}?paid=1&ref=${encodeURIComponent(String(v.ref_id))}`;
            } else { await this.db.query(`UPDATE rba_payments SET status='failed' WHERE id=$1`, [p.id]); target = `${pfx}?paid=0`; }
          } catch { target = `${pfx}?paid=0`; }
        } else { await this.db.query(`UPDATE rba_payments SET status='failed' WHERE id=$1`, [p.id]); target = `${pfx}?paid=0`; }
      }
    }
    res.redirect(303, target);
  }
}

@Controller('api/v1/specialist/academic-tracking')
@UseGuards(SpecialistGuard)
export class AcademicTrackingSpecialistController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Get('students')
  @Header('Cache-Control', 'no-store')
  async myStudents(@Req() req: { staff: { id: string; username: string } }) {
    const settings = await getRbaSettings(this.db);
    let [sp] = await this.db.query(`SELECT id,code,full_name FROM rba_users WHERE role='specialist' AND linked_staff_id=$1 LIMIT 1`, [req.staff.id]);
    if (!sp) {
      const [app] = await this.db.query(`SELECT full_name,phone,license_number FROM specialist_applications WHERE approved_staff_id=$1 AND status='approved' LIMIT 1`, [req.staff.id]);
      const code = `P${randomInt(100000, 999999)}`, id = randomUUID();
      await this.db.query(`INSERT INTO rba_users(id,code,role,full_name,mobile,password_hash,license_number,is_approved,linked_staff_id) VALUES($1,$2,'specialist',$3,$4,$5,$6,true,$7)`, [id, code, app?.full_name || req.staff.username, normalizeMobile(app?.phone || '09000000000'), hashPassword(randomBytes(24).toString('hex')), app?.license_number || '—', req.staff.id]);
      sp = { id, code, full_name: app?.full_name || req.staff.username };
    }
    const students = await this.db.query(`SELECT id,code,full_name,mobile,stage,created_at FROM rba_users WHERE role='student' AND assigned_specialist_id=$1 ORDER BY created_at DESC`, [sp.id]);
    const ids = students.map((s: any) => s.id);
    const evals = ids.length ? await this.db.query(`SELECT id,student_id,stage,answers_json,scores_json,lowest_domain,specialist_note,note_updated_at,created_at FROM rba_evaluations WHERE student_id=ANY($1::uuid[]) ORDER BY created_at DESC`, [ids]) : [];
    const evMap: Record<string, any[]> = {}; for (const ev of evals) (evMap[ev.student_id] = evMap[ev.student_id] || []).push(ev);
    return { specialist: sp, settings, students: students.map((s: any) => ({ ...s, evaluations: evMap[s.id] || [] })) };
  }

  @Patch('evaluations/:id/note')
  async updateNote(@Param('id', ParseUUIDPipe) evalId: string, @Body() b: Record<string, any>, @Req() req: { staff: { id: string } }) {
    const [sp] = await this.db.query(`SELECT id FROM rba_users WHERE role='specialist' AND linked_staff_id=$1 LIMIT 1`, [req.staff.id]);
    if (!sp) throw new ForbiddenException('پروفایل متخصص رصد تحصیلی یافت نشد.');
    const [ev] = await this.db.query(`SELECT e.id,s.assigned_specialist_id FROM rba_evaluations e JOIN rba_users s ON s.id=e.student_id WHERE e.id=$1`, [evalId]);
    if (!ev) throw new NotFoundException();
    if (ev.assigned_specialist_id !== sp.id) throw new ForbiddenException();
    await this.db.query(`UPDATE rba_evaluations SET specialist_note=$2, note_by_rba_id=$3, note_by_staff_id=$4, note_updated_at=now() WHERE id=$1`, [evalId, cleanText(b.note, 8000, true), sp.id, req.staff.id]);
    return { ok: true };
  }
}

@Controller('api/v1/manager/academic-tracking')
@UseGuards(ManagerGuard)
export class AcademicTrackingManagerController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Get('overview')
  @Header('Cache-Control', 'no-store')
  async overview(@Query('stage') stageFilter?: string) {
    const settings = await getRbaSettings(this.db);
    const specialists = await this.db.query(`
      SELECT u.id,u.code,u.full_name,u.mobile,u.license_number,u.is_approved,u.created_at,
        (SELECT count(*)::int FROM rba_users st WHERE st.role='student' AND st.assigned_specialist_id=u.id) AS student_count,
        (SELECT count(*)::int FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS paid_orders,
        (SELECT COALESCE(sum(p.amount_irr),0)::bigint FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS gross_irr,
        (SELECT COALESCE(sum(p.specialist_share_irr),0)::bigint FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS share_irr
      FROM rba_users u WHERE u.role='specialist' ORDER BY u.created_at ASC`);
    const students = await this.db.query(`
      SELECT u.id,u.code,u.full_name,u.mobile,u.stage,u.assigned_specialist_id,u.created_at,
        sp.full_name AS specialist_name, sp.code AS specialist_code,
        (SELECT count(*)::int FROM rba_evaluations e WHERE e.student_id=u.id) AS eval_count,
        (SELECT max(e.created_at) FROM rba_evaluations e WHERE e.student_id=u.id) AS last_eval_at,
        (SELECT count(*)::int FROM rba_payments p WHERE p.student_id=u.id AND p.status='paid') AS paid_count
      FROM rba_users u LEFT JOIN rba_users sp ON sp.id=u.assigned_specialist_id WHERE u.role='student' ORDER BY u.created_at DESC`);
    const validSt = stageFilter && ['p', 'm1', 'm2', 'k'].includes(stageFilter) ? stageFilter : null;
    const evals = await this.db.query(`
      SELECT e.id,e.student_id,e.stage,e.answers_json,e.scores_json,e.lowest_domain,e.specialist_note,e.note_updated_at,e.created_at,
        s.code AS student_code, s.full_name AS student_name
      FROM rba_evaluations e JOIN rba_users s ON s.id=e.student_id
      WHERE ($1::text IS NULL OR e.stage=$1) ORDER BY e.created_at DESC LIMIT 300`, [validSt]);

    const stageGroupsMap = await computeLatestStageGroups(this.db);
    const stageGroups = RBA_STAGES.map((st) => ({
      stage: st.key, fa: st.fa, en: st.en,
      student_count: stageGroupsMap[st.key].count,
      averages: stageGroupsMap[st.key].averages,
      eligible_norm: stageGroupsMap[st.key].eligible,
    }));

    const dSums = [0, 0, 0, 0]; let dCnt = 0;
    for (const ev of evals) if (Array.isArray(ev.scores_json) && ev.scores_json.length === 4) { for (let i = 0; i < 4; i++) dSums[i] += Number(ev.scores_json[i] || 0); dCnt++; }
    const [fin] = await this.db.query(`SELECT count(*)::int AS paid_count, COALESCE(sum(amount_irr),0)::bigint AS gross_irr, COALESCE(sum(specialist_share_irr),0)::bigint AS share_irr FROM rba_payments WHERE status='paid'`);

    return {
      version: '1.1', settings, stages: RBA_STAGES, domains: RBA_DOMAINS, stage_groups: stageGroups,
      stats: {
        student_count: students.length, specialist_count: specialists.length, evaluation_count: evals.length,
        paid_count: fin?.paid_count || 0, gross_irr: Number(fin?.gross_irr || 0),
        specialist_share_irr: Number(fin?.share_irr || 0), institute_share_irr: Math.max(0, Number(fin?.gross_irr || 0) - Number(fin?.share_irr || 0)),
        domain_averages: dSums.map((s) => (dCnt ? Math.round(s / dCnt) : 0)),
      },
      specialists, students, evaluations: evals,
    };
  }

  @Patch('settings')
  async updateSettings(@Body() b: Record<string, any>) {
    const cur = await getRbaSettings(this.db);
    const feeIrr = b.fee_irr !== undefined ? Math.max(0, Math.min(500_000_000, Math.round(Number(b.fee_irr) || 0))) : cur.fee_irr;
    const sharePct = b.specialist_share_pct !== undefined ? Math.max(0, Math.min(100, Math.round(Number(b.specialist_share_pct) || 0))) : cur.specialist_share_pct;
    const lockDays = b.lock_days !== undefined ? Math.max(0, Math.min(90, Math.round(Number(b.lock_days) || 0))) : cur.lock_days;
    for (const [k, v] of [['fee_irr', String(feeIrr)], ['specialist_share_pct', String(sharePct)], ['lock_days', String(lockDays)]]) {
      await this.db.query(`INSERT INTO rba_settings(key,value,updated_at) VALUES($1,$2,now()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()`, [k, v]);
    }
    return { ok: true, settings: { fee_irr: feeIrr, specialist_share_pct: sharePct, lock_days: lockDays } };
  }

  @Patch('specialists/:id/approval')
  async setApproval(@Param('id', ParseUUIDPipe) id: string, @Body() b: Record<string, any>) {
    const rows = await this.db.query(`UPDATE rba_users SET is_approved=$2,updated_at=now() WHERE id=$1 AND role='specialist' RETURNING id,is_approved`, [id, Boolean(b.is_approved)]);
    if (!rows.length) throw new NotFoundException();
    return rows[0];
  }

  @Patch('students/:id/assign')
  async assignStudent(@Param('id', ParseUUIDPipe) studentId: string, @Body() b: Record<string, any>) {
    const spId = b.specialist_id ? String(b.specialist_id).trim() : null;
    if (spId) {
      if (!/^[0-9a-f-]{36}$/i.test(spId)) throw new BadRequestException('شناسه متخصص نامعتبر است.');
      const [sp] = await this.db.query(`SELECT id FROM rba_users WHERE id=$1 AND role='specialist' AND is_approved=true`, [spId]);
      if (!sp) throw new BadRequestException('متخصص انتخاب‌شده تأییدشده نیست.');
    }
    const rows = await this.db.query(`UPDATE rba_users SET assigned_specialist_id=$2,updated_at=now() WHERE id=$1 AND role='student' RETURNING id,assigned_specialist_id`, [studentId, spId]);
    if (!rows.length) throw new NotFoundException();
    return rows[0];
  }

  @Patch('evaluations/:id/note')
  async managerNote(@Param('id', ParseUUIDPipe) evalId: string, @Body() b: Record<string, any>, @Req() req: { staff: { id: string } }) {
    const rows = await this.db.query(`UPDATE rba_evaluations SET specialist_note=$2, note_by_staff_id=$3, note_updated_at=now() WHERE id=$1 RETURNING id`, [evalId, cleanText(b.note, 8000, true), req.staff.id]);
    if (!rows.length) throw new NotFoundException();
    return { ok: true };
  }

  @Post('students/:id/manual-unlock')
  async manualUnlock(@Param('id', ParseUUIDPipe) studentId: string) {
    const [st] = await this.db.query(`SELECT id, assigned_specialist_id FROM rba_users WHERE id=$1 AND role='student'`, [studentId]);
    if (!st) throw new NotFoundException();
    const settings = await getRbaSettings(this.db);
    const amt = Math.max(1000, settings.fee_irr || 1000);
    await this.db.query(
      `INSERT INTO rba_payments(id,student_id,specialist_id,amount_irr,specialist_share_pct,specialist_share_irr,payment_ref,status,paid_at) VALUES($1,$2,$3,$4,$5,$6,$7,'paid',now())`,
      [randomUUID(), st.id, st.assigned_specialist_id || null, amt, settings.specialist_share_pct, Math.round((amt * settings.specialist_share_pct) / 100), 'MANUAL-' + Date.now().toString().slice(-6)],
    );
    return { ok: true };
  }

  private async fetchExportRows() {
    const stageMap: Record<string, string> = {}; for (const st of RBA_STAGES) stageMap[st.key] = st.fa;
    const rows = await this.db.query(`
      SELECT e.created_at,e.stage,e.scores_json,e.specialist_note,s.code AS student_code,s.full_name AS student_name,s.mobile AS student_mobile,sp.full_name AS specialist_name,sp.code AS specialist_code
      FROM rba_evaluations e JOIN rba_users s ON s.id=e.student_id LEFT JOIN rba_users sp ON sp.id=s.assigned_specialist_id
      ORDER BY s.code, e.created_at DESC`);
    return rows.map((r: any) => {
      const sc = Array.isArray(r.scores_json) ? r.scores_json : [0, 0, 0, 0];
      const dt = r.created_at ? new Date(r.created_at).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' }) : '';
      return [r.student_code, r.student_name, r.student_mobile, stageMap[r.stage] || r.stage, r.specialist_name ? `${r.specialist_name} (${r.specialist_code})` : '—', dt, Number(sc[0] ?? 0), Number(sc[1] ?? 0), Number(sc[2] ?? 0), Number(sc[3] ?? 0), r.specialist_note || ''];
    });
  }

  @Get('export.xlsx')
  async exportXlsx(@Res() res: Response) {
    const headers = ['کد دانش‌آموز', 'نام دانش‌آموز', 'موبایل', 'دوره', 'متخصص', 'تاریخ ارزیابی', ...RBA_DOMAINS.map((d) => d.fa), 'تحلیل متخصص'];
    const buf = buildRtlXlsx([headers, ...(await this.fetchExportRows())]);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="saba-academic-tracking-report.xlsx"');
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(buf);
  }

  @Get('export.csv')
  async exportCsv(@Res() res: Response) {
    const headers = ['کد دانش‌آموز', 'نام دانش‌آموز', 'موبایل', 'دوره', 'متخصص', 'تاریخ ارزیابی', ...RBA_DOMAINS.map((d) => d.fa), 'تحلیل متخصص'];
    const lines = [headers.map(csvSafeCell).join(','), ...(await this.fetchExportRows()).map((r: any[]) => r.map(csvSafeCell).join(','))];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="saba-academic-tracking-report.csv"');
    res.setHeader('Cache-Control', 'private, no-store');
    res.send('\uFEFF' + lines.join('\r\n'));
  }
}
