import {BadRequestException,Body,CanActivate,ConflictException,Controller,ExecutionContext,ForbiddenException,Get,Header,Inject,Injectable,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {DataSource,QueryRunner} from 'typeorm';
import {createHash,randomUUID} from 'node:crypto';
import {assertAuditable} from './audit-log';
import {digest} from './staff';

/**
 * Course assignments (تکلیف): a specialist posts one for a course, a student enrolled
 * in that course submits text (and optionally a link), and the specialist grades it.
 * Every row is real: nothing here is seeded or demo data.
 */
export class AcademyAssignments1795046400046 {
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE academy_assignments(
      id uuid PRIMARY KEY,
      course_slug text NOT NULL,
      title text NOT NULL,
      instructions text NOT NULL,
      due_at timestamptz,
      created_by uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,
      created_at timestamptz NOT NULL DEFAULT now(),
      archived boolean NOT NULL DEFAULT false)`);
    await q.query(`CREATE TABLE academy_submissions(
      id uuid PRIMARY KEY,
      assignment_id uuid NOT NULL REFERENCES academy_assignments(id) ON DELETE CASCADE,
      client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,
      body text NOT NULL,
      link text,
      submitted_at timestamptz NOT NULL DEFAULT now(),
      reviewed_by uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,
      reviewed_at timestamptz,
      grade integer CHECK(grade IS NULL OR (grade >= 0 AND grade <= 100)),
      feedback text,
      UNIQUE(assignment_id, client_id))`);
    await q.query(`CREATE INDEX academy_assignments_course ON academy_assignments(course_slug, created_at DESC)`);
    await q.query(`CREATE INDEX academy_submissions_client ON academy_submissions(client_id, submitted_at DESC)`);
  }
  async down(q: QueryRunner) {
    await q.query(`DROP TABLE academy_submissions, academy_assignments`);
  }
}

/** A student may read and hand in only what their own enrolment covers. */
async function enrolled(db: DataSource, clientId: string, courseSlug: string): Promise<boolean> {
  const [row] = await db.query(
    `SELECT 1 FROM academy_enrolments e JOIN academy_cohorts c ON c.id = e.cohort WHERE e.client_id = $1 AND c.course = $2 LIMIT 1`,
    [clientId, courseSlug],
  );
  return Boolean(row);
}

async function clientFromCookie(db: DataSource, cookie?: string): Promise<string | null> {
  const raw = cookie?.split(';').map((x) => x.trim()).find((x) => x.startsWith('rahmani_client='))?.slice('rahmani_client='.length);
  if (!raw || !/^[a-f0-9]{64}$/.test(raw)) return null;
  const [row] = await db.query('SELECT client_id FROM client_sessions WHERE token_hash=$1 AND expires_at>now()', [digest(raw)]);
  return row?.client_id ?? null;
}

const clean = (v: any, label: string, max: number) => {
  if (typeof v !== 'string' || !v.trim() || v.length > max || /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))
    throw new BadRequestException(`${label} is invalid`);
  return v.trim();
};
const optionalText = (v: any, label: string, max: number) => (v === undefined || v === null || v === '' ? null : clean(v, label, max));
const slug = (v: any) => {
  const s = clean(v, 'course_slug', 100);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) throw new BadRequestException('course_slug is invalid');
  return s;
};

/** Staff who may run assignments: the course specialist or management. */
@Injectable()
export class AcademyTutorGuard implements CanActivate {
  constructor(@Inject(DataSource) private db: DataSource) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const auth = req.headers.authorization;
    if (typeof auth !== 'string' || !/^Bearer [a-f0-9]{64}$/.test(auth)) throw new ForbiddenException();
    const [staff] = await this.db.query(
      'SELECT a.id,a.role,a.username FROM staff_accounts a JOIN staff_sessions s ON s.staff_id=a.id WHERE a.active AND s.expires_at>now() AND s.token_hash=$1',
      [digest(auth.slice(7))],
    );
    if (!staff || !['manager', 'super_admin', 'specialist'].includes(staff.role)) throw new ForbiddenException();
    req.staff = staff;
    return true;
  }
}

/** Test-only seeding of an enrolment so the student half can be exercised locally. */
@Controller('api/v1/_test/academy')
export class AcademyTestSeedController {
  constructor(@Inject(DataSource) private db: DataSource) {}
  @Post('enrol')
  async enrol(@Body() b: any) {
    if (process.env.NODE_ENV === 'production' || process.env.RAHMANI_TEST_SEED !== '1') throw new NotFoundException();
    const client = String(b.client_id || '');
    const cohort = String(b.cohort_id || '');
    const course = slug(b.course_slug);
    if (!/^[0-9a-f-]{36}$/i.test(client) || !/^[0-9a-f-]{36}$/i.test(cohort)) throw new BadRequestException();
    await this.db.query(`INSERT INTO client_accounts(id,username,salt,verifier) VALUES($1,$2,'00','00') ON CONFLICT(id) DO NOTHING`, [client, 'seed-' + client.slice(0, 8)]);
    await this.db.query(`INSERT INTO academy_cohorts(id,course,starts_on,seats) VALUES($1,$2,current_date,10) ON CONFLICT(id) DO NOTHING`, [cohort, course]);
    await this.db.query(`INSERT INTO academy_enrolments(cohort,client_id) VALUES($1,$2) ON CONFLICT DO NOTHING`, [cohort, client]);
    const token = String(b.token || '');
    if (/^[a-f0-9]{64}$/.test(token)) {
      await this.db.query(`INSERT INTO client_sessions(token_hash,client_id,expires_at) VALUES($1,$2,now()+interval '1 hour')`, [createHash('sha256').update(token).digest('hex'), client]);
    }
    return {ok: true};
  }
}

@Controller('api/v1/staff/academy/assignments')
@UseGuards(AcademyTutorGuard)
export class AcademyAssignmentsStaffController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  @Get() @Header('Cache-Control', 'no-store')
  list(@Query('course_slug') course?: string) {
    const s = course ? slug(course) : null;
    return this.db.query(
      `SELECT a.id,a.course_slug,a.title,a.instructions,a.due_at,a.created_at,a.archived,
              (SELECT count(*)::int FROM academy_submissions s WHERE s.assignment_id=a.id) submissions,
              (SELECT count(*)::int FROM academy_submissions s WHERE s.assignment_id=a.id AND s.reviewed_at IS NULL) unreviewed
         FROM academy_assignments a
        WHERE a.archived=false AND ($1::text IS NULL OR a.course_slug=$1)
        ORDER BY a.created_at DESC LIMIT 200`,
      [s],
    );
  }

  @Post()
  async create(@Body() b: any, @Req() req: any) {
    await assertAuditable(this.db, 'academy.assignment.create');
    const course = slug(b.course_slug);
    const title = clean(b.title, 'title', 160);
    const instructions = clean(b.instructions, 'instructions', 4000);
    const due = b.due_at ? new Date(b.due_at) : null;
    if (due && Number.isNaN(due.getTime())) throw new BadRequestException('due_at is invalid');
    const courseRows = await this.db.query(`SELECT 1 FROM cms_entries WHERE kind='course' AND slug=$1 AND status='published'`, [course]);
    if (!courseRows.length) throw new NotFoundException('No published course with this slug');
    const id = randomUUID();
    const [row] = await this.db.query(
      `INSERT INTO academy_assignments(id,course_slug,title,instructions,due_at,created_by) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,course_slug,title,instructions,due_at,created_at`,
      [id, course, title, instructions, due ? due.toISOString() : null, req.staff.id],
    );
    return row;
  }

  @Get(':id/submissions') @Header('Cache-Control', 'no-store')
  async submissions(@Param('id', ParseUUIDPipe) id: string) {
    const [assignment] = await this.db.query('SELECT id,course_slug,title FROM academy_assignments WHERE id=$1', [id]);
    if (!assignment) throw new NotFoundException();
    const rows = await this.db.query(
      `SELECT s.id,s.client_id,c.username,s.body,s.link,s.submitted_at,s.grade,s.feedback,s.reviewed_at
         FROM academy_submissions s LEFT JOIN client_accounts c ON c.id=s.client_id
        WHERE s.assignment_id=$1 ORDER BY s.submitted_at DESC`,
      [id],
    );
    return {assignment, submissions: rows};
  }

  @Patch(':id/submissions/:submissionId')
  async review(@Param('id', ParseUUIDPipe) id: string, @Param('submissionId', ParseUUIDPipe) submissionId: string, @Body() b: any, @Req() req: any) {
    await assertAuditable(this.db, 'academy.assignment.review');
    const grade = b.grade;
    if (grade !== undefined && grade !== null && (!Number.isInteger(grade) || grade < 0 || grade > 100))
      throw new BadRequestException('grade must be a whole number between 0 and 100');
    const feedback = optionalText(b.feedback, 'feedback', 2000);
    const rows = await this.db.query(
      `UPDATE academy_submissions SET grade=$3,feedback=$4,reviewed_by=$5,reviewed_at=now()
        WHERE id=$1 AND assignment_id=$2 RETURNING id,client_id,grade,feedback,reviewed_at`,
      [submissionId, id, grade ?? null, feedback, req.staff.id],
    );
    if (!rows.length) throw new NotFoundException();
    return rows[0];
  }
}

@Controller('api/v1/client/academy/assignments')
export class AcademyAssignmentsClientController {
  constructor(@Inject(DataSource) private db: DataSource) {}

  @Get() @Header('Cache-Control', 'no-store')
  async list(@Req() req: any) {
    const client = await clientFromCookie(this.db, req.headers.cookie);
    if (!client) throw new ForbiddenException();
    return this.db.query(
      `SELECT a.id,a.course_slug,a.title,a.instructions,a.due_at,
              s.id submission_id,s.body,s.link,s.submitted_at,s.grade,s.feedback,s.reviewed_at
         FROM academy_assignments a
         JOIN academy_enrolments e ON e.client_id=$1
         JOIN academy_cohorts c ON c.id=e.cohort AND c.course=a.course_slug
         LEFT JOIN academy_submissions s ON s.assignment_id=a.id AND s.client_id=$1
        WHERE a.archived=false
        ORDER BY (a.due_at IS NULL), a.due_at, a.created_at DESC LIMIT 200`,
      [client],
    );
  }

  @Post(':id/submit')
  async submit(@Param('id', ParseUUIDPipe) id: string, @Body() b: any, @Req() req: any) {
    await assertAuditable(this.db, 'academy.assignment.submit');
    const client = await clientFromCookie(this.db, req.headers.cookie);
    if (!client) throw new ForbiddenException();
    const body = clean(b.body, 'body', 8000);
    const link = optionalText(b.link, 'link', 500);
    if (link && !/^https?:\/\/[^\s]+$/i.test(link)) throw new BadRequestException('link must be an http(s) URL');
    const [assignment] = await this.db.query('SELECT id,course_slug FROM academy_assignments WHERE id=$1 AND archived=false', [id]);
    if (!assignment) throw new NotFoundException();
    if (!(await enrolled(this.db, client, assignment.course_slug)))
      throw new ForbiddenException('You are not enrolled in this course');
    const [existing] = await this.db.query('SELECT reviewed_at FROM academy_submissions WHERE assignment_id=$1 AND client_id=$2', [id, client]);
    if (existing?.reviewed_at) throw new ConflictException('This assignment has already been reviewed');
    const [row] = await this.db.query(
      `INSERT INTO academy_submissions(id,assignment_id,client_id,body,link) VALUES($1,$2,$3,$4,$5)
       ON CONFLICT(assignment_id,client_id) DO UPDATE SET body=EXCLUDED.body,link=EXCLUDED.link,submitted_at=now()
       RETURNING id,assignment_id,body,link,submitted_at`,
      [randomUUID(), id, client, body, link],
    );
    return row;
  }
}

