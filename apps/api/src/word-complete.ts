import {fillBilingualPair,translateBatch} from './auto-translate';
import {fireEmail} from './notifications';
import {BadRequestException,Body,ConflictException,Controller,ForbiddenException,Get,Header,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {createHmac,randomBytes,randomUUID} from 'node:crypto';
import {assertAuditable} from './audit-log';
import {digest} from './staff';
import {ManagerGuard,SpecialistGuard} from './panels';
import {ReceptionGuard} from './reception';
import {AcademyTutorGuard} from './academy-assignments';

export class WordComplete1795046400048 implements MigrationInterface {
 async up(q:QueryRunner){
  await q.query(`ALTER TABLE branches ADD COLUMN IF NOT EXISTS timezone text NOT NULL DEFAULT 'Asia/Tehran'`);
  await q.query(`ALTER TABLE branches ADD COLUMN IF NOT EXISTS latitude double precision`);
  await q.query(`ALTER TABLE branches ADD COLUMN IF NOT EXISTS longitude double precision`);
  await q.query(`ALTER TABLE branches ADD COLUMN IF NOT EXISTS map_url text`);
  await q.query(`ALTER TABLE booking_quotes ADD COLUMN IF NOT EXISTS meeting_started_at timestamptz`);
  await q.query(`ALTER TABLE booking_quotes ADD COLUMN IF NOT EXISTS meeting_ended_at timestamptz`);
  await q.query(`ALTER TABLE booking_quotes ADD COLUMN IF NOT EXISTS recording_consent boolean NOT NULL DEFAULT false`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS education_fa text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS education_en text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS approaches_fa text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS approaches_en text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS languages text NOT NULL DEFAULT 'fa'`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS intro_video_url text`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES branches(id) ON DELETE SET NULL`);
  await q.query(`ALTER TABLE academy_cohorts ADD COLUMN IF NOT EXISTS class_link text`);
  await q.query(`ALTER TABLE academy_cohorts ADD COLUMN IF NOT EXISTS schedule_fa text`);
  await q.query(`ALTER TABLE academy_cohorts ADD COLUMN IF NOT EXISTS schedule_en text`);
  await q.query(`CREATE TABLE IF NOT EXISTS academy_custom_exams(
   id uuid PRIMARY KEY,course_slug text NOT NULL,title_fa text NOT NULL,title_en text NOT NULL,
   pass_score integer NOT NULL DEFAULT 70 CHECK(pass_score BETWEEN 0 AND 100),questions_json jsonb NOT NULL,
   created_by uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,created_at timestamptz NOT NULL DEFAULT now(),active boolean NOT NULL DEFAULT true)`);
  await q.query(`CREATE INDEX IF NOT EXISTS academy_custom_exams_course ON academy_custom_exams(course_slug,created_at DESC)`);
  await q.query(`CREATE TABLE IF NOT EXISTS academy_custom_attempts(
   id uuid PRIMARY KEY,exam_id uuid NOT NULL REFERENCES academy_custom_exams(id) ON DELETE CASCADE,
   client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,answers_json jsonb NOT NULL,
   auto_score integer NOT NULL DEFAULT 0,manual_score integer,total_score integer,passed boolean,feedback text,
   graded_by uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,graded_at timestamptz,submitted_at timestamptz NOT NULL DEFAULT now(),UNIQUE(exam_id,client_id))`);
  await q.query(`CREATE TABLE IF NOT EXISTS academy_class_attendance(
   id uuid PRIMARY KEY,cohort_id uuid NOT NULL REFERENCES academy_cohorts(id) ON DELETE CASCADE,session_date date NOT NULL,
   client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,status text NOT NULL CHECK(status IN ('present','absent','excused')),
   note text,recorded_by uuid REFERENCES staff_accounts(id) ON DELETE RESTRICT,recorded_at timestamptz NOT NULL DEFAULT now(),UNIQUE(cohort_id,session_date,client_id))`);
  await q.query(`CREATE TABLE IF NOT EXISTS academy_course_surveys(
   id uuid PRIMARY KEY,cohort_id uuid NOT NULL REFERENCES academy_cohorts(id) ON DELETE CASCADE,
   client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,
   course_rating smallint NOT NULL CHECK(course_rating BETWEEN 1 AND 5),instructor_rating smallint NOT NULL CHECK(instructor_rating BETWEEN 1 AND 5),
   comment text,submitted_at timestamptz NOT NULL DEFAULT now(),UNIQUE(cohort_id,client_id))`);
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS version_label text NOT NULL DEFAULT '1.0'`);
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS instructions_fa text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS instructions_en text NOT NULL DEFAULT ''`);
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS assigned_specialist_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL`);
  await q.query(`ALTER TABLE psych_test_submissions ADD COLUMN IF NOT EXISTS assigned_specialist_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL`);
  await q.query(`ALTER TABLE psych_test_submissions ADD COLUMN IF NOT EXISTS interpretation_text text`);
  await q.query(`ALTER TABLE psych_test_submissions ADD COLUMN IF NOT EXISTS interpreted_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL`);
  await q.query(`ALTER TABLE psych_test_submissions ADD COLUMN IF NOT EXISTS interpreted_at timestamptz`);
  await q.query(`ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES staff_accounts(id) ON DELETE SET NULL`);
  await q.query(`ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS lead_category text NOT NULL DEFAULT 'general'`);
  await q.query(`ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS next_followup_at timestamptz`);
  await q.query(`CREATE TABLE IF NOT EXISTS contact_followups(
   id uuid PRIMARY KEY,request_id uuid NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
   actor_id uuid NOT NULL REFERENCES staff_accounts(id) ON DELETE RESTRICT,
   channel text NOT NULL CHECK(channel IN ('phone','sms','email','in_person','note')),
   note text NOT NULL CHECK(char_length(note) BETWEEN 1 AND 2000),outcome text NOT NULL DEFAULT 'pending',created_at timestamptz NOT NULL DEFAULT now())`);
  await q.query(`CREATE INDEX IF NOT EXISTS contact_followups_req ON contact_followups(request_id,created_at DESC)`);
 }
 async down():Promise<never>{throw new Error('WordComplete1795046400048 is forward-only');}
}

