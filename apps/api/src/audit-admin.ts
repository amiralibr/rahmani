import {Controller,Get,Inject,Query,UseGuards,Header,BadRequestException} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {ManagerGuard} from './panels';

/**
 * Read-only view of the staff audit trail written by AuditTrailMiddleware.
 * Manager access only: the trail names actors and the routes they hit, which
 * is itself sensitive.
 */
@Controller('api/v1/manager/audit')
@UseGuards(ManagerGuard)
export class AuditLogManagerController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async list(@Query('action') action?: string, @Query('actor') actor?: string, @Query('limit') limit?: string) {
    if (action && !/^[A-Za-z0-9 /_.:-]{1,200}$/.test(action)) throw new BadRequestException('action invalid');
    if (actor && !/^[0-9a-f-]{36}$/i.test(actor)) throw new BadRequestException('actor must be a uuid');
    const size = limit === undefined ? 200 : Number(limit);
    if (!Number.isInteger(size) || size < 1 || size > 500) throw new BadRequestException('limit must be 1..500');
    try {
      return await this.db.query(
        `SELECT l.id,l.actor_id,a.username AS actor_username,l.actor_role,l.action,l.method,l.path,l.status_code,l.redacted,l.created_at
           FROM staff_audit_log l LEFT JOIN staff_accounts a ON a.id=l.actor_id
          WHERE ($1::text IS NULL OR l.action ILIKE '%' || $1 || '%') AND ($2::uuid IS NULL OR l.actor_id=$2)
          ORDER BY l.created_at DESC,l.id DESC LIMIT $3`,
        [action ?? null, actor ?? null, size],
      );
    } catch (error: any) {
      // Before the first audited action the table does not exist yet.
      if (String(error?.message || '').includes('staff_audit_log')) return [];
      throw error;
    }
  }
}
