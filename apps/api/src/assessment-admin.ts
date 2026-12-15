import {autoFillObjectPairs,autoTranslateSchemaBilingual,slugifyFromText} from './auto-translate';
import {BadRequestException,Body,Controller,Get,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {randomBytes,randomUUID} from 'node:crypto';
import {ManagerGuard} from './panels';
import {validateAssessmentSchema} from './assessments';

export class AssessmentEnhancements1795046400052 implements MigrationInterface {
 async up(q:QueryRunner){
  await q.query(`ALTER TABLE psych_tests ADD COLUMN IF NOT EXISTS course_slug text;`);
  await q.query(`CREATE INDEX IF NOT EXISTS idx_psych_tests_course_slug ON psych_tests(course_slug) WHERE course_slug IS NOT NULL;`);
 }
 async down(q:QueryRunner){
  await q.query(`DROP INDEX IF EXISTS idx_psych_tests_course_slug; ALTER TABLE psych_tests DROP COLUMN IF EXISTS course_slug;`);
 }
}

@Controller('api/v1/manager/assessments') @UseGuards(ManagerGuard) export class AssessmentAdminController{
 constructor(@Inject(DataSource) private db:DataSource){}

 @Get('courses') async courses(){
  return this.db.query("SELECT slug,title_fa,title_en,status FROM cms_entries WHERE kind='course' ORDER BY title_fa");
 }

 @Get('tests') async tests(){
  return this.db.query('SELECT id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status,created_at,updated_at FROM psych_tests ORDER BY created_at DESC');
 }

 @Get('tests/:id/schema') async getSchema(@Param('id',ParseUUIDPipe) id:string){
  const [row]=await this.db.query('SELECT id,slug,title_fa,title_en,schema_json FROM psych_tests WHERE id=$1',[id]);
  if(!row)throw new NotFoundException();
  return row;
 }

 @Patch('tests/:id/schema') async updateSchema(@Param('id',ParseUUIDPipe) id:string,@Body() b:any){
  const translatedSchema=await autoTranslateSchemaBilingual(b?.schema_json);
  const schema=validateAssessmentSchema(translatedSchema);
  const rows=await this.db.query('UPDATE psych_tests SET schema_json=$2::jsonb,updated_at=now() WHERE id=$1 RETURNING id,slug',[id,JSON.stringify(schema)]);
  if(!rows.length)throw new NotFoundException();
  return {ok:true,id:rows[0].id,slug:rows[0].slug,questionCount:(schema.questions||[]).length};
 }

 @Post('tests/import') async importJson(@Body() rawBody:any,@Req() req:any){
  const b=await autoFillObjectPairs(rawBody||{},[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],false);
  const translatedSchema=await autoTranslateSchemaBilingual(b?.schema_json);
  const schema=validateAssessmentSchema(translatedSchema);
  const slug=String(b.slug||schema.slug||'').trim()||slugifyFromText(b.title_en||b.title_fa,'test');
  if(!/^[a-z0-9][a-z0-9-]{2,100}$/.test(slug))throw new BadRequestException('slug format invalid');
  for(const key of ['title_fa','title_en'])if(typeof b[key]!=='string'||!b[key].trim()||b[key].length>200)throw new BadRequestException(`${key} is required (max 200)`);
  if(b.is_paid!==undefined&&typeof b.is_paid!=='boolean')throw new BadRequestException('is_paid must be boolean');
  const price=b.price_irr??0;
  if(!Number.isInteger(price)||price<0||price>2147483647||((b.is_paid??false)&&price<1))throw new BadRequestException('price_irr invalid');
  const status=b.status??'draft';
  if(!['draft','published','archived'].includes(status))throw new BadRequestException('status invalid');
  const courseSlug=b.course_slug&&String(b.course_slug).trim()?String(b.course_slug).trim():null;
  if(courseSlug&&!/^[a-z0-9][a-z0-9-]{0,100}$/i.test(courseSlug))throw new BadRequestException('course_slug invalid');
  const id=randomUUID();
  const rows=await this.db.query(`INSERT INTO psych_tests(id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status,schema_json,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15) ON CONFLICT(slug) DO UPDATE SET title_fa=EXCLUDED.title_fa,title_en=EXCLUDED.title_en,description_fa=EXCLUDED.description_fa,description_en=EXCLUDED.description_en,version_label=EXCLUDED.version_label,instructions_fa=EXCLUDED.instructions_fa,instructions_en=EXCLUDED.instructions_en,is_paid=EXCLUDED.is_paid,price_irr=EXCLUDED.price_irr,course_slug=EXCLUDED.course_slug,status=EXCLUDED.status,schema_json=EXCLUDED.schema_json,updated_at=now() RETURNING id,slug,status,version_label,course_slug`,[id,slug,b.title_fa.trim(),b.title_en.trim(),String(b.description_fa||''),String(b.description_en||''),String(b.version_label||'1.0').trim().slice(0,40)||'1.0',String(b.instructions_fa||'').slice(0,3000),String(b.instructions_en||'').slice(0,3000),b.is_paid??false,price,courseSlug,status,JSON.stringify(schema),req.staff.id]);
  return rows[0];
 }

 @Patch('tests/:id') async updateTest(@Param('id',ParseUUIDPipe) id:string,@Body() rawBody:any){
  const allowed=['title_fa','title_en','description_fa','description_en','version_label','instructions_fa','instructions_en','is_paid','price_irr','course_slug','status'];
  if(Object.keys(rawBody||{}).some(k=>!allowed.includes(k)))throw new BadRequestException('Only metadata fields can be edited here');
  if(!Object.keys(rawBody||{}).length)throw new BadRequestException();
  const b=await autoFillObjectPairs(rawBody||{},[['title_fa','title_en',200],['description_fa','description_en',2000],['instructions_fa','instructions_en',3000]],true);
  if(b.is_paid!==undefined&&typeof b.is_paid!=='boolean')throw new BadRequestException();
  if(b.price_irr!==undefined&&(!Number.isInteger(b.price_irr)||b.price_irr<0||(b.is_paid===true&&b.price_irr<1)))throw new BadRequestException();
  if(b.status!==undefined&&!['draft','published','archived'].includes(b.status))throw new BadRequestException();
  for(const k of ['title_fa','title_en'])if(b[k]!==undefined&&(typeof b[k]!=='string'||!b[k].trim()||b[k].length>200))throw new BadRequestException();
  const payload:Record<string,any>={...b};
  if('course_slug' in payload){
   const cs=payload.course_slug===null||payload.course_slug===undefined?'':String(payload.course_slug).trim();
   if(cs&&!/^[a-z0-9][a-z0-9-]{0,100}$/i.test(cs))throw new BadRequestException('course_slug invalid');
   payload.course_slug=cs||null;
  }
  const keys=Object.keys(payload);
  const sets=keys.map((k,i)=>`${k}=$${i+2}`);
  const rows=await this.db.query(`UPDATE psych_tests SET ${sets.join(',')},updated_at=now() WHERE id=$1 RETURNING id,slug,title_fa,title_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,status`,[id,...keys.map(k=>payload[k])]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }

 @Get('groups') async groups(@Query('test_id') testId?:string){
  if(testId&&!/^[0-9a-f-]{36}$/i.test(testId))throw new BadRequestException('test_id invalid');
  return this.db.query(`SELECT g.*,t.slug,t.title_fa,(SELECT count(*)::int FROM psych_test_submissions s WHERE s.group_id=g.id) AS participant_count FROM psych_test_groups g JOIN psych_tests t ON t.id=g.test_id WHERE ($1::uuid IS NULL OR g.test_id=$1) ORDER BY g.created_at DESC`,[testId||null]);
 }

 @Post('groups') async createGroup(@Body() b:any,@Req() req:any){
  if(typeof b.title!=='string'||!b.title.trim()||b.title.length>200||!Number.isInteger(b.max_participants)||b.max_participants<1||b.max_participants>100000||typeof b.is_paid_by_org!=='boolean')throw new BadRequestException('title, max_participants and is_paid_by_org are required');
  if(b.expires_at!==null&&b.expires_at!==undefined&&(!Number.isFinite(Date.parse(b.expires_at))||Date.parse(b.expires_at)<=Date.now()))throw new BadRequestException('expires_at must be a future date');
  const [test]=await this.db.query("SELECT id FROM psych_tests WHERE id=$1 AND status='published'",[b.test_id]);
  if(!test)throw new NotFoundException('Published test not found');
  const id=randomUUID(),code=randomBytes(9).toString('base64url').toUpperCase();
  const rows=await this.db.query('INSERT INTO psych_test_groups(id,test_id,title,access_code,max_participants,expires_at,is_active,is_paid_by_org,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *',[id,b.test_id,b.title.trim(),code,b.max_participants,b.expires_at||null,b.is_active??true,b.is_paid_by_org,req.staff.id]);
  return rows[0];
 }

 @Patch('groups/:id') async updateGroup(@Param('id',ParseUUIDPipe) id:string,@Body() b:any){
  const allowed=['expires_at','is_active','max_participants','title','is_paid_by_org'];
  if(!Object.keys(b||{}).length||Object.keys(b).some(k=>!allowed.includes(k)))throw new BadRequestException();
  if(b.is_active!==undefined&&typeof b.is_active!=='boolean'||b.is_paid_by_org!==undefined&&typeof b.is_paid_by_org!=='boolean')throw new BadRequestException();
  if(b.max_participants!==undefined&&(!Number.isInteger(b.max_participants)||b.max_participants<1))throw new BadRequestException();
  if(b.title!==undefined&&(typeof b.title!=='string'||!b.title.trim()||b.title.length>200))throw new BadRequestException();
  if(b.expires_at!==undefined&&b.expires_at!==null&&!Number.isFinite(Date.parse(b.expires_at)))throw new BadRequestException();
  const sets=Object.keys(b).map((k,i)=>`${k}=$${i+2}`);
  const rows=await this.db.query(`UPDATE psych_test_groups SET ${sets.join(',')} WHERE id=$1 RETURNING *`,[id,...Object.values(b)]);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }

 @Get('submissions') async submissions(@Query('test_id') testId?:string,@Query('group_id') groupId?:string,@Query('form_type') form?:string,@Query('from') from?:string,@Query('to') to?:string,@Query('page') page='0'){
  if(!/^\d{1,6}$/.test(page))throw new BadRequestException('page invalid');
  for(const id of [testId,groupId])if(id&&!/^[0-9a-f-]{36}$/i.test(id))throw new BadRequestException('UUID filter invalid');
  if(form&&!/^[a-z0-9_-]{1,40}$/i.test(form))throw new BadRequestException('form_type invalid');
  for(const d of [from,to])if(d&&!Number.isFinite(Date.parse(d)))throw new BadRequestException('date filter invalid');
  const rows=await this.db.query(`SELECT s.id,s.test_id,t.slug,t.title_fa,t.title_en,t.schema_json,s.group_id,g.title AS group_title,s.client_id,s.form_type,s.age_group,s.respondent_meta,s.scores_json,s.recommendations_json,s.created_at FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id LEFT JOIN psych_test_groups g ON g.id=s.group_id WHERE ($1::uuid IS NULL OR s.test_id=$1) AND ($2::uuid IS NULL OR s.group_id=$2) AND ($3::text IS NULL OR s.form_type=$3) AND ($4::timestamptz IS NULL OR s.created_at >= $4) AND ($5::timestamptz IS NULL OR s.created_at < $5) ORDER BY s.created_at DESC,s.id LIMIT 51 OFFSET $6`,[testId||null,groupId||null,form||null,from||null,to||null,Number(page)*50]);
  const items=rows.slice(0,50).map((x:any)=>{
   if(x.scores_json?.total)return {...x,total:x.scores_json.total};
   if(x.slug==='child-emotional-behavioral-assessment'){
    const z=x.scores_json||{},tc=Number(z.anx?.score||0)+Number(z.dep?.score||0)+(24-Number(z.soc?.score||0))+(24-Number(z.com?.score||0))+(24-Number(z.ctrl?.score||0)),hp=100-Math.round(tc/120*100);
    return {...x,total:{tc,hp,level:hp>=75?'وضعیت مطلوب':hp>=55?'نیاز به توجه':hp>=35?'نیاز به مداخله':'نیاز به مداخله فوری'}};
   }
   return x;
  });
  return {items,more:rows.length>50,page:Number(page)};
 }
}