export async function clientFromCookie(db:DataSource,cookie?:string):Promise<string|null>{
 const raw=cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('rahmani_client='))?.slice('rahmani_client='.length);
 if(!raw||!/^[a-f0-9]{64}$/.test(raw))return null;
 const [row]=await db.query('SELECT client_id FROM client_sessions WHERE token_hash=$1 AND expires_at>now()',[digest(raw)]);
 return row?.client_id??null;
}

function safeStr(v:unknown,label:string,max:number,required=true):string{
 if(typeof v!=='string'){if(!required&&(v===undefined||v===null))return '';throw new BadRequestException(`${label} must be text`);}
 const s=v.trim();
 if(required&&!s)throw new BadRequestException(`${label} is required`);
 if(s.length>max||/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s))throw new BadRequestException(`${label} is invalid`);
 return s;
}


function buildVideoRoomUrl(room:string,role:'client'|'specialist',subjectId:string):{url:string;authenticated_room:boolean}{
 const base=(process.env.VIDEO_PROVIDER_BASE_URL||'https://meet.jit.si').replace(/\/+$/,'');
 const secret=(process.env.JITSI_JWT_SECRET||'').trim();
 const appId=(process.env.JITSI_APP_ID||'').trim();
 if(!secret||!appId)return {url:`${base}/${room}`,authenticated_room:false};
 const b64url=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');
 const now=Math.floor(Date.now()/1000);
 const header={alg:'HS256',typ:'JWT'};
 const payload={aud:'jitsi',iss:appId,sub:new URL(base).hostname,room,exp:now+7200,nbf:now-30,moderator:role==='specialist',context:{user:{id:subjectId,moderator:role==='specialist'},features:{recording:false,livestreaming:false}}};
 const body=`${b64url(header)}.${b64url(payload)}`;
 const sig=createHmac('sha256',secret).update(body).digest('base64url');
 return {url:`${base}/${room}?jwt=${body}.${sig}`,authenticated_room:true};
}

