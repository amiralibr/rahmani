import {reserved,tuitionEnabled} from './tuition';
import {BadRequestException,Body,ConflictException,Controller,Get,Header,Inject,NotFoundException,ParseUUIDPipe,Param,Post,Req,UseGuards} from '@nestjs/common';
import {IsInt,IsISO8601,IsOptional,Length,Matches,Max,Min} from 'class-validator';
import {randomUUID} from 'node:crypto';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {ReceptionGuard} from './reception';
import {ManagerGuard} from './panels';
const catalogue=['mindfulness','dialogue','parenting'];
export class Cohorts1795046400024 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE academy_cohorts(id uuid PRIMARY KEY,course text NOT NULL,instructor text NOT NULL,starts_at timestamptz NOT NULL,capacity integer NOT NULL CHECK(capacity BETWEEN 1 AND 500),fee_irr integer NOT NULL CHECK(fee_irr>=0),publisher uuid NOT NULL REFERENCES staff_accounts(id),UNIQUE(course,starts_at))`);await q.query(`CREATE TABLE academy_enrolments(cohort uuid REFERENCES academy_cohorts(id),client_id uuid REFERENCES client_accounts(id) ON DELETE CASCADE,joined_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(cohort,client_id))`)}
 async down(q:QueryRunner){await q.query('DROP TABLE academy_enrolments,academy_cohorts')}
}
class Publish {
 @Length(2,100) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) course!:string;
 @Length(2,100) @Matches(/\S/) instructor!:string;
 @IsISO8601() @Matches(/Z$/) starts_at!:string;
 @IsInt() @Min(1) @Max(500) capacity!:number;
 @IsInt() @Min(0) @Max(2147483647) fee_irr!:number;
 @IsOptional() @Length(0,500) class_link?:string;
 @IsOptional() @Length(0,240) schedule_fa?:string;
 @IsOptional() @Length(0,240) schedule_en?:string;
}
async function validCourseSlug(db:DataSource,slug:string):Promise<boolean>{
 if(catalogue.includes(slug))return true;
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))return false;
 try{const r=await db.query("SELECT 1 FROM cms_entries WHERE kind='course' AND slug=$1 AND status='published' LIMIT 1",[slug]);return r.length>0;}catch{return false;}
}
@Controller('api/v1/academy') export class AcademyController{
 constructor(@Inject(DataSource) private db:DataSource){}
 private async createCohort(b:Publish,staffId:string){
  if(!(await validCourseSlug(this.db,b.course)))throw new BadRequestException('Unknown course slug');
  const link=b.class_link?.trim()||null;
  if(link&&!/^https?:\/\/[^\s]+$/i.test(link))throw new BadRequestException('class_link must be an http(s) URL');
  const [row]=await this.db.query(`INSERT INTO academy_cohorts(id,course,instructor,starts_at,capacity,fee_irr,publisher,class_link,schedule_fa,schedule_en) SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10 WHERE $4::timestamptz>now() ON CONFLICT DO NOTHING RETURNING id`,[randomUUID(),b.course,b.instructor.trim(),b.starts_at,b.capacity,b.fee_irr,staffId,link,b.schedule_fa?.trim()||null,b.schedule_en?.trim()||null]);
  if(!row)throw new ConflictException();return row;
 }
 @Get('events/upcoming') @Header('Cache-Control','no-store') async upcomingEvents(){
  return this.db.query(`SELECT c.id,c.course,c.instructor,c.starts_at,c.fee_irr,c.schedule_fa,c.schedule_en,c.capacity-count(e.client_id)::int-${reserved} AS remaining,cm.title_fa,cm.title_en,cm.summary_fa,cm.summary_en FROM academy_cohorts c LEFT JOIN academy_enrolments e ON e.cohort=c.id LEFT JOIN cms_entries cm ON cm.kind='course' AND cm.slug=c.course AND cm.status='published' WHERE c.starts_at>now() GROUP BY c.id,cm.title_fa,cm.title_en,cm.summary_fa,cm.summary_en ORDER BY c.starts_at ASC LIMIT 12`);
 }
 @Get('certificates/:code') @Header('Cache-Control','no-store') async verify(@Param('code',ParseUUIDPipe) code:string){const [r]=await this.db.query('SELECT c.course,r.submitted_at FROM academy_results r JOIN academy_cohorts c ON c.id=r.cohort WHERE certificate=$1',[code]);if(!r)throw new NotFoundException();return r}
 @Get('exams/ready') @UseGuards(ReceptionGuard) @Header('Cache-Control','no-store') ready(){return this.db.query('SELECT id,course,starts_at,instructor FROM academy_cohorts WHERE starts_at<=now() AND exam_opened_by IS NULL ORDER BY starts_at LIMIT 100')}
 @Post('exams/:id/open') @UseGuards(ReceptionGuard) async open(@Param('id',ParseUUIDPipe) id:string,@Req() req:{staff:{id:string}}){const rows=await this.db.query('WITH u AS (UPDATE academy_cohorts SET exam_opened_by=$2 WHERE id=$1 AND starts_at<=now() AND exam_opened_by IS NULL RETURNING id) SELECT id FROM u',[id,req.staff.id]);if(!rows.length)throw new ConflictException();return {ok:true}}
 @Get('manager/cohorts') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') listForManager(){
  return this.db.query(`SELECT c.id,c.course,c.instructor,c.starts_at,c.capacity,c.fee_irr,c.schedule_fa,c.schedule_en,c.class_link,count(e.client_id)::int AS enrolled,cm.title_fa,cm.title_en FROM academy_cohorts c LEFT JOIN academy_enrolments e ON e.cohort=c.id LEFT JOIN cms_entries cm ON cm.kind='course' AND cm.slug=c.course GROUP BY c.id,cm.title_fa,cm.title_en ORDER BY c.starts_at DESC LIMIT 200`);
 }
 @Post('manager/cohorts') @UseGuards(ManagerGuard) async publishByManager(@Body() b:Publish,@Req() req:{staff:{id:string}}){
  return this.createCohort(b,req.staff.id);
 }
 @Get(':course/cohorts') @Header('Cache-Control','no-store') async list(@Param('course') course:string){
  if(!(await validCourseSlug(this.db,course)))throw new BadRequestException();
  return this.db.query(`SELECT c.id,c.instructor,c.starts_at,c.fee_irr,c.schedule_fa,c.schedule_en,$2::boolean AS payable,(c.fee_irr>=100000000) AS installment_eligible,c.capacity-count(e.client_id)::int-${reserved} AS remaining FROM academy_cohorts c LEFT JOIN academy_enrolments e ON e.cohort=c.id WHERE c.course=$1 AND c.starts_at>now() GROUP BY c.id ORDER BY c.starts_at`,[course,tuitionEnabled()]);
 }
 @Post('cohorts') @UseGuards(ReceptionGuard) async publish(@Body() b:Publish,@Req() req:{staff:{id:string}}){
  return this.createCohort(b,req.staff.id);
 }
}
export async function enrol(db:DataSource,id:string,client:string){return db.transaction(async m=>{const [c]=await m.query('SELECT id,capacity FROM academy_cohorts WHERE id=$1 AND fee_irr=0 FOR UPDATE',[id]);if(!c)throw new ConflictException();if((await m.query('SELECT 1 FROM academy_enrolments WHERE cohort=$1 AND client_id=$2',[id,client])).length)return {ok:true};const rows=await m.query(`INSERT INTO academy_enrolments(cohort,client_id) SELECT $1,$2 FROM academy_cohorts WHERE id=$1 AND starts_at>clock_timestamp() AND capacity>(SELECT count(*) FROM academy_enrolments WHERE cohort=$1) RETURNING cohort`,[id,client]);if(!rows.length)throw new ConflictException();return {ok:true}})}
export function myCourses(db:DataSource,client:string){return db.query(`SELECT c.id,c.course,c.starts_at,c.instructor,c.class_link,c.schedule_fa,c.schedule_en,c.exam_opened_by IS NOT NULL AS exam_open FROM academy_enrolments e JOIN academy_cohorts c ON c.id=e.cohort WHERE client_id=$1 ORDER BY starts_at DESC`,[client])}
