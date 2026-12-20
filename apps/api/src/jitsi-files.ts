import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Header,
  Headers,
  NotFoundException,
  Options,
  Param,
  Post,
  Query,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { createHash, createHmac, createVerify, randomUUID, timingSafeEqual } from 'node:crypto';
import { chmod, mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

type UploadedRoomFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

type ShortLivedClaims = {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  room?: string;
  meeting_id?: string;
  moderator?: boolean;
  context?: {
    user?: { id?: string; name?: string; moderator?: boolean };
    features?: Record<string, unknown>;
  };
};

const MAX_ROOM_FILE_BYTES = 30 * 1024 * 1024;
const ALLOWED_ROOM_EXTS: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.zip': 'application/zip',
};

function fsStorageRoot(): string {
  const base = resolve(
    process.env.PRIVATE_UPLOAD_DIR ||
      (process.env.NODE_ENV === 'test' ? '/tmp/rahmani-private-uploads' : '../private-uploads'),
  );
  return resolve(base, 'jitsi-shared-files');
}

function getPublicKeyPem(): string {
  const b64 = (process.env.JITSI_FS_PUBLIC_KEY_B64 || '').trim();
  if (!b64) return '';
  return Buffer.from(b64, 'base64').toString('utf8');
}

function getSigningSecret(): string {
  return (process.env.JITSI_FS_SIGNING_SECRET || process.env.JITSI_JWT_SECRET || '').trim();
}

function normalizeId(raw: string, maxLen = 128): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^A-Za-z0-9._-]/g, '');
  if (!cleaned || cleaned.length > maxLen || cleaned.includes('..')) {
    throw new BadRequestException('Invalid identifier');
  }
  return cleaned;
}

function sessionBucket(sessionId: string): string {
  return createHash('sha256').update(normalizeId(sessionId, 180)).digest('hex').slice(0, 32);
}