@Controller('api/v1/meeting-sessions')
export class MeetingLifecycleController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Post('client/:quoteId/enter') @Header('Cache-Control','no-store')
 async clientEnter(@Param('quoteId',ParseUUIDPipe) quoteId:string,@Body() b:Record<string,unknown>,@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException('Client session required');
  const recordingConsent=b?.recording_consent===true;
  return this.db.transaction(async m=>{
   const [q]=await m.query(`SELECT q.id,q.meeting_room,q.meeting_started_at,q.recording_consent,s.starts_at,s.ends_at FROM booking_quotes q JOIN appointment_slots s ON s.id=q.slot_id WHERE q.id=$1 AND q.client_id=$2 AND s.confirmed_quote=q.id AND s.mode='online' AND s.ends_at>now()-interval '30 minutes' FOR UPDATE`,[quoteId,clientId]);
   if(!q)throw new NotFoundException('Confirmed online session not found');
   let room=q.meeting_room as string|null;
   if(!room){room='abs-'+randomBytes(16).toString('hex');}
   const [saved]=await m.query(`UPDATE booking_quotes SET meeting_room=COALESCE(meeting_room,$2),meeting_started_at=COALESCE(meeting_started_at,now()),recording_consent=$3 WHERE id=$1 RETURNING meeting_room,meeting_started_at,meeting_ended_at,recording_consent`,[quoteId,room,recordingConsent]);
   const link=buildVideoRoomUrl(saved.meeting_room,'client',clientId);return {...link,room:saved.meeting_room,started_at:saved.meeting_started_at,ended_at:saved.meeting_ended_at,recording_consent:saved.recording_consent};
  });
 }
 @Post('client/:quoteId/leave') @Header('Cache-Control','no-store')
 async clientLeave(@Param('quoteId',ParseUUIDPipe) quoteId:string,@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException('Client session required');
  const rows=await this.db.query(`UPDATE booking_quotes SET meeting_ended_at=now() WHERE id=$1 AND client_id=$2 RETURNING meeting_started_at,meeting_ended_at`,[quoteId,clientId]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Post('specialist/:slotId/enter') @UseGuards(SpecialistGuard) @Header('Cache-Control','no-store')
 async specialistEnter(@Param('slotId',ParseUUIDPipe) slotId:string,@Req() req:{staff:{id:string}}){
  return this.db.transaction(async m=>{
   const [q]=await m.query(`SELECT q.id,q.meeting_room,q.meeting_started_at,q.recording_consent FROM appointment_slots s JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE s.id=$1 AND s.mode='online' AND (s.specialist_id=$2 OR s.specialist_id IS NULL) FOR UPDATE`,[slotId,req.staff.id]);
   if(!q)throw new NotFoundException('Confirmed online slot not found');
   const room=q.meeting_room||('abs-'+randomBytes(16).toString('hex'));
   const [saved]=await m.query(`UPDATE booking_quotes SET meeting_room=COALESCE(meeting_room,$2),meeting_started_at=COALESCE(meeting_started_at,now()) WHERE id=$1 RETURNING meeting_room,meeting_started_at,meeting_ended_at,recording_consent`,[q.id,room]);
   const link=buildVideoRoomUrl(saved.meeting_room,'specialist',req.staff.id);return {...link,room:saved.meeting_room,started_at:saved.meeting_started_at,ended_at:saved.meeting_ended_at,recording_consent:saved.recording_consent};
  });
 }
 @Post('specialist/:slotId/leave') @UseGuards(SpecialistGuard) @Header('Cache-Control','no-store')
 async specialistLeave(@Param('slotId',ParseUUIDPipe) slotId:string,@Req() req:{staff:{id:string}}){
  const rows=await this.db.query(`UPDATE booking_quotes q SET meeting_ended_at=now() FROM appointment_slots s WHERE s.id=$1 AND s.confirmed_quote=q.id AND (s.specialist_id=$2 OR s.specialist_id IS NULL) RETURNING q.meeting_started_at,q.meeting_ended_at`,[slotId,req.staff.id]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
}

type ExamQuestion={id:string;type:'mcq'|'essay';prompt_fa:string;prompt_en:string;points:number;options_fa?:string[];options_en?:string[];correct_index?:number};
function validateExamQuestions(raw:unknown):ExamQuestion[]{
 if(!Array.isArray(raw)||raw.length<1||raw.length>50)throw new BadRequestException('questions must have 1 to 50 items');
 return raw.map((q:any,idx:number)=>{
  if(!q||typeof q!=='object')throw new BadRequestException(`question[${idx}] invalid`);
  const type=q.type==='essay'?'essay':'mcq';
  const prompt_fa=safeStr(q.prompt_fa,`question[${idx}].prompt_fa`,1000);
  const prompt_en=safeStr(q.prompt_en||q.prompt_fa,`question[${idx}].prompt_en`,1000);
  const points=Number(q.points??10);
  if(!Number.isInteger(points)||points<1||points>100)throw new BadRequestException(`question[${idx}].points must be 1..100`);
  const id=typeof q.id==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(q.id)?q.id:`q${idx+1}`;
  if(type==='mcq'){
   if(!Array.isArray(q.options_fa)||q.options_fa.length<2||q.options_fa.length>6)throw new BadRequestException(`question[${idx}].options_fa must have 2..6 options`);
   const options_fa=q.options_fa.map((o:unknown,oi:number)=>safeStr(o,`question[${idx}].options_fa[${oi}]`,300));
   const options_en=Array.isArray(q.options_en)&&q.options_en.length===options_fa.length?q.options_en.map((o:unknown,oi:number)=>safeStr(o,`question[${idx}].options_en[${oi}]`,300)):options_fa;
   const correct_index=Number(q.correct_index);
   if(!Number.isInteger(correct_index)||correct_index<0||correct_index>=options_fa.length)throw new BadRequestException(`question[${idx}].correct_index out of range`);
   return {id,type,prompt_fa,prompt_en,points,options_fa,options_en,correct_index};
  }
  return {id,type,prompt_fa,prompt_en,points};
 });
}

@Controller('api/v1/staff/academy/enhanced') @UseGuards(AcademyTutorGuard)
export class AcademyEnhancedStaffController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get('dynamic-exams') @Header('Cache-Control','no-store')
 listExams(@Query('course_slug') course?:string){
  const slug=course?safeStr(course,'course_slug',100):null;
  return this.db.query(`SELECT e.id,e.course_slug,e.title_fa,e.title_en,e.pass_score,e.questions_json,e.created_at,(SELECT count(*)::int FROM academy_custom_attempts a WHERE a.exam_id=e.id) AS attempts,(SELECT count(*)::int FROM academy_custom_attempts a WHERE a.exam_id=e.id AND a.graded_at IS NULL) AS pending_grading FROM academy_custom_exams e WHERE e.active=true AND ($1::text IS NULL OR e.course_slug=$1) ORDER BY e.created_at DESC LIMIT 200`,[slug]);
 }
 @Post('dynamic-exams')
 async createExam(@Body() b:Record<string,unknown>,@Req() req:{staff:{id:string}}){
  await assertAuditable(this.db,'academy.dynamic_exam.create');
  const course_slug=safeStr(b.course_slug,'course_slug',100);
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(course_slug))throw new BadRequestException('course_slug invalid');
  const titlePair=await fillBilingualPair(b.title_fa,b.title_en,200);
  const title_fa=safeStr(titlePair.fa,'title_fa',200);
  const title_en=safeStr(titlePair.en,'title_en',200);
  const pass_score=b.pass_score===undefined?70:Number(b.pass_score);
  if(!Number.isInteger(pass_score)||pass_score<0||pass_score>100)throw new BadRequestException('pass_score must be 0..100');
  const rawQs=Array.isArray(b.questions)?JSON.parse(JSON.stringify(b.questions)):b.questions;
  if(Array.isArray(rawQs)){
   for(const q of rawQs){
    if(!q||typeof q!=='object')continue;
    const pPair=await fillBilingualPair(q.prompt_fa,q.prompt_en,1000);
    q.prompt_fa=pPair.fa; q.prompt_en=pPair.en;
    if(q.type==='mcq'){
     const ofa=Array.isArray(q.options_fa)?q.options_fa.map((x:any)=>String(x||'').trim()).filter(Boolean):[];
     const oen=Array.isArray(q.options_en)?q.options_en.map((x:any)=>String(x||'').trim()).filter(Boolean):[];
     if(ofa.length&&!oen.length) q.options_en=await translateBatch(ofa,'fa','en');
     else if(oen.length&&!ofa.length) q.options_fa=await translateBatch(oen,'en','fa');
    }
   }
  }
  const questions=validateExamQuestions(rawQs);
  const id=randomUUID();
  const [row]=await this.db.query(`INSERT INTO academy_custom_exams(id,course_slug,title_fa,title_en,pass_score,questions_json,created_by) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7) RETURNING id,course_slug,title_fa,title_en,pass_score,created_at`,[id,course_slug,title_fa,title_en,pass_score,JSON.stringify(questions),req.staff.id]);
  return row;
 }
 @Get('dynamic-exams/:id/attempts') @Header('Cache-Control','no-store')
 async attempts(@Param('id',ParseUUIDPipe) id:string){
  const [exam]=await this.db.query('SELECT id,course_slug,title_fa,title_en,pass_score,questions_json FROM academy_custom_exams WHERE id=$1',[id]);
  if(!exam)throw new NotFoundException();
  const rows=await this.db.query(`SELECT a.id,a.client_id,c.username,a.answers_json,a.auto_score,a.manual_score,a.total_score,a.passed,a.feedback,a.graded_at,a.submitted_at FROM academy_custom_attempts a LEFT JOIN client_accounts c ON c.id=a.client_id WHERE a.exam_id=$1 ORDER BY a.submitted_at DESC`,[id]);
  return {exam,attempts:rows};
 }
 @Patch('dynamic-exams/:id/attempts/:attemptId/grade')
 async gradeAttempt(@Param('id',ParseUUIDPipe) id:string,@Param('attemptId',ParseUUIDPipe) attemptId:string,@Body() b:Record<string,unknown>,@Req() req:{staff:{id:string}}){
  await assertAuditable(this.db,'academy.dynamic_exam.grade');
  const [exam]=await this.db.query('SELECT pass_score,questions_json FROM academy_custom_exams WHERE id=$1',[id]);
  if(!exam)throw new NotFoundException();
  const [att]=await this.db.query('SELECT id,auto_score FROM academy_custom_attempts WHERE id=$1 AND exam_id=$2',[attemptId,id]);
  if(!att)throw new NotFoundException();
  const manual_score=Number(b.manual_score??0);
  if(!Number.isInteger(manual_score)||manual_score<0||manual_score>1000)throw new BadRequestException('manual_score invalid');
  const feedback=b.feedback?safeStr(b.feedback,'feedback',2000,false):null;
  const maxPoints=Array.isArray(exam.questions_json)?exam.questions_json.reduce((acc:number,q:ExamQuestion)=>acc+(Number(q.points)||0),0):100;
  const earned=Number(att.auto_score||0)+manual_score;
  const pct=maxPoints>0?Math.min(100,Math.round((earned/maxPoints)*100)):0;
  const passed=pct>=Number(exam.pass_score||70);
  const [row]=await this.db.query(`UPDATE academy_custom_attempts SET manual_score=$3,total_score=$4,passed=$5,feedback=$6,graded_by=$7,graded_at=now() WHERE id=$1 AND exam_id=$2 RETURNING id,auto_score,manual_score,total_score,passed,feedback,graded_at`,[attemptId,id,manual_score,pct,passed,feedback,req.staff.id]);
  return row;
 }
 @Get('cohorts') @Header('Cache-Control','no-store')
 listCohorts(){return this.db.query(`SELECT c.id,c.course,c.instructor,c.starts_at,c.capacity,c.class_link,c.schedule_fa,c.schedule_en,(SELECT count(*)::int FROM academy_enrolments e WHERE e.cohort=c.id) AS enrolled FROM academy_cohorts c ORDER BY c.starts_at DESC LIMIT 100`);}
 @Get('cohorts/:id/roster') @Header('Cache-Control','no-store')
 async cohortRoster(@Param('id',ParseUUIDPipe) id:string,@Query('date') date?:string){
  const [cohort]=await this.db.query('SELECT id,course,instructor,starts_at FROM academy_cohorts WHERE id=$1',[id]);
  if(!cohort)throw new NotFoundException();
  const sessionDate=date&&/^\d{4}-\d{2}-\d{2}$/.test(date)?date:new Date().toISOString().slice(0,10);
  const students=await this.db.query(`SELECT e.client_id,c.username,e.joined_at,a.status,a.note,a.recorded_at FROM academy_enrolments e JOIN client_accounts c ON c.id=e.client_id LEFT JOIN academy_class_attendance a ON a.cohort_id=e.cohort AND a.client_id=e.client_id AND a.session_date=$2::date WHERE e.cohort=$1 ORDER BY c.username`,[id,sessionDate]);
  return {cohort,session_date:sessionDate,students};
 }
 @Post('cohorts/:id/attendance')
 async recordAttendance(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>,@Req() req:{staff:{id:string}}){
  await assertAuditable(this.db,'academy.attendance.record');
  const sessionDate=safeStr(b.session_date,'session_date',20);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(sessionDate))throw new BadRequestException('session_date must be YYYY-MM-DD');
  const clientId=safeStr(b.client_id,'client_id',40);
  if(!/^[0-9a-f-]{36}$/i.test(clientId))throw new BadRequestException('client_id invalid');
  const status=safeStr(b.status,'status',20);
  if(!['present','absent','excused'].includes(status))throw new BadRequestException('status must be present, absent or excused');
  const note=b.note?safeStr(b.note,'note',500,false):null;
  const [enr]=await this.db.query('SELECT 1 FROM academy_enrolments WHERE cohort=$1 AND client_id=$2',[id,clientId]);
  if(!enr)throw new NotFoundException('Student not enrolled in this cohort');
  const [row]=await this.db.query(`INSERT INTO academy_class_attendance(id,cohort_id,session_date,client_id,status,note,recorded_by) VALUES($1,$2,$3::date,$4,$5,$6,$7) ON CONFLICT(cohort_id,session_date,client_id) DO UPDATE SET status=EXCLUDED.status,note=EXCLUDED.note,recorded_by=EXCLUDED.recorded_by,recorded_at=now() RETURNING id,cohort_id,session_date,client_id,status,note,recorded_at`,[randomUUID(),id,sessionDate,clientId,status,note,req.staff.id]);
  return row;
 }
 @Get('surveys/summary') @Header('Cache-Control','no-store')
 surveySummary(){return this.db.query(`SELECT c.id AS cohort_id,c.course,c.instructor,count(s.id)::int AS responses,round(avg(s.course_rating)::numeric,2) AS avg_course_rating,round(avg(s.instructor_rating)::numeric,2) AS avg_instructor_rating,COALESCE(json_agg(json_build_object('course_rating',s.course_rating,'instructor_rating',s.instructor_rating,'comment',s.comment,'submitted_at',s.submitted_at) ORDER BY s.submitted_at DESC) FILTER (WHERE s.id IS NOT NULL),'[]'::json) AS entries FROM academy_cohorts c LEFT JOIN academy_course_surveys s ON s.cohort_id=c.id GROUP BY c.id ORDER BY c.starts_at DESC LIMIT 100`);}
}

