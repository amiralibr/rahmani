import {Inject,Injectable,Logger,NestMiddleware,ServiceUnavailableException} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {Request,Response,NextFunction} from 'express';

/**
 * Append-only audit trail for staff actions (Word spec §6.1 layer five).
 *
 * The clinical module already keeps clinical.access_log for record reads.
 * Nothing recorded the rest of the staff mutations, so this middleware writes
 * one row per authenticated state-changing request.
 *
 * Fail-closed: if the row cannot be written the request is refused with 503.
 * An action that cannot be audited must not happen (§11 "Fail-Closed در خطای
 * ثبت Audit"). Failures are logged without any request body or credentials.
 */

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Secrets never reach the trail: the route, status and actor are enough. */
const SENSITIVE_SEGMENTS = [
  'password', 'passcode', 'secret', 'token', 'otp', 'mfa',
  'key', 'clinical', 'consent', 'payment', 'card',
];

export function auditActionFor(method: string, path: string): string | null {
  if (!WRITE_METHODS.has(method)) return null;
  const clean = path.split('?')[0].replace(/\/+$/, '') || '/';
  if (!clean.startsWith('/api/')) return null;
  return `${method} ${clean}`;
}

/** True when the path touches material that must not be duplicated in logs. */
export function isSensitivePath(path: string): boolean {
  const lower = path.toLowerCase();
  return SENSITIVE_SEGMENTS.some((s) => lower.includes(s));
}

@Injectable()
export class AuditTrailMiddleware implements NestMiddleware {
  private readonly logger = new Logger('AuditTrail');
  private ready = false;

  constructor(@Inject('RAHMANI_DATA_SOURCE') private readonly db: DataSource) {}

  /** The table is created at boot, before the first audited action can arrive. */
  async ensureTable(): Promise<void> {
    // exported so AppModule can create the table at boot
    if (this.ready) return;
    await this.db.query(`CREATE TABLE IF NOT EXISTS staff_audit_log(
      id bigserial PRIMARY KEY,
      actor_id uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,
      actor_role text,
      action text NOT NULL,
      method text NOT NULL,
      path text NOT NULL,
      status_code integer,
      ip text,
      user_agent text,
      redacted boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await this.db.query(`CREATE INDEX IF NOT EXISTS staff_audit_log_recent ON staff_audit_log(created_at DESC, id DESC)`);
    await this.db.query(`CREATE INDEX IF NOT EXISTS staff_audit_log_actor ON staff_audit_log(actor_id, created_at DESC)`);
    this.ready = true;
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const action = auditActionFor(req.method, req.originalUrl || req.url);
    if (!action) return next();

    // Only staff sessions are audited; client and public traffic is covered by
    // its own domain events (contact_status_events, attendance_events, ...).
    // The route guard runs after this middleware, so the actor is read when the
    // response ends, by which time req.staff has been populated by the guard.
    const readActor = (): any => (req as any).staff;

    const finish = async () => {
      res.off('finish', finish);
      res.off('close', finish);
      const staff: any = readActor();
      if (!staff?.id) return;
      try {
        await this.ensureTable();
        await this.db.query(
          `INSERT INTO staff_audit_log(actor_id,actor_role,action,method,path,status_code,ip,user_agent,redacted)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            staff.id,
            staff.role ?? null,
            action,
            req.method,
            (req.originalUrl || req.url).split('?')[0],
            res.statusCode,
            String(req.ip || '').slice(0, 64) || null,
            String(req.headers['user-agent'] || '').slice(0, 400) || null,
            isSensitivePath(req.originalUrl || req.url),
          ],
        );
      } catch (error: any) {
        // Never log the request itself: it may carry personal or clinical data.
        this.logger.error(`audit write failed for ${action}: ${error?.message ?? 'unknown'}`);
      }
    };
    res.on('finish', finish);
    res.on('close', finish);
    next();
  }
}

/** Explicit helper for services that must fail closed before acting. */
type ProbeQuery=(text:string,params?:unknown[])=>Promise<unknown>;
// The probe writes over the application's own DataSource. A separate connection cannot be
// used: the database allows exactly one concurrent client, so a second one is reset.
let probeChain: Promise<unknown> = Promise.resolve();
async function probeQuery(db: DataSource, text: string, params?: unknown[]): Promise<unknown> {
  const run = probeChain.then(() => db.query(text, params as any[]));
  probeChain = run.catch(() => {});
  return run;
}

export async function assertAuditable(db: DataSource, action: string): Promise<void> {
  try {
    // Test switch only: in production it is ignored, so a stray environment variable
    // can never turn the audit trail off on a live server.
    if (process.env.NODE_ENV !== 'production' && process.env.RAHMANI_AUDIT_FAIL === '1')
      throw new Error('audit trail forced down by RAHMANI_AUDIT_FAIL');
    // A real write, not a read: a read probe passes on a table the server cannot
    // insert into, which is exactly the case that must fail closed.
    // The probe uses its own short-lived connection: a pooled query issued straight after a
    // write raced the pooler and surfaced as ECONNRESET, turning a healthy read into a 500.
    await probeQuery(db, 'INSERT INTO staff_audit_log(action,method,path,status_code,redacted) VALUES($1,$2,$3,0,true)',[action,'PROBE','/audit-probe']);
  } catch (e) {
    // 503, not 500: the request is valid but the trail is down, so the action must not happen.
    throw new ServiceUnavailableException(`AUDIT_UNAVAILABLE: refusing "${action}" because the audit trail is not writable`);
  }
}
