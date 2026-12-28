import { chromium as playwright } from 'playwright-core';
import { chromiumRuntime } from './chromium-loader';
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Header,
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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { chmod, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { DataSource, MigrationInterface, QueryRunner } from 'typeorm';
import { autoFillObjectPairs, slugifyFromText } from './auto-translate';
import { EnvNotificationProvider } from './notifications';
import { gateway, paymentEnabled, startPay } from './payments';
import { ManagerGuard } from './panels';

type UploadedMaterial = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

const MAX_MATERIAL_BYTES = 25 * 1024 * 1024;

const ALLOWED_MATERIALS: Record<string, { mime: string; check: (b: Buffer) => boolean }> = {
  '.pdf': {
    mime: 'application/pdf',
    check: (b) => b.length >= 4 && b.subarray(0, 4).toString('ascii') === '%PDF',
  },
  '.pptx': {
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    check: (b) => b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b,
  },
  '.ppt': {
    mime: 'application/vnd.ms-powerpoint',
    check: (b) => b.length >= 4 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0,
  },
  '.jpg': {
    mime: 'image/jpeg',
    check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  '.jpeg': {
    mime: 'image/jpeg',
    check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  '.png': {
    mime: 'image/png',
    check: (b) => b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  '.webp': {
    mime: 'image/webp',
    check: (b) => b.length >= 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
};

function materialsRoot() {
  const base = resolve(
    process.env.PRIVATE_UPLOAD_DIR ||
      (process.env.NODE_ENV === 'test' ? '/tmp/rahmani-private-uploads' : '../private-uploads'),
  );
  return resolve(base, 'webinar-materials');
}

function toLatinDigits(s: string): string {
  return s
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

function cleanStr(v: unknown, max = 300): string {
  return String(v ?? '').trim().slice(0, max);
}

function normalizePhone(v: unknown): string {
  const d = toLatinDigits(String(v ?? '')).replace(/[^0-9+]/g, '');
  if (d.startsWith('+98') && d.length === 13) return '0' + d.slice(3);
  if (d.startsWith('98') && d.length === 12) return '0' + d.slice(2);
  if (d.length === 10 && d.startsWith('9')) return '0' + d;
  return d;
}

function generateCode(prefix: string, len = 6): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  return prefix ? `${prefix}-${out}` : out;
}

function signWebinarRoomUrl(
  room: string,
  role: 'host' | 'participant',
  subjectId: string,
  displayName: string,
  muteOnEntry: boolean,
  perms?: { allowChat?: boolean; allowMic?: boolean; allowCam?: boolean },
): { url: string; authenticated_room: boolean } {
  const base = (process.env.VIDEO_PROVIDER_BASE_URL || 'https://meet.jit.si').replace(/\/+$/, '');
  const secret = (process.env.JITSI_JWT_SECRET || '').trim();
  const appId = (process.env.JITSI_APP_ID || '').trim();
  const isMod = role === 'host';

  const hostToolbar = [
    'microphone',
    'camera',
    'desktop',
    'chat',
    'raisehand',
    'participants-pane',
    'tileview',
    'fullscreen',
    'recording',
    'mute-everyone',
    'mute-video-everyone',
    'security',
    'settings',
    'hangup',
  ];
  const allowChat = perms?.allowChat !== false;
  const allowMic = perms?.allowMic !== false;
  const allowCam = perms?.allowCam !== false;
  const participantToolbar = [
    ...(allowMic ? ['microphone'] : []),
    ...(allowCam ? ['camera'] : []),
    ...(allowChat ? ['chat'] : []),
    'raisehand',
    'tileview',
    'fullscreen',
    'settings',
    'hangup',
  ];

  const restrictedMedia = !isMod && (!allowMic || !allowCam || !allowChat);
  const hashParts = [
    `userInfo.displayName=${encodeURIComponent(JSON.stringify(displayName || (isMod ? 'Host' : 'Participant')))}`,
    `config.prejoinPageEnabled=${restrictedMedia ? 'false' : 'true'}`,
    `config.prejoinConfig.enabled=${restrictedMedia ? 'false' : 'true'}`,
    'config.disableInviteFunctions=true',
    'config.hideAddRoomButton=true',
    `config.toolbarButtons=${encodeURIComponent(JSON.stringify(isMod ? hostToolbar : participantToolbar))}`,
  ];

  if (isMod) {
    hashParts.push(
      'config.disableRemoteMute=false',
      'config.participantsPane.hideModeratorSettingsTab=false',
      'config.participantsPane.hideMoreActionsButton=false',
      'config.participantsPane.hideMuteAllButton=false',
      'config.localRecording.disable=false',
      'config.localRecording.notifyAllParticipants=true',
      'config.localRecording.disableSelfRecording=false',
    );
  } else {
    hashParts.push(
      'config.localRecording.disable=true',
      'config.localRecording.disableSelfRecording=true',
      'config.disableRemoteMute=true',
      'config.disableProfile=true',
      'config.remoteVideoMenu.disableKick=true',
      'config.remoteVideoMenu.disableGrantModerator=true',
      'config.participantsPane.hideModeratorSettingsTab=true',
      'config.participantsPane.hideMoreActionsButton=true',
      'config.participantsPane.hideMuteAllButton=true',
    );
    if (!allowChat || !allowMic || !allowCam) {
      hashParts.push('config.disableShortcuts=true');
    }
    if (!allowChat) {
      hashParts.push('config.disableChat=true', 'config.disablePolls=true');
    }
    if (muteOnEntry || !allowMic) {
      hashParts.push('config.startWithAudioMuted=true');
    }
    if (!allowMic) {
      hashParts.push('config.startAudioMuted=0');
    }
    if (muteOnEntry || !allowCam) {
      hashParts.push('config.startWithVideoMuted=true');
    }
    if (!allowCam) {
      hashParts.push('config.startVideoMuted=0');
    }
    if (!allowMic && !allowCam) {
      hashParts.push('config.disableInitialGUM=true', 'config.startSilent=false');
    }
  }

  const hash = `#${hashParts.join('&')}`;
  if (!secret || !appId) {
    return { url: `${base}/${room}${hash}`, authenticated_room: false };
  }
  const b64url = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    aud: 'jitsi',
    iss: appId,
    sub: new URL(base).hostname,
    room,
    exp: now + 14400,
    nbf: now - 30,
    moderator: isMod,
    context: {
      user: {
        id: subjectId,
        name: displayName || (isMod ? 'Moderator' : 'Participant'),
        moderator: isMod,
        affiliation: isMod ? 'owner' : 'member',
        allow_chat: isMod ? true : allowChat,
        allow_mic: isMod ? true : allowMic,
        allow_cam: isMod ? true : allowCam,
      },
      features: {
        recording: isMod,
        livestreaming: false,
        'screen-sharing': isMod,
        'file-upload': isMod,
        chat: isMod ? true : allowChat,
      },
    },
  };
  const body = `${b64url(header)}.${b64url(payload)}`;
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return { url: `${base}/${room}?jwt=${body}.${sig}${hash}`, authenticated_room: true };
}

export class Webinars1795046400055 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`
      CREATE TABLE IF NOT EXISTS webinars (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slug text NOT NULL UNIQUE,
        title_fa text NOT NULL,
        title_en text NOT NULL DEFAULT '',
        description_fa text NOT NULL DEFAULT '',
        description_en text NOT NULL DEFAULT '',
        speaker_fa text NOT NULL DEFAULT '',
        speaker_en text NOT NULL DEFAULT '',
        organization_name text NOT NULL DEFAULT '',
        starts_at timestamptz NOT NULL,
        duration_minutes integer NOT NULL DEFAULT 90,
        capacity integer NOT NULL DEFAULT 45,
        fee_irr integer NOT NULL DEFAULT 0,
        access_code text NOT NULL DEFAULT '',
        meeting_room text NOT NULL UNIQUE,
        status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','completed','cancelled')),
        allow_certificates boolean NOT NULL DEFAULT true,
        mute_on_entry boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await q.query(`
      CREATE TABLE IF NOT EXISTS webinar_registrations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        webinar_id uuid NOT NULL REFERENCES webinars(id) ON DELETE CASCADE,
        full_name text NOT NULL,
        phone text NOT NULL,
        email text NOT NULL DEFAULT '',
        organization text NOT NULL DEFAULT '',
        join_code text NOT NULL,
        payment_status text NOT NULL DEFAULT 'free' CHECK (payment_status IN ('free','org_code','pending','paid')),
        attended boolean NOT NULL DEFAULT false,
        joined_at timestamptz,
        join_count integer NOT NULL DEFAULT 0,
        certificate_code text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (webinar_id, phone)
      )
    `);
    await q.query(`
      CREATE TABLE IF NOT EXISTS webinar_materials (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        webinar_id uuid NOT NULL REFERENCES webinars(id) ON DELETE CASCADE,
        title text NOT NULL,
        original_name text NOT NULL,
        storage_key text NOT NULL UNIQUE,
        mime_type text NOT NULL,
        size_bytes integer NOT NULL,
        is_public boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await q.query(`
      CREATE TABLE IF NOT EXISTS webinar_questions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        webinar_id uuid NOT NULL REFERENCES webinars(id) ON DELETE CASCADE,
        author_name text NOT NULL,
        question_text text NOT NULL,
        answer_text text NOT NULL DEFAULT '',
        is_answered boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_webinars_starts_at ON webinars(starts_at DESC)`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_webinar_regs_wid ON webinar_registrations(webinar_id, created_at DESC)`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_webinar_mats_wid ON webinar_materials(webinar_id, created_at DESC)`);
    await q.query(`CREATE INDEX IF NOT EXISTS idx_webinar_qs_wid ON webinar_questions(webinar_id, created_at DESC)`);
  }

  async down(q: QueryRunner) {
    await q.query('DROP TABLE IF EXISTS webinar_questions');
    await q.query('DROP TABLE IF EXISTS webinar_materials');
    await q.query('DROP TABLE IF EXISTS webinar_registrations');
    await q.query('DROP TABLE IF EXISTS webinars');
  }
}

function webinarOfficialStampPath(): string {
  const base = resolve(
    process.env.PRIVATE_UPLOAD_DIR ||
      (process.env.NODE_ENV === 'test' ? '/tmp/rahmani-private-uploads' : '../private-uploads'),
  );
  return resolve(base, 'webinar-official-stamp.png');
}


function webinarTimingState(w: { starts_at: string; duration_minutes?: number; status?: string }) {
  const now = Date.now();
  const startMs = new Date(w.starts_at).getTime();
  const durMin = Math.max(15, Number(w.duration_minutes) || 90);
  const endMs = Number.isFinite(startMs) ? startMs + durMin * 60_000 : now;
  const openMs = Number.isFinite(startMs) ? startMs - 15 * 60_000 : now;
  const isCompleted = w.status === 'completed' || (Number.isFinite(endMs) && now >= endMs);
  const isEndedForEntry = w.status === 'completed' || (Number.isFinite(endMs) && now > endMs + 30 * 60_000);
  const notStartedYet = Number.isFinite(openMs) && now < openMs;
  const startsFa = Number.isFinite(startMs)
    ? new Date(startMs).toLocaleString('fa-IR-u-ca-persian-nu-arabext', {
        timeZone: 'Asia/Tehran',
        dateStyle: 'long',
        timeStyle: 'short',
      })
    : '';
  return { now, startMs, endMs, openMs, isCompleted, isEndedForEntry, notStartedYet, startsFa };
}

@Controller('api/v1/webinars')
export class WebinarsPublicController implements OnModuleInit {
  async onModuleInit() {
    await this.db.query(`ALTER TABLE webinars ADD COLUMN IF NOT EXISTS allow_participant_chat boolean NOT NULL DEFAULT true`).catch(() => {});
    await this.db.query(`ALTER TABLE webinars ADD COLUMN IF NOT EXISTS allow_participant_mic boolean NOT NULL DEFAULT true`).catch(() => {});
    await this.db.query(`ALTER TABLE webinars ADD COLUMN IF NOT EXISTS allow_participant_cam boolean NOT NULL DEFAULT true`).catch(() => {});
  }
  constructor(
    @Inject(DataSource) private readonly db: DataSource,
    @Inject(EnvNotificationProvider) private readonly notify: EnvNotificationProvider,
  ) {}

  @Get('assets/official-stamp')
  @Header('Cache-Control', 'no-cache')
  async getOfficialStamp(@Res() res: Response) {
    try {
      const data = await readFile(webinarOfficialStampPath());
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(data);
    } catch {
      throw new NotFoundException('Official stamp not uploaded yet');
    }
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async listPublic() {
    const rows = await this.db.query(`
      SELECT
        w.id, w.slug, w.title_fa, w.title_en, w.description_fa, w.description_en,
        w.speaker_fa, w.speaker_en, w.organization_name, w.starts_at, w.duration_minutes,
        w.capacity, w.fee_irr, (w.access_code <> '') AS has_access_code,
        CASE
          WHEN w.status = 'cancelled' THEN 'cancelled'
          WHEN w.status = 'completed' OR now() > w.starts_at + make_interval(mins => GREATEST(w.duration_minutes, 15) + 30) THEN 'completed'
          WHEN now() < w.starts_at THEN 'scheduled'
          WHEN now() >= w.starts_at AND now() <= w.starts_at + make_interval(mins => GREATEST(w.duration_minutes, 15)) THEN 'live'
          WHEN w.status = 'live' THEN 'live'
          ELSE 'scheduled'
        END AS status, w.allow_certificates, w.mute_on_entry, COALESCE(w.allow_participant_chat, true) AS allow_participant_chat, COALESCE(w.allow_participant_mic, true) AS allow_participant_mic, COALESCE(w.allow_participant_cam, true) AS allow_participant_cam, (w.allow_guest AND w.fee_irr = 0) AS allow_guest,
        (SELECT count(*)::int FROM webinar_registrations r WHERE r.webinar_id = w.id) AS registered_count,
        (SELECT count(*)::int FROM webinar_materials m WHERE m.webinar_id = w.id) AS materials_count
      FROM webinars w
      WHERE w.status <> 'cancelled'
      ORDER BY
        CASE
          WHEN w.status <> 'completed' AND now() >= w.starts_at AND now() <= w.starts_at + make_interval(mins => GREATEST(w.duration_minutes, 15) + 30) THEN 0
          WHEN w.status <> 'completed' AND now() < w.starts_at THEN 1
          ELSE 2
        END,
        w.starts_at ASC
    `);
    return { items: rows };
  }

  @Get('payment-return')
  async paymentReturn(
    @Query('Authority') authority: string,
    @Query('Status') status: string,
    @Res() res: Response,
  ) {
    let target = '/webinars/?paid=0';
    const auth = typeof authority === 'string' ? authority.trim() : '';
    if (auth && /^A[A-Za-z0-9]{35}$/.test(auth)) {
      const [row] = await this.db.query(
        `SELECT r.id, r.full_name, r.phone, r.email, r.join_code, r.payment_status, r.payment_ref, w.slug, w.title_fa, w.speaker_fa, w.starts_at, w.fee_irr
         FROM webinar_registrations r
         JOIN webinars w ON w.id = r.webinar_id
         WHERE r.payment_authority = $1`,
        [auth],
      );
      if (row) {
        const slugEnc = encodeURIComponent(row.slug);
        const credsQs = `&phone=${encodeURIComponent(row.phone)}&join_code=${encodeURIComponent(row.join_code)}`;
        if (row.payment_status === 'paid') {
          target = `/webinars/?slug=${slugEnc}&paid=1${row.payment_ref ? `&ref=${encodeURIComponent(row.payment_ref)}` : ''}${credsQs}`;
        } else if (status === 'OK') {
          try {
            const v = await gateway('verify', { amount: Number(row.fee_irr), authority: auth });
            if (
              [100, 101].includes(v.code) &&
              /^\d{1,24}$/.test(String(v.ref_id)) &&
              String(v.ref_id) !== '0'
            ) {
              await this.db.query(
                `UPDATE webinar_registrations
                 SET payment_status = 'paid', payment_ref = $2, paid_at = now()
                 WHERE id = $1 AND payment_status = 'pending'`,
                [row.id, String(v.ref_id)],
              );
              if (row.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
                const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
                const timing = webinarTimingState(row);
                void this.notify.sendEmail({
                  to: row.email,
                  template: 'webinar_paid',
                  data: {
                    subject: `تأیید پرداخت و کد ورود وبینار ${row.title_fa} — آرامش بادصبا`,
                    title: 'پرداخت شما تأیید شد و کد ورود وبینار آماده است',
                    intro: `${row.full_name} عزیز، پرداخت شهریه وبینار «${row.title_fa}» با موفقیت انجام شد. در زمان برگزاری (از ۱۵ دقیقه پیش از شروع) می‌توانید با کد ورود زیر وارد اتاق شوید:`,
                    code: row.join_code,
                    rows: [
                      ['عنوان وبینار', row.title_fa],
                      ['زمان شروع', timing.startsFa || ''],
                      ['شماره پیگیری بانکی', String(v.ref_id)],
                    ],
                    ctaUrl: `${origin}/webinars/?slug=${slugEnc}`,
                    ctaLabel: 'صفحه وبینار',
                  },
                }).catch(() => {});
              }
              target = `/webinars/?slug=${slugEnc}&paid=1&ref=${encodeURIComponent(String(v.ref_id))}${credsQs}`;
            } else {
              target = `/webinars/?slug=${slugEnc}&paid=0`;
            }
          } catch {
            target = `/webinars/?slug=${slugEnc}&paid=0`;
          }
        } else {
          target = `/webinars/?slug=${slugEnc}&paid=0`;
        }
      }
    }
    res.redirect(303, target);
  }

  @Get(':slug')
  @Header('Cache-Control', 'no-store')
  async detailPublic(@Param('slug') slug: string) {
    const [w] = await this.db.query(
      `
      SELECT
        w.id, w.slug, w.title_fa, w.title_en, w.description_fa, w.description_en,
        w.speaker_fa, w.speaker_en, w.organization_name, w.starts_at, w.duration_minutes,
        w.capacity, w.fee_irr, (w.access_code <> '') AS has_access_code,
        CASE
          WHEN w.status = 'cancelled' THEN 'cancelled'
          WHEN w.status = 'completed' OR now() > w.starts_at + make_interval(mins => GREATEST(w.duration_minutes, 15) + 30) THEN 'completed'
          WHEN now() < w.starts_at THEN 'scheduled'
          WHEN now() >= w.starts_at AND now() <= w.starts_at + make_interval(mins => GREATEST(w.duration_minutes, 15)) THEN 'live'
          WHEN w.status = 'live' THEN 'live'
          ELSE 'scheduled'
        END AS status, w.allow_certificates, w.mute_on_entry, COALESCE(w.allow_participant_chat, true) AS allow_participant_chat, COALESCE(w.allow_participant_mic, true) AS allow_participant_mic, COALESCE(w.allow_participant_cam, true) AS allow_participant_cam, (w.allow_guest AND w.fee_irr = 0) AS allow_guest,
        (SELECT count(*)::int FROM webinar_registrations r WHERE r.webinar_id = w.id) AS registered_count
      FROM webinars w
      WHERE w.slug = $1 AND w.status <> 'cancelled'
      `,
      [slug],
    );
    if (!w) throw new NotFoundException('Webinar not found');
    const materials = await this.db.query(
      `SELECT id, title, original_name, mime_type, size_bytes, is_public, created_at
       FROM webinar_materials WHERE webinar_id = $1 ORDER BY created_at ASC`,
      [w.id],
    );
    const questions = await this.db.query(
      `SELECT id, author_name, question_text, answer_text, is_answered, created_at
       FROM webinar_questions WHERE webinar_id = $1 ORDER BY created_at DESC LIMIT 80`,
      [w.id],
    );
    return { webinar: w, materials, questions };
  }

  @Post(':slug/register')
  @Header('Cache-Control', 'no-store')
  async register(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const fullName = cleanStr(b.full_name, 140);
    const phone = normalizePhone(b.phone);
    const email = cleanStr(b.email, 160).toLowerCase();
    const organization = cleanStr(b.organization, 140);
    const accessCodeInput = cleanStr(b.access_code, 64).toUpperCase();

    if (fullName.length < 2) throw new BadRequestException('نام و نام خانوادگی را وارد کنید');
    if (phone.length < 9 || phone.length > 16) throw new BadRequestException('شماره تماس معتبر وارد کنید');

    const [w] = await this.db.query(
      `SELECT * FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');

    const [existing] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
      [w.id, phone],
    );
    if (existing) {
      const isPending = existing.payment_status === 'pending';
      return {
        already_registered: true,
        payment_required: isPending,
        registration: {
          id: existing.id,
          full_name: existing.full_name,
          phone: existing.phone,
          join_code: isPending ? '' : existing.join_code,
          payment_status: existing.payment_status,
          attended: existing.attended,
          certificate_code: isPending ? '' : existing.certificate_code,
        },
      };
    }

    const [{ cnt }] = await this.db.query(
      `SELECT count(*)::int AS cnt FROM webinar_registrations WHERE webinar_id = $1`,
      [w.id],
    );
    if (cnt >= Number(w.capacity || 45)) {
      throw new ConflictException('ظرفیت این وبینار تکمیل شده است');
    }

    const isPaidWebinar = Number(w.fee_irr || 0) > 0;
    const orgMatched =
      Boolean(w.access_code) && accessCodeInput && accessCodeInput === String(w.access_code).trim().toUpperCase();
    if (w.access_code && !isPaidWebinar && !orgMatched) {
      throw new BadRequestException('کد اختصاصی مدرسه/سازمان الزامی یا نادرست است');
    }
    if (w.access_code && isPaidWebinar && accessCodeInput && !orgMatched) {
      throw new BadRequestException('کد اختصاصی واردشده نادرست است');
    }

    // Paid webinars ALWAYS require verified online/reception payment (access_code never bypasses payment)
    const paymentStatus = isPaidWebinar
      ? 'pending'
      : orgMatched
        ? 'org_code'
        : 'free';
    const joinCode = generateCode('', 6);
    const certCode = generateCode('SABA-W', 7);

    const [created] = await this.db.query(
      `INSERT INTO webinar_registrations(webinar_id, full_name, phone, email, organization, join_code, payment_status, certificate_code)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, full_name, phone, join_code, payment_status, attended, certificate_code`,
      [w.id, fullName, phone, email, organization, joinCode, paymentStatus, certCode],
    );

    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
      const isPending = paymentStatus === 'pending';
      void this.notify
        .sendEmail({
          to: email,
          template: 'webinar_registered',
          data: {
            subject: `ثبت‌نام در وبینار ${w.title_fa} — مؤسسه آرامش بادصبا`,
            title: isPending ? 'ثبت‌نام اولیه وبینار ثبت شد (در انتظار پرداخت)' : 'ثبت‌نام شما در وبینار تأیید شد',
            intro: isPending
              ? `${fullName} عزیز، ثبت‌نام اولیه شما برای «${w.title_fa}» ثبت شد. کد ورود به اتاق آنلاین بلافاصله پس از تکمیل پرداخت شهریه از طریق درگاه زرین‌پال برای شما فعال و ارسال خواهد شد.`
              : `${fullName} عزیز، ثبت‌نام شما برای «${w.title_fa}» انجام شد. در زمان برگزاری جلسه از کد ورود زیر برای ورود به اتاق استفاده کنید.`,
            ...(isPending ? {} : { code: joinCode }),
            rows: [
              ['عنوان وبینار', w.title_fa],
              ['مدرس', w.speaker_fa || 'مؤسسه آرامش بادصبا'],
              ['وضعیت ثبت‌نام', isPending ? 'در انتظار پرداخت آنلاین شهریه (زرین‌پال)' : 'تأییدشده'],
            ],
            ctaUrl: `${origin}/webinars/?slug=${encodeURIComponent(w.slug)}`,
            ctaLabel: isPending ? 'تکمیل پرداخت و دریافت کد ورود' : 'ورود به صفحه وبینار',
          },
        })
        .catch(() => {});
    }

    const isPending = created.payment_status === 'pending';
    return {
      already_registered: false,
      payment_required: isPending,
      registration: {
        ...created,
        join_code: isPending ? '' : created.join_code,
        certificate_code: isPending ? '' : created.certificate_code,
      },
    };
  }

  @Post(':slug/checkout')
  @Header('Cache-Control', 'no-store')
  async startWebinarPayment(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const phone = normalizePhone(b.phone);
    const joinCode = toLatinDigits(cleanStr(b.join_code, 32)).toUpperCase();
    const regId = cleanStr(b.registration_id, 64);
    if (!phone) {
      throw new BadRequestException('شماره موبایل ثبت‌نامی الزامی است');
    }

    const [w] = await this.db.query(
      `SELECT * FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    const gTiming = webinarTimingState(w);
    if (gTiming.isEndedForEntry) {
      throw new BadRequestException('این وبینار به پایان رسیده است');
    }
    if (gTiming.notStartedYet) {
      throw new BadRequestException(`این وبینار هنوز شروع نشده است. ورود میهمان از ۱۵ دقیقه پیش از زمان شروع (${gTiming.startsFa}) فعال می‌شود.`);
    }
    const fee = Number(w.fee_irr || 0);
    if (fee <= 0) {
      throw new BadRequestException('این وبینار رایگان است و نیازی به پرداخت ندارد');
    }

    const [reg] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
      [w.id, phone],
    );
    if (!reg) throw new NotFoundException('ثبت‌نامی با این شماره برای این وبینار یافت نشد');
    if (joinCode && String(reg.join_code || '').toUpperCase() !== joinCode) {
      throw new ForbiddenException('کد ثبت‌نام نادرست است');
    }
    if (regId && reg.id !== regId) {
      throw new ForbiddenException('شناسه ثبت‌نام منطبق نیست');
    }
    if (reg.payment_status !== 'pending') {
      return {
        already_paid: true,
        payment_status: reg.payment_status,
      };
    }

    if (!paymentEnabled()) {
      throw new BadRequestException('درگاه پرداخت آنلاین در حال حاضر غیرفعال است؛ لطفاً با پذیرش تماس بگیرید');
    }

    const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
    const data = await gateway('request', {
      amount: fee,
      currency: 'IRR',
      description: `ثبت‌نام وبینار: ${w.title_fa}`.slice(0, 200),
      callback_url: `${origin}/api/v1/webinars/payment-return`,
    });
    if (data.code !== 100 || typeof data.authority !== 'string' || !/^A[A-Za-z0-9]{35}$/.test(data.authority)) {
      throw new BadRequestException('درگاه پرداخت درخواست را تأیید نکرد؛ لطفاً دقایقی دیگر تلاش کنید یا با پذیرش هماهنگ کنید');
    }

    await this.db.query(
      `UPDATE webinar_registrations SET payment_authority = $2 WHERE id = $1`,
      [reg.id, data.authority],
    );

    return {
      ok: true,
      authority: data.authority,
      url: startPay + data.authority,
    };
  }

  @Post(':slug/enter')
  @Header('Cache-Control', 'no-store')
  async participantEnter(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const phone = normalizePhone(b.phone);
    const joinCode = cleanStr(b.join_code, 32).toUpperCase();
    if (!phone || !joinCode) throw new BadRequestException('شماره تماس و کد ورود را وارد کنید');

    const [w] = await this.db.query(
      `SELECT * FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');

    const [reg] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
      [w.id, phone],
    );
    if (!reg) throw new NotFoundException('ثبت‌نامی با این شماره برای این وبینار یافت نشد');

    const timing = webinarTimingState(w);
    if (reg.payment_status === 'pending') {
      const timeNote = timing.notStartedYet ? ` همچنین این وبینار هنوز شروع نشده است (زمان شروع: ${timing.startsFa}).` : '';
      throw new ForbiddenException(`شهریه این وبینار هنوز پرداخت نشده است؛ لطفاً ابتدا پرداخت آنلاین زرین‌پال را تکمیل کنید تا کد ورود برای شما فعال شود.${timeNote}`);
    }

    const isPaidWebinar = Number(w.fee_irr || 0) > 0;
    const validCode =
      joinCode === String(reg.join_code).toUpperCase() ||
      (!isPaidWebinar && Boolean(w.access_code) && joinCode === String(w.access_code).trim().toUpperCase());
    if (!validCode) throw new ForbiddenException('کد ورود نادرست است');

    if (timing.isEndedForEntry) {
      throw new BadRequestException('این وبینار به پایان رسیده است؛ در صورت شرکت در جلسه می‌توانید جزوه‌ها یا گواهی حضور را دریافت کنید.');
    }
    if (timing.notStartedYet) {
      throw new BadRequestException(`این وبینار هنوز شروع نشده است. ورود به اتاق از ۱۵ دقیقه پیش از زمان شروع (${timing.startsFa}) باز می‌شود.`);
    }

    await this.db.query(
      `UPDATE webinar_registrations
       SET attended = true, joined_at = COALESCE(joined_at, now()), join_count = join_count + 1
       WHERE id = $1`,
      [reg.id],
    );

    const link = signWebinarRoomUrl(
      w.meeting_room,
      'participant',
      reg.id,
      reg.full_name,
      Boolean(w.mute_on_entry),
      {
        allowChat: w.allow_participant_chat !== false,
        allowMic: w.allow_participant_mic !== false,
        allowCam: w.allow_participant_cam !== false,
      },
    );
    return {
      ...link,
      room: w.meeting_room,
      status: w.status,
      participant: {
        full_name: reg.full_name,
        attended: true,
        certificate_code: reg.certificate_code,
      },
    };
  }

  @Post(':slug/quick-enter')
  @Header('Cache-Control', 'no-store')
  async quickEnter(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const [w] = await this.db.query(
      `SELECT * FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    const qTiming = webinarTimingState(w);
    if (qTiming.isEndedForEntry) {
      throw new BadRequestException('این وبینار به پایان رسیده است؛ می‌توانید جزوه‌ها یا گواهی حضور را دریافت کنید');
    }
    if (Number(w.fee_irr || 0) === 0 && qTiming.notStartedYet) {
      throw new BadRequestException(`این وبینار هنوز شروع نشده است. ورود به سالن از ۱۵ دقیقه پیش از زمان شروع (${qTiming.startsFa}) فعال می‌شود.`);
    }

    const toEnDigits = (s: string) =>
      s.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
       .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
    const displayName = cleanStr(b.full_name, 80);
    const phone = normalizePhone(b.phone);
    const codeInput = toEnDigits(cleanStr(b.access_code, 32)).trim().toUpperCase();
    const org = cleanStr(b.organization, 120);

    if (Number(w.fee_irr || 0) > 0) {
      if (!phone || !codeInput) {
        throw new BadRequestException('برای وبینارهای دارای شهریه، وارد کردن شماره موبایل و کد ورود الزامی است');
      }
      return this.participantEnter(slug, { phone, join_code: codeInput });
    }

    if (!displayName && !phone) {
      throw new BadRequestException('لطفاً نام و نام خانوادگی خود را وارد کنید');
    }

    const requiredCode = String(w.access_code || '').trim().toUpperCase();
    if (requiredCode && codeInput !== requiredCode) {
      // Allow already-registered users entering with their personal join_code
      let matchedPersonal = false;
      if (phone && codeInput) {
        const [ex] = await this.db.query(
          `SELECT join_code FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
          [w.id, phone],
        );
        if (ex && String(ex.join_code || '').toUpperCase() === codeInput) matchedPersonal = true;
      }
      if (!matchedPersonal) {
        throw new ForbiddenException('رمز ورود وبینار (کد مدرسه/سازمان) نادرست است');
      }
    }

    if (!phone) {
      if (!w.allow_guest) {
        throw new BadRequestException('برای ورود به این وبینار وارد کردن شماره موبایل الزامی است');
      }
      return this.guestEnter(slug, { full_name: displayName || 'میهمان وبینار' });
    }

    const [existing] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
      [w.id, phone],
    );

    let reg = existing;
    if (reg) {
      const nextName = displayName || reg.full_name || 'شرکت‌کننده';
      const [updated] = await this.db.query(
        `UPDATE webinar_registrations
         SET full_name = $2, attended = true, joined_at = COALESCE(joined_at, now()), join_count = join_count + 1
         WHERE id = $1
         RETURNING *`,
        [reg.id, nextName],
      );
      reg = updated;
    } else {
      const [{ c }] = await this.db.query(
        `SELECT count(*)::int AS c FROM webinar_registrations WHERE webinar_id = $1`,
        [w.id],
      );
      if (Number(c) >= Number(w.capacity || 200)) {
        throw new ForbiddenException('ظرفیت این وبینار تکمیل شده است');
      }
      const joinCode = randomBytes(3).toString('hex').toUpperCase();
      const certCode = `WBN-${randomBytes(4).toString('hex').toUpperCase()}`;
      const [inserted] = await this.db.query(
        `INSERT INTO webinar_registrations(
          webinar_id, full_name, phone, email, organization, join_code, payment_status,
          attended, joined_at, join_count, certificate_code
        ) VALUES($1,$2,$3,'',$4,$5,'free',true,now(),1,$6)
        RETURNING *`,
        [w.id, displayName || 'شرکت‌کننده', phone, org, joinCode, certCode],
      );
      reg = inserted;
    }

    const link = signWebinarRoomUrl(
      w.meeting_room,
      'participant',
      reg.id,
      reg.full_name,
      Boolean(w.mute_on_entry),
      {
        allowChat: w.allow_participant_chat !== false,
        allowMic: w.allow_participant_mic !== false,
        allowCam: w.allow_participant_cam !== false,
      },
    );
    return {
      ...link,
      room: w.meeting_room,
      status: w.status,
      join_code: reg.join_code,
      participant: {
        full_name: reg.full_name,
        phone: reg.phone,
        attended: true,
        certificate_code: reg.certificate_code,
      },
    };
  }

  @Post(':slug/guest-enter')
  @Header('Cache-Control', 'no-store')
  async guestEnter(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const [w] = await this.db.query(
      `SELECT * FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    if (Number(w.fee_irr || 0) > 0) {
      throw new ForbiddenException('ورود میهمان برای وبینارهای پولی مجاز نیست؛ لطفاً ابتدا ثبت‌نام و پرداخت را تکمیل کنید');
    }
    if (!w.allow_guest) {
      throw new ForbiddenException('ورود میهمان برای این وبینار فعال نیست؛ لطفاً ابتدا ثبت‌نام کنید');
    }
    if (w.status === 'completed') {
      throw new BadRequestException('این وبینار به پایان رسیده است');
    }

    const displayName = cleanStr(b.full_name, 80) || 'میهمان وبینار';
    const guestTag = `GUEST-${randomBytes(4).toString('hex').toUpperCase()}`;
    const certCode = `GST-${randomBytes(3).toString('hex').toUpperCase()}`;

    const [reg] = await this.db.query(
      `INSERT INTO webinar_registrations(
        webinar_id, full_name, phone, email, organization, join_code, payment_status,
        attended, joined_at, join_count, certificate_code
      ) VALUES($1,$2,$3,'',$4,'GUEST','free',true,now(),1,$5)
      RETURNING id, full_name`,
      [w.id, displayName, guestTag, 'ورود میهمان', certCode],
    );

    const link = signWebinarRoomUrl(
      w.meeting_room,
      'participant',
      reg.id,
      displayName,
      Boolean(w.mute_on_entry),
      {
        allowChat: w.allow_participant_chat !== false,
        allowMic: w.allow_participant_mic !== false,
        allowCam: w.allow_participant_cam !== false,
      },
    );
    return {
      ...link,
      room: w.meeting_room,
      status: w.status,
      guest: true,
      participant: {
        full_name: displayName,
        attended: true,
        certificate_code: '',
      },
    };
  }

  @Get(':slug/materials/:materialId/download')
  async downloadMaterial(
    @Param('slug') slug: string,
    @Param('materialId', ParseUUIDPipe) materialId: string,
    @Query('phone') phoneQ: string | undefined,
    @Query('code') codeQ: string | undefined,
    @Res() res: Response,
  ) {
    const [row] = await this.db.query(
      `SELECT m.*, w.id AS wid, w.access_code
       FROM webinar_materials m
       JOIN webinars w ON w.id = m.webinar_id
       WHERE m.id = $1 AND w.slug = $2`,
      [materialId, slug],
    );
    if (!row) throw new NotFoundException('فایل یافت نشد');

    if (!row.is_public) {
      const phone = normalizePhone(phoneQ);
      const code = cleanStr(codeQ, 32).toUpperCase();
      if (!phone || !code) throw new ForbiddenException('برای دانلود فایل، ابتدا ثبت‌نام یا کد ورود را وارد کنید');
      const [reg] = await this.db.query(
        `SELECT join_code, payment_status FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
        [row.wid, phone],
      );
      const ok =
        reg &&
        reg.payment_status !== 'pending' &&
        (code === String(reg.join_code).toUpperCase() ||
          (row.access_code && code === String(row.access_code).trim().toUpperCase()));
      if (!ok) throw new ForbiddenException('دسترسی به فایل برای این شماره/کد مجاز نیست');
    }

    const dir = materialsRoot();
    const fullPath = resolve(dir, row.storage_key);
    if (fullPath === dir || !fullPath.startsWith(dir + sep)) throw new BadRequestException('Invalid path');
    let data: Buffer;
    try {
      data = await readFile(fullPath);
    } catch {
      throw new NotFoundException('فایل روی دیسک یافت نشد');
    }

    const safeName = String(row.original_name || 'material').replace(/["\r\n]/g, '');
    res.setHeader('Content-Type', row.mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(safeName)}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=300');
    return res.send(data);
  }

  @Post(':slug/questions')
  @Header('Cache-Control', 'no-store')
  async postQuestion(@Param('slug') slug: string, @Body() b: Record<string, unknown>) {
    const authorName = cleanStr(b.author_name, 100);
    const questionText = cleanStr(b.question_text, 1000);
    if (authorName.length < 2) throw new BadRequestException('نام خود را وارد کنید');
    if (questionText.length < 3) throw new BadRequestException('متن پرسش را بنویسید');

    const [w] = await this.db.query(
      `SELECT id FROM webinars WHERE slug = $1 AND status <> 'cancelled'`,
      [slug],
    );
    if (!w) throw new NotFoundException('وبینار یافت نشد');

    const [saved] = await this.db.query(
      `INSERT INTO webinar_questions(webinar_id, author_name, question_text)
       VALUES($1,$2,$3)
       RETURNING id, author_name, question_text, answer_text, is_answered, created_at`,
      [w.id, authorName, questionText],
    );
    return { question: saved };
  }

  @Get(':slug/certificate')
  @Header('Cache-Control', 'no-store')
  async getCertificate(
    @Param('slug') slug: string,
    @Query('phone') phoneQ: string | undefined,
    @Query('code') codeQ: string | undefined,
  ) {
    const phone = normalizePhone(phoneQ);
    const code = cleanStr(codeQ, 32).toUpperCase();
    if (!phone || !code) throw new BadRequestException('شماره تماس و کد ورود الزامی است');

    const [w] = await this.db.query(`SELECT * FROM webinars WHERE slug = $1`, [slug]);
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    if (!w.allow_certificates) throw new ForbiddenException('صدور گواهی برای این وبینار فعال نیست');

    const [reg] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 AND phone = $2`,
      [w.id, phone],
    );
    if (!reg) throw new NotFoundException('ثبت‌نام یافت نشد');
    if (reg.payment_status === 'pending') {
      throw new ForbiddenException('شهریه این وبینار هنوز پرداخت نشده است؛ گواهی حضور فقط پس از تسویه، شرکت در جلسه و پایان وبینار صادر می‌شود.');
    }
    const isPaidWebinar = Number(w.fee_irr || 0) > 0;
    const ok =
      code === String(reg.join_code).toUpperCase() ||
      (!isPaidWebinar && w.access_code && code === String(w.access_code).trim().toUpperCase());
    if (!ok) throw new ForbiddenException('کد ورود نادرست است');
    const cTiming = webinarTimingState(w);
    if (!cTiming.isCompleted) {
      throw new ForbiddenException('صدور گواهی حضور تنها پس از پایان وبینار و در صورت حضور شما در جلسه امکان‌پذیر است.');
    }
    if (!reg.attended) throw new ForbiddenException('حضور شما در جلسه ثبت نشده است؛ گواهی فقط برای حاضران در وبینار صادر می‌شود.');

    return {
      certificate: {
        code: reg.certificate_code,
        participant_name: reg.full_name,
        organization: reg.organization || w.organization_name || '',
        webinar_title_fa: w.title_fa,
        webinar_title_en: w.title_en || w.title_fa,
        speaker_fa: w.speaker_fa || 'دکتر ابوالفضل رحمانی بادی',
        speaker_en: w.speaker_en || 'Dr. Abolfazl Rahmani Badi',
        starts_at: w.starts_at,
        duration_minutes: w.duration_minutes,
        joined_at: reg.joined_at,
      },
    };
  }

  @Get(':slug/certificate/pdf')
  @Header('Cache-Control', 'private, no-store')
  async getCertificatePdf(
    @Param('slug') slug: string,
    @Query('phone') phoneQ: string | undefined,
    @Query('code') codeQ: string | undefined,
    @Res() res: Response,
  ) {
    const data = await this.getCertificate(slug, phoneQ, codeQ);
    const pdfBuf = await renderWebinarCertificatePdf(data.certificate);
    const safeCode = String(data.certificate.code || 'webinar').replace(/[^A-Za-z0-9_-]/g, '');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificate-${safeCode}.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(Buffer.from(pdfBuf));
  }
}

function escCertHtml(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

async function readFirstExistingFile(paths: string[]): Promise<Buffer | null> {
  for (const fp of paths) {
    try {
      return await readFile(fp);
    } catch {
      // try next path
    }
  }
  return null;
}

export async function renderWebinarCertificatePdf(cert: {
  code: string;
  participant_name: string;
  organization: string;
  webinar_title_fa: string;
  webinar_title_en: string;
  speaker_fa: string;
  speaker_en: string;
  starts_at: string;
  duration_minutes: number;
}): Promise<Buffer> {
  const fAr400 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2')]);
  const fAr700 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-700-normal.woff2')]);
  const fAr800 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-800-normal.woff2')]);
  const fLa400 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-latin-400-normal.woff2')]);
  const fLa700 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-latin-700-normal.woff2')]);
  const fLa800 = await readFirstExistingFile([resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-latin-800-normal.woff2')]);

  const logoBuf = await readFirstExistingFile([
    resolve(process.cwd(), '../web/dist/brand/abs-logo.png'),
    resolve(process.cwd(), 'public/brand/abs-logo.png'),
    resolve(process.cwd(), '../web/public/brand/abs-logo.png'),
    '/app/web/brand/abs-logo.png',
    '/app/public/brand/abs-logo.png',
  ]);
  const realStampBuf = await readFirstExistingFile([
    webinarOfficialStampPath(),
    resolve(process.cwd(), '../web/public/brand/abs-stamp-real.png'),
    '/app/public/brand/abs-stamp-real.png',
  ]);

  const logoSrc = logoBuf ? `data:image/png;base64,${logoBuf.toString('base64')}` : '';
  const realStampSrc = realStampBuf ? `data:image/png;base64,${realStampBuf.toString('base64')}` : '';

  const dateFa = new Date(cert.starts_at).toLocaleDateString('fa-IR-u-ca-persian-nu-arabext', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const durFa = Number(cert.duration_minutes || 60).toLocaleString('fa-IR');

  const stampBlockHtml = realStampSrc
    ? `<div class="stamp-real-wrap"><img class="stamp-real-img" src="${realStampSrc}" alt="مهر و امضای رسمی مؤسسه آرامش بادصبا" /></div>`
    : `<div class="stamp-html-wrap">
        <div class="stamp-box">
          <div class="stamp-box-inner">
            <div class="stamp-org">مؤسسه آرامش بادصبا</div>
            <div class="stamp-reg">شماره ثبت : ۵۴۳۴۶</div>
          </div>
        </div>
        <svg class="stamp-sig-svg" viewBox="0 0 320 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g fill="none" stroke="#163078" stroke-linecap="round" stroke-linejoin="round" opacity="0.93">
            <path d="M 88 22 C 58 46, 32 68, 16 84 C 34 74, 82 64, 118 60 C 138 58, 150 74, 136 98 C 124 120, 118 144, 130 160 C 144 176, 202 166, 260 142 C 304 124, 316 96, 308 76 C 298 54, 256 56, 208 70 C 162 84, 120 110, 102 132" stroke-width="2.6" />
            <path d="M 164 62 C 156 82, 148 104, 138 124 C 152 108, 174 90, 192 82 C 204 76, 202 92, 186 106 C 172 118, 162 128, 180 128 C 200 128, 230 112, 262 94" stroke-width="2.1" opacity="0.88" />
          </g>
        </svg>
      </div>`;

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8" />
<style>
${fAr400 ? `@font-face{font-family:Vazirmatn;font-weight:400;src:url(data:font/woff2;base64,${fAr400.toString('base64')}) format('woff2');unicode-range:U+0600-06FF,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE80-FEFC;}` : ''}
${fAr700 ? `@font-face{font-family:Vazirmatn;font-weight:700;src:url(data:font/woff2;base64,${fAr700.toString('base64')}) format('woff2');unicode-range:U+0600-06FF,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE80-FEFC;}` : ''}
${fAr800 ? `@font-face{font-family:Vazirmatn;font-weight:800;src:url(data:font/woff2;base64,${fAr800.toString('base64')}) format('woff2');unicode-range:U+0600-06FF,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE80-FEFC;}` : ''}
${fLa400 ? `@font-face{font-family:Vazirmatn;font-weight:400;src:url(data:font/woff2;base64,${fLa400.toString('base64')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F;}` : ''}
${fLa700 ? `@font-face{font-family:Vazirmatn;font-weight:700;src:url(data:font/woff2;base64,${fLa700.toString('base64')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F;}` : ''}
${fLa800 ? `@font-face{font-family:Vazirmatn;font-weight:800;src:url(data:font/woff2;base64,${fLa800.toString('base64')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F;}` : ''}
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 297mm;
  height: 210mm;
  font-family: Vazirmatn, Tahoma, sans-serif;
  background: radial-gradient(circle at 50% 25%, #fffef9 0%, #f7f3e6 72%, #efe8d4 100%);
  color: #10382a;
  padding: 11mm;
  position: relative;
  overflow: hidden;
}
.outer-frame {
  width: 100%;
  height: 100%;
  border: 3.5px solid #0e4a36;
  border-radius: 10px;
  padding: 5px;
  position: relative;
  background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(252,248,238,0.94));
}
.inner-frame {
  width: 100%;
  height: 100%;
  border: 1.8px solid #b89242;
  border-radius: 7px;
  padding: 10mm 16mm 8mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}
.corner {
  position: absolute;
  width: 34px;
  height: 34px;
  border-color: #b89242;
  border-style: solid;
}
.c-tl { top: 8px; left: 8px; border-width: 3px 0 0 3px; border-top-left-radius: 5px; }
.c-tr { top: 8px; right: 8px; border-width: 3px 3px 0 0; border-top-right-radius: 5px; }
.c-bl { bottom: 8px; left: 8px; border-width: 0 0 3px 3px; border-bottom-left-radius: 5px; }
.c-br { bottom: 8px; right: 8px; border-width: 0 3px 3px 0; border-bottom-right-radius: 5px; }
.watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 245px;
  opacity: 0.055;
  pointer-events: none;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1.5px solid rgba(184,146,66,0.45);
  padding-bottom: 11px;
  position: relative;
  z-index: 2;
}
.brand-right {
  display: flex;
  align-items: center;
  gap: 14px;
}
.brand-logo {
  width: 68px;
  height: 68px;
  object-fit: contain;
}
.brand-title {
  font-size: 16.5px;
  font-weight: 800;
  color: #0d4a36;
}
.brand-sub {
  font-size: 11.5px;
  font-weight: 700;
  color: #6b5727;
  margin-top: 3px;
}
.cert-no-box {
  text-align: left;
  font-size: 12px;
  color: #2f4d42;
  line-height: 1.9;
}
.cert-date {
  font-family: Vazirmatn, Tahoma, sans-serif;
  font-weight: 800;
  font-size: 13px;
  color: #0d4a36;
}
.cert-code {
  color: #0d4a36;
  font-family: monospace;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.5px;
}
main {
  text-align: center;
  position: relative;
  z-index: 2;
  padding: 4px 24px;
}
.badge {
  display: inline-block;
  padding: 5px 20px;
  border-radius: 999px;
  background: linear-gradient(90deg, #0d4a36, #19654b);
  color: #f9ecc6;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.2px;
  margin-bottom: 10px;
}
h1 {
  font-size: 29px;
  font-weight: 800;
  color: #0c4734;
  margin-bottom: 4px;
}
.en-sub {
  font-size: 11.5px;
  font-weight: 700;
  color: #8c6e2c;
  letter-spacing: 2.2px;
  text-transform: uppercase;
  margin-bottom: 15px;
}
.lead {
  font-size: 14.5px;
  font-weight: 700;
  color: #1f4d3d;
  margin-bottom: 8px;
}
.recipient {
  display: inline-block;
  min-width: 52%;
  font-size: 26px;
  font-weight: 800;
  color: #0b3c2c;
  padding: 5px 26px 9px;
  border-bottom: 2.2px solid #b89242;
  margin-bottom: 11px;
}
.org-tag {
  font-size: 13px;
  font-weight: 700;
  color: #3d5b50;
  margin-bottom: 8px;
}
.body-text {
  font-size: 14.5px;
  line-height: 2.05;
  color: #173c2f;
  max-width: 88%;
  margin: 0 auto;
}
.webinar-name {
  font-weight: 800;
  color: #0c4734;
  font-size: 16.5px;
}
.body-text strong {
  font-weight: 800;
  color: #0c4734;
}
footer {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  border-top: 1px solid rgba(184,146,66,0.45);
  padding-top: 10px;
  position: relative;
  z-index: 2;
}
.meta-col {
  font-size: 12px;
  color: #2f4d42;
  line-height: 1.95;
  text-align: right;
}
.meta-col strong {
  color: #0d4a36;
  font-weight: 800;
}
.verify-col {
  text-align: center;
  font-size: 11.5px;
  font-weight: 700;
  color: #466156;
  padding-bottom: 4px;
}
.verify-pill {
  display: inline-block;
  margin-top: 4px;
  padding: 5px 15px;
  border: 1.2px dashed #b89242;
  border-radius: 8px;
  background: #fffcf3;
  font-family: monospace;
  font-size: 13.5px;
  font-weight: 700;
  color: #0d4a36;
  direction: ltr;
}
.sign-col {
  text-align: center;
  min-width: 245px;
  position: relative;
}
.stamp-real-wrap {
  height: 112px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: -8px;
}
.stamp-real-img {
  max-width: 215px;
  max-height: 112px;
  object-fit: contain;
}
.stamp-html-wrap {
  position: relative;
  width: 215px;
  height: 108px;
  margin: -10px auto -6px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.stamp-box {
  transform: rotate(-12deg);
  border: 2.6px solid #1e429f;
  border-radius: 13px;
  padding: 3px;
  opacity: 0.9;
}
.stamp-box-inner {
  border: 1px dashed rgba(30,66,159,0.55);
  border-radius: 9px;
  padding: 6px 14px;
  color: #1e429f;
  font-family: Vazirmatn, Tahoma, sans-serif;
  line-height: 1.45;
  white-space: nowrap;
}
.stamp-org {
  font-size: 14.5px;
  font-weight: 800;
  border-bottom: 1px solid rgba(30,66,159,0.4);
  padding-bottom: 2px;
  margin-bottom: 2px;
}
.stamp-reg {
  font-size: 12px;
  font-weight: 700;
}
.stamp-sig-svg {
  position: absolute;
  inset: -4px 0 0 0;
  width: 215px;
  height: 112px;
  pointer-events: none;
}
.sign-title {
  font-size: 13px;
  font-weight: 800;
  color: #0d4a36;
}
.sign-role {
  font-size: 11px;
  font-weight: 700;
  color: #6b5727;
}
</style>
</head>
<body>
  <div class="outer-frame">
    <div class="inner-frame">
      <span class="corner c-tl"></span><span class="corner c-tr"></span>
      <span class="corner c-bl"></span><span class="corner c-br"></span>
      ${logoSrc ? `<img class="watermark" src="${logoSrc}" alt="" />` : ''}
      <header>
        <div class="brand-right">
          ${logoSrc ? `<img class="brand-logo" src="${logoSrc}" alt="آرم مؤسسه آرامش بادصبا" />` : ''}
          <div>
            <div class="brand-title">مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا</div>
            <div class="brand-sub">شماره ثبت ۵۴۳۴۶ · Aramesh Badsaba Educational Psychology Institute</div>
          </div>
        </div>
        <div class="cert-no-box">
          <div>تاریخ برگزاری: <strong class="cert-date">${escCertHtml(dateFa)}</strong></div>
          <div>شماره گواهی: <strong class="cert-code" dir="ltr">${escCertHtml(cert.code)}</strong></div>
        </div>
      </header>
      <main>
        <div class="badge">گواهی‌نامه رسمی حضور در کارگاه و وبینار تخصصی</div>
        <h1>گواهی حضور در وبینار آموزشی</h1>
        <div class="en-sub">Certificate of Webinar Attendance</div>
        <div class="lead">بدین‌وسیله گواهی می‌شود سرکار خانم / جناب آقای</div>
        <div class="recipient">${escCertHtml(cert.participant_name)}</div>
        ${cert.organization ? `<div class="org-tag">وابستگی سازمانی / آموزشی: ${escCertHtml(cert.organization)}</div>` : ''}
        <p class="body-text">
          در وبینار تخصصی <span class="webinar-name">«${escCertHtml(cert.webinar_title_fa)}»</span>
          با تدریس <strong>${escCertHtml(cert.speaker_fa)}</strong>
          به مدت <strong>${escCertHtml(durFa)} دقیقه</strong> در سامانه آموزش آنلاین مؤسسه آرامش بادصبا حضور فعال داشته‌اند.
        </p>
      </main>
      <footer>
        <div class="meta-col">
          <div>مدرس دوره: <strong>${escCertHtml(cert.speaker_fa)}</strong></div>
          <div>مدت زمان جلسه: <strong>${escCertHtml(durFa)} دقیقه</strong></div>
          <div>وب‌سایت رسمی: <strong dir="ltr">saba-aramesh.ir</strong></div>
        </div>
        <div class="verify-col">
          <div>شناسه یکتای استعلام گواهی</div>
          <div class="verify-pill">${escCertHtml(cert.code)}</div>
        </div>
        <div class="sign-col">
          ${stampBlockHtml}
          <div class="sign-title">دکتر ابوالفضل رحمانی بادی</div>
          <div class="sign-role">مؤسس و مدیر مؤسسه آرامش بادصبا</div>
        </div>
      </footer>
    </div>
  </div>
</body>
</html>`;

  let browser: any;
  try {
    const runtime = await chromiumRuntime();
    const executablePath = await runtime.executablePath();
    if (!executablePath) throw new Error('Chromium executable not available');
    browser = await playwright.launch({ executablePath, args: runtime.args, headless: true });
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1123, height: 794 });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => (document as any).fonts?.ready);
    return await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
    });
  } finally {
    await browser?.close().catch(() => {});
  }
}

@Controller('api/v1/manager/webinars')
@UseGuards(ManagerGuard)
export class WebinarsManagerController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  @Post('official-stamp-json')
  async uploadOfficialStampJson(@Body() body: { png_base64?: string }) {
    const raw = String(body?.png_base64 || '')
      .trim()
      .replace(/^data:image\/png;base64,/i, '');
    if (!raw || raw.length > 6 * 1024 * 1024) {
      throw new BadRequestException('فایل تصویر مهر معتبر نیست');
    }
    const buf = Buffer.from(raw, 'base64');
    const sig = buf.subarray(0, 8);
    const isPng =
      sig.length === 8 &&
      sig[0] === 0x89 &&
      sig[1] === 0x50 &&
      sig[2] === 0x4e &&
      sig[3] === 0x47;
    if (!isPng) throw new BadRequestException('فرمت فایل مهر باید PNG شفاف باشد');
    const target = webinarOfficialStampPath();
    await mkdir(resolve(target, '..'), { recursive: true, mode: 0o700 });
    await writeFile(target, buf, { mode: 0o600 });
    return { ok: true, size_bytes: buf.length, url: '/api/v1/webinars/assets/official-stamp' };
  }

  @Post('official-stamp')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadOfficialStamp(@UploadedFile() file: { buffer: Buffer; originalname: string } | undefined) {
    if (!file?.buffer?.length) throw new BadRequestException('فایل تصویر مهر ارسال نشده است');
    const sig = file.buffer.subarray(0, 8);
    const isPng = sig.length === 8 && sig[0] === 0x89 && sig[1] === 0x50 && sig[2] === 0x4e && sig[3] === 0x47;
    if (!isPng) throw new BadRequestException('فرمت فایل مهر باید PNG شفاف باشد');
    const target = webinarOfficialStampPath();
    await mkdir(resolve(target, '..'), { recursive: true, mode: 0o700 });
    await writeFile(target, file.buffer, { mode: 0o600 });
    return { ok: true, size_bytes: file.buffer.length, url: '/api/v1/webinars/assets/official-stamp' };
  }

  @Delete('official-stamp')
  async deleteOfficialStamp() {
    await unlink(webinarOfficialStampPath()).catch(() => {});
    return { ok: true };
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async listManager() {
    const rows = await this.db.query(`
      SELECT
        w.*,
        (SELECT count(*)::int FROM webinar_registrations r WHERE r.webinar_id = w.id) AS registered_count,
        (SELECT count(*)::int FROM webinar_registrations r WHERE r.webinar_id = w.id AND r.attended = true) AS attended_count,
        (SELECT count(*)::int FROM webinar_materials m WHERE m.webinar_id = w.id) AS materials_count,
        (SELECT count(*)::int FROM webinar_questions q WHERE q.webinar_id = w.id AND q.is_answered = false) AS open_questions_count
      FROM webinars w
      ORDER BY w.starts_at DESC
    `);
    return { items: rows };
  }

  @Post()
  @Header('Cache-Control', 'no-store')
  async create(@Body() b: Record<string, unknown>) {
    const input = await autoFillObjectPairs(
      {
        title_fa: cleanStr(b.title_fa, 200),
        title_en: cleanStr(b.title_en, 200),
        description_fa: cleanStr(b.description_fa, 4000),
        description_en: cleanStr(b.description_en, 4000),
        speaker_fa: cleanStr(b.speaker_fa || 'دکتر ابوالفضل رحمانی بادی', 140),
        speaker_en: cleanStr(b.speaker_en, 140),
      },
      [
        ['title_fa', 'title_en', 200],
        ['description_fa', 'description_en', 4000],
        ['speaker_fa', 'speaker_en', 140],
      ],
    );
    if (!input.title_fa && !input.title_en) {
      throw new BadRequestException('عنوان وبینار را وارد کنید');
    }
    const startsAtRaw = cleanStr(b.starts_at, 64);
    const startsAt = startsAtRaw ? new Date(startsAtRaw) : new Date(Date.now() + 86400_000);
    if (Number.isNaN(startsAt.getTime())) throw new BadRequestException('تاریخ و ساعت وبینار نامعتبر است');

    const duration = Math.max(15, Math.min(480, Number(b.duration_minutes ?? 90) || 90));
    const capacity = Math.max(2, Math.min(500, Number(b.capacity ?? 45) || 45));
    const feeIrr = Math.max(0, Math.min(500_000_000, Math.round(Number(b.fee_irr ?? 0) || 0)));
    const orgName = cleanStr(b.organization_name, 140);
    const accessCode = cleanStr(b.access_code, 32).toUpperCase();
    const allowCert = b.allow_certificates !== false;
    const muteOnEntry = b.mute_on_entry !== false;
    const allowChat = b.allow_participant_chat !== false;
    const allowMic = b.allow_participant_mic !== false;
    const allowCam = b.allow_participant_cam !== false;
    const allowGuest = feeIrr > 0 ? false : Boolean(b.allow_guest);

    const baseSlug = slugifyFromText(cleanStr(b.slug, 80) || input.title_en || input.title_fa, 'webinar');
    const slug = `${baseSlug}-${randomBytes(3).toString('hex')}`;
    const room = `wbn-${randomBytes(12).toString('hex')}`;

    const [created] = await this.db.query(
      `INSERT INTO webinars(
        slug, title_fa, title_en, description_fa, description_en,
        speaker_fa, speaker_en, organization_name, starts_at, duration_minutes,
        capacity, fee_irr, access_code, meeting_room, allow_certificates, mute_on_entry, allow_guest,
        allow_participant_chat, allow_participant_mic, allow_participant_cam
      ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
      RETURNING *`,
      [
        slug,
        input.title_fa || input.title_en,
        input.title_en || input.title_fa,
        input.description_fa || '',
        input.description_en || '',
        input.speaker_fa || '',
        input.speaker_en || '',
        orgName,
        startsAt.toISOString(),
        duration,
        capacity,
        feeIrr,
        accessCode,
        room,
        allowCert,
        muteOnEntry,
        allowGuest,
        allowChat,
        allowMic,
        allowCam,
      ],
    );
    return { webinar: created };
  }

  @Patch(':id')
  @Header('Cache-Control', 'no-store')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() b: Record<string, unknown>) {
    const [cur] = await this.db.query(`SELECT * FROM webinars WHERE id = $1`, [id]);
    if (!cur) throw new NotFoundException('وبینار یافت نشد');

    const status = b.status !== undefined ? cleanStr(b.status, 24) : cur.status;
    if (!['scheduled', 'live', 'completed', 'cancelled'].includes(status)) {
      throw new BadRequestException('وضعیت نامعتبر است');
    }

    const translated = await autoFillObjectPairs(
      {
        title_fa: b.title_fa !== undefined ? cleanStr(b.title_fa, 200) : cur.title_fa,
        title_en: b.title_en !== undefined ? cleanStr(b.title_en, 200) : cur.title_en,
        description_fa: b.description_fa !== undefined ? cleanStr(b.description_fa, 4000) : cur.description_fa,
        description_en: b.description_en !== undefined ? cleanStr(b.description_en, 4000) : cur.description_en,
        speaker_fa: b.speaker_fa !== undefined ? cleanStr(b.speaker_fa, 140) : cur.speaker_fa,
        speaker_en: b.speaker_en !== undefined ? cleanStr(b.speaker_en, 140) : cur.speaker_en,
      },
      [
        ['title_fa', 'title_en', 200],
        ['description_fa', 'description_en', 4000],
        ['speaker_fa', 'speaker_en', 140],
      ],
    );

    const startsAt =
      b.starts_at !== undefined && cleanStr(b.starts_at, 64)
        ? new Date(cleanStr(b.starts_at, 64))
        : new Date(cur.starts_at);
    if (Number.isNaN(startsAt.getTime())) throw new BadRequestException('تاریخ نامعتبر است');

    const nextFeeIrr = b.fee_irr !== undefined ? Math.max(0, Math.round(Number(b.fee_irr) || 0)) : Number(cur.fee_irr || 0);
    if (nextFeeIrr > 0 && b.allow_guest === true) {
      throw new BadRequestException('ورود میهمان فقط برای وبینارهای رایگان قابل فعال‌سازی است');
    }
    const nextAllowGuest = nextFeeIrr > 0 ? false : (b.allow_guest !== undefined ? Boolean(b.allow_guest) : Boolean(cur.allow_guest));

    const [saved] = await this.db.query(
      `UPDATE webinars SET
        title_fa = $2, title_en = $3, description_fa = $4, description_en = $5,
        speaker_fa = $6, speaker_en = $7, organization_name = $8, starts_at = $9,
        duration_minutes = $10, capacity = $11, fee_irr = $12, access_code = $13,
        status = $14, allow_certificates = $15, mute_on_entry = $16, allow_guest = $17,
        allow_participant_chat = $18, allow_participant_mic = $19, allow_participant_cam = $20, updated_at = now()
       WHERE id = $1 RETURNING *`,
      [
        id,
        translated.title_fa,
        translated.title_en,
        translated.description_fa,
        translated.description_en,
        translated.speaker_fa,
        translated.speaker_en,
        b.organization_name !== undefined ? cleanStr(b.organization_name, 140) : cur.organization_name,
        startsAt.toISOString(),
        b.duration_minutes !== undefined ? Math.max(15, Math.min(480, Number(b.duration_minutes) || 90)) : cur.duration_minutes,
        b.capacity !== undefined ? Math.max(2, Math.min(500, Number(b.capacity) || 45)) : cur.capacity,
        nextFeeIrr,
        b.access_code !== undefined ? cleanStr(b.access_code, 32).toUpperCase() : cur.access_code,
        status,
        b.allow_certificates !== undefined ? Boolean(b.allow_certificates) : cur.allow_certificates,
        b.mute_on_entry !== undefined ? Boolean(b.mute_on_entry) : cur.mute_on_entry,
        nextAllowGuest,
        b.allow_participant_chat !== undefined ? Boolean(b.allow_participant_chat) : (cur.allow_participant_chat !== false),
        b.allow_participant_mic !== undefined ? Boolean(b.allow_participant_mic) : (cur.allow_participant_mic !== false),
        b.allow_participant_cam !== undefined ? Boolean(b.allow_participant_cam) : (cur.allow_participant_cam !== false),
      ],
    );
    return { webinar: saved };
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const mats = await this.db.query(`SELECT storage_key FROM webinar_materials WHERE webinar_id = $1`, [id]);
    const res = await this.db.query(`DELETE FROM webinars WHERE id = $1 RETURNING id`, [id]);
    if (!res.length) throw new NotFoundException('وبینار یافت نشد');
    const dir = materialsRoot();
    await Promise.all(
      mats.map((m: { storage_key: string }) => unlink(resolve(dir, m.storage_key)).catch(() => {})),
    );
    return { deleted: true };
  }

  @Post(':id/host-enter')
  @Header('Cache-Control', 'no-store')
  async hostEnter(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: Record<string, unknown>,
    @Req() req: { staff?: { id?: string; username?: string } },
  ) {
    const [w] = await this.db.query(`SELECT * FROM webinars WHERE id = $1`, [id]);
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    const hTiming = webinarTimingState(w);
    const shouldGoLive = b?.go_live !== false && w.status === 'scheduled' && !hTiming.notStartedYet;
    if (shouldGoLive) {
      await this.db.query(`UPDATE webinars SET status = 'live', updated_at = now() WHERE id = $1`, [id]);
    }
    const hostName = cleanStr(b?.display_name, 100) || w.speaker_fa || req.staff?.username || 'مدرس وبینار';
    const link = signWebinarRoomUrl(w.meeting_room, 'host', req.staff?.id || 'host', hostName, false);
    return { ...link, room: w.meeting_room, status: shouldGoLive ? 'live' : w.status };
  }

  @Get(':id/details')
  @Header('Cache-Control', 'no-store')
  async getDetails(@Param('id', ParseUUIDPipe) id: string) {
    const [w] = await this.db.query(`SELECT * FROM webinars WHERE id = $1`, [id]);
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    const registrations = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE webinar_id = $1 ORDER BY created_at DESC`,
      [id],
    );
    const materials = await this.db.query(
      `SELECT id, title, original_name, mime_type, size_bytes, is_public, created_at
       FROM webinar_materials WHERE webinar_id = $1 ORDER BY created_at DESC`,
      [id],
    );
    const questions = await this.db.query(
      `SELECT * FROM webinar_questions WHERE webinar_id = $1 ORDER BY is_answered ASC, created_at DESC`,
      [id],
    );
    return { webinar: w, registrations, materials, questions };
  }

  @Patch(':id/registrations/:regId')
  async updateRegistration(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('regId', ParseUUIDPipe) regId: string,
    @Body() b: Record<string, unknown>,
  ) {
    const [cur] = await this.db.query(
      `SELECT * FROM webinar_registrations WHERE id = $1 AND webinar_id = $2`,
      [regId, id],
    );
    if (!cur) throw new NotFoundException('ثبت‌نام یافت نشد');
    const pay = b.payment_status !== undefined ? cleanStr(b.payment_status, 20) : cur.payment_status;
    if (!['free', 'org_code', 'pending', 'paid'].includes(pay)) {
      throw new BadRequestException('وضعیت پرداخت نامعتبر است');
    }
    const attended = b.attended !== undefined ? Boolean(b.attended) : cur.attended;
    const [saved] = await this.db.query(
      `UPDATE webinar_registrations
       SET payment_status = $3, attended = $4, joined_at = CASE WHEN $4 AND joined_at IS NULL THEN now() ELSE joined_at END
       WHERE id = $1 AND webinar_id = $2 RETURNING *`,
      [regId, id, pay, attended],
    );
    return { registration: saved };
  }

  @Get(':id/attendance.csv')
  async exportAttendanceCsv(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response) {
    const [w] = await this.db.query(`SELECT slug, title_fa FROM webinars WHERE id = $1`, [id]);
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    const rows = await this.db.query(
      `SELECT full_name, phone, email, organization, join_code, payment_status, attended, joined_at, join_count, certificate_code, created_at
       FROM webinar_registrations WHERE webinar_id = $1 ORDER BY attended DESC, created_at ASC`,
      [id],
    );
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = [
      'نام و نام خانوادگی',
      'شماره تماس',
      'ایمیل',
      'مدرسه/سازمان',
      'کد ورود',
      'وضعیت ثبت‌نام',
      'حضور در جلسه',
      'زمان ورود',
      'تعداد ورود',
      'کد گواهی',
    ];
    const lines = [
      header.map(esc).join(','),
      ...rows.map((r: any) =>
        [
          r.full_name,
          r.phone,
          r.email,
          r.organization,
          r.join_code,
          r.payment_status,
          r.attended ? 'حاضر' : 'غایب',
          r.joined_at ? new Date(r.joined_at).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran' }) : '',
          r.join_count,
          r.certificate_code,
        ]
          .map(esc)
          .join(','),
      ),
    ];
    const csv = '\uFEFF' + lines.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="attendance-${w.slug}.csv"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(csv);
  }

  @Post(':id/materials')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_MATERIAL_BYTES } }))
  async uploadMaterial(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: UploadedMaterial | undefined,
    @Body() b: Record<string, unknown>,
  ) {
    const [w] = await this.db.query(`SELECT id FROM webinars WHERE id = $1`, [id]);
    if (!w) throw new NotFoundException('وبینار یافت نشد');
    if (!file || !file.buffer?.length) throw new BadRequestException('فایلی ارسال نشده است');

    const ext = extname(file.originalname || '').toLowerCase();
    const rule = ALLOWED_MATERIALS[ext];
    if (!rule || !rule.check(file.buffer)) {
      throw new BadRequestException('فقط فایل‌های PDF، PowerPoint (PPT/PPTX) و تصویر (JPG/PNG/WebP) مجاز هستند');
    }

    const dir = materialsRoot();
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await chmod(dir, 0o700).catch(() => {});

    const matId = randomUUID();
    const storageKey = `${matId}${ext}`;
    const fullPath = resolve(dir, storageKey);
    if (fullPath === dir || !fullPath.startsWith(dir + sep)) {
      throw new BadRequestException('Invalid file path');
    }
    await writeFile(fullPath, file.buffer, { flag: 'wx', mode: 0o600 });

    const title = cleanStr(b?.title, 160) || cleanStr(file.originalname, 160);
    const isPublic = String(b?.is_public) === 'true';

    const [saved] = await this.db.query(
      `INSERT INTO webinar_materials(id, webinar_id, title, original_name, storage_key, mime_type, size_bytes, is_public)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, title, original_name, mime_type, size_bytes, is_public, created_at`,
      [matId, id, title, file.originalname, storageKey, rule.mime, file.size, isPublic],
    );
    return { material: saved };
  }

  @Delete(':id/materials/:materialId')
  async deleteMaterial(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('materialId', ParseUUIDPipe) materialId: string,
  ) {
    const rows = await this.db.query(
      `DELETE FROM webinar_materials WHERE id = $1 AND webinar_id = $2 RETURNING storage_key`,
      [materialId, id],
    );
    if (!rows.length) throw new NotFoundException('فایل یافت نشد');
    await unlink(resolve(materialsRoot(), rows[0].storage_key)).catch(() => {});
    return { deleted: true };
  }

  @Patch(':id/questions/:qId')
  async answerQuestion(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('qId', ParseUUIDPipe) qId: string,
    @Body() b: Record<string, unknown>,
  ) {
    const answerText = cleanStr(b.answer_text, 2000);
    const isAnswered = b.is_answered !== undefined ? Boolean(b.is_answered) : answerText.length > 0;
    const rows = await this.db.query(
      `UPDATE webinar_questions SET answer_text = $3, is_answered = $4
       WHERE id = $1 AND webinar_id = $2 RETURNING *`,
      [qId, id, answerText, isAnswered],
    );
    if (!rows.length) throw new NotFoundException('پرسش یافت نشد');
    return { question: rows[0] };
  }
}

export class WebinarsGuest1795046400057 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`ALTER TABLE webinars ADD COLUMN IF NOT EXISTS allow_guest boolean NOT NULL DEFAULT false`);
  }
  async down() {}
}

export class WebinarsPayment1795046400058 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`ALTER TABLE webinar_registrations ADD COLUMN IF NOT EXISTS payment_authority text`);
    await q.query(`ALTER TABLE webinar_registrations ADD COLUMN IF NOT EXISTS payment_ref text`);
    await q.query(`ALTER TABLE webinar_registrations ADD COLUMN IF NOT EXISTS paid_at timestamptz`);
    await q.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_webinar_reg_authority ON webinar_registrations(payment_authority) WHERE payment_authority IS NOT NULL`);
  }
  async down(q: QueryRunner) {
    await q.query(`DROP INDEX IF EXISTS idx_webinar_reg_authority`);
    await q.query(`ALTER TABLE webinar_registrations DROP COLUMN IF EXISTS paid_at`);
    await q.query(`ALTER TABLE webinar_registrations DROP COLUMN IF EXISTS payment_ref`);
    await q.query(`ALTER TABLE webinar_registrations DROP COLUMN IF EXISTS payment_authority`);
  }
}