function fixFilenameEncoding(name: string): string {
  const raw = String(name || 'file').replace(/[\r\n\u0000-\u001f/\\<>:"|?*]/g, '_').trim();
  if (!raw) return 'file';
  // Repair latin1-decoded UTF-8 filenames from multipart headers if needed
  if (/[\u00c0-\u00ff]{2,}/.test(raw) && !/[\u0600-\u06ff]/.test(raw)) {
    try {
      const fixed = Buffer.from(raw, 'latin1').toString('utf8');
      if (fixed && !fixed.includes('\ufffd')) return fixed.slice(0, 180);
    } catch {
      // keep raw
    }
  }
  return raw.slice(0, 180);
}

function verifyShortLivedToken(authHeader: string | undefined): { claims: ShortLivedClaims; canUpload: boolean } {
  const pubPem = getPublicKeyPem();
  if (!pubPem) throw new UnauthorizedException('File sharing public key is not configured');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedException('Missing bearer token');
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) throw new UnauthorizedException('Malformed JWT');

  const [hdrB64, payB64, sigB64] = parts;
  let header: any;
  let claims: ShortLivedClaims;
  try {
    header = JSON.parse(Buffer.from(hdrB64, 'base64url').toString('utf8'));
    claims = JSON.parse(Buffer.from(payB64, 'base64url').toString('utf8'));
  } catch {
    throw new UnauthorizedException('Unparseable JWT');
  }
  if (header?.alg !== 'RS256') throw new UnauthorizedException('Unsupported JWT algorithm');

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${hdrB64}.${payB64}`);
  verifier.end();
  const valid = verifier.verify(pubPem, Buffer.from(sigB64, 'base64url'));
  if (!valid) throw new UnauthorizedException('Invalid JWT signature');

  const now = Math.floor(Date.now() / 1000);
  if (typeof claims.exp === 'number' && now > claims.exp + 20) {
    throw new UnauthorizedException('Token expired');
  }
  if (typeof claims.nbf === 'number' && now < claims.nbf - 30) {
    throw new UnauthorizedException('Token not yet valid');
  }
  const aud = claims.aud;
  const audOk = Array.isArray(aud) ? aud.includes('file-sharing') : aud === 'file-sharing';
  if (!audOk) throw new ForbiddenException('Invalid token audience');

  const feats = claims.context?.features || {};
  const uploadFeat = feats['file-upload'];
  const canUpload =
    uploadFeat === true ||
    uploadFeat === 'true' ||
    claims.context?.user?.moderator === true ||
    claims.moderator === true;

  return { claims, canUpload };
}

function signPresigned(sessionId: string, fileId: string, exp: number): string {
  const secret = getSigningSecret();
  if (!secret) throw new UnauthorizedException('Signing secret missing');
  return createHmac('sha256', secret)
    .update(`jitsi-fs:${sessionId}:${fileId}:${exp}`)
    .digest('base64url');
}

function setCors(res: Response, origin: string | undefined) {
  const allowed = ['https://meet.saba-aramesh.ir', 'https://saba-aramesh.ir'];
  const useOrigin = origin && allowed.includes(origin) ? origin : 'https://meet.saba-aramesh.ir';
  res.setHeader('Access-Control-Allow-Origin', useOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Vary', 'Origin');
}

@Controller('api/v1/jitsi-files')
export class JitsiFileSharingController {
  @Options('*')
  preflight(@Headers('origin') origin: string | undefined, @Res() res: Response) {
    setCors(res, origin);
    return res.status(204).send();
  }

  @Post('sessions/:sessionId/files')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_ROOM_FILE_BYTES } }))
  async uploadFile(
    @Param('sessionId') rawSessionId: string,
    @Headers('authorization') authHeader: string | undefined,
    @Headers('origin') origin: string | undefined,
    @UploadedFile() file: UploadedRoomFile | undefined,
    @Body('metadata') metadataRaw: string | undefined,
    @Res() res: Response,
  ) {
    setCors(res, origin);
    const { canUpload } = verifyShortLivedToken(authHeader);
    if (!canUpload) {
      throw new ForbiddenException('فقط مدرس و میزبان جلسه مجوز بارگذاری فایل دارند');
    }
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('فایلی برای بارگذاری ارسال نشده است');
    }
    if (file.buffer.length > MAX_ROOM_FILE_BYTES) {
      throw new BadRequestException('حداکثر حجم مجاز هر فایل ۳۰ مگابایت است');
    }

    let metaIn: Record<string, any> = {};
    if (metadataRaw) {
      try {
        metaIn = JSON.parse(metadataRaw);
      } catch {
        metaIn = {};
      }
    }

    const sessionId = normalizeId(rawSessionId, 180);
    const fileId = normalizeId(String(metaIn.fileId || randomUUID()), 128);
    const fileName = fixFilenameEncoding(String(metaIn.fileName || file.originalname || 'file'));
    const ext = extname(fileName).toLowerCase();
    const safeMime = ALLOWED_ROOM_EXTS[ext];
    if (!safeMime) {
      throw new BadRequestException('فرمت مجاز نیست (فرمت‌های مجاز: PDF، PowerPoint، Word، Excel، تصاویر و ZIP)');
    }

    const dir = resolve(fsStorageRoot(), sessionBucket(sessionId));
    await mkdir(dir, { recursive: true, mode: 0o700 });
    await chmod(dir, 0o700).catch(() => {});

    const binPath = resolve(dir, `${fileId}.bin`);
    const metaPath = resolve(dir, `${fileId}.json`);
    if (!binPath.startsWith(dir + sep) || !metaPath.startsWith(dir + sep)) {
      throw new BadRequestException('Invalid file path');
    }

    const storedMeta = {
      fileId,
      sessionId,
      fileName,
      fileSize: file.buffer.length,
      fileType: ext.replace(/^\./, ''),
      mimeType: safeMime,
      authorParticipantName: String(metaIn.authorParticipantName || '').slice(0, 120),
      timestamp: Number(metaIn.timestamp) || Date.now(),
    };

    await writeFile(binPath, file.buffer, { mode: 0o600 });
    await writeFile(metaPath, JSON.stringify(storedMeta), { mode: 0o600 });

    return res.status(201).json({
      ok: true,
      fileId,
      fileName,
      fileSize: file.buffer.length,
      fileType: storedMeta.fileType,
    });
  }

  @Get('sessions/:sessionId/files/:fileId')
  @Header('Cache-Control', 'no-store')
  async getDownloadLink(
    @Param('sessionId') rawSessionId: string,
    @Param('fileId') rawFileId: string,
    @Headers('authorization') authHeader: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Res() res: Response,
  ) {
    setCors(res, origin);
    // Any authenticated participant in the room may download shared files
    verifyShortLivedToken(authHeader);

    const sessionId = normalizeId(rawSessionId, 180);
    const fileId = normalizeId(rawFileId, 128);
    const dir = resolve(fsStorageRoot(), sessionBucket(sessionId));
    const metaPath = resolve(dir, `${fileId}.json`);
    if (!metaPath.startsWith(dir + sep)) throw new NotFoundException();

    let meta: any;
    try {
      meta = JSON.parse(await readFile(metaPath, 'utf8'));
    } catch {
      throw new NotFoundException('فایل یافت نشد');
    }

    const exp = Math.floor(Date.now() / 1000) + 600;
    const sig = signPresigned(sessionId, fileId, exp);
    const baseMeet = (process.env.JITSI_BASE_URL || 'https://meet.saba-aramesh.ir').trim().replace(/\/+$/, '');
    const presignedUrl = `${baseMeet}/file-service/download/${encodeURIComponent(sessionId)}/${encodeURIComponent(fileId)}?exp=${exp}&sig=${encodeURIComponent(sig)}`;

    return res.status(200).json({
      fileId,
      fileName: meta.fileName,
      fileSize: meta.fileSize,
      fileType: meta.fileType,
      presignedUrl,
    });
  }

  @Get('download/:sessionId/:fileId')
  @Header('Cache-Control', 'private, no-store')
  async downloadBinary(
    @Param('sessionId') rawSessionId: string,
    @Param('fileId') rawFileId: string,
    @Query('exp') expQ: string | undefined,
    @Query('sig') sigQ: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Res() res: Response,
  ) {
    setCors(res, origin);
    const sessionId = normalizeId(rawSessionId, 180);
    const fileId = normalizeId(rawFileId, 128);
    const exp = Number(expQ || 0);
    if (!Number.isFinite(exp) || Math.floor(Date.now() / 1000) > exp) {
      throw new ForbiddenException('لینک دانلود منقضی شده است؛ لطفاً دوباره روی فایل کلیک کنید');
    }

    const expectedSig = signPresigned(sessionId, fileId, exp);
    const a = Buffer.from(String(sigQ || ''));
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ForbiddenException('امضای لینک دانلود نامعتبر است');
    }

    const dir = resolve(fsStorageRoot(), sessionBucket(sessionId));
    const binPath = resolve(dir, `${fileId}.bin`);
    const metaPath = resolve(dir, `${fileId}.json`);
    if (!binPath.startsWith(dir + sep) || !metaPath.startsWith(dir + sep)) {
      throw new NotFoundException();
    }

    let meta: any;
    let data: Buffer;
    try {
      meta = JSON.parse(await readFile(metaPath, 'utf8'));
      data = await readFile(binPath);
    } catch {
      throw new NotFoundException('فایل یافت نشد');
    }

    const ext = extname(meta.fileName || '').toLowerCase() || '.bin';
    const fallbackName = `webinar-file${ext}`;
    const encodedName = encodeURIComponent(meta.fileName || fallbackName);

    res.setHeader('Content-Type', meta.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', String(data.length));
    res.setHeader('Content-Disposition', `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodedName}`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(data);
  }

  @Delete('sessions/:sessionId/files/:fileId')
  async deleteFile(
    @Param('sessionId') rawSessionId: string,
    @Param('fileId') rawFileId: string,
    @Headers('authorization') authHeader: string | undefined,
    @Headers('origin') origin: string | undefined,
    @Res() res: Response,
  ) {
    setCors(res, origin);
    const { canUpload } = verifyShortLivedToken(authHeader);
    if (!canUpload) {
      throw new ForbiddenException('فقط مدرس و میزبان جلسه مجوز حذف فایل را دارند');
    }

    const sessionId = normalizeId(rawSessionId, 180);
    const fileId = normalizeId(rawFileId, 128);
    const dir = resolve(fsStorageRoot(), sessionBucket(sessionId));
    const binPath = resolve(dir, `${fileId}.bin`);
    const metaPath = resolve(dir, `${fileId}.json`);
    if (!binPath.startsWith(dir + sep) || !metaPath.startsWith(dir + sep)) {
      throw new NotFoundException();
    }

    await unlink(binPath).catch(() => {});
    await unlink(metaPath).catch(() => {});
    return res.status(200).json({ ok: true, fileId });
  }
}
