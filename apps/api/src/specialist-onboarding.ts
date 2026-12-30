import {SPECIALIST_AGREEMENT_ARTICLES,SPECIALIST_AGREEMENT_FINAL_DECLARATION,SPECIALIST_AGREEMENT_INTRO,SPECIALIST_AGREEMENT_SHA256,SPECIALIST_AGREEMENT_TITLE,SPECIALIST_AGREEMENT_VERSION} from './specialist-agreement';
import {EnvNotificationProvider} from './notifications';
import {digest} from './staff';
import {autoFillObjectPairs,fillBilingualPair} from './auto-translate';
import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {BadRequestException,Body,ConflictException,Controller,Delete,ForbiddenException,Get,Header,Inject,NotFoundException,OnModuleInit,Param,ParseUUIDPipe,Patch,Post,Query,Req,Res,ServiceUnavailableException,UnauthorizedException,UploadedFile,UploadedFiles,UseGuards,UseInterceptors} from '@nestjs/common';import {FileInterceptor,FilesInterceptor} from '@nestjs/platform-express';import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';import type {Response} from 'express';import {randomInt,randomUUID,createHash,timingSafeEqual} from 'node:crypto';import {basename,resolve,sep} from 'node:path';import {mkdir,writeFile,readFile,unlink,chmod} from 'node:fs/promises';import {ManagerGuard,SpecialistGuard} from './panels';
export class SpecialistOnboarding1795046400042 implements MigrationInterface{async up(q:QueryRunner){await q.query(`CREATE TABLE specialist_applications(id uuid PRIMARY KEY,full_name text NOT NULL,phone text NOT NULL,email text NOT NULL,specialty_fa text NOT NULL,specialty_en text NOT NULL,bio_fa text NOT NULL DEFAULT '',bio_en text NOT NULL DEFAULT '',license_number text NOT NULL,license_expires_at timestamptz,status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),review_note text,reviewed_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,reviewed_at timestamptz,approved_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());CREATE INDEX specialist_applications_status_created ON specialist_applications(status,created_at DESC);CREATE TABLE specialist_application_documents(id uuid PRIMARY KEY,application_id uuid NOT NULL REFERENCES specialist_applications(id) ON DELETE CASCADE,doc_type text NOT NULL CHECK(doc_type IN ('resume','degree','specialty_cert','license')),original_name text NOT NULL,storage_key text NOT NULL UNIQUE,mime_type text NOT NULL,size_bytes bigint NOT NULL CHECK(size_bytes BETWEEN 1 AND 10485760),sha256_hex text NOT NULL CHECK(sha256_hex ~ '^[a-f0-9]{64}$'),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(application_id,doc_type));CREATE INDEX specialist_application_documents_application ON specialist_application_documents(application_id)`)}async down(q:QueryRunner){await q.query('DROP TABLE specialist_application_documents;DROP TABLE specialist_applications')}}
type UploadedDoc={fieldname:string;originalname:string;mimetype:string;buffer:Buffer};
const MAX_FILE=10*1024*1024,MAX_FILES=5,types=['resume','degree','specialty_cert','license','photo'],required=['resume','degree','license'],safe=(v:any,name:string,max:number,req=true,multiline=false)=>{if(typeof v!=='string'||v.length>max||(req&&!v.trim())||(multiline?/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v):/[<>\u0000-\u001f]/.test(v)))throw new BadRequestException(`${name} is invalid`);return v.trim()};
const root=()=>resolve(process.env.PRIVATE_UPLOAD_DIR||(process.env.NODE_ENV==='test'?'/tmp/rahmani-private-uploads':'../private-uploads'));
function mime(data:Buffer){if(data.length>=5&&data.subarray(0,5).toString('ascii')==='%PDF-')return 'application/pdf';if(data.length>=3&&data[0]===0xff&&data[1]===0xd8&&data[2]===0xff)return 'image/jpeg';if(data.length>=8&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png';if(data.length>=12&&data.subarray(0,4).toString('ascii')==='RIFF'&&data.subarray(8,12).toString('ascii')==='WEBP')return 'image/webp';return null}
function photoMime(data:Buffer){if(data.length>=3&&data[0]===0xff&&data[1]===0xd8&&data[2]===0xff)return {m:'image/jpeg',ext:'jpg'};if(data.length>=8&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {m:'image/png',ext:'png'};if(data.length>=12&&data.subarray(0,4).toString('ascii')==='RIFF'&&data.subarray(8,12).toString('ascii')==='WEBP')return {m:'image/webp',ext:'webp'};return null}
function superOnly(req:any){if(req.staff?.role!=='super_admin')throw new ForbiddenException('super_admin required')}

function normalizeIranPhoneToE164(raw: unknown): string {
  const s = String(raw ?? '')
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[^0-9+]/g, '');
  if (/^09[0-9]{9}$/.test(s)) return '+98' + s.slice(1);
  if (/^9[0-9]{9}$/.test(s)) return '+98' + s;
  if (/^989[0-9]{9}$/.test(s)) return '+' + s;
  if (/^00989[0-9]{9}$/.test(s)) return '+' + s.slice(2);
  if (/^\+[1-9][0-9]{7,14}$/.test(s)) return s;
  return '';
}

@Controller('api/v1/specialists') export class SpecialistPublicController implements OnModuleInit {
 constructor(@Inject(DataSource) private db:DataSource,@Inject(EnvNotificationProvider) private notifications:EnvNotificationProvider){}
 async onModuleInit(){
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_version text').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_hash text').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_accepted_at timestamptz').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_otp_verified_at timestamptz').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_phone_e164 text').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_ip text').catch(()=>{});
  await this.db.query('ALTER TABLE specialist_applications ADD COLUMN IF NOT EXISTS agreement_user_agent text').catch(()=>{});
  await this.db.query(`CREATE TABLE IF NOT EXISTS specialist_agreement_otps(id uuid PRIMARY KEY,phone_e164 text NOT NULL,code_hash text NOT NULL,attempts integer NOT NULL DEFAULT 0,expires_at timestamptz NOT NULL,consumed_at timestamptz,created_at timestamptz NOT NULL DEFAULT now())`).catch(()=>{});
  await this.db.query('CREATE INDEX IF NOT EXISTS specialist_agreement_otps_lookup ON specialist_agreement_otps(phone_e164,created_at DESC)').catch(()=>{});
 }
 @Get('agreement') @Header('Cache-Control','public, max-age=300') agreement(){
  return {
   version:SPECIALIST_AGREEMENT_VERSION,
   sha256:SPECIALIST_AGREEMENT_SHA256,
   title:SPECIALIST_AGREEMENT_TITLE,
   intro:SPECIALIST_AGREEMENT_INTRO,
   articles:SPECIALIST_AGREEMENT_ARTICLES,
   final_declaration:SPECIALIST_AGREEMENT_FINAL_DECLARATION,
   platform_name:'آرامش باد صبا'
  };
 }
 @Post('applications/otp') @Header('Cache-Control','no-store') async requestAgreementOtp(@Body() b:any){
  const phoneE164=normalizeIranPhoneToE164(b?.phone);
  if(!phoneE164)throw new BadRequestException('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).');
  const [rate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM specialist_agreement_otps WHERE phone_e164=$1 AND created_at>now()-interval '15 minutes'",[phoneE164]);
  if(rate.n>=5)throw new BadRequestException('تعداد درخواست کد تأیید بیش از حد مجاز است؛ لطفاً ۱۵ دقیقه دیگر تلاش کنید.');
  if(rate.last_at&&Date.now()-new Date(rate.last_at).getTime()<45000)throw new BadRequestException('لطفاً ۴۵ ثانیه صبر کنید و سپس مجدداً درخواست کد بدهید.');
  const code=String(randomInt(0,1_000_000)).padStart(6,'0'), id=randomUUID();
  await this.db.query("INSERT INTO specialist_agreement_otps(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '10 minutes')",[id,phoneE164,digest(code)]);
  try{
   await this.notifications.sendSms({to:phoneE164,template:'client_login_otp',data:{code}});
  }catch{
   await this.db.query('DELETE FROM specialist_agreement_otps WHERE id=$1',[id]);
   throw new ServiceUnavailableException('ارسال پیامک تأیید انجام نشد؛ لطفاً لحظاتی دیگر دوباره تلاش کنید.');
  }
  return {ok:true,phone_e164:phoneE164,expires_in:600};
 }
 private async consumeSpecialistOtp(phoneE164:string,rawCode:string){
  const code=String(rawCode||'').replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x06f0)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x0660)).trim();
  if(!/^[0-9]{6}$/.test(code))throw new BadRequestException('کد تأیید پیامکی ۶ رقمی را کامل وارد کنید.');
  const [ch]=await this.db.query("SELECT id,code_hash,attempts FROM specialist_agreement_otps WHERE phone_e164=$1 AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1",[phoneE164]);
  if(!ch)throw new UnauthorizedException('کد تأیید پیامکی نادرست یا منقضی شده است.');
  const ok=timingSafeEqual(Buffer.from(ch.code_hash,'hex'),Buffer.from(digest(code),'hex'));
  if(!ok){
   await this.db.query("UPDATE specialist_agreement_otps SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[ch.id]);
   throw new UnauthorizedException('کد تأیید پیامکی نادرست است.');
  }
  const done=await this.db.query('UPDATE specialist_agreement_otps SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL RETURNING id',[ch.id]);
  if(!done.length)throw new UnauthorizedException('کد تأیید پیامکی قبلاً استفاده شده است.');
 }
 @Post('applications') @UseInterceptors(FilesInterceptor('files',MAX_FILES,{limits:{fileSize:MAX_FILE,files:MAX_FILES}})) async apply(@Body() b:any,@UploadedFiles() files:UploadedDoc[]=[],@Req() req?:any){if(String(b?.agreement_accepted||'')!=='true')throw new BadRequestException('پذیرش «توافق‌نامه همکاری مستقل» پیش از ثبت درخواست الزامی است.');if(String(b?.agreement_version||'')!==SPECIALIST_AGREEMENT_VERSION)throw new BadRequestException('نسخه توافق‌نامه منقضی یا نامعتبر است؛ لطفاً صفحه را تازه‌سازی کنید.');const phoneE164=normalizeIranPhoneToE164(b?.phone);if(!phoneE164)throw new BadRequestException('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).');if(!Array.isArray(files)||files.length<3||files.length>MAX_FILES)throw new BadRequestException('Upload resume, degree and license documents');let docTypes:any;try{docTypes=JSON.parse(b.doc_types)}catch{throw new BadRequestException('doc_types must be a JSON array matching file order')}if(!Array.isArray(docTypes)||docTypes.length!==files.length||docTypes.some((x:any)=>!types.includes(x))||new Set(docTypes).size!==docTypes.length)throw new BadRequestException('Each file must have one unique supported document type');const mapped=new Map<string,UploadedDoc>();files.forEach((f,i)=>mapped.set(docTypes[i],f));for(const type of required)if(!mapped.has(type))throw new BadRequestException(`Missing required document: ${type}`);
 const spPair=await fillBilingualPair(b.specialty_fa,b.specialty_en,200);if(!spPair.fa&&!spPair.en)throw new BadRequestException('specialty_fa or specialty_en is required');const bioPair=await fillBilingualPair(b.bio_fa,b.bio_en,4000);const fields={full_name:safe(b.full_name,'full_name',160),phone:safe(b.phone,'phone',32),email:safe(b.email,'email',254),specialty_fa:safe(spPair.fa,'specialty_fa',200),specialty_en:safe(spPair.en,'specialty_en',200),bio_fa:safe(bioPair.fa,'bio_fa',4000,false,true),bio_en:safe(bioPair.en,'bio_en',4000,false,true),license_number:safe(b.license_number,'license_number',120)};if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))throw new BadRequestException('email is invalid');let expires:any=null;if(b.license_expires_at){if(typeof b.license_expires_at!=='string'||Number.isNaN(Date.parse(b.license_expires_at)))throw new BadRequestException('license_expires_at is invalid');expires=new Date(b.license_expires_at).toISOString()}
 const id=randomUUID(),filesToSave:Array<{id:string;type:string;name:string;key:string;mime:string;data:Buffer;hash:string}>=[];let photoToSave:{key:string;mime:string;data:Buffer}|null=null;for(const [type,f] of mapped){const data=f.buffer;if(type==='photo'){if(!Buffer.isBuffer(data)||!data.length||data.length>5*1024*1024)throw new BadRequestException('حجم تصویر رسمی باید حداکثر ۵ مگابایت باشد.');const pDet=photoMime(data);if(!pDet)throw new BadRequestException('تصویر رسمی فقط در قالب JPG، PNG یا WebP پذیرفته می‌شود.');photoToSave={key:`specialist-photos/${id}.${pDet.ext}`,mime:pDet.m,data};continue;}if(!Buffer.isBuffer(data)||!data.length||data.length>MAX_FILE)throw new BadRequestException('File size must be between 1 byte and 10 MB');const detected=mime(data);if(!detected)throw new BadRequestException('Only PDF, JPEG, PNG or WebP files are allowed');const name=basename(String(f.originalname||'document')).replace(/[\r\n\u0000-\u001f]/g,'_').slice(0,240)||'document';filesToSave.push({id:randomUUID(),type,name,key:randomUUID(),mime:detected,data,hash:createHash('sha256').update(data).digest('hex')})}
 const dir=root(),written:string[]=[];try{await mkdir(dir,{recursive:true,mode:0o700});await chmod(dir,0o700);if(photoToSave){const pFolder=resolve(dir,'specialist-photos');await mkdir(pFolder,{recursive:true,mode:0o700});const pPath=resolve(dir,photoToSave.key);if(pPath===dir||!pPath.startsWith(dir+sep))throw new BadRequestException('Invalid photo storage key');await writeFile(pPath,photoToSave.data,{flag:'wx',mode:0o600});written.push(pPath)}for(const f of filesToSave){const path=resolve(dir,f.key);if(path===dir||!path.startsWith(dir+sep))throw new BadRequestException('Invalid storage key');await writeFile(path,f.data,{flag:'wx',mode:0o600});written.push(path)}await this.consumeSpecialistOtp(phoneE164,String(b?.otp_code||''));const reqIp=String(req?.headers?.['x-forwarded-for']||req?.ip||'').split(',')[0].trim().slice(0,80);const reqUa=String(req?.headers?.['user-agent']||'').slice(0,300);await this.db.transaction(async m=>{await m.query('INSERT INTO specialist_applications(id,full_name,phone,email,specialty_fa,specialty_en,bio_fa,bio_en,license_number,license_expires_at,photo_storage_key,photo_mime,agreement_version,agreement_hash,agreement_accepted_at,agreement_otp_verified_at,agreement_phone_e164,agreement_ip,agreement_user_agent) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,now(),now(),$15,$16,$17)',[id,fields.full_name,fields.phone,fields.email,fields.specialty_fa,fields.specialty_en,fields.bio_fa,fields.bio_en,fields.license_number,expires,photoToSave?.key||null,photoToSave?.mime||null,SPECIALIST_AGREEMENT_VERSION,SPECIALIST_AGREEMENT_SHA256,phoneE164,reqIp,reqUa]);for(const f of filesToSave)await m.query('INSERT INTO specialist_application_documents(id,application_id,doc_type,original_name,storage_key,mime_type,size_bytes,sha256_hex) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[f.id,id,f.type,f.name,f.key,f.mime,f.data.length,f.hash])})}catch(e){await Promise.all(written.map(p=>unlink(p).catch(()=>{})));throw e}fireEmail(fields.email,'specialist_application_received',{
  subject:'دریافت درخواست همکاری متخصص — مؤسسه آرامش بادصبا',
  title:'درخواست همکاری شما با موفقیت ثبت شد',
  intro:`${fields.full_name} گرامی، درخواست همکاری و مدارک شما در سامانهٔ مؤسسه آرامش بادصبا ثبت گردید. پس از بررسی مدیریت، نتیجه از طریق ایمیل به اطلاع شما خواهد رسید.`,
  rows:[['نام و نام خانوادگی',fields.full_name],['تخصص',fields.specialty_fa],['شماره پروانه/عضویت',fields.license_number],['شناسه درخواست',id],['نسخه توافق‌نامه پذیرفته‌شده',SPECIALIST_AGREEMENT_VERSION],['موبایل تأییدشده با پیامک',phoneE164]]
 });
 fireEmail(ADMIN_EMAIL(),'specialist_application_admin',{
  subject:`درخواست همکاری متخصص جدید (${fields.full_name})`,
  title:'ثبت درخواست همکاری جدید در سایت',
  intro:'یک متخصص جدید فرم درخواست همکاری و مدارک خود را ارسال کرده است:',
  rows:[['نام',fields.full_name],['تخصص',fields.specialty_fa],['تلفن',fields.phone],['ایمیل',fields.email],['شماره پروانه',fields.license_number],['توافق‌نامه همکاری',`تأیید الکترونیکی + پیامک (${SPECIALIST_AGREEMENT_VERSION})`]],
  ctaUrl:PUB_ORIGIN()+'/reception/',
  ctaLabel:'بررسی مدارک در پنل مدیر ارشد'
 });
 return {id,status:'pending'};}
 @Get('public') @Header('Cache-Control','no-store') publicList(){return this.db.query("SELECT a.id,a.full_name,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,a.license_number,a.approved_staff_id,a.branch_id,(a.photo_storage_key IS NOT NULL) AS has_photo,a.updated_at,a.faq_json,b.name_fa AS branch_name_fa,b.name_en AS branch_name_en FROM specialist_applications a LEFT JOIN branches b ON b.id=a.branch_id WHERE a.status='approved' ORDER BY a.full_name,a.id")}
 @Get('public/:id/photo') @Header('Cache-Control','public, max-age=60, must-revalidate') async publicPhoto(@Param('id',ParseUUIDPipe) id:string,@Res() res:Response){
  const [r]=await this.db.query("SELECT photo_storage_key,photo_mime FROM specialist_applications WHERE status='approved' AND (id=$1 OR approved_staff_id=$1) AND photo_storage_key IS NOT NULL LIMIT 1",[id]);
  if(!r)throw new NotFoundException();
  const dir=root(), full=resolve(dir,r.photo_storage_key);
  if(!full.startsWith(dir+sep))throw new NotFoundException();
  let data:Buffer;try{data=await readFile(full);}catch{throw new NotFoundException();}
  res.setHeader('Content-Type',r.photo_mime||'image/jpeg');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(data);
 }
 @Get('public/:id') @Header('Cache-Control','no-store') async publicOne(@Param('id',ParseUUIDPipe) id:string){const [r]=await this.db.query("SELECT a.id,a.full_name,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,a.license_number,a.approved_staff_id,a.branch_id,(a.photo_storage_key IS NOT NULL) AS has_photo,a.updated_at,a.faq_json,b.name_fa AS branch_name_fa,b.name_en AS branch_name_en FROM specialist_applications a LEFT JOIN branches b ON b.id=a.branch_id WHERE a.status='approved' AND (a.id=$1 OR a.approved_staff_id=$1) LIMIT 1",[id]);if(!r)throw new NotFoundException();return r;}
}
@Controller('api/v1/manager/specialist-applications') @UseGuards(ManagerGuard) export class SpecialistApplicationsManagerController{constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store') async list(@Query('status') status?:string){if(status&&!['pending','approved','rejected'].includes(status))throw new BadRequestException('status invalid');const rows=await this.db.query(`SELECT a.id,a.full_name,a.phone,a.email,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,(a.photo_storage_key IS NOT NULL) AS has_photo,a.updated_at,a.faq_json,a.license_number,a.license_expires_at,a.agreement_version,a.agreement_hash,a.agreement_accepted_at,a.agreement_otp_verified_at,a.agreement_phone_e164,a.agreement_ip,a.status,a.review_note,a.reviewed_by,a.reviewed_at,a.approved_staff_id,a.created_at,a.updated_at,COALESCE(json_agg(json_build_object('id',d.id,'doc_type',d.doc_type,'original_name',d.original_name,'mime_type',d.mime_type,'size_bytes',d.size_bytes,'sha256_hex',d.sha256_hex,'created_at',d.created_at)) FILTER(WHERE d.id IS NOT NULL),'[]'::json) AS documents FROM specialist_applications a LEFT JOIN specialist_application_documents d ON d.application_id=a.id WHERE ($1::text IS NULL OR a.status=$1) GROUP BY a.id ORDER BY a.created_at DESC`,[status??null]);return rows}
 @Get(':id/documents/:docId') async download(@Param('id',ParseUUIDPipe) id:string,@Param('docId',ParseUUIDPipe) docId:string,@Req() req:any,@Res() res:Response){superOnly(req);const [d]=await this.db.query('SELECT original_name,storage_key,mime_type,size_bytes FROM specialist_application_documents WHERE id=$1 AND application_id=$2',[docId,id]);if(!d)throw new NotFoundException();const dir=root(),path=resolve(dir,d.storage_key);if(path===dir||!path.startsWith(dir+sep))throw new NotFoundException();let data:Buffer;try{data=await readFile(path)}catch{throw new NotFoundException()}res.setHeader('Content-Type',d.mime_type);res.setHeader('Content-Length',String(data.length));res.setHeader('Content-Disposition',`attachment; filename="document"; filename*=UTF-8''${encodeURIComponent(d.original_name)}`);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','private, no-store');res.send(data)}
 @Post(':id/approve') async approve(@Param('id',ParseUUIDPipe) id:string,@Body() b:any,@Req() req:any){superOnly(req);const note=b?.review_note===undefined||b.review_note===null?null:safe(b.review_note,'review_note',2000,false,true);const rows=await this.db.query("WITH u AS (UPDATE specialist_applications SET status='approved',review_note=$2,reviewed_by=$3,reviewed_at=now(),updated_at=now() WHERE id=$1 AND status='pending' RETURNING id,status,reviewed_by,reviewed_at,review_note,full_name,email) SELECT * FROM u",[id,note,req.staff.id]);if(!rows.length){const [exists]=await this.db.query('SELECT id FROM specialist_applications WHERE id=$1',[id]);if(!exists)throw new NotFoundException();throw new ConflictException('Only pending applications can be approved')}
  const {full_name,email,...pubRow}=rows[0];
  fireEmail(email,'specialist_application_approved',{
   subject:'تأیید درخواست همکاری — مؤسسه آرامش بادصبا',
   title:'درخواست همکاری شما تأیید شد',
   intro:`${full_name} گرامی، با کمال مسرت درخواست همکاری شما با مؤسسه آرامش بادصبا تأیید گردید.`,
   rows:[['وضعیت','تأییدشده'],...(note?[['یادداشت مدیریت',note] as [string,string]]:[])],
   ctaUrl:PUB_ORIGIN()+'/specialists/',
   ctaLabel:'مشاهده صفحه متخصصان'
  });
  return pubRow}
 @Post(':id/reject') async reject(@Param('id',ParseUUIDPipe) id:string,@Body() b:any,@Req() req:any){superOnly(req);const note=safe(b?.review_note,'review_note',2000,true,true);const rows=await this.db.query("WITH u AS (UPDATE specialist_applications SET status='rejected',review_note=$2,reviewed_by=$3,reviewed_at=now(),updated_at=now() WHERE id=$1 AND status='pending' RETURNING id,status,reviewed_by,reviewed_at,review_note,full_name,email) SELECT * FROM u",[id,note,req.staff.id]);if(!rows.length){const [exists]=await this.db.query('SELECT id FROM specialist_applications WHERE id=$1',[id]);if(!exists)throw new NotFoundException();throw new ConflictException('Only pending applications can be rejected')}
  const {full_name,email,...pubRow}=rows[0];
  fireEmail(email,'specialist_application_rejected',{
   subject:'نتیجه بررسی درخواست همکاری — مؤسسه آرامش بادصبا',
   title:'نتیجه بررسی درخواست همکاری شما',
   intro:`${full_name} گرامی، با سپاس از ارسال مدارک و علاقه‌مندی به همکاری با مؤسسه آرامش بادصبا؛ متأسفانه در این مرحله امکان همکاری فراهم نشد.`,
   rows:[['وضعیت','عدم تأیید'],...(note?[['توضیحات مدیریت',note] as [string,string]]:[])]
  });
  return pubRow}

 @Patch(':id/profile') async updateProfile(@Param('id',ParseUUIDPipe) id:string,@Body() rawBody:any){
  const b=await autoFillObjectPairs(rawBody||{},[['education_fa','education_en',1000],['approaches_fa','approaches_en',1000],['bio_fa','bio_en',3000]],true);
  const sets:string[]=[], vals:unknown[]=[id];
  const str=(k:string,max:number)=>{if(b[k]!==undefined){const v=String(b[k]??'').trim();if(v.length>max)throw new BadRequestException(`${k} too long`);vals.push(v);sets.push(`${k}=$${vals.length}`);}};
  str('education_fa',1000);str('education_en',1000);str('approaches_fa',1000);str('approaches_en',1000);str('languages',120);str('bio_fa',3000);str('bio_en',3000);
  if(b.intro_video_url!==undefined){const u=String(b.intro_video_url??'').trim();if(u&&!/^https:\/\/[^\s]{4,500}$/i.test(u))throw new BadRequestException('intro_video_url must be an https URL');vals.push(u||null);sets.push(`intro_video_url=$${vals.length}`);}
  if(b.branch_id!==undefined){const bid=b.branch_id?String(b.branch_id).trim():null;if(bid&&!/^[0-9a-f-]{36}$/i.test(bid))throw new BadRequestException('branch_id invalid');vals.push(bid);sets.push(`branch_id=$${vals.length}`);}
  if(b.faq_json!==undefined){
   if(!Array.isArray(b.faq_json)||b.faq_json.length>20)throw new BadRequestException('faq_json must be an array (max 20 items)');
   const cleanFaq:any[]=[];
   for(let i=0;i<b.faq_json.length;i++){
    const f=b.faq_json[i];
    if(!f||typeof f!=='object')throw new BadRequestException(`faq_json[${i}] invalid`);
    const qPair=await fillBilingualPair(f.q_fa,f.q_en,300);
    const aPair=await fillBilingualPair(f.a_fa,f.a_en,1200);
    cleanFaq.push({q_fa:safe(qPair.fa,`faq[${i}].q_fa`,300),a_fa:safe(aPair.fa,`faq[${i}].a_fa`,1200),q_en:safe(qPair.en,`faq[${i}].q_en`,300,false),a_en:safe(aPair.en,`faq[${i}].a_en`,1200,false)});
   }
   vals.push(JSON.stringify(cleanFaq));sets.push(`faq_json=$${vals.length}::jsonb`);
  }
  if(!sets.length)throw new BadRequestException('No profile fields provided');
  sets.push('updated_at=now()');
  const rows=await this.db.query(`UPDATE specialist_applications SET ${sets.join(',')} WHERE id=$1 RETURNING id,education_fa,education_en,approaches_fa,approaches_en,languages,intro_video_url,branch_id,faq_json`,vals);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Post(':id/photo') @UseInterceptors(FileInterceptor('photo',{limits:{fileSize:MAX_FILE}})) async uploadPhoto(@Param('id',ParseUUIDPipe) id:string,@UploadedFile() file?:UploadedDoc){
  if(!file?.buffer?.length)throw new BadRequestException('Portrait image file is required');
  const detected=photoMime(file.buffer);
  if(!detected)throw new BadRequestException('Only JPEG, PNG or WebP images are accepted');
  const [exists]=await this.db.query('SELECT id FROM specialist_applications WHERE id=$1',[id]);
  if(!exists)throw new NotFoundException();
  const dir=root(), folder=resolve(dir,'specialist-photos');
  await mkdir(folder,{recursive:true,mode:0o700});
  const key=`specialist-photos/${id}.${detected.ext}`, full=resolve(dir,key);
  if(!full.startsWith(dir+sep))throw new BadRequestException('Invalid storage path');
  await writeFile(full,file.buffer,{mode:0o600});
  await chmod(full,0o600).catch(()=>{});
  await this.db.query('UPDATE specialist_applications SET photo_storage_key=$2,photo_mime=$3,updated_at=now() WHERE id=$1',[id,key,detected.m]);
  return {ok:true,has_photo:true,photo_url:`/api/v1/specialists/public/${id}/photo`};
 }
 @Get(':id/photo') @Header('Cache-Control','private, no-store') async managerPhoto(@Param('id',ParseUUIDPipe) id:string,@Res() res:Response){
  const [r]=await this.db.query('SELECT photo_storage_key,photo_mime FROM specialist_applications WHERE id=$1 AND photo_storage_key IS NOT NULL LIMIT 1',[id]);
  if(!r)throw new NotFoundException();
  const dir=root(),full=resolve(dir,r.photo_storage_key);
  if(!full.startsWith(dir+sep))throw new NotFoundException();
  let data:Buffer;try{data=await readFile(full)}catch{throw new NotFoundException()}
  res.setHeader('Content-Type',r.photo_mime||'image/jpeg');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(data);
 }
 @Delete(':id/photo') async deletePhoto(@Param('id',ParseUUIDPipe) id:string){
  const [r]=await this.db.query('SELECT photo_storage_key FROM specialist_applications WHERE id=$1',[id]);
  if(!r)throw new NotFoundException();
  if(r.photo_storage_key){const dir=root(),full=resolve(dir,r.photo_storage_key);if(full.startsWith(dir+sep))await unlink(full).catch(()=>{});}
  await this.db.query('UPDATE specialist_applications SET photo_storage_key=NULL,photo_mime=NULL,updated_at=now() WHERE id=$1',[id]);
  return {ok:true,has_photo:false};
 }
}

@Controller('api/v1/specialist/profile') @UseGuards(SpecialistGuard) export class SpecialistOwnProfileController {
 constructor(@Inject(DataSource) private db:DataSource){}
 private async findOwn(staffId:string){
  const [r]=await this.db.query(`SELECT id,full_name,specialty_fa,specialty_en,bio_fa,bio_en,education_fa,education_en,approaches_fa,approaches_en,languages,intro_video_url,license_number,status,(photo_storage_key IS NOT NULL) AS has_photo,photo_storage_key,photo_mime,updated_at FROM specialist_applications WHERE approved_staff_id=$1 ORDER BY updated_at DESC LIMIT 1`,[staffId]);
  return r||null;
 }
 @Get() @Header('Cache-Control','no-store') async getOwn(@Req() req:{staff:{id:string}}){
  const r=await this.findOwn(req.staff.id);
  if(!r)return {found:false,profile:null};
  const {photo_storage_key,photo_mime,...pub}=r;
  return {found:true,profile:pub};
 }
 @Get('photo') @Header('Cache-Control','private, no-store') async getOwnPhoto(@Req() req:{staff:{id:string}},@Res() res:Response){
  const r=await this.findOwn(req.staff.id);
  if(!r?.photo_storage_key)throw new NotFoundException();
  const dir=root(),full=resolve(dir,r.photo_storage_key);
  if(!full.startsWith(dir+sep))throw new NotFoundException();
  let data:Buffer;try{data=await readFile(full)}catch{throw new NotFoundException()}
  res.setHeader('Content-Type',r.photo_mime||'image/jpeg');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(data);
 }
 @Post('photo') @UseInterceptors(FileInterceptor('photo',{limits:{fileSize:5*1024*1024}})) async uploadOwnPhoto(@Req() req:{staff:{id:string}},@UploadedFile() file?:UploadedDoc){
  if(!file?.buffer?.length)throw new BadRequestException('فایل تصویر رسمی انتخاب نشده است.');
  const detected=photoMime(file.buffer);
  if(!detected)throw new BadRequestException('فقط فرمت‌های JPG، PNG یا WebP مجاز است.');
  const r=await this.findOwn(req.staff.id);
  if(!r)throw new NotFoundException('پروفایل عمومی به حساب کاربری شما متصل نشده است؛ با مدیریت هماهنگ کنید.');
  const dir=root(),folder=resolve(dir,'specialist-photos');
  await mkdir(folder,{recursive:true,mode:0o700});
  const key=`specialist-photos/${r.id}.${detected.ext}`,full=resolve(dir,key);
  if(!full.startsWith(dir+sep))throw new BadRequestException('Invalid storage path');
  await writeFile(full,file.buffer,{mode:0o600});
  await chmod(full,0o600).catch(()=>{});
  const [upd]=await this.db.query('UPDATE specialist_applications SET photo_storage_key=$2,photo_mime=$3,updated_at=now() WHERE id=$1 RETURNING updated_at',[r.id,key,detected.m]);
  return {ok:true,has_photo:true,updated_at:upd?.updated_at};
 }
 @Delete('photo') async deleteOwnPhoto(@Req() req:{staff:{id:string}}){
  const r=await this.findOwn(req.staff.id);
  if(!r)throw new NotFoundException();
  if(r.photo_storage_key){const dir=root(),full=resolve(dir,r.photo_storage_key);if(full.startsWith(dir+sep))await unlink(full).catch(()=>{});}
  await this.db.query('UPDATE specialist_applications SET photo_storage_key=NULL,photo_mime=NULL,updated_at=now() WHERE id=$1',[r.id]);
  return {ok:true,has_photo:false};
 }
 @Patch() async updateOwn(@Req() req:{staff:{id:string}},@Body() rawBody:any){
  const r=await this.findOwn(req.staff.id);
  if(!r)throw new NotFoundException('پروفایل عمومی متصل یافت نشد.');
  const b=await autoFillObjectPairs(rawBody||{},[['education_fa','education_en',1000],['approaches_fa','approaches_en',1000],['bio_fa','bio_en',3000]],true);
  const sets:string[]=[],vals:unknown[]=[r.id];
  const str=(k:string,max:number)=>{if(b[k]!==undefined){const v=String(b[k]??'').trim();if(v.length>max)throw new BadRequestException(`${k} too long`);vals.push(v);sets.push(`${k}=$${vals.length}`);}};
  str('education_fa',1000);str('education_en',1000);str('approaches_fa',1000);str('approaches_en',1000);str('languages',120);str('bio_fa',3000);str('bio_en',3000);
  if(b.intro_video_url!==undefined){const u=String(b.intro_video_url??'').trim();if(u&&!/^https:\/\/[^\s]{4,500}$/i.test(u))throw new BadRequestException('intro_video_url must be https');vals.push(u||null);sets.push(`intro_video_url=$${vals.length}`);}
  if(!sets.length)throw new BadRequestException('No fields to update');
  sets.push('updated_at=now()');
  await this.db.query(`UPDATE specialist_applications SET ${sets.join(',')} WHERE id=$1`,vals);
  return {ok:true};
 }
}
