import {ensureRahmaniCustomAssessments} from './rahmani-custom-assessments';
import {localizeAssessmentResultEn} from './auto-translate';
import {buildIndividualPdf} from './assessment-exports';
import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {BadRequestException,Body,Controller,ForbiddenException,Get,Headers,Inject,NotFoundException,OnModuleInit,Param,Post,Query,Res,ServiceUnavailableException,UnauthorizedException,Redirect} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {randomUUID} from 'node:crypto';
import type {Response} from 'express';
import {digest} from './staff';
import {gateway,paymentEnabled,startPay} from './payments';
import {startAssessmentPayment,submitAssessment,verifyAssessmentPayment} from './assessment-payments';

export class Assessments1795046400037 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE psych_tests(id uuid PRIMARY KEY,slug text NOT NULL UNIQUE,title_fa text NOT NULL,title_en text NOT NULL,description_fa text NOT NULL DEFAULT '',description_en text NOT NULL DEFAULT '',is_paid boolean NOT NULL DEFAULT false,price_irr integer NOT NULL DEFAULT 0 CHECK(price_irr>=0),status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),schema_json jsonb NOT NULL,created_by uuid REFERENCES staff_accounts(id),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
 CREATE TABLE psych_test_groups(id uuid PRIMARY KEY,test_id uuid NOT NULL REFERENCES psych_tests(id) ON DELETE RESTRICT,title text NOT NULL,access_code text NOT NULL UNIQUE,max_participants integer NOT NULL CHECK(max_participants>0),expires_at timestamptz,is_active boolean NOT NULL DEFAULT true,is_paid_by_org boolean NOT NULL DEFAULT false,created_by uuid REFERENCES staff_accounts(id),created_at timestamptz NOT NULL DEFAULT now());
 CREATE TABLE psych_test_submissions(id uuid PRIMARY KEY,test_id uuid NOT NULL REFERENCES psych_tests(id) ON DELETE RESTRICT,group_id uuid REFERENCES psych_test_groups(id) ON DELETE RESTRICT,client_id uuid REFERENCES client_accounts(id) ON DELETE RESTRICT,payment_id uuid REFERENCES gateway_payments(quote_id) ON DELETE RESTRICT,form_type text NOT NULL,age_group text NOT NULL,respondent_meta jsonb NOT NULL,answers_json jsonb NOT NULL,scores_json jsonb NOT NULL,recommendations_json jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
 CREATE INDEX psych_submission_group ON psych_test_submissions(group_id,created_at); CREATE UNIQUE INDEX psych_submission_payment_once ON psych_test_submissions(payment_id) WHERE payment_id IS NOT NULL; CREATE TABLE psych_test_payment_bindings(payment_id uuid PRIMARY KEY REFERENCES gateway_payments(quote_id) ON DELETE RESTRICT,client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE RESTRICT,test_id uuid NOT NULL REFERENCES psych_tests(id) ON DELETE RESTRICT,amount_irr integer NOT NULL CHECK(amount_irr>0),consumed_submission uuid UNIQUE REFERENCES psych_test_submissions(id) ON DELETE RESTRICT,created_at timestamptz NOT NULL DEFAULT now());`)}
 async down(q:QueryRunner){await q.query('DROP TABLE psych_test_payment_bindings; DROP TABLE psych_test_submissions; DROP TABLE psych_test_groups; DROP TABLE psych_tests')}
}
const bounded=(x:any,min:number,max:number)=>Number.isInteger(x)&&x>=min&&x<=max;
export function normalizeAssessmentSchema(input:any){if(!input||typeof input!=='object'||Array.isArray(input)||JSON.stringify(input).length>2_500_000)throw new BadRequestException('Invalid JSON schema');const inspect=(v:any)=>{if(typeof v==='string'){if(/<\s*\/?\s*[a-z!][^>]*>|javascript\s*:/i.test(v))throw new BadRequestException('Executable markup is forbidden');return}if(Array.isArray(v))return v.forEach(inspect);if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(/^(html|script|javascript|markup)$/i.test(k))throw new BadRequestException('Executable markup is forbidden');inspect(x)}};inspect(input);const forms=Array.isArray(input.forms)?input.forms.map((x:any)=>typeof x==='string'?x:x?.key):[];const ageGroups=Array.isArray(input.ageGroups)?input.ageGroups.map((x:any)=>typeof x==='string'?x:x?.key):[];let questions:any[]=[];if(Array.isArray(input.questions))questions=input.questions;else if(input.questions&&typeof input.questions==='object')for(const [form,groups] of Object.entries(input.questions) as any)for(const [ageGroup,items] of Object.entries(groups) as any){if(!Array.isArray(items))throw new BadRequestException('Question groups must be arrays');items.forEach((q:any,i:number)=>questions.push({id:`${form}-${ageGroup}-${i+1}`,form,ageGroup,subscale:q.s,text_fa:q.t,options:input.likert}));}const subscales=(input.subscales||[]).map((x:any)=>({...x,maxScore:x.maxScore??x.max,direction:x.direction??(x.reverseInTotal?'reverse':'direct'),levels:(x.levels||[]).map((l:any)=>({...l,key:l.key??l.label}))}));return {...input,forms,ageGroups,questions,subscales};}
export function validateAssessmentSchema(input:any){const s=normalizeAssessmentSchema(input);if(!Array.isArray(s.forms)||!s.forms.length||!Array.isArray(s.ageGroups)||!s.ageGroups.length||!Array.isArray(s.subscales)||!Array.isArray(s.questions)||s.questions.length<1||s.questions.length>600)throw new BadRequestException('Schema structure invalid');const seen=new Set();if(s.questions.some((q:any)=>!q||typeof q.id!=='string'||seen.has(q.id)||!s.forms.includes(q.form)||!s.ageGroups.includes(String(q.ageGroup))||!s.subscales.some((x:any)=>x.key===q.subscale)||typeof q.text_fa!=='string'||!q.text_fa.trim()||/<\/?(script|html|iframe|svg)|javascript:/i.test(q.text_fa)||!Array.isArray(q.options)||(q.options.length<2||q.options.length>7||q.options.some((o:any)=>!bounded(Number(o.value),0,100)))))throw new BadRequestException('Question structure invalid');else s.questions.forEach((q:any)=>seen.add(q.id));if(s.subscales.some((x:any)=>!x||typeof x.key!=='string'||!Array.isArray(x.levels)||!['direct','reverse'].includes(x.direction)||!bounded(x.maxScore,1,1000)))throw new BadRequestException('Subscale structure invalid');return s;}
export function scoreAssessment(schema:any,form:string,ageGroup:string,answers:any){validateAssessmentSchema(schema);if(!schema.forms.includes(form)||!schema.ageGroups.includes(ageGroup)||!answers||typeof answers!=='object'||Array.isArray(answers))throw new BadRequestException('Invalid response selection');const qs=schema.questions.filter((q:any)=>q.form===form&&q.ageGroup===ageGroup);if(!qs.length||Object.keys(answers).length!==qs.length)throw new BadRequestException('All questions must be answered');const sums:Record<string,number>={};for(const q of qs){const opt=q.options.find((o:any)=>o.value===answers[q.id]);if(!opt)throw new BadRequestException('Invalid answer');sums[q.subscale]=(sums[q.subscale]||0)+opt.value;}const scores:Record<string,any>={};for(const sub of schema.subscales){const raw=sums[sub.key]||0,score=raw;const level=sub.levels.find((l:any)=>score<=l.max);scores[sub.key]={score,raw,level:level?.key||null};}return {subscales:scores};}
export function scoreBadSaba(schema:any,form:string,age:string,answers:any){const out=scoreAssessment(schema,form,age,answers).subscales;const tc=out.anx.score+out.dep.score+(24-out.soc.score)+(24-out.com.score)+(24-out.ctrl.score);const hp=100-Math.round(tc/120*100);const level=hp>=75?'وضعیت مطلوب':hp>=55?'نیاز به توجه':hp>=35?'نیاز به مداخله':'نیاز به مداخله فوری';const recommendations:any[]=[];for(const rule of schema.recommendations||[]){const score=out[rule.subscale]?.score;if(score===undefined)continue;const hit=rule.op==='>='?score>=rule.threshold:rule.op==='<='?score<=rule.threshold:false;if(hit)recommendations.push({subscale:rule.subscale,color:rule.color,items:rule.items});}if(!recommendations.length)recommendations.push(...(schema.defaultRecommendations||['وضعیت کلی مطلوب است. ارزیابی دوره‌ای هر ۶ ماه توصیه می‌شود.']));return {subscales:out,total:{tc,hp,level},recommendations};}
@Controller('api/v1/assessments') export class AssessmentsController implements OnModuleInit {
 constructor(@Inject(DataSource) private db:DataSource){}
 async onModuleInit(){await ensureRahmaniCustomAssessments(this.db).catch((e)=>console.warn('[assessments-seed]',e?.message||e));}
 private async client(cookie?:string){const token=cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('rahmani_client='))?.slice('rahmani_client='.length);if(!token||!/^[a-f0-9]{64}$/.test(token))return null;const [a]=await this.db.query('SELECT client_id FROM client_sessions WHERE token_hash=$1 AND expires_at>now()',[digest(token)]);return a?.client_id||null;}
 private async staff(auth?:string){if(typeof auth!=='string'||!/^Bearer [a-f0-9]{64}$/.test(auth))return null;const [s]=await this.db.query("SELECT a.id,a.role FROM staff_accounts a JOIN staff_sessions ss ON ss.staff_id=a.id WHERE a.active AND ss.expires_at>now() AND ss.token_hash=$1 AND a.role IN ('manager','super_admin','specialist')",[digest(auth.slice(7))]);return s||null;}
 @Get() async list(@Query('lang') lang='fa',@Query('course') course?:string){const c=course&&/^[a-z0-9][a-z0-9-]{0,100}$/i.test(course.trim())?course.trim():null;return this.db.query("SELECT id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,COALESCE(schema_json->>'category','clinical') AS category,COALESCE(schema_json->>'ageLabel_fa','') AS age_label_fa,COALESCE(schema_json->>'ageLabel_en','') AS age_label_en,COALESCE((schema_json->>'durationMin')::int,10) AS duration_min,COALESCE(schema_json->>'icon','bi-clipboard2-pulse') AS icon,COALESCE(schema_json->>'accent','#1B5E8A') AS accent,COALESCE(schema_json->>'scoringMode','default') AS scoring_mode FROM psych_tests WHERE status='published' AND ($1::text IS NULL OR course_slug=$1) ORDER BY CASE WHEN slug='child-emotional-behavioral-assessment' THEN 0 ELSE 1 END, title_fa",[c])}
 @Get('payment-return') async paymentReturn(@Query('Authority') authority:string,@Query('Status') status:string,@Res() res:Response){let target='/assessments/?paid=0';if(status==='OK'&&typeof authority==='string'&&authority){try{if(authority.startsWith('MOCK-')&&process.env.RAHMANI_TEST_MODE==='1')await verifyAssessmentPayment(this.db,authority,async()=>true);else await verifyAssessmentPayment(this.db,authority,async(amount,a)=>{const result=await gateway('verify',{amount,authority:a});return [100,101].includes(result.code)&&/^\d{1,24}$/.test(String(result.ref_id))&&String(result.ref_id)!=='0';});const [row]=await this.db.query('SELECT b.payment_id,t.slug FROM psych_test_payment_bindings b JOIN psych_tests t ON t.id=b.test_id WHERE b.authority=$1',[authority]);if(row)target=`/assessments/?slug=${encodeURIComponent(row.slug)}&payment_id=${encodeURIComponent(row.payment_id)}&paid=1`;}catch{target='/assessments/?paid=0';}}res.redirect(303,target);}
 @Get('groups/lookup') async lookup(@Query('code') code:string){const norm=String(code||'').replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).trim().replace(/\s+/g,'-');const [x]=await this.db.query("SELECT g.id,g.test_id,g.title AS group_title,g.access_code,t.slug,t.title_fa,t.title_en,t.version_label,t.instructions_fa,t.instructions_en,t.schema_json,g.is_paid_by_org FROM psych_test_groups g JOIN psych_tests t ON t.id=g.test_id WHERE LOWER(TRIM(g.access_code))=LOWER($1) AND g.is_active AND (g.expires_at IS NULL OR g.expires_at>now())",[norm]);if(!x)throw new NotFoundException();return x;}
 @Get('submissions/:id/pdf') async resultPdf(@Param('id') id:string,@Query('lang') lang='fa',@Query('paymentId') paymentId?:string,@Headers('cookie') cookie?:string,@Headers('authorization') auth?:string,@Res() res?:Response){
  if(!/^[0-9a-f-]{36}$/i.test(id))throw new BadRequestException('Invalid submission id');
  const [x]=await this.db.query('SELECT s.*,t.slug,t.title_fa,t.title_en,t.schema_json,t.is_paid FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id WHERE s.id=$1',[id]);
  if(!x)throw new NotFoundException();
  const st=await this.staff(auth);
  if(!st){
   const clientId=await this.client(cookie);
   const ownsClient=Boolean(clientId&&x.client_id&&clientId===x.client_id);
   const validPayment=Boolean(paymentId&&x.payment_id&&paymentId===x.payment_id);
   if(x.is_paid&&!ownsClient&&!validPayment)throw new ForbiddenException('Verified payment or owner session required');
   if(!x.is_paid&&x.client_id&&!ownsClient)throw new ForbiddenException('Submission belongs to another account');
  }
  const pdf=await buildIndividualPdf(x,lang==='en'?'en':'fa');
  res!.status(200).set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="assessment-report-${id.slice(0,8)}.pdf"`,'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}).send(pdf);
 }
 @Get('submissions/:id') async result(@Param('id') id:string,@Query('paymentId') paymentId?:string,@Headers('cookie') cookie?:string,@Headers('authorization') auth?:string){
  if(!/^[0-9a-f-]{36}$/i.test(id))throw new BadRequestException('Invalid submission id');
  const [x]=await this.db.query('SELECT s.*,t.is_paid FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id WHERE s.id=$1',[id]);
  if(!x)throw new NotFoundException();
  const st=await this.staff(auth);
  if(st)return x;
  const clientId=await this.client(cookie);
  const ownsClient=Boolean(clientId&&x.client_id&&clientId===x.client_id);
  const validPayment=Boolean(paymentId&&x.payment_id&&paymentId===x.payment_id);
  if(x.is_paid){if(!ownsClient&&!validPayment)throw new ForbiddenException('Verified payment or owner session required');return x;}
  if(x.client_id&&!ownsClient)throw new ForbiddenException('Submission belongs to another account');
  return x;
 }
 @Get('groups/:id/export.xlsx') async excel(@Param('id') id:string,@Res() res:Response){throw new ServiceUnavailableException('Use /api/v1/manager/assessments/groups/:groupId/export.xlsx');}
 @Get('groups/:id/export.pdf') async pdf(@Param('id') id:string,@Res() res:Response){throw new ServiceUnavailableException('Use /api/v1/manager/assessments/groups/:groupId/export.pdf');}
 @Get(':slug/my-payment') async myPayment(@Param('slug') slug:string,@Headers('cookie') cookie?:string){const clientId=await this.client(cookie);if(!clientId)return {payment_id:null};const [row]=await this.db.query("SELECT b.payment_id FROM psych_test_payment_bindings b JOIN psych_tests t ON t.id=b.test_id WHERE t.slug=$1 AND b.client_id=$2 AND b.status='verified' AND b.consumed_submission IS NULL ORDER BY b.verified_at DESC LIMIT 1",[slug,clientId]);return {payment_id:row?.payment_id||null};}
 @Get(':slug') async get(@Param('slug') slug:string,@Query('groupCode') groupCode?:string,@Query('paymentId') paymentId?:string,@Headers('cookie') cookie?:string,@Headers('authorization') auth?:string){
  const [x]=await this.db.query("SELECT id,slug,title_fa,title_en,description_fa,description_en,version_label,instructions_fa,instructions_en,is_paid,price_irr,course_slug,schema_json FROM psych_tests WHERE slug=$1 AND status='published'",[slug]);
  if(!x)throw new NotFoundException();
  if(!x.is_paid)return {...x,locked:false};
  let unlocked=Boolean(await this.staff(auth));
  if(!unlocked&&groupCode){
   const norm=String(groupCode).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).trim().replace(/\s+/g,'-');
   const [g]=await this.db.query("SELECT id FROM psych_test_groups WHERE LOWER(TRIM(access_code))=LOWER($1) AND test_id=$2 AND is_active AND is_paid_by_org=true AND (expires_at IS NULL OR expires_at>now()) LIMIT 1",[norm,x.id]);
   if(g)unlocked=true;
  }
  if(!unlocked){
   const cid=await this.client(cookie);
   if(cid){
    const [b]=paymentId&&/^[0-9a-f-]{36}$/i.test(paymentId)
     ?await this.db.query("SELECT payment_id FROM psych_test_payment_bindings WHERE payment_id=$1 AND client_id=$2 AND test_id=$3 AND status='verified' AND consumed_submission IS NULL LIMIT 1",[paymentId,cid,x.id])
     :await this.db.query("SELECT payment_id FROM psych_test_payment_bindings WHERE client_id=$1 AND test_id=$2 AND status='verified' AND consumed_submission IS NULL LIMIT 1",[cid,x.id]);
    if(b)unlocked=true;
   }
  }
  if(unlocked)return {...x,locked:false};
  const sc=x.schema_json||{};
  const qCount=Array.isArray(sc.questions)?sc.questions.length:0;
  return {...x,locked:true,question_count:qCount,schema_json:{...sc,questions:[]}};
 }
 @Post(':slug/checkout') async checkout(@Param('slug') slug:string,@Headers('cookie') cookie?:string){const clientId=await this.client(cookie);if(!clientId)throw new UnauthorizedException();const mock=process.env.RAHMANI_TEST_MODE==='1';return startAssessmentPayment(this.db,clientId,slug,async(amount,paymentId)=>{if(mock)return {authority:'MOCK-'+paymentId};if(!paymentEnabled())throw new ServiceUnavailableException('Payment gateway unavailable');const origin=process.env.PUBLIC_ORIGIN!;const data=await gateway('request',{amount,currency:'IRR',description:'Aramesh Badsaba Institute psychological assessment',callback_url:origin+'/api/v1/assessments/payment-return'});if(data.code!==100||typeof data.authority!=='string'||!/^A[A-Za-z0-9]{35}$/.test(data.authority))throw new ServiceUnavailableException('Gateway rejected assessment checkout');return {authority:data.authority,url:startPay+data.authority};},mock);}
 @Post(':slug/submit') async submit(@Param('slug') slug:string,@Body() b:any,@Headers('cookie') cookie?:string){
  const clientId=await this.client(cookie);
  const isEn=b?.lang==='en';
  const res:any=await submitAssessment(this.db,{slug,clientId,groupCode:b.groupCode,paymentId:b.paymentId,formType:b.formType,ageGroup:String(b.ageGroup),answers:b.answers,respondentMeta:b.respondentMeta});
  if(isEn&&res?.result){
   const [tRow]=await this.db.query('SELECT schema_json FROM psych_tests WHERE slug=$1',[slug]).catch(()=>[null]);
   res.result=await localizeAssessmentResultEn(res.result,tRow?.schema_json);
  }
  void (async()=>{
   try{
    const subId=res?.id||res?.submissionId||'';
    const [subRow]=subId?await this.db.query('SELECT s.*,t.slug,t.title_fa,t.title_en,t.schema_json FROM psych_test_submissions s JOIN psych_tests t ON t.id=s.test_id WHERE s.id=$1',[subId]):[null];
    const titleFa=subRow?.title_fa||slug;
    const cl=clientId?(await this.db.query('SELECT full_name,username,email FROM client_accounts WHERE id=$1',[clientId]))[0]:null;
    const metaEmailRaw=String(b?.respondentMeta?.email||'').trim().toLowerCase();
    const validEmail=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const recipientEmail=validEmail(metaEmailRaw)?metaEmailRaw:(cl?.email&&validEmail(cl.email)?cl.email:'');
    const participantName=String(b?.respondentMeta?.child_name||b?.respondentMeta?.name||cl?.full_name||cl?.username||'مراجع گرامی');
    const totalDisp=String(res?.result?.total?.displayValue||(res?.result?.total?.hp!==undefined?`${res.result.total.hp}/100`:'ثبت شد'));
    const totalLvl=String(res?.result?.total?.level||'—');
    const pdfBuf=subRow?await buildIndividualPdf(subRow,isEn?'en':'fa').catch(()=>null):null;
    const attachments=pdfBuf?[{filename:`aramesh-badsaba-${slug.slice(0,24)}-${String(subId).slice(0,8)}.pdf`,content:pdfBuf,contentType:'application/pdf'}]:undefined;
    const titleEn=subRow?.title_en||titleFa;
    const totalLvlEn=String(res?.result?.total?.level_en||totalLvl||'—');
    if(recipientEmail){
     fireEmail(recipientEmail,'assessment_submitted',isEn?{
      subject:`PDF Assessment Report: ${titleEn} — Aramesh Badsaba Institute`,
      title:'Your assessment result and official PDF report are ready',
      intro:`Dear ${participantName}, your responses for "${titleEn}" have been scored successfully. The complete PDF report (including charts and recommendations) is attached to this email.`,
      rows:[['Assessment',titleEn],['Overall Result',`${totalDisp} (${totalLvlEn})`],...(subId?[['Report ID',String(subId)] as [string,string]]:[])],
      ctaUrl:PUB_ORIGIN()+'/en/assessments/',
      ctaLabel:'Open Assessment Center',
      note:'This report is a structured screening summary and does not replace a clinical diagnosis by a licensed psychologist.',
      attachments
     }:{
      subject:`گزارش PDF آزمون «${titleFa}» — مؤسسه آرامش بادصبا`,
      title:'نتیجه و فایل PDF گزارش آزمون شما آماده است',
      intro:`${participantName} عزیز، پاسخ‌نامه شما در آزمون «${titleFa}» با موفقیت ثبت و نمره‌گذاری شد. فایل PDF کامل گزارش (همراه با نمودار و توصیه‌ها) به همین ایمیل پیوست شده است.`,
      rows:[['عنوان آزمون',titleFa],['نتیجه کلی',`${totalDisp} (${totalLvl})`],...(subId?[['شناسه گزارش',String(subId)] as [string,string]]:[])],
      ctaUrl:PUB_ORIGIN()+'/assessments/',
      ctaLabel:'مشاهده سامانه آزمون‌های مؤسسه',
      note:'این گزارش جنبه غربالگری دارد و جایگزین ارزیابی و تشخیص تخصصی روان‌شناس نیست.',
      attachments
     });
    }
    fireEmail(ADMIN_EMAIL(),'assessment_submitted_admin',{
     subject:`ثبت آزمون جدید: ${titleFa} (${participantName})`,
     title:'تکمیل یک آزمون روان‌شناختی جدید',
     intro:'یک پاسخ‌نامه جدید در بخش آزمون‌های روان‌شناختی ثبت شد و فایل PDF گزارش پیوست است:',
     rows:[['آزمون',titleFa],['آزمودنی',participantName],['نتیجه کلی',`${totalDisp} (${totalLvl})`],['ایمیل کاربر',recipientEmail||'ثبت نشده']],
     ctaUrl:PUB_ORIGIN()+'/reception/',
     ctaLabel:'مشاهده در پنل مدیریت',
     attachments
    });
   }catch{}
  })();
  return res;
 }
}