@Controller('api/v1/client/academy/enhanced')
export class AcademyEnhancedClientController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get('dynamic-exams') @Header('Cache-Control','no-store')
 async listClientExams(@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException();
  const rows=await this.db.query(`SELECT DISTINCT ON (e.id) e.id,e.course_slug,e.title_fa,e.title_en,e.pass_score,e.questions_json,a.id AS attempt_id,a.auto_score,a.manual_score,a.total_score,a.passed,a.feedback,a.graded_at,a.submitted_at FROM academy_custom_exams e JOIN academy_cohorts c ON c.course=e.course_slug JOIN academy_enrolments en ON en.cohort=c.id AND en.client_id=$1 LEFT JOIN academy_custom_attempts a ON a.exam_id=e.id AND a.client_id=$1 WHERE e.active=true ORDER BY e.id,e.created_at DESC`,[clientId]);
  return rows.map((r:any)=>({...r,questions_json:Array.isArray(r.questions_json)?r.questions_json.map(({correct_index:_c,...rest}:ExamQuestion)=>rest):[]}));
 }
 @Post('dynamic-exams/:id/submit')
 async submitClientExam(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>,@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException();
  const [exam]=await this.db.query('SELECT id,course_slug,pass_score,questions_json FROM academy_custom_exams WHERE id=$1 AND active=true',[id]);
  if(!exam)throw new NotFoundException();
  const [enr]=await this.db.query('SELECT 1 FROM academy_enrolments e JOIN academy_cohorts c ON c.id=e.cohort WHERE e.client_id=$1 AND c.course=$2 LIMIT 1',[clientId,exam.course_slug]);
  if(!enr)throw new ForbiddenException('Not enrolled in this course');
  const answers=(b?.answers&&typeof b.answers==='object'&&!Array.isArray(b.answers))?b.answers as Record<string,unknown>:null;
  if(!answers)throw new BadRequestException('answers object is required');
  const questions:ExamQuestion[]=Array.isArray(exam.questions_json)?exam.questions_json:[];
  let autoScore=0, maxPoints=0, hasEssay=false;
  const cleanAnswers:Record<string,string|number>={};
  for(const q of questions){
   maxPoints+=Number(q.points)||0;
   const ans=answers[q.id];
   if(q.type==='mcq'){
    const idx=Number(ans);
    if(!Number.isInteger(idx)||idx<0)throw new BadRequestException(`Missing answer for ${q.id}`);
    cleanAnswers[q.id]=idx;
    if(idx===q.correct_index)autoScore+=Number(q.points)||0;
   }else{hasEssay=true;cleanAnswers[q.id]=safeStr(String(ans??''),`answer.${q.id}`,4000,false);}
  }
  const totalScore=hasEssay?null:(maxPoints>0?Math.round((autoScore/maxPoints)*100):0);
  const passed=hasEssay?null:(totalScore!==null&&totalScore>=Number(exam.pass_score||70));
  const [row]=await this.db.query(`INSERT INTO academy_custom_attempts(id,exam_id,client_id,answers_json,auto_score,manual_score,total_score,passed,graded_at) VALUES($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9) ON CONFLICT(exam_id,client_id) DO NOTHING RETURNING id,auto_score,total_score,passed,submitted_at`,[randomUUID(),id,clientId,JSON.stringify(cleanAnswers),autoScore,hasEssay?null:0,totalScore,passed,hasEssay?null:new Date().toISOString()]);
  if(!row)throw new ConflictException('You have already submitted this exam');
  return {...row,awaiting_essay_grading:hasEssay};
 }
 @Get('surveys') @Header('Cache-Control','no-store')
 async mySurveys(@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException();
  return this.db.query('SELECT cohort_id,course_rating,instructor_rating,comment,submitted_at FROM academy_course_surveys WHERE client_id=$1',[clientId]);
 }
 @Post('surveys')
 async submitSurvey(@Body() b:Record<string,unknown>,@Req() req:{headers:{cookie?:string}}){
  const clientId=await clientFromCookie(this.db,req.headers.cookie);
  if(!clientId)throw new ForbiddenException();
  const cohortId=safeStr(b.cohort_id,'cohort_id',40);
  if(!/^[0-9a-f-]{36}$/i.test(cohortId))throw new BadRequestException('cohort_id invalid');
  const cr=Number(b.course_rating), ir=Number(b.instructor_rating);
  if(!Number.isInteger(cr)||cr<1||cr>5||!Number.isInteger(ir)||ir<1||ir>5)throw new BadRequestException('Ratings must be integers 1..5');
  const comment=b.comment?safeStr(b.comment,'comment',1500,false):null;
  const [enr]=await this.db.query('SELECT 1 FROM academy_enrolments WHERE cohort=$1 AND client_id=$2',[cohortId,clientId]);
  if(!enr)throw new ForbiddenException('Not enrolled in this cohort');
  const [row]=await this.db.query(`INSERT INTO academy_course_surveys(id,cohort_id,client_id,course_rating,instructor_rating,comment) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(cohort_id,client_id) DO UPDATE SET course_rating=EXCLUDED.course_rating,instructor_rating=EXCLUDED.instructor_rating,comment=EXCLUDED.comment,submitted_at=now() RETURNING id,cohort_id,course_rating,instructor_rating,comment,submitted_at`,[randomUUID(),cohortId,clientId,cr,ir,comment]);
  return row;
 }
}

