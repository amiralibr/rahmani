import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';

/** Phase 1 schema. Existing slots remain unassigned (NULL) for an explicit review; no practitioner is guessed. */
export class Phase1Schema1795046400036 implements MigrationInterface {
 async up(q:QueryRunner){
  await q.query(`ALTER TABLE staff_accounts DROP CONSTRAINT IF EXISTS staff_accounts_role_check`);
  await q.query(`ALTER TABLE staff_accounts ADD CONSTRAINT staff_accounts_role_check CHECK(role IN ('reception','viewer','specialist','manager','super_admin','senior_supervisor'))`);
  await q.query(`ALTER TABLE appointment_slots ADD COLUMN specialist_id uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT`);
  await q.query(`ALTER TABLE appointment_slots DROP CONSTRAINT IF EXISTS appointment_slots_tstzrange_excl`);
  await q.query(`CREATE FUNCTION enforce_specialist_slot_overlap() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.specialist_id IS NOT NULL AND NOT NEW.withdrawn THEN PERFORM pg_advisory_xact_lock(hashtext(NEW.specialist_id::text)); IF EXISTS(SELECT 1 FROM appointment_slots s WHERE (s.specialist_id=NEW.specialist_id OR s.specialist_id IS NULL) AND NOT s.withdrawn AND s.id IS DISTINCT FROM NEW.id AND tstzrange(s.starts_at,s.ends_at,'[)') && tstzrange(NEW.starts_at,NEW.ends_at,'[)')) THEN RAISE EXCEPTION 'Specialist slot overlaps'; END IF; END IF; RETURN NEW; END $$`);
  await q.query(`CREATE TRIGGER specialist_slot_no_overlap BEFORE INSERT OR UPDATE OF specialist_id,starts_at,ends_at,withdrawn ON appointment_slots FOR EACH ROW EXECUTE FUNCTION enforce_specialist_slot_overlap()`);
  await q.query(`CREATE TABLE specialist_working_hours(id uuid PRIMARY KEY,specialist_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,weekday smallint NOT NULL CHECK(weekday BETWEEN 0 AND 6),starts_local time NOT NULL,ends_local time NOT NULL CHECK(ends_local>starts_local),branch_id uuid REFERENCES branches(id) ON DELETE RESTRICT,active boolean NOT NULL DEFAULT true)`);
  await q.query(`CREATE TABLE specialist_unavailability(id uuid PRIMARY KEY,specialist_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL CHECK(ends_at>starts_at),reason text NOT NULL CHECK(char_length(reason) BETWEEN 1 AND 160),created_by uuid NOT NULL REFERENCES staff_accounts(id),created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query('CREATE INDEX specialist_unavailability_time ON specialist_unavailability(specialist_id,starts_at,ends_at)');
  await q.query(`CREATE TABLE client_assignments(id uuid PRIMARY KEY,client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE RESTRICT,specialist_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,assigned_by uuid NOT NULL REFERENCES staff_accounts(id),assigned_at timestamptz NOT NULL DEFAULT now(),ended_by uuid REFERENCES staff_accounts(id),ended_at timestamptz,transfer_to uuid REFERENCES staff_accounts(id),CHECK((ended_at IS NULL)=(ended_by IS NULL)))`);
  await q.query('CREATE UNIQUE INDEX one_active_client_assignment ON client_assignments(client_id) WHERE ended_at IS NULL');
  await q.query('CREATE INDEX active_assignment_specialist ON client_assignments(specialist_id,client_id) WHERE ended_at IS NULL');
  await q.query(`CREATE TABLE clinical.addenda(id uuid PRIMARY KEY,record_id uuid NOT NULL REFERENCES clinical.records(id) ON DELETE RESTRICT,author uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,body_ciphertext text NOT NULL CHECK(char_length(body_ciphertext)<6000),created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE FUNCTION clinical.deny_access_log_mutation() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'clinical.access_log is append-only'; END $$`);
  await q.query(`ALTER TABLE clinical.access_log ADD COLUMN reason text`);
  await q.query(`ALTER TABLE clinical.access_log DROP CONSTRAINT IF EXISTS access_log_action_check`);
  await q.query(`ALTER TABLE clinical.access_log ADD CONSTRAINT access_log_action_check CHECK(action IN ('create','list','read','emergency_read','emergency_list'))`);
  await q.query(`CREATE TRIGGER clinical_access_log_no_update_delete BEFORE UPDATE OR DELETE ON clinical.access_log FOR EACH ROW EXECUTE FUNCTION clinical.deny_access_log_mutation()`);
  await q.query(`ALTER TABLE client_accounts ADD COLUMN phone_e164 text UNIQUE`);
  await q.query(`CREATE TABLE client_otp_challenges(id uuid PRIMARY KEY,phone_e164 text NOT NULL,code_hash text NOT NULL,expires_at timestamptz NOT NULL,attempts smallint NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),consumed_at timestamptz,created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE INDEX client_otp_recent ON client_otp_challenges(phone_e164,created_at DESC)`);
  await q.query(`CREATE TABLE notification_jobs(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,kind text NOT NULL CHECK(kind IN ('sms','email')),recipient text NOT NULL,template text NOT NULL,payload jsonb NOT NULL DEFAULT '{}'::jsonb,state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','sent','failed')),available_at timestamptz NOT NULL DEFAULT now(),attempts smallint NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT now(),sent_at timestamptz)`);
  await q.query(`ALTER TABLE cancellation_requests ADD COLUMN initiated_by text NOT NULL DEFAULT 'client' CHECK(initiated_by IN ('client','specialist','institution')), ADD COLUMN refund_percent smallint CHECK(refund_percent BETWEEN 0 AND 100), ADD COLUMN requested_move_to uuid REFERENCES appointment_slots(id), ADD COLUMN decision_reason text`);
  await q.query(`CREATE TABLE settlement_candidates(slot_id uuid PRIMARY KEY REFERENCES appointment_slots(id) ON DELETE RESTRICT,professional_id uuid NOT NULL REFERENCES staff_accounts(id),eligible_at timestamptz NOT NULL,state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','reviewed')),created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE TABLE clinical_archive_candidates(client_id uuid PRIMARY KEY REFERENCES client_accounts(id) ON DELETE RESTRICT,last_session_at timestamptz NOT NULL,identified_at timestamptz NOT NULL DEFAULT now(),state text NOT NULL DEFAULT 'review' CHECK(state IN ('review','held','archived')),reviewed_by uuid REFERENCES staff_accounts(id),reviewed_at timestamptz)`);
 }
 async down(_q:QueryRunner):Promise<never>{throw new Error('Phase1Schema is forward-only; no destructive rollback.');}
}

import {BadRequestException,Body,Controller,Get,Inject,Param,ParseUUIDPipe,Post,Req,UseGuards} from '@nestjs/common';
import {IsUUID,IsString,Length,IsInt,Min,Max,Matches} from 'class-validator';
import {ReceptionGuard} from './reception';
class AssignmentInput { @IsUUID() client_id!:string; @IsUUID() specialist_id!:string; }
@Controller('api/v1/assignments') @UseGuards(ReceptionGuard) export class AssignmentsController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get('specialists') specialists(){return this.db.query("SELECT sa.id, sa.username, COALESCE((SELECT sp.full_name FROM specialist_applications sp WHERE sp.status='approved' AND sp.approved_staff_id=sa.id ORDER BY sp.updated_at DESC LIMIT 1), CASE WHEN sa.username='dr_rahmani' THEN 'دکتر ابوالفضل رحمانی بادی' ELSE sa.username END) AS full_name, sa.role FROM staff_accounts sa WHERE sa.active AND sa.role IN ('specialist','manager','super_admin') ORDER BY CASE WHEN sa.username='dr_rahmani' THEN 0 ELSE 1 END, sa.username")}
 @Get('clients') clients(){return this.db.query('SELECT c.id,c.username,a.specialist_id FROM client_accounts c LEFT JOIN client_assignments a ON a.client_id=c.id AND a.ended_at IS NULL ORDER BY c.username LIMIT 500')}
 @Get(':client') async current(@Param('client',ParseUUIDPipe) client:string){return this.db.query('SELECT id,client_id,specialist_id,assigned_by,assigned_at FROM client_assignments WHERE client_id=$1 AND ended_at IS NULL',[client]);}
 @Post() async assign(@Body() b:AssignmentInput,@Req() req:{staff:{id:string}}){
  return this.db.transaction(async (m:any)=>{
   const [sp]=await m.query("SELECT id FROM staff_accounts WHERE id=$1 AND active AND role IN ('specialist','manager','super_admin') FOR SHARE",[b.specialist_id]);if(!sp)throw new BadRequestException('Active specialist required');
   const [old]=await m.query('SELECT id FROM client_assignments WHERE client_id=$1 AND ended_at IS NULL FOR UPDATE',[b.client_id]);
   if(old)await m.query('UPDATE client_assignments SET ended_at=now(),ended_by=$2,transfer_to=$3 WHERE id=$1',[old.id,req.staff.id,b.specialist_id]);
   const [created]=await m.query('INSERT INTO client_assignments(id,client_id,specialist_id,assigned_by) VALUES(gen_random_uuid(),$1,$2,$3) RETURNING id,client_id,specialist_id,assigned_at',[b.client_id,b.specialist_id,req.staff.id]);return created;
  });
 }
}
class UnavailableInput { @IsUUID() specialist_id!:string; @IsString() starts_at!:string; @IsString() ends_at!:string; @Length(1,160) reason!:string; }
@Controller('api/v1/availability/unavailable') @UseGuards(ReceptionGuard) export class UnavailabilityController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Post() async add(@Body() b:UnavailableInput,@Req() req:{staff:{id:string}}){const [r]=await this.db.query(`INSERT INTO specialist_unavailability(id,specialist_id,starts_at,ends_at,reason,created_by) SELECT gen_random_uuid(),$1,$2::timestamptz,$3::timestamptz,$4,$5 WHERE $3::timestamptz>$2::timestamptz AND EXISTS(SELECT 1 FROM staff_accounts WHERE id=$1 AND active AND role IN ('specialist','manager','super_admin')) RETURNING id`,[b.specialist_id,b.starts_at,b.ends_at,b.reason,req.staff.id]);if(!r)throw new BadRequestException();return r;}
 @Get(':specialist') list(@Param('specialist',ParseUUIDPipe) id:string){return this.db.query('SELECT id,starts_at,ends_at,reason FROM specialist_unavailability WHERE specialist_id=$1 AND ends_at>now() ORDER BY starts_at',[id]);}
}
class HoursInput { @IsUUID() specialist_id!:string; @IsInt() @Min(0) @Max(6) weekday!:number; @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) starts_local!:string; @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) ends_local!:string; }
@Controller('api/v1/availability/working-hours') @UseGuards(ReceptionGuard) export class WorkingHoursController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get(':specialist') list(@Param('specialist',ParseUUIDPipe) id:string){return this.db.query('SELECT id,weekday,starts_local,ends_local,branch_id,active FROM specialist_working_hours WHERE specialist_id=$1 ORDER BY weekday,starts_local',[id]);}
 @Post() async add(@Body() b:HoursInput,@Req() req:{staff:{id:string}}){const [r]=await this.db.query(`INSERT INTO specialist_working_hours(id,specialist_id,weekday,starts_local,ends_local) SELECT gen_random_uuid(),$1,$2,$3::time,$4::time WHERE $4::time>$3::time AND EXISTS(SELECT 1 FROM staff_accounts WHERE id=$1 AND active AND role IN ('specialist','manager','super_admin')) RETURNING id,specialist_id,weekday,starts_local,ends_local`,[b.specialist_id,b.weekday,b.starts_local,b.ends_local]);if(!r)throw new BadRequestException();return r;}
}
