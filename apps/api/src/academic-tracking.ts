import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  Inject,
  NotFoundException,
  OnModuleInit,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  ServiceUnavailableException,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { DataSource } from 'typeorm';
import { createHash, randomBytes, randomInt, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { gateway, paymentEnabled, startPay } from './payments';
import { ManagerGuard, SpecialistGuard } from './panels';

export type RbaStage = 'p' | 'm1' | 'm2' | 'k';

export const RBA_STAGES: Array<{ key: RbaStage; fa: string; en: string }> = [
  { key: 'p', fa: 'ابتدایی (با همراهی والد)', en: 'Elementary (with parent)' },
  { key: 'm1', fa: 'متوسطه اول', en: 'Lower Secondary (Grades 7–9)' },
  { key: 'm2', fa: 'متوسطه دوم', en: 'Upper Secondary (Grades 10–12)' },
  { key: 'k', fa: 'کنکور', en: 'University Entrance (Konkur)' },
];

export const RBA_DOMAINS: Array<{ key: string; fa: string; en: string; tip_fa: string; tip_en: string; color: string }> = [
  {
    key: 'study_skills',
    fa: 'مهارت مطالعه',
    en: 'Study Skills',
    tip_fa: 'پس از هر ۳۰ دقیقه مطالعه، کتاب را ببندید و آموخته‌ها را با زبان خودتان بازگو کنید.',
    tip_en: 'After every 30 minutes of study, close the book and recall key points in your own words.',
    color: '#0f6b6e',
  },
  {
    key: 'motivation_planning',
    fa: 'انگیزه و برنامه‌ریزی',
    en: 'Motivation & Planning',
    tip_fa: 'هر شب سه هدف کوچک و مشخص برای فردا بنویسید.',
    tip_en: 'Write down three small, concrete goals every night for the next day.',
    color: '#1b5e8a',
  },
  {
    key: 'mental_calm',
    fa: 'آرامش و سلامت روان',
    en: 'Calmness & Mental Health',
    tip_fa: 'خواب منظم و روزانه چند دقیقه تنفس آرام را در برنامه بگذارید.',
    tip_en: 'Maintain regular sleep and add a few minutes of slow breathing daily.',
    color: '#27a96c',
  },
  {
    key: 'environment_family',
    fa: 'محیط آموزشی و خانواده',
    en: 'Learning Environment & Family',
    tip_fa: 'هفته‌ای یک گفت‌وگوی بدون سرزنش درباره درس داشته باشید.',
    tip_en: 'Hold one blame-free weekly check-in conversation about schoolwork.',
    color: '#c98212',
  },
];

export function rbaItemsForStage(stage: string): Array<{ fa: string; en: string; domainIndex: number }> {
  const baseFa = [
    'می‌توانم مطلب خوانده‌شده را با زبان خودم توضیح دهم.',
    'مطالب را در فاصله‌های منظم مرور می‌کنم.',
    'برای درس خواندنم هدف و برنامه مشخص دارم.',
    'کارهای درسی را بدون عقب انداختن شروع می‌کنم.',
    'هنگام امتحان می‌توانم آرامشم را حفظ کنم.',
    'خواب و حال عمومی‌ام در این ماه خوب بوده است.',
    'جای مناسبی برای مطالعه دارم.',
    'وقتی مشکل درسی دارم کسی کمکم می‌کند.',
  ];
  const baseEn = [
    'I can explain what I have read in my own words.',
    'I review study materials at regular intervals.',
    'I have a clear goal and study plan.',
    'I start schoolwork without procrastinating.',
    'I can stay calm during exams.',
    'My sleep and general mood have been good this month.',
    'I have a suitable place for studying.',
    'When I face a study problem, someone helps me.',
  ];
  if (stage === 'p') {
    baseFa[0] = 'فرزندم می‌تواند درس را با زبان خودش تعریف کند.';
    baseFa[1] = 'درس‌های قبلی را مرور می‌کند.';
    baseFa[2] = 'ساعت مشخصی برای تکالیف دارد.';
    baseFa[3] = 'تکالیف را بدون اصرار زیاد شروع می‌کند.';
    baseFa[4] = 'درباره مدرسه و امتحان آرام است.';
    baseFa[5] = 'خواب و خلق او در این ماه خوب بوده است.';
    baseEn[0] = 'My child can explain the lesson in their own words.';
    baseEn[1] = 'My child reviews previous lessons regularly.';
    baseEn[2] = 'My child has a set daily time for homework.';
    baseEn[3] = 'My child starts homework without heavy prompting.';
    baseEn[4] = 'My child feels calm about school and tests.';
    baseEn[5] = 'My child’s sleep and mood have been good this month.';
  } else if (stage === 'k') {
    baseFa[2] = 'برنامه هفتگی و آزمون آزمایشی منظم دارم.';
    baseFa[4] = 'در آزمون آزمایشی اضطرابم قابل مدیریت است.';
    baseEn[2] = 'I follow a regular weekly schedule and mock exams.';
    baseEn[4] = 'My anxiety during mock exams is manageable.';
  }
  return baseFa.map((fa, i) => ({ fa, en: baseEn[i], domainIndex: Math.floor(i / 2) }));
}

function toEnDigits(raw: unknown): string {
  return String(raw ?? '')
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

function cleanText(raw: unknown, max: number, multiline = false): string {
  const s = String(raw ?? '').trim();
  const re = multiline ? /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/g : /[<>\u0000-\u001f]/g;
  return s.replace(re, '').slice(0, max).trim();
}

function normalizeMobile(raw: unknown): string {
  const digits = toEnDigits(raw).replace(/[^0-9+]/g, '');
  if (/^09[0-9]{9}$/.test(digits)) return digits;
  if (/^9[0-9]{9}$/.test(digits)) return '0' + digits;
  if (/^\+989[0-9]{9}$/.test(digits)) return '0' + digits.slice(3);
  if (/^989[0-9]{9}$/.test(digits)) return '0' + digits.slice(2);
  return digits.slice(0, 16);
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const key = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${key}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = String(stored || '').split(':');
  if (parts.length !== 2) return false;
  try {
    const derived = scryptSync(password, parts[0], 64);
    const expected = Buffer.from(parts[1], 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashSessionToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

function csvSafeCell(v: unknown): string {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

async function getRbaSettings(db: DataSource): Promise<{ fee_irr: number; specialist_share_pct: number; lock_days: number }> {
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
  const windowMs = 30 * 24 * 60 * 60 * 1000;
  return paidDates.some((d) => Math.abs(evMs - d.getTime()) <= windowMs);
}

@Controller('api/v1/academic-tracking')
export class AcademicTrackingPublicController implements OnModuleInit {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  async onModuleInit() {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS rba_settings (
        key text PRIMARY KEY,
        value text NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS rba_users (
        id uuid PRIMARY KEY,
        code text NOT NULL UNIQUE,
        role text NOT NULL CHECK(role IN ('student','specialist')),
        full_name text NOT NULL,
        mobile text NOT NULL,
        password_hash text NOT NULL,
        stage text CHECK(stage IS NULL OR stage IN ('p','m1','m2','k')),
        license_number text NOT NULL DEFAULT '',
        is_approved boolean NOT NULL DEFAULT false,
        assigned_specialist_id uuid REFERENCES rba_users(id) ON DELETE SET NULL,
        linked_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
        rules_accepted_at timestamptz NOT NULL DEFAULT now(),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_users_role_created ON rba_users(role, created_at DESC);
      CREATE INDEX IF NOT EXISTS rba_users_assigned_sp ON rba_users(assigned_specialist_id);
      CREATE TABLE IF NOT EXISTS rba_sessions (
        token_hash text PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE,
        expires_at timestamptz NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS rba_evaluations (
        id uuid PRIMARY KEY,
        student_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE,
        stage text NOT NULL CHECK(stage IN ('p','m1','m2','k')),
        answers_json jsonb NOT NULL,
        scores_json jsonb NOT NULL,
        lowest_domain integer NOT NULL DEFAULT 0,
        specialist_note text NOT NULL DEFAULT '',
        note_by_rba_id uuid REFERENCES rba_users(id) ON DELETE SET NULL,
        note_by_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,
        note_updated_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_evals_student_created ON rba_evaluations(student_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS rba_payments (
        id uuid PRIMARY KEY,
        student_id uuid NOT NULL REFERENCES rba_users(id) ON DELETE CASCADE,
        specialist_id uuid REFERENCES rba_users(id) ON DELETE SET NULL,
        amount_irr integer NOT NULL CHECK(amount_irr > 0),
        specialist_share_pct integer NOT NULL DEFAULT 60 CHECK(specialist_share_pct BETWEEN 0 AND 100),
        specialist_share_irr integer NOT NULL DEFAULT 0,
        authority text UNIQUE,
        payment_ref text,
        status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','failed')),
        locale text NOT NULL DEFAULT 'fa',
        paid_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS rba_payments_student ON rba_payments(student_id, paid_at DESC);
      INSERT INTO rba_settings(key, value) VALUES
        ('fee_irr', '3500000'),
        ('specialist_share_pct', '60'),
        ('lock_days', '30')
      ON CONFLICT (key) DO NOTHING;
    `);

    // Ensure Dr. Rahmani has a default approved specialist profile (P100001) linked to dr_rahmani staff account
    const [existingDr] = await this.db.query(`SELECT id FROM rba_users WHERE code = 'P100001' LIMIT 1`);
    if (!existingDr) {
      const [staffDr] = await this.db.query(`SELECT id FROM staff_accounts WHERE username = 'dr_rahmani' LIMIT 1`);
      await this.db.query(
        `INSERT INTO rba_users(id, code, role, full_name, mobile, password_hash, license_number, is_approved, linked_staff_id)
         VALUES($1, 'P100001', 'specialist', 'دکتر ابوالفضل رحمانی بادی', '09022770662', $2, '5797', true, $3)
         ON CONFLICT (code) DO NOTHING`,
        [randomUUID(), hashPassword(randomBytes(24).toString('hex')), staffDr?.id || null],
      );
    }
  }

  private extractBearer(authHeader?: string): string {
    if (typeof authHeader !== 'string') return '';
    const m = authHeader.trim().match(/^Bearer\s+([a-f0-9]{64})$/i);
    return m ? m[1] : '';
  }

  private async requireRbaUser(authHeader?: string) {
    const tok = this.extractBearer(authHeader);
    if (!tok) throw new UnauthorizedException('لطفاً ابتدا با کد اختصاصی خود وارد شوید.');
    const [u] = await this.db.query(
      `SELECT u.*, sp.code AS specialist_code, sp.full_name AS specialist_name
       FROM rba_sessions s
       JOIN rba_users u ON u.id = s.user_id
       LEFT JOIN rba_users sp ON sp.id = u.assigned_specialist_id
       WHERE s.token_hash = $1 AND s.expires_at > now()
       LIMIT 1`,
      [hashSessionToken(tok)],
    );
    if (!u) throw new UnauthorizedException('نشست شما منقضی شده است؛ لطفاً دوباره وارد شوید.');
    return u;
  }

  private async createSession(userId: string): Promise<string> {
    const raw = randomBytes(32).toString('hex');
    await this.db.query(
      `INSERT INTO rba_sessions(token_hash, user_id, expires_at) VALUES($1, $2, now() + interval '14 days')`,
      [hashSessionToken(raw), userId],
    );
    return raw;
  }

  private async generateUniqueCode(prefix: 'S' | 'P'): Promise<string> {
    for (let i = 0; i < 12; i++) {
      const code = `${prefix}${randomInt(100000, 999999)}`;
      const [exists] = await this.db.query(`SELECT 1 FROM rba_users WHERE code = $1`, [code]);
      if (!exists) return code;
    }
    return `${prefix}${Date.now().toString().slice(-6)}`;
  }

  @Get('config')
  @Header('Cache-Control', 'no-store')
  async config() {
    const settings = await getRbaSettings(this.db);
    const specialists = await this.db.query(
      `SELECT code, full_name FROM rba_users WHERE role = 'specialist' AND is_approved = true ORDER BY created_at ASC`,
    );
    return {
      stages: RBA_STAGES,
      domains: RBA_DOMAINS,
      settings,
      payment_enabled: paymentEnabled(),
      approved_specialists: specialists,
    };
  }

  @Post('register')
  @Header('Cache-Control', 'no-store')
  async register(@Body() b: Record<string, any>) {
    const role = b.role === 'specialist' ? 'specialist' : 'student';
    const fullName = cleanText(b.full_name, 140);
    const mobile = normalizeMobile(b.mobile);
    const password = String(b.password ?? '');
    const accept = b.accept === true || b.accept === 'true' || b.accept === '1';

    if (fullName.length < 2) throw new BadRequestException('نام و نام خانوادگی را کامل وارد کنید.');
    if (mobile.length < 10) throw new BadRequestException('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).');
    if (password.length < 8 || password.length > 100) throw new BadRequestException('رمز عبور باید حداقل ۸ نویسه باشد.');
    if (!accept) throw new BadRequestException('پذیرش قوانین و مقررات سامانه الزامی است.');

    let stage: RbaStage | null = null;
    let licenseNumber = '';
    let assignedSpecialistId: string | null = null;

    if (role === 'specialist') {
      licenseNumber = cleanText(b.license_number, 80);
      if (!licenseNumber) throw new BadRequestException('شماره نظام روان‌شناسی و مشاوره الزامی است.');
    } else {
      const rawStage = String(b.stage || 'm1');
      stage = (['p', 'm1', 'm2', 'k'].includes(rawStage) ? rawStage : 'm1') as RbaStage;
      const proCode = cleanText(b.pro_code, 32).toUpperCase();
      if (proCode) {
        const [sp] = await this.db.query(
          `SELECT id FROM rba_users WHERE UPPER(code) = $1 AND role = 'specialist' AND is_approved = true LIMIT 1`,
          [proCode],
        );
        if (!sp) throw new BadRequestException('کد متخصص واردشده معتبر یا تأییدشده نیست.');
        assignedSpecialistId = sp.id;
      }
    }

    const code = await this.generateUniqueCode(role === 'specialist' ? 'P' : 'S');
    const id = randomUUID();
    await this.db.query(
      `INSERT INTO rba_users(id, code, role, full_name, mobile, password_hash, stage, license_number, is_approved, assigned_specialist_id)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, code, role, fullName, mobile, hashPassword(password), stage, licenseNumber, role === 'student', assignedSpecialistId],
    );

    const token = await this.createSession(id);
    return {
      ok: true,
      token,
      code,
      role,
      full_name: fullName,
      is_approved: role === 'student',
    };
  }

  @Post('login')
  @Header('Cache-Control', 'no-store')
  async login(@Body() b: Record<string, any>) {
    const identifier = cleanText(b.code || b.identifier, 64);
    const password = String(b.password ?? '');
    if (!identifier || !password) throw new BadRequestException('کد اختصاصی (یا موبایل) و رمز عبور را وارد کنید.');

    const upperCode = toEnDigits(identifier).trim().toUpperCase();
    const normMob = normalizeMobile(identifier);
    const rows = await this.db.query(
      `SELECT * FROM rba_users WHERE UPPER(code) = $1 OR ($2 <> '' AND mobile = $2) ORDER BY created_at DESC LIMIT 5`,
      [upperCode, normMob],
    );
    const matched = rows.find((u: any) => verifyPassword(password, u.password_hash));
    if (!matched) throw new UnauthorizedException('کد اختصاصی/موبایل یا رمز عبور نادرست است.');

    const token = await this.createSession(matched.id);
    return {
      ok: true,
      token,
      code: matched.code,
      role: matched.role,
      full_name: matched.full_name,
      is_approved: Boolean(matched.is_approved),
    };
  }

  @Post('logout')
  @Header('Cache-Control', 'no-store')
  async logout(@Headers('authorization') auth?: string) {
    const tok = this.extractBearer(auth);
    if (tok) {
      await this.db.query(`DELETE FROM rba_sessions WHERE token_hash = $1`, [hashSessionToken(tok)]);
    }
    return { ok: true };
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  async me(@Headers('authorization') auth?: string) {
    const u = await this.requireRbaUser(auth);
    const settings = await getRbaSettings(this.db);

    if (u.role === 'student') {
      const evals = await this.db.query(
        `SELECT id, stage, answers_json, scores_json, lowest_domain, specialist_note, note_updated_at, created_at
         FROM rba_evaluations WHERE student_id = $1 ORDER BY created_at DESC`,
        [u.id],
      );
      const pays = await this.db.query(
        `SELECT id, amount_irr, payment_ref, paid_at FROM rba_payments WHERE student_id = $1 AND status = 'paid' AND paid_at IS NOT NULL ORDER BY paid_at DESC`,
        [u.id],
      );
      const paidDates = pays.map((p: any) => new Date(p.paid_at));
      const lockMs = settings.lock_days * 24 * 60 * 60 * 1000;
      const lastEval = evals[0] || null;
      const nextUnlockAt = lastEval && lockMs > 0 ? new Date(new Date(lastEval.created_at).getTime() + lockMs) : null;
      const canSubmit = !nextUnlockAt || Date.now() >= nextUnlockAt.getTime();

      const mappedEvals = evals.map((ev: any) => {
        const unlocked = isEvaluationUnlocked(ev.created_at, paidDates, settings.fee_irr);
        return {
          id: ev.id,
          stage: ev.stage,
          scores: ev.scores_json,
          lowest_domain: ev.lowest_domain,
          created_at: ev.created_at,
          unlocked,
          has_note: Boolean(ev.specialist_note && String(ev.specialist_note).trim()),
          specialist_note: unlocked ? ev.specialist_note || '' : '',
          note_updated_at: unlocked ? ev.note_updated_at : null,
        };
      });

      return {
        user: {
          id: u.id,
          code: u.code,
          role: u.role,
          full_name: u.full_name,
          mobile: u.mobile,
          stage: u.stage || 'm1',
          specialist_code: u.specialist_code || null,
          specialist_name: u.specialist_name || null,
        },
        settings,
        payment_enabled: paymentEnabled(),
        items: rbaItemsForStage(u.stage || 'm1'),
        can_submit: canSubmit,
        next_unlock_at: canSubmit ? null : nextUnlockAt?.toISOString() || null,
        needs_payment_for_latest: Boolean(mappedEvals.length && !mappedEvals[0].unlocked && settings.fee_irr > 0),
        evaluations: mappedEvals,
        payments: pays,
      };
    }

    // Specialist view
    if (!u.is_approved) {
      return {
        user: {
          id: u.id,
          code: u.code,
          role: u.role,
          full_name: u.full_name,
          mobile: u.mobile,
          license_number: u.license_number,
          is_approved: false,
        },
        settings,
        students: [],
      };
    }

    const students = await this.db.query(
      `SELECT id, code, full_name, mobile, stage, created_at FROM rba_users WHERE role = 'student' AND assigned_specialist_id = $1 ORDER BY created_at DESC`,
      [u.id],
    );
    const studentIds = students.map((s: any) => s.id);
    const evals = studentIds.length
      ? await this.db.query(
          `SELECT id, student_id, stage, answers_json, scores_json, lowest_domain, specialist_note, note_updated_at, created_at
           FROM rba_evaluations WHERE student_id = ANY($1::uuid[]) ORDER BY created_at DESC`,
          [studentIds],
        )
      : [];
    const pays = studentIds.length
      ? await this.db.query(
          `SELECT student_id, paid_at FROM rba_payments WHERE student_id = ANY($1::uuid[]) AND status = 'paid' AND paid_at IS NOT NULL`,
          [studentIds],
        )
      : [];

    const payByStu: Record<string, Date[]> = {};
    for (const p of pays) (payByStu[p.student_id] = payByStu[p.student_id] || []).push(new Date(p.paid_at));

    const evalByStu: Record<string, any[]> = {};
    for (const ev of evals) {
      const unlocked = isEvaluationUnlocked(ev.created_at, payByStu[ev.student_id] || [], settings.fee_irr);
      (evalByStu[ev.student_id] = evalByStu[ev.student_id] || []).push({ ...ev, unlocked });
    }

    const [shareRow] = await this.db.query(
      `SELECT count(*)::int AS paid_count, COALESCE(sum(specialist_share_irr),0)::bigint AS total_share_irr
       FROM rba_payments WHERE specialist_id = $1 AND status = 'paid'`,
      [u.id],
    );

    return {
      user: {
        id: u.id,
        code: u.code,
        role: u.role,
        full_name: u.full_name,
        mobile: u.mobile,
        license_number: u.license_number,
        is_approved: true,
      },
      settings,
      earnings: {
        paid_count: shareRow?.paid_count || 0,
        total_share_irr: Number(shareRow?.total_share_irr || 0),
      },
      students: students.map((s: any) => ({ ...s, evaluations: evalByStu[s.id] || [] })),
    };
  }

  @Post('evaluations')
  @Header('Cache-Control', 'no-store')
  async submitEvaluation(@Headers('authorization') auth: string | undefined, @Body() b: Record<string, any>) {
    const u = await this.requireRbaUser(auth);
    if (u.role !== 'student') throw new ForbiddenException('ثبت ارزیابی فقط برای حساب دانش‌آموز مجاز است.');
    const settings = await getRbaSettings(this.db);

    const [last] = await this.db.query(
      `SELECT created_at FROM rba_evaluations WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [u.id],
    );
    if (last && settings.lock_days > 0) {
      const diff = Date.now() - new Date(last.created_at).getTime();
      if (diff < settings.lock_days * 24 * 60 * 60 * 1000) {
        throw new BadRequestException(`ارزیابی بعدی ${settings.lock_days} روز پس از ارزیابی قبلی باز می‌شود.`);
      }
    }

    const rawAns = Array.isArray(b.answers) ? b.answers.map((x: any) => Number(x)) : [];
    if (rawAns.length !== 8 || rawAns.some((x) => !Number.isInteger(x) || x < 1 || x > 5)) {
      throw new BadRequestException('لطفاً به همه ۸ پرسش پاسخ دهید (امتیاز ۱ تا ۵).');
    }

    const scores: number[] = [];
    for (let d = 0; d < 4; d++) {
      scores.push(Math.round(((rawAns[2 * d] + rawAns[2 * d + 1] - 2) / 8) * 100));
    }
    let lowest = 0;
    for (let d = 1; d < 4; d++) {
      if (scores[d] < scores[lowest]) lowest = d;
    }

    const stage = (['p', 'm1', 'm2', 'k'].includes(String(u.stage)) ? u.stage : 'm1') as RbaStage;
    const id = randomUUID();
    await this.db.query(
      `INSERT INTO rba_evaluations(id, student_id, stage, answers_json, scores_json, lowest_domain)
       VALUES($1,$2,$3,$4::jsonb,$5::jsonb,$6)`,
      [id, u.id, stage, JSON.stringify(rawAns), JSON.stringify(scores), lowest],
    );
    return { ok: true, id, scores, lowest_domain: lowest };
  }

  @Post('evaluations/:id/note')
  @Header('Cache-Control', 'no-store')
  async saveSpecialistNote(
    @Headers('authorization') auth: string | undefined,
    @Param('id', ParseUUIDPipe) evalId: string,
    @Body() b: Record<string, any>,
  ) {
    const u = await this.requireRbaUser(auth);
    if (u.role !== 'specialist' || !u.is_approved) throw new ForbiddenException('دسترسی متخصص تأییدشده لازم است.');
    const note = cleanText(b.note, 8000, true);
    const [ev] = await this.db.query(
      `SELECT e.id, s.assigned_specialist_id FROM rba_evaluations e JOIN rba_users s ON s.id = e.student_id WHERE e.id = $1`,
      [evalId],
    );
    if (!ev) throw new NotFoundException('ارزیابی یافت نشد.');
    if (ev.assigned_specialist_id !== u.id) throw new ForbiddenException('این دانش‌آموز به شما تخصیص داده نشده است.');
    await this.db.query(
      `UPDATE rba_evaluations SET specialist_note = $2, note_by_rba_id = $3, note_updated_at = now() WHERE id = $1`,
      [evalId, note, u.id],
    );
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
    const locale = b?.lang === 'en' ? 'en' : 'fa';
    const data = await gateway('request', {
      amount: settings.fee_irr,
      currency: 'IRR',
      description: `تحلیل و برنامه ۳۰ روزه سامانه رصد تحصیلی آرامش بادصبا (${u.code})`,
      callback_url: `${origin}/api/v1/academic-tracking/payment-return`,
    });
    if (data.code !== 100 || typeof data.authority !== 'string' || !/^A[A-Za-z0-9]{35}$/.test(data.authority)) {
      throw new BadGatewayException('درگاه پرداخت درخواست را تأیید نکرد.');
    }

    const shareIrr = Math.round((settings.fee_irr * settings.specialist_share_pct) / 100);
    await this.db.query(
      `INSERT INTO rba_payments(id, student_id, specialist_id, amount_irr, specialist_share_pct, specialist_share_irr, authority, status, locale)
       VALUES($1,$2,$3,$4,$5,$6,$7,'pending',$8)`,
      [
        randomUUID(),
        u.id,
        u.assigned_specialist_id || null,
        settings.fee_irr,
        settings.specialist_share_pct,
        shareIrr,
        data.authority,
        locale,
      ],
    );
    return { url: startPay + data.authority };
  }

  @Get('payment-return')
  async paymentReturn(@Query('Authority') authority: string, @Query('Status') status: string, @Res() res: Response) {
    let target = '/academic-tracking/?paid=0';
    const auth = typeof authority === 'string' ? authority.trim() : '';
    if (auth && /^A[A-Za-z0-9]{35}$/.test(auth)) {
      const [p] = await this.db.query(`SELECT * FROM rba_payments WHERE authority = $1`, [auth]);
      if (p) {
        const prefix = p.locale === 'en' ? '/en/academic-tracking/' : '/academic-tracking/';
        if (p.status === 'paid') {
          target = `${prefix}?paid=1&ref=${encodeURIComponent(String(p.payment_ref || ''))}`;
        } else if (status === 'OK') {
          try {
            const v = await gateway('verify', { amount: Number(p.amount_irr), authority: auth });
            if ([100, 101].includes(v.code) && /^\d{1,24}$/.test(String(v.ref_id)) && String(v.ref_id) !== '0') {
              await this.db.query(
                `UPDATE rba_payments SET status = 'paid', payment_ref = $2, paid_at = now() WHERE id = $1`,
                [p.id, String(v.ref_id)],
              );
              target = `${prefix}?paid=1&ref=${encodeURIComponent(String(v.ref_id))}`;
            } else {
              await this.db.query(`UPDATE rba_payments SET status = 'failed' WHERE id = $1`, [p.id]);
              target = `${prefix}?paid=0`;
            }
          } catch {
            target = `${prefix}?paid=0`;
          }
        } else {
          await this.db.query(`UPDATE rba_payments SET status = 'failed' WHERE id = $1`, [p.id]);
          target = `${prefix}?paid=0`;
        }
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
    let [sp] = await this.db.query(
      `SELECT id, code, full_name FROM rba_users WHERE role = 'specialist' AND linked_staff_id = $1 LIMIT 1`,
      [req.staff.id],
    );
    if (!sp) {
      const [app] = await this.db.query(
        `SELECT full_name, phone, license_number FROM specialist_applications WHERE approved_staff_id = $1 AND status = 'approved' LIMIT 1`,
        [req.staff.id],
      );
      const code = `P${randomInt(100000, 999999)}`;
      const id = randomUUID();
      await this.db.query(
        `INSERT INTO rba_users(id, code, role, full_name, mobile, password_hash, license_number, is_approved, linked_staff_id)
         VALUES($1,$2,'specialist',$3,$4,$5,$6,true,$7)`,
        [id, code, app?.full_name || req.staff.username, normalizeMobile(app?.phone || '09000000000'), hashPassword(randomBytes(24).toString('hex')), app?.license_number || '—', req.staff.id],
      );
      sp = { id, code, full_name: app?.full_name || req.staff.username };
    }

    const students = await this.db.query(
      `SELECT id, code, full_name, mobile, stage, created_at FROM rba_users WHERE role = 'student' AND assigned_specialist_id = $1 ORDER BY created_at DESC`,
      [sp.id],
    );
    const ids = students.map((s: any) => s.id);
    const evals = ids.length
      ? await this.db.query(
          `SELECT id, student_id, stage, answers_json, scores_json, lowest_domain, specialist_note, note_updated_at, created_at
           FROM rba_evaluations WHERE student_id = ANY($1::uuid[]) ORDER BY created_at DESC`,
          [ids],
        )
      : [];
    const evalMap: Record<string, any[]> = {};
    for (const ev of evals) (evalMap[ev.student_id] = evalMap[ev.student_id] || []).push(ev);

    return {
      specialist: sp,
      settings,
      students: students.map((s: any) => ({ ...s, evaluations: evalMap[s.id] || [] })),
    };
  }

  @Patch('evaluations/:id/note')
  async updateNote(
    @Param('id', ParseUUIDPipe) evalId: string,
    @Body() b: Record<string, any>,
    @Req() req: { staff: { id: string } },
  ) {
    const [sp] = await this.db.query(`SELECT id FROM rba_users WHERE role = 'specialist' AND linked_staff_id = $1 LIMIT 1`, [req.staff.id]);
    if (!sp) throw new ForbiddenException('پروفایل متخصص رصد تحصیلی یافت نشد.');
    const [ev] = await this.db.query(
      `SELECT e.id, s.assigned_specialist_id FROM rba_evaluations e JOIN rba_users s ON s.id = e.student_id WHERE e.id = $1`,
      [evalId],
    );
    if (!ev) throw new NotFoundException();
    if (ev.assigned_specialist_id !== sp.id) throw new ForbiddenException();
    const note = cleanText(b.note, 8000, true);
    await this.db.query(
      `UPDATE rba_evaluations SET specialist_note = $2, note_by_rba_id = $3, note_by_staff_id = $4, note_updated_at = now() WHERE id = $1`,
      [evalId, note, sp.id, req.staff.id],
    );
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
    const specialists = await this.db.query(
      `SELECT u.id, u.code, u.full_name, u.mobile, u.license_number, u.is_approved, u.created_at,
        (SELECT count(*)::int FROM rba_users st WHERE st.role='student' AND st.assigned_specialist_id=u.id) AS student_count,
        (SELECT count(*)::int FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS paid_orders,
        (SELECT COALESCE(sum(p.amount_irr),0)::bigint FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS gross_irr,
        (SELECT COALESCE(sum(p.specialist_share_irr),0)::bigint FROM rba_payments p WHERE p.specialist_id=u.id AND p.status='paid') AS share_irr
       FROM rba_users u WHERE u.role = 'specialist' ORDER BY u.created_at ASC`,
    );

    const students = await this.db.query(
      `SELECT u.id, u.code, u.full_name, u.mobile, u.stage, u.assigned_specialist_id, u.created_at,
        sp.full_name AS specialist_name, sp.code AS specialist_code,
        (SELECT count(*)::int FROM rba_evaluations e WHERE e.student_id=u.id) AS eval_count,
        (SELECT max(e.created_at) FROM rba_evaluations e WHERE e.student_id=u.id) AS last_eval_at,
        (SELECT count(*)::int FROM rba_payments p WHERE p.student_id=u.id AND p.status='paid') AS paid_count
       FROM rba_users u
       LEFT JOIN rba_users sp ON sp.id = u.assigned_specialist_id
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC`,
    );

    const validStage = stageFilter && ['p', 'm1', 'm2', 'k'].includes(stageFilter) ? stageFilter : null;
    const evals = await this.db.query(
      `SELECT e.id, e.student_id, e.stage, e.answers_json, e.scores_json, e.lowest_domain, e.specialist_note, e.note_updated_at, e.created_at,
        s.code AS student_code, s.full_name AS student_name
       FROM rba_evaluations e
       JOIN rba_users s ON s.id = e.student_id
       WHERE ($1::text IS NULL OR e.stage = $1)
       ORDER BY e.created_at DESC LIMIT 300`,
      [validStage],
    );

    const domainSums = [0, 0, 0, 0];
    let domainCount = 0;
    for (const ev of evals) {
      const sc = Array.isArray(ev.scores_json) ? ev.scores_json : [];
      if (sc.length === 4) {
        for (let i = 0; i < 4; i++) domainSums[i] += Number(sc[i] || 0);
        domainCount++;
      }
    }
    const domainAvgs = domainSums.map((s) => (domainCount ? Math.round(s / domainCount) : 0));

    const [fin] = await this.db.query(
      `SELECT count(*)::int AS paid_count, COALESCE(sum(amount_irr),0)::bigint AS gross_irr, COALESCE(sum(specialist_share_irr),0)::bigint AS share_irr
       FROM rba_payments WHERE status = 'paid'`,
    );

    return {
      settings,
      stages: RBA_STAGES,
      domains: RBA_DOMAINS,
      stats: {
        student_count: students.length,
        specialist_count: specialists.length,
        evaluation_count: evals.length,
        paid_count: fin?.paid_count || 0,
        gross_irr: Number(fin?.gross_irr || 0),
        specialist_share_irr: Number(fin?.share_irr || 0),
        institute_share_irr: Math.max(0, Number(fin?.gross_irr || 0) - Number(fin?.share_irr || 0)),
        domain_averages: domainAvgs,
      },
      specialists,
      students,
      evaluations: evals,
    };
  }

  @Patch('settings')
  async updateSettings(@Body() b: Record<string, any>) {
    const cur = await getRbaSettings(this.db);
    const feeIrr = b.fee_irr !== undefined ? Math.max(0, Math.min(500_000_000, Math.round(Number(b.fee_irr) || 0))) : cur.fee_irr;
    const sharePct =
      b.specialist_share_pct !== undefined
        ? Math.max(0, Math.min(100, Math.round(Number(b.specialist_share_pct) || 0)))
        : cur.specialist_share_pct;
    const lockDays =
      b.lock_days !== undefined ? Math.max(0, Math.min(90, Math.round(Number(b.lock_days) || 0))) : cur.lock_days;

    for (const [k, v] of [
      ['fee_irr', String(feeIrr)],
      ['specialist_share_pct', String(sharePct)],
      ['lock_days', String(lockDays)],
    ]) {
      await this.db.query(
        `INSERT INTO rba_settings(key, value, updated_at) VALUES($1,$2,now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [k, v],
      );
    }
    return { ok: true, settings: { fee_irr: feeIrr, specialist_share_pct: sharePct, lock_days: lockDays } };
  }

  @Patch('specialists/:id/approval')
  async setApproval(@Param('id', ParseUUIDPipe) id: string, @Body() b: Record<string, any>) {
    const ok = Boolean(b.is_approved);
    const rows = await this.db.query(
      `UPDATE rba_users SET is_approved = $2, updated_at = now() WHERE id = $1 AND role = 'specialist' RETURNING id, is_approved`,
      [id, ok],
    );
    if (!rows.length) throw new NotFoundException('متخصص یافت نشد.');
    return rows[0];
  }

  @Patch('students/:id/assign')
  async assignStudent(@Param('id', ParseUUIDPipe) studentId: string, @Body() b: Record<string, any>) {
    const spId = b.specialist_id ? String(b.specialist_id).trim() : null;
    if (spId) {
      if (!/^[0-9a-f-]{36}$/i.test(spId)) throw new BadRequestException('شناسه متخصص نامعتبر است.');
      const [sp] = await this.db.query(`SELECT id FROM rba_users WHERE id = $1 AND role = 'specialist' AND is_approved = true`, [spId]);
      if (!sp) throw new BadRequestException('متخصص انتخاب‌شده تأییدشده نیست.');
    }
    const rows = await this.db.query(
      `UPDATE rba_users SET assigned_specialist_id = $2, updated_at = now() WHERE id = $1 AND role = 'student' RETURNING id, assigned_specialist_id`,
      [studentId, spId],
    );
    if (!rows.length) throw new NotFoundException('دانش‌آموز یافت نشد.');
    return rows[0];
  }

  @Patch('evaluations/:id/note')
  async managerNote(
    @Param('id', ParseUUIDPipe) evalId: string,
    @Body() b: Record<string, any>,
    @Req() req: { staff: { id: string } },
  ) {
    const note = cleanText(b.note, 8000, true);
    const rows = await this.db.query(
      `UPDATE rba_evaluations SET specialist_note = $2, note_by_staff_id = $3, note_updated_at = now() WHERE id = $1 RETURNING id`,
      [evalId, note, req.staff.id],
    );
    if (!rows.length) throw new NotFoundException('ارزیابی یافت نشد.');
    return { ok: true };
  }

  @Post('students/:id/manual-unlock')
  async manualUnlock(@Param('id', ParseUUIDPipe) studentId: string) {
    const [st] = await this.db.query(`SELECT id, assigned_specialist_id FROM rba_users WHERE id = $1 AND role = 'student'`, [studentId]);
    if (!st) throw new NotFoundException('دانش‌آموز یافت نشد.');
    const settings = await getRbaSettings(this.db);
    const amt = Math.max(1000, settings.fee_irr || 1000);
    const shareIrr = Math.round((amt * settings.specialist_share_pct) / 100);
    await this.db.query(
      `INSERT INTO rba_payments(id, student_id, specialist_id, amount_irr, specialist_share_pct, specialist_share_irr, payment_ref, status, paid_at)
       VALUES($1,$2,$3,$4,$5,$6,$7,'paid',now())`,
      [randomUUID(), st.id, st.assigned_specialist_id || null, amt, settings.specialist_share_pct, shareIrr, 'MANUAL-' + Date.now().toString().slice(-6)],
    );
    return { ok: true };
  }

  @Get('export.csv')
  async exportCsv(@Res() res: Response) {
    const stageMap: Record<string, string> = {};
    for (const st of RBA_STAGES) stageMap[st.key] = st.fa;
    const rows = await this.db.query(
      `SELECT e.created_at, e.stage, e.scores_json, e.specialist_note,
        s.code AS student_code, s.full_name AS student_name, s.mobile AS student_mobile,
        sp.full_name AS specialist_name, sp.code AS specialist_code
       FROM rba_evaluations e
       JOIN rba_users s ON s.id = e.student_id
       LEFT JOIN rba_users sp ON sp.id = s.assigned_specialist_id
       ORDER BY s.code, e.created_at DESC`,
    );
    const headers = ['کد دانش‌آموز', 'نام دانش‌آموز', 'موبایل', 'دوره', 'متخصص', 'تاریخ ارزیابی', ...RBA_DOMAINS.map((d) => d.fa), 'تحلیل متخصص'];
    const lines = [headers.map(csvSafeCell).join(',')];
    for (const r of rows) {
      const sc = Array.isArray(r.scores_json) ? r.scores_json : [0, 0, 0, 0];
      const dt = r.created_at ? new Date(r.created_at).toLocaleDateString('fa-IR', { timeZone: 'Asia/Tehran' }) : '';
      lines.push(
        [
          r.student_code,
          r.student_name,
          r.student_mobile,
          stageMap[r.stage] || r.stage,
          r.specialist_name ? `${r.specialist_name} (${r.specialist_code})` : '—',
          dt,
          sc[0] ?? 0,
          sc[1] ?? 0,
          sc[2] ?? 0,
          sc[3] ?? 0,
          r.specialist_note || '',
        ]
          .map(csvSafeCell)
          .join(','),
      );
    }
    const csv = '\uFEFF' + lines.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="saba-academic-tracking-report.csv"');
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(csv);
  }
}