@Controller('api/v1/clinical-assessments')
export class AssessmentsClinicalController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Patch('manager/submissions/:id/assign') @UseGuards(ManagerGuard)
 async assignSubmission(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>){
  await assertAuditable(this.db,'assessment.submission.assign');
  const spId=b.specialist_id?safeStr(b.specialist_id,'specialist_id',40):null;
  if(spId&&!/^[0-9a-f-]{36}$/i.test(spId))throw new BadRequestException('specialist_id invalid');
  if(spId){const [sp]=await this.db.query("SELECT id FROM staff_accounts WHERE id=$1 AND active AND role IN ('specialist','manager','super_admin')",[spId]);if(!sp)throw new NotFoundException('Specialist account not found');}
  const rows=await this.db.query('UPDATE psych_test_submissions SET assigned_specialist_id=$2 WHERE id=$1 RETURNING id,assigned_specialist_id',[id,spId]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Get('specialist/submissions') @UseGuards(AcademyTutorGuard) @Header('Cache-Control','no-store')
 async listForSpecialist(@Req() req:{staff:{id:string;role:string}}){
  const isMgr=['manager','super_admin'].includes(req.staff.role);
  return this.db.query(`SELECT s.id,t.slug,t.title_fa,t.title_en,s.form_type,s.age_group,s.respondent_meta,s.scores_json,s.recommendations_json,s.assigned_specialist_id,sp.username AS assigned_specialist_username,s.interpretation_text,s.interpreted_at,ib.username AS interpreted_by_username,s.created_at FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id LEFT JOIN staff_accounts sp ON sp.id=s.assigned_specialist_id LEFT JOIN staff_accounts ib ON ib.id=s.interpreted_by WHERE ($1::boolean=true OR s.assigned_specialist_id=$2) ORDER BY s.created_at DESC LIMIT 200`,[isMgr,req.staff.id]);
 }
 @Patch('specialist/submissions/:id/interpretation') @UseGuards(AcademyTutorGuard)
 async saveInterpretation(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>,@Req() req:{staff:{id:string;role:string}}){
  await assertAuditable(this.db,'assessment.interpretation.save');
  const text=safeStr(b.interpretation_text,'interpretation_text',4000);
  const isMgr=['manager','super_admin'].includes(req.staff.role);
  const [sub]=await this.db.query('SELECT id,assigned_specialist_id FROM psych_test_submissions WHERE id=$1',[id]);
  if(!sub)throw new NotFoundException();
  if(!isMgr&&sub.assigned_specialist_id!==req.staff.id)throw new ForbiddenException('Submission is not assigned to you');
  const [row]=await this.db.query('UPDATE psych_test_submissions SET interpretation_text=$2,interpreted_by=$3,interpreted_at=now() WHERE id=$1 RETURNING id,interpretation_text,interpreted_by,interpreted_at',[id,text,req.staff.id]);
  return row;
 }
}

@Controller('api/v1/crm') @UseGuards(ReceptionGuard)
export class CrmFollowupController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get('operators') @Header('Cache-Control','no-store')
 operators(){return this.db.query("SELECT id,username,role FROM staff_accounts WHERE active AND role IN ('reception','manager','super_admin') ORDER BY username");}
 @Patch('requests/:id/assign')
 async assign(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>){
  const assignedTo=b.assigned_to?safeStr(b.assigned_to,'assigned_to',40):null;
  if(assignedTo&&!/^[0-9a-f-]{36}$/i.test(assignedTo))throw new BadRequestException('assigned_to invalid');
  const cat=b.lead_category?safeStr(b.lead_category,'lead_category',60):'general';
  let nextAt:string|null=null;
  if(b.next_followup_at){const d=new Date(String(b.next_followup_at));if(Number.isNaN(d.getTime()))throw new BadRequestException('next_followup_at invalid');nextAt=d.toISOString();}
  const rows=await this.db.query('UPDATE contact_requests SET assigned_to=$2,lead_category=$3,next_followup_at=$4 WHERE id=$1 RETURNING id,assigned_to,lead_category,next_followup_at',[id,assignedTo,cat,nextAt]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Get('requests/:id/followups') @Header('Cache-Control','no-store')
 listFollowups(@Param('id',ParseUUIDPipe) id:string){return this.db.query('SELECT f.id,f.channel,f.note,f.outcome,f.created_at,a.username AS actor FROM contact_followups f LEFT JOIN staff_accounts a ON a.id=f.actor_id WHERE f.request_id=$1 ORDER BY f.created_at DESC LIMIT 100',[id]);}
 @Post('requests/:id/followups')
 async addFollowup(@Param('id',ParseUUIDPipe) id:string,@Body() b:Record<string,unknown>,@Req() req:{staff:{id:string}}){
  const [exists]=await this.db.query('SELECT id,email,locale FROM contact_requests WHERE id=$1',[id]);
  if(!exists)throw new NotFoundException();
  const channel=safeStr(b.channel||'phone','channel',20);
  if(!['phone','sms','email','in_person','note'].includes(channel))throw new BadRequestException('channel invalid');
  const note=safeStr(b.note,'note',2000);
  const outcome=safeStr(b.outcome||'contacted','outcome',60);
  const [row]=await this.db.query('INSERT INTO contact_followups(id,request_id,actor_id,channel,note,outcome) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,channel,note,outcome,created_at',[randomUUID(),id,req.staff.id,channel,note,outcome]);
  if(channel==='email'&&exists.email){
   const en=exists.locale==='en';
   fireEmail(exists.email,'crm_followup_reply',{
    locale:en?'en':'fa',
    subject:en?'Reply to your contact request — Aramesh Badsaba Institute':'پاسخ به درخواست تماس شما — مؤسسه آرامش بادصبا',
    title:en?'Response from Aramesh Badsaba Reception':'پاسخ پذیرش مؤسسه آرامش بادصبا',
    intro:note,
    rows:en?[['Reference ID',id]]:[['شناسه پیگیری',id]]
   });
  }
  return row;
 }
}

const serviceDeptNames:Record<number,[string,string]>={
 0:['مشاوره فردی و روان‌شناسی آموزشی','Individual & educational psychology'],
 1:['مشاوره زوج و ارتباط','Couples & relationship counselling'],
 2:['مشاوره خانواده و والدگری','Family & parenting counselling'],
 3:['مشاوره کودک، نوجوان و تحصیلی','Child, adolescent & academic counselling'],
};
@Controller('api/v1/manager/finance/revenue-by-department') @UseGuards(ManagerGuard)
export class DepartmentRevenueController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store')
 async summary(@Query('from') from?:string,@Query('to') to?:string){
  const fromDate=from&&/^\d{4}-\d{2}-\d{2}$/.test(from)?from:null;
  const toDate=to&&/^\d{4}-\d{2}-\d{2}$/.test(to)?to:null;
  const sessionOnline=await this.db.query(`SELECT s.service,count(*)::int AS count,COALESCE(sum(q.amount_irr),0)::bigint AS total_irr FROM gateway_payments p JOIN booking_quotes q ON q.id=p.quote_id JOIN appointment_slots s ON s.id=q.slot_id WHERE p.state='confirmed' AND ($1::date IS NULL OR p.verified_at>=$1::date) AND ($2::date IS NULL OR p.verified_at<($2::date+interval '1 day')) GROUP BY s.service ORDER BY s.service`,[fromDate,toDate]);
  const sessionCash=await this.db.query(`SELECT s.service,count(*)::int AS count,COALESCE(sum(c.amount_irr),0)::bigint AS total_irr FROM cash_receipts c JOIN appointment_slots s ON s.id=c.slot_id WHERE ($1::date IS NULL OR c.recorded_at>=$1::date) AND ($2::date IS NULL OR c.recorded_at<($2::date+interval '1 day')) GROUP BY s.service ORDER BY s.service`,[fromDate,toDate]);
  const [academy]=await this.db.query(`SELECT count(*)::int AS count,COALESCE(sum(amount_irr),0)::bigint AS total_irr FROM tuition_payments WHERE state='confirmed' AND ($1::date IS NULL OR verified_at>=$1::date) AND ($2::date IS NULL OR verified_at<($2::date+interval '1 day'))`,[fromDate,toDate]);
  const [assessments]=await this.db.query(`SELECT count(*)::int AS count,COALESCE(sum(amount_irr),0)::bigint AS total_irr FROM psych_test_payment_bindings WHERE status IN ('verified','consumed') AND ($1::date IS NULL OR verified_at>=$1::date) AND ($2::date IS NULL OR verified_at<($2::date+interval '1 day'))`,[fromDate,toDate]);
  const bySvc=new Map<number,{online_count:number;online_irr:number;cash_count:number;cash_irr:number}>();
  for(const r of sessionOnline)bySvc.set(Number(r.service),{online_count:Number(r.count),online_irr:Number(r.total_irr),cash_count:0,cash_irr:0});
  for(const r of sessionCash){const cur=bySvc.get(Number(r.service))||{online_count:0,online_irr:0,cash_count:0,cash_irr:0};cur.cash_count=Number(r.count);cur.cash_irr=Number(r.total_irr);bySvc.set(Number(r.service),cur);}
  const departments=[...[...bySvc.entries()].sort((a,b)=>a[0]-b[0]).map(([svc,v])=>({
   key:`counselling_${svc}`,name_fa:serviceDeptNames[svc]?.[0]||`دپارتمان مشاوره #${svc+1}`,name_en:serviceDeptNames[svc]?.[1]||`Counselling Dept #${svc+1}`,
   transactions:v.online_count+v.cash_count,online_irr:v.online_irr,cash_irr:v.cash_irr,total_irr:v.online_irr+v.cash_irr,
  })),
  {key:'academy',name_fa:'آکادمی و دوره‌های آموزشی',name_en:'Academy & courses',transactions:Number(academy?.count||0),online_irr:Number(academy?.total_irr||0),cash_irr:0,total_irr:Number(academy?.total_irr||0)},
  {key:'assessments',name_fa:'آزمون‌های روان‌شناختی',name_en:'Psychological assessments',transactions:Number(assessments?.count||0),online_irr:Number(assessments?.total_irr||0),cash_irr:0,total_irr:Number(assessments?.total_irr||0)}];
  return {from:fromDate,to:toDate,grand_total_irr:departments.reduce((s,d)=>s+d.total_irr,0),departments};
 }
}

export class Word100Percent1795046400049 implements MigrationInterface {
 async up(q:QueryRunner){
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS photo_storage_key text`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS photo_mime text`);
  await q.query(`ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS faq_json jsonb NOT NULL DEFAULT '[]'::jsonb`);
 }
 async down():Promise<never>{throw new Error('Word100Percent1795046400049 is forward-only');}
}

