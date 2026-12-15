import {
  BadRequestException, Body, CanActivate, Controller, Delete, ExecutionContext,
  ForbiddenException, Get, Header, Inject, Injectable, NotFoundException,
  Param, ParseUUIDPipe, Post, Query, Req, UseGuards
} from '@nestjs/common';
import { DataSource, MigrationInterface, QueryRunner } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { digest } from './staff';
import { THERAPY_PROTOCOLS } from './therapy-protocols-data';
import { THERAPY_PROTOCOLS_EN } from './therapy-protocols-en';

export class TherapyProtocols1795046400051 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`
      CREATE TABLE IF NOT EXISTS therapy_protocol_logs (
        id uuid PRIMARY KEY,
        specialist_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,
        client_id uuid REFERENCES client_accounts(id) ON DELETE SET NULL,
        client_ref text NOT NULL,
        protocol_key text NOT NULL CHECK (protocol_key IN ('CBT','EMDR','ACT','DBT','PTSD')),
        session_number integer NOT NULL CHECK (session_number BETWEEN 1 AND 30),
        status text NOT NULL DEFAULT 'completed' CHECK (status IN ('planned','completed','skipped')),
        notes text NOT NULL DEFAULT '',
        homework_status text NOT NULL DEFAULT '',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_therapy_protocol_logs_spec ON therapy_protocol_logs(specialist_id, created_at DESC);
    `);
  }
  async down(q: QueryRunner) {
    await q.query('DROP TABLE IF EXISTS therapy_protocol_logs');
  }
}

@Injectable()
export class ProtocolStaffGuard implements CanActivate {
  constructor(@Inject(DataSource) private db: DataSource) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const header = req.headers.authorization;
    if (typeof header !== 'string' || !/^Bearer [a-f0-9]{64}$/.test(header)) throw new ForbiddenException();
    const [staff] = await this.db.query(
      'SELECT a.id, a.role FROM staff_accounts a JOIN staff_sessions s ON s.staff_id = a.id WHERE a.active AND s.expires_at > now() AND s.token_hash = $1',
      [digest(header.slice(7))]
    );
    if (!staff || !['specialist', 'manager', 'super_admin'].includes(staff.role)) throw new ForbiddenException();
    req.staff = staff;
    return true;
  }
}

@Controller('api/v1/specialist/protocols')
@UseGuards(ProtocolStaffGuard)
export class TherapyProtocolsController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async catalog(@Req() req: { staff: { id: string } }, @Query('lang') lang?: string) {
    const clients = await this.db.query(
      `SELECT DISTINCT c.id, COALESCE(NULLIF(TRIM(c.full_name), ''), c.username) AS label
       FROM appointment_slots s
       JOIN booking_quotes q ON q.id = s.confirmed_quote
       JOIN client_accounts c ON c.id = q.client_id
       WHERE s.specialist_id = $1
       ORDER BY label
       LIMIT 200`,
      [req.staff.id]
    ).catch(() => []);
    return { protocols: lang === 'en' ? THERAPY_PROTOCOLS_EN : THERAPY_PROTOCOLS, clients };
  }

  @Get('logs')
  @Header('Cache-Control', 'no-store')
  async listLogs(@Req() req: { staff: { id: string } }) {
    return this.db.query(
      `SELECT id, client_id, client_ref, protocol_key, session_number, status, notes, homework_status, created_at
       FROM therapy_protocol_logs
       WHERE specialist_id = $1
       ORDER BY created_at DESC
       LIMIT 150`,
      [req.staff.id]
    );
  }

  @Post('logs')
  async createLog(@Body() b: any, @Req() req: { staff: { id: string } }) {
    const protocolKey = String(b?.protocol_key || '').trim().toUpperCase();
    if (!['CBT', 'EMDR', 'ACT', 'DBT', 'PTSD'].includes(protocolKey)) {
      throw new BadRequestException('Invalid protocol');
    }
    const sessionNumber = Number(b?.session_number);
    if (!Number.isInteger(sessionNumber) || sessionNumber < 1 || sessionNumber > 30) {
      throw new BadRequestException('Invalid session number');
    }
    const clientRef = String(b?.client_ref || '').trim().slice(0, 140);
    if (!clientRef) throw new BadRequestException('Client name or reference is required');
    const status = ['planned', 'completed', 'skipped'].includes(b?.status) ? b.status : 'completed';
    const notes = String(b?.notes || '').trim().slice(0, 4000);
    const homeworkStatus = String(b?.homework_status || '').trim().slice(0, 500);
    const clientId = typeof b?.client_id === 'string' && /^[0-9a-f-]{36}$/i.test(b.client_id) ? b.client_id : null;
    const id = randomUUID();
    await this.db.query(
      `INSERT INTO therapy_protocol_logs (id, specialist_id, client_id, client_ref, protocol_key, session_number, status, notes, homework_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [id, req.staff.id, clientId, clientRef, protocolKey, sessionNumber, status, notes, homeworkStatus]
    );
    return { id };
  }

  @Delete('logs/:id')
  async removeLog(@Param('id', ParseUUIDPipe) id: string, @Req() req: { staff: { id: string } }) {
    const rows = await this.db.query(
      'DELETE FROM therapy_protocol_logs WHERE id = $1 AND specialist_id = $2 RETURNING id',
      [id, req.staff.id]
    );
    if (!rows.length) throw new NotFoundException();
    return { deleted: id };
  }
}
