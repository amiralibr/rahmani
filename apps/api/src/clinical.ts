import {BadRequestException,Body,ConflictException,Controller,ForbiddenException,Get,Header,Inject,Injectable,CanActivate,ExecutionContext,NotFoundException,Param,ParseUUIDPipe,Post,Query,Req,ServiceUnavailableException,UseGuards} from '@nestjs/common';
import {IsIn,IsUUID,Length} from 'class-validator';
import {digest} from './staff';
import {createCipheriv,createDecipheriv,randomBytes,randomUUID} from 'node:crypto';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {assertAuditable} from './audit-log';
export class Clinical1795046400034 implements MigrationInterface{
 async up(q:QueryRunner){await q.query('CREATE SCHEMA IF NOT EXISTS clinical');
  await q.query(`CREATE TABLE clinical.records(id uuid PRIMARY KEY,slot_id uuid NOT NULL REFERENCES appointment_slots(id) ON DELETE RESTRICT,professional_id uuid NOT NULL REFERENCES staff_accounts(id),record_type text NOT NULL CHECK(record_type IN ('session','intake','note')),ciphertext text NOT NULL CHECK(char_length(ciphertext)<6000),created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query('CREATE INDEX clinical_records_slot ON clinical.records(slot_id,created_at)');
  await q.query(`CREATE TABLE clinical.access_log(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,record_id uuid REFERENCES clinical.records(id) ON DELETE CASCADE,slot_id uuid,actor uuid REFERENCES staff_accounts(id),action text NOT NULL CHECK(action IN ('create','list','read')),at timestamptz NOT NULL DEFAULT now())`);}
 async down(q:QueryRunner){await q.query('DROP TABLE clinical.access_log');await q.query('DROP TABLE clinical.records');await q.query('DROP SCHEMA clinical')}
}
/** Key: base64-encoded 32 bytes from CLINICAL_KEY. Missing/invalid key disables the module safely. */
function key():Buffer{const raw=process.env.CLINICAL_KEY;const k=raw?Buffer.from(raw,'base64'):Buffer.alloc(0);if(k.length!==32)throw new ServiceUnavailableException('Clinical module not configured');return k}
function encrypt(plain:string){const iv=randomBytes(12);const c=createCipheriv('aes-256-gcm',key(),iv);const ct=Buffer.concat([c.update(plain,'utf8'),c.final()]);return [iv.toString('base64'),c.getAuthTag().toString('base64'),ct.toString('base64')].join('.')}
function decrypt(payload:string){const [a,b,c]=payload.split('.');if(!a||!b||!c)throw new BadRequestException('Record unreadable');try{const d=createDecipheriv('aes-256-gcm',key(),Buffer.from(a,'base64'));d.setAuthTag(Buffer.from(b,'base64'));return Buffer.concat([d.update(Buffer.from(c,'base64')),d.final()]).toString('utf8')}catch{throw new BadRequestException('Record unreadable')}}
/** Clinical routes stay closed until an approved ownership/assignment policy is implemented and tested. */
@Injectable() export class ClinicalGuard implements CanActivate{
 constructor(@Inject(DataSource) private db:DataSource){}
 async canActivate(ctx:ExecutionContext):Promise<boolean>{
  const req=ctx.switchToHttp().getRequest();const auth=req.headers.authorization;
  if(typeof auth!=='string'||!/^Bearer [a-f0-9]{64}$/.test(auth))throw new ForbiddenException();
  const [staff]=await this.db.query('SELECT a.id,a.role FROM staff_accounts a JOIN staff_sessions s ON s.staff_id=a.id WHERE a.active AND s.expires_at>now() AND s.token_hash=$1',[digest(auth.slice(7))]);
  if(!staff)throw new ForbiddenException();if(!['specialist','manager','super_admin','senior_supervisor'].includes(staff.role))throw new ForbiddenException('Clinical records are restricted to clinical staff');req.staff=staff;
  const recordId=req.params?.id;const slotId=req.query?.slot_id||req.body?.slot_id;
  let resource:any;
  if(recordId) [resource]=await this.db.query('SELECT r.id,r.slot_id,q.client_id,r.professional_id FROM clinical.records r JOIN appointment_slots s ON s.id=r.slot_id LEFT JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE r.id=$1',[recordId]);
  else if(slotId) [resource]=await this.db.query('SELECT s.id AS slot_id,q.client_id FROM appointment_slots s LEFT JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE s.id=$1',[slotId]);
  // The record/slot must exist before anything else: a missing one is a 404, never a 500.
  if(!resource)throw new NotFoundException();
  // A confirmed booking is required to derive the owning client; without it the resource is not reachable.
  if(!resource.client_id)throw new NotFoundException();
  const emergency=String(req.query?.emergency||req.headers['x-clinical-emergency']||'')==='true';
  if(emergency){
   const reason=String(req.query?.reason||req.headers['x-clinical-reason']||'').trim();
   // Break-glass is strictly read-only: never authorize record creation or addenda.
   if(req.method!=='GET'||!['super_admin','senior_supervisor'].includes(staff.role)||reason.length<10||reason.length>500)throw new ForbiddenException('Read-only emergency access requires an authorized role and a 10–500 character reason');
   await this.db.query('INSERT INTO clinical.access_log(record_id,slot_id,actor,action,reason) VALUES($1,$2,$3,$4,$5)',[resource.id||null,resource.slot_id,staff.id,recordId?'emergency_read':'emergency_list',reason]);req.clinicalEmergency=true;return true;
  }
  if(staff.role!=='specialist')throw new ForbiddenException();
  const [assignment]=await this.db.query('SELECT id FROM client_assignments WHERE client_id=$1 AND specialist_id=$2 AND ended_at IS NULL',[resource.client_id,staff.id]);
  if(!assignment)throw new ForbiddenException();
  try{await this.db.query('INSERT INTO clinical.access_log(record_id,slot_id,actor,action) VALUES($1,$2,$3,$4)',[resource.id||null,resource.slot_id,staff.id,recordId?'read':'list']);}catch{throw new ServiceUnavailableException('CLINICAL_ACCESS_LOG_UNAVAILABLE');}return true;
 }}
class NewRecord{@IsUUID() slot_id!:string; @IsIn(['session','intake','note']) record_type!:string; @Length(1,4000) content!:string}
class AddendumInput{@Length(1,4000) content!:string}
@Controller('api/v1/clinical') @UseGuards(ClinicalGuard) export class ClinicalController{constructor(@Inject(DataSource) private db:DataSource){}
 private async queryWithRetry(sql:string,params:unknown[]):Promise<any[]>{
  try{return await this.db.query(sql,params);}
  catch(e:any){
   // A dropped pooled connection on the first request after boot is transient: retry once.
   if(e?.code==='ECONNRESET'||/ECONNRESET|Connection terminated/i.test(String(e?.message))){
    try{return await this.db.query(sql,params);}
    catch(e2:any){if(e2?.code==='ECONNRESET')throw new ServiceUnavailableException('CLINICAL_DB_UNAVAILABLE');throw e2;}
   }
   throw e;
  }
 }
 @Post('records') @Header('Cache-Control','no-store') async create(@Body() b:NewRecord,@Req() req:{staff:{id:string}}){await assertAuditable(this.db,'clinical.record.create');
  const [slot]=await this.db.query('SELECT id FROM appointment_slots WHERE id=$1 AND confirmed_quote IS NOT NULL',[b.slot_id]);if(!slot)throw new ConflictException('Session not confirmed');
  const id=randomUUID();await this.db.transaction(async m=>{await m.query('INSERT INTO clinical.records(id,slot_id,professional_id,record_type,ciphertext) VALUES($1,$2,$3,$4,$5)',[id,b.slot_id,req.staff.id,b.record_type,encrypt(b.content)]);await m.query("INSERT INTO clinical.access_log(record_id,slot_id,actor,action) VALUES($1,$2,$3,'create')",[id,b.slot_id,req.staff.id])});return {id};}
 @Get('records') @Header('Cache-Control','no-store') async list(@Query('slot_id',ParseUUIDPipe) slot:string,@Req() req:{staff:{id:string}}){
  const rows=await this.db.query('SELECT id,record_type,created_at FROM clinical.records WHERE slot_id=$1 ORDER BY created_at',[slot]);
  return rows;}
 // One query, then the audit gate: a record that does not exist is a 404 and never touches the trail.
 @Get('records/:id') @Header('Cache-Control','no-store') async read(@Param('id',ParseUUIDPipe) id:string){
  const rows=await this.queryWithRetry('SELECT id,slot_id,record_type,ciphertext,created_at FROM clinical.records WHERE id=$1',[id]);if(!rows.length)throw new NotFoundException();const row=rows[0];
  await assertAuditable(this.db,'clinical.record.read');
  const addendaRows=await this.queryWithRetry('SELECT id,body_ciphertext,created_at FROM clinical.addenda WHERE record_id=$1 ORDER BY created_at',[id]);
  const addenda=addendaRows.map((a:any)=>({id:a.id,created_at:a.created_at,content:decrypt(a.body_ciphertext)}));
  return {id:row.id,slot_id:row.slot_id,record_type:row.record_type,created_at:row.created_at,content:decrypt(row.ciphertext),addenda};}
 @Post('records/:id/addenda') @Header('Cache-Control','no-store') async addendum(@Param('id',ParseUUIDPipe) id:string,@Body() b:AddendumInput,@Req() req:{staff:{id:string}}){await assertAuditable(this.db,'clinical.addendum.create');
  const [record]=await this.db.query('SELECT id FROM clinical.records WHERE id=$1',[id]);if(!record)throw new NotFoundException();
  const [row]=await this.db.query('INSERT INTO clinical.addenda(id,record_id,author,body_ciphertext) VALUES($1,$2,$3,$4) RETURNING id,created_at',[randomUUID(),id,req.staff.id,encrypt(b.content)]);return row;
 }}

export class ClinicalCiphertextLimit1795046400047 implements MigrationInterface{
 async up(q:QueryRunner){
  await q.query(`DO $$ DECLARE c text; BEGIN
   FOR c IN SELECT con.conname FROM pg_constraint con JOIN pg_class cl ON cl.oid=con.conrelid JOIN pg_namespace n ON n.oid=cl.relnamespace WHERE n.nspname='clinical' AND cl.relname='records' AND con.contype='c' AND pg_get_constraintdef(con.oid) LIKE '%ciphertext%' LOOP
    EXECUTE format('ALTER TABLE clinical.records DROP CONSTRAINT %I', c);
   END LOOP;
   FOR c IN SELECT con.conname FROM pg_constraint con JOIN pg_class cl ON cl.oid=con.conrelid JOIN pg_namespace n ON n.oid=cl.relnamespace WHERE n.nspname='clinical' AND cl.relname='addenda' AND con.contype='c' AND pg_get_constraintdef(con.oid) LIKE '%body_ciphertext%' LOOP
    EXECUTE format('ALTER TABLE clinical.addenda DROP CONSTRAINT %I', c);
   END LOOP;
  END $$`);
  await q.query('ALTER TABLE clinical.records ADD CONSTRAINT clinical_records_ciphertext_len CHECK(char_length(ciphertext)<24000)');
  await q.query('ALTER TABLE clinical.addenda ADD CONSTRAINT clinical_addenda_ciphertext_len CHECK(char_length(body_ciphertext)<24000)');
 }
 async down():Promise<never>{throw new Error('ClinicalCiphertextLimit1795046400047 is forward-only');}
}