@Controller('api/v1/manager/clients')
@UseGuards(ManagerGuard)
export class ManagerClientsController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store')
 async list(@Query('q') q?:string,@Query('limit') limit?:string){
  const term=q?safeStr(q,'q',80,false).toLowerCase():null;
  const lim=limit===undefined?100:Number(limit);
  if(!Number.isInteger(lim)||lim<1||lim>300)throw new BadRequestException('limit must be 1..300');
  // Strictly operational non-clinical client directory (no clinical notes or sensitive health content).
  return this.db.query(`SELECT c.id,c.username,c.full_name,c.phone_e164,c.email,(c.email_verified_at IS NOT NULL) AS email_verified,(c.phone_e164 IS NOT NULL) AS has_phone,NULL::timestamptz AS created_at,
   (SELECT count(*)::int FROM booking_quotes b JOIN appointment_slots s ON s.confirmed_quote=b.id WHERE b.client_id=c.id) AS confirmed_bookings,
   (SELECT count(*)::int FROM academy_enrolments e WHERE e.client_id=c.id) AS academy_enrolments,
   (SELECT count(*)::int FROM client_consents cc WHERE cc.client_id=c.id) AS consents_count,
   (SELECT sa.username FROM client_assignments ca JOIN staff_accounts sa ON sa.id=ca.specialist_id WHERE ca.client_id=c.id AND ca.ended_at IS NULL ORDER BY ca.assigned_at DESC LIMIT 1) AS assigned_specialist
   FROM client_accounts c
   WHERE ($1::text IS NULL OR lower(c.username) LIKE '%'||$1||'%' OR lower(coalesce(c.full_name,'')) LIKE '%'||$1||'%' OR coalesce(c.phone_e164,'') LIKE '%'||$1||'%' OR lower(coalesce(c.email,'')) LIKE '%'||$1||'%')
   ORDER BY c.id DESC LIMIT $2`,[term,lim]);
 }
}
