import {BadRequestException,Body,Controller,NotFoundException,Post} from '@nestjs/common';
import {Inject} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {createCipheriv,createHash,randomBytes,randomUUID,scryptSync} from 'node:crypto';
import {mfaKey} from './mfa';

/**
 * Local-test helpers. This module is only registered when the process is not
 * production and RAHMANI_TEST_SEED === '1' (see ContactModule), so a production
 * build exposes none of these routes at all.
 */
function sealMfaSecret(username: string, base32: string): Buffer {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', mfaKey(), iv);
  cipher.setAAD(Buffer.from(username));
  const encrypted = Buffer.concat([cipher.update(base32, 'ascii'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}

@Controller('api/v1/_test/academy')
export class AcademyTestSeedController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  @Post('enrol')
  async enrol(@Body() b: any) {
    const client = String(b.client_id || '');
    const cohort = String(b.cohort_id || '');
    const course = String(b.course_slug || '');
    if (!/^[0-9a-f-]{36}$/i.test(client) || !/^[0-9a-f-]{36}$/i.test(cohort)) throw new BadRequestException();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(course)) throw new BadRequestException();
    await this.db.query(`INSERT INTO client_accounts(id,username,salt,verifier) VALUES($1,$2,'00','00') ON CONFLICT(id) DO NOTHING`, [client, 'seed-' + client.slice(0, 8)]);
    await this.db.query(
      `INSERT INTO academy_cohorts(id,course,instructor,starts_at,capacity,fee_irr,publisher)
       VALUES($1,$2,'Seed Instructor',now(),10,0,(SELECT id FROM staff_accounts LIMIT 1)) ON CONFLICT(id) DO NOTHING`,
      [cohort, course],
    );
    await this.db.query(`INSERT INTO academy_enrolments(cohort,client_id) VALUES($1,$2) ON CONFLICT DO NOTHING`, [cohort, client]);
    const token = String(b.token || '');
    if (/^[a-f0-9]{64}$/.test(token)) {
      await this.db.query(
        `INSERT INTO client_sessions(token_hash,client_id,expires_at) VALUES($1,$2,now()+interval '1 hour')`,
        [createHash('sha256').update(token).digest('hex'), client],
      );
    }
    return {ok: true};
  }

  @Post('staff')
  async staff(@Body() b: any) {
    const username = String(b.username || '');
    const role = String(b.role || '');
    const password = String(b.password || '');
    if (!/^[a-z0-9._-]{3,40}$/.test(username) || !['manager', 'super_admin', 'specialist', 'reception'].includes(role) || password.length < 12)
      throw new BadRequestException();
    const secret = String(b.mfa_secret || '');
    if (!/^[A-Z2-7]{16,64}$/.test(secret)) throw new BadRequestException('mfa_secret is required for a test account');
    const salt = randomBytes(16).toString('hex');
    const verifier = scryptSync(password, Buffer.from(salt, 'hex'), 64);
    const id = randomUUID();
    await this.db.query(
      `INSERT INTO staff_accounts(id,username,role,salt,verifier,active,mfa_secret) VALUES($1,$2,$3,$4,$5,true,$6)`,
      [id, username, role, salt, verifier, sealMfaSecret(username, secret)],
    );
    return {id, username, role};
  }

  @Post('assign')
  async assign(@Body() b: any) {
    const client = String(b.client_id || '');
    const username = String(b.specialist_username || '');
    if (!/^[0-9a-f-]{36}$/i.test(client) || !/^[a-z0-9._-]{3,40}$/.test(username)) throw new BadRequestException();
    await this.db.query(
      `UPDATE client_assignments SET ended_at=now(), ended_by=(SELECT id FROM staff_accounts WHERE username='auditcheck')
        WHERE client_id=$1 AND ended_at IS NULL`, [client]);
    const rows = await this.db.query(
      `INSERT INTO client_assignments(id,client_id,specialist_id,assigned_by,assigned_at)
       SELECT gen_random_uuid(),$1,id,(SELECT id FROM staff_accounts WHERE username='auditcheck'),now()
         FROM staff_accounts WHERE username=$2 RETURNING id`, [client, username]);
    if (!rows.length) throw new NotFoundException('No such specialist');
    return {ok: true, id: rows[0].id};
  }
}
