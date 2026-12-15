import {autoFillObjectPairs,fillBilingualPair} from './auto-translate';
import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {BadRequestException,Body,ConflictException,Controller,ForbiddenException,Get,Header,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,Res,UploadedFile,UploadedFiles,UseGuards,UseInterceptors} from '@nestjs/common';import {FileInterceptor,FilesInterceptor} from '@nestjs/platform-express';import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';import type {Response} from 'express';import {randomUUID,createHash} from 'node:crypto';import {basename,resolve,sep} from 'node:path';import {mkdir,writeFile,readFile,unlink,chmod} from 'node:fs/promises';import {ManagerGuard} from './panels';
export class SpecialistOnboarding1795046400042 implements MigrationInterface{async up(q:QueryRunner){await q.query(`CREATE TABLE specialist_applications(id uuid PRIMARY KEY,full_name text NOT NULL,phone text NOT NULL,email text NOT NULL,specialty_fa text NOT NULL,specialty_en text NOT NULL,bio_fa text NOT NULL DEFAULT '',bio_en text NOT NULL DEFAULT '',license_number text NOT NULL,license_expires_at timestamptz,status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),review_note text,reviewed_by uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,reviewed_at timestamptz,approved_staff_id uuid REFERENCES staff_accounts(id) ON DELETE SET NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());CREATE INDEX specialist_applications_status_created ON specialist_applications(status,created_at DESC);CREATE TABLE specialist_application_documents(id uuid PRIMARY KEY,application_id uuid NOT NULL REFERENCES specialist_applications(id) ON DELETE CASCADE,doc_type text NOT NULL CHECK(doc_type IN ('resume','degree','specialty_cert','license')),original_name text NOT NULL,storage_key text NOT NULL UNIQUE,mime_type text NOT NULL,size_bytes bigint NOT NULL CHECK(size_bytes BETWEEN 1 AND 10485760),sha256_hex text NOT NULL CHECK(sha256_hex ~ '^[a-f0-9]{64}$'),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(application_id,doc_type));CREATE INDEX specialist_application_documents_application ON specialist_application_documents(application_id)`)}async down(q:QueryRunner){await q.query('DROP TABLE specialist_application_documents;DROP TABLE specialist_applications')}}
type UploadedDoc={fieldname:string;originalname:string;mimetype:string;buffer:Buffer};
const MAX_FILE=10*1024*1024,MAX_FILES=4,types=['resume','degree','specialty_cert','license'],required=['resume','degree','license'],safe=(v:any,name:string,max:number,req=true,multiline=false)=>{if(typeof v!=='string'||v.length>max||(req&&!v.trim())||(multiline?/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v):/[<>\u0000-\u001f]/.test(v)))throw new BadRequestException(`${name} is invalid`);return v.trim()};
const root=()=>resolve(process.env.PRIVATE_UPLOAD_DIR||(process.env.NODE_ENV==='test'?'/tmp/rahmani-private-uploads':'../private-uploads'));
function mime(data:Buffer){if(data.length>=5&&data.subarray(0,5).toString('ascii')==='%PDF-')return 'application/pdf';if(data.length>=3&&data[0]===0xff&&data[1]===0xd8&&data[2]===0xff)return 'image/jpeg';if(data.length>=8&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png';if(data.length>=12&&data.subarray(0,4).toString('ascii')==='RIFF'&&data.subarray(8,12).toString('ascii')==='WEBP')return 'image/webp';return null}
function photoMime(data:Buffer){if(data.length>=3&&data[0]===0xff&&data[1]===0xd8&&data[2]===0xff)return {m:'image/jpeg',ext:'jpg'};if(data.length>=8&&data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {m:'image/png',ext:'png'};if(data.length>=12&&data.subarray(0,4).toString('ascii')==='RIFF'&&data.subarray(8,12).toString('ascii')==='WEBP')return {m:'image/webp',ext:'webp'};return null}
function superOnly(req:any){if(req.staff?.role!=='super_admin')throw new ForbiddenException('super_admin required')}
@Controller('api/v1/specialists') export class SpecialistPublicController{constructor(@Inject(DataSource) private db:DataSource){}
 @Post('applications') @UseInterceptors(FilesInterceptor('files',MAX_FILES,{limits:{fileSize:MAX_FILE,files:MAX_FILES}})) async apply(@Body() b:any,@UploadedFiles() files:UploadedDoc[]=[]){if(!Array.isArray(files)||files.length<3||files.length>MAX_FILES)throw new BadRequestException('Upload resume, degree and license documents');let docTypes:any;try{docTypes=JSON.parse(b.doc_types)}catch{throw new BadRequestException('doc_types must be a JSON array matching file order')}if(!Array.isArray(docTypes)||docTypes.length!==files.length||docTypes.some((x:any)=>!types.includes(x))||new Set(docTypes).size!==docTypes.length)throw new BadRequestException('Each file must have one unique supported document type');const mapped=new Map<string,UploadedDoc>();files.forEach((f,i)=>mapped.set(docTypes[i],f));for(const type of required)if(!mapped.has(type))throw new BadRequestException(`Missing required document: ${type}`);
 const spPair=await fillBilingualPair(b.specialty_fa,b.specialty_en,200);if(!spPair.fa&&!spPair.en)throw new BadRequestException('specialty_fa or specialty_en is required');const bioPair=await fillBilingualPair(b.bio_fa,b.bio_en,4000);const fields={full_name:safe(b.full_name,'full_name',160),phone:safe(b.phone,'phone',32),email:safe(b.email,'email',254),specialty_fa:safe(spPair.fa,'specialty_fa',200),specialty_en:safe(spPair.en,'specialty_en',200),bio_fa:safe(bioPair.fa,'bio_fa',4000,false,true),bio_en:safe(bioPair.en,'bio_en',4000,false,true),license_number:safe(b.license_number,'license_number',120)};if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))throw new BadRequestException('email is invalid');let expires:any=null;if(b.license_expires_at){if(typeof b.license_expires_at!=='string'||Number.isNaN(Date.parse(b.license_expires_at)))throw new BadRequestException('license_expires_at is invalid');expires=new Date(b.license_expires_at).toISOString()}
 const id=randomUUID(),filesToSave:Array<{id:string;type:string;name:string;key:string;mime:string;data:Buffer;hash:string}>=[];for(const [type,f] of mapped){const data=f.buffer;if(!Buffer.isBuffer(data)||!data.length||data.length>MAX_FILE)throw new BadRequestException('File size must be between 1 byte and 10 MB');const detected=mime(data);if(!detected)throw new BadRequestException('Only PDF, JPEG, PNG or WebP files are allowed');const name=basename(String(f.originalname||'document')).replace(/[\r\n\u0000-\u001f]/g,'_').slice(0,240)||'document';filesToSave.push({id:randomUUID(),type,name,key:randomUUID(),mime:detected,data,hash:createHash('sha256').update(data).digest('hex')})}
 const dir=root(),written:string[]=[];try{await mkdir(dir,{recursive:true,mode:0o700});await chmod(dir,0o700);for(const f of filesToSave){const path=resolve(dir,f.key);if(path===dir||!path.startsWith(dir+sep))throw new BadRequestException('Invalid storage key');await writeFile(path,f.data,{flag:'wx',mode:0o600});written.push(path)}await this.db.transaction(async m=>{await m.query('INSERT INTO specialist_applications(id,full_name,phone,email,specialty_fa,specialty_en,bio_fa,bio_en,license_number,license_expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[id,fields.full_name,fields.phone,fields.email,fields.specialty_fa,fields.specialty_en,fields.bio_fa,fields.bio_en,fields.license_number,expires]);for(const f of filesToSave)await m.query('INSERT INTO specialist_application_documents(id,application_id,doc_type,original_name,storage_key,mime_type,size_bytes,sha256_hex) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[f.id,id,f.type,f.name,f.key,f.mime,f.data.length,f.hash])})}catch(e){await Promise.all(written.map(p=>unlink(p).catch(()=>{})));throw e}fireEmail(fields.email,'specialist_application_received',{
  subject:'دریافت درخواست همکاری متخصص — مؤسسه آرامش بادصبا',
  title:'درخواست همکاری شما با موفقیت ثبت شد',
  intro:`${fields.full_name} گرامی، درخواست همکاری و مدارک شما در سامانهٔ مؤسسه آرامش بادصبا ثبت گردید. پس از بررسی مدیریت، نتیجه از طریق ایمیل به اطلاع شما خواهد رسید.`,
  rows:[['نام و نام خانوادگی',fields.full_name],['تخصص',fields.specialty_fa],['شماره پروانه/عضویت',fields.license_number],['شناسه درخواست',id]]
 });
 fireEmail(ADMIN_EMAIL(),'specialist_application_admin',{
  subject:`درخواست همکاری متخصص جدید (${fields.full_name})`,
  title:'ثبت درخواست همکاری جدید در سایت',
  intro:'یک متخصص جدید فرم درخواست همکاری و مدارک خود را ارسال کرده است:',
  rows:[['نام',fields.full_name],['تخصص',fields.specialty_fa],['تلفن',fields.phone],['ایمیل',fields.email],['شماره پروانه',fields.license_number]],
  ctaUrl:PUB_ORIGIN()+'/reception/',
  ctaLabel:'بررسی مدارک در پنل مدیر ارشد'
 });
 return {id,status:'pending'};}
 @Get('public') @Header('Cache-Control','no-store') publicList(){return this.db.query("SELECT a.id,a.full_name,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,a.license_number,a.approved_staff_id,a.branch_id,(a.photo_storage_key IS NOT NULL) AS has_photo,a.faq_json,b.name_fa AS branch_name_fa,b.name_en AS branch_name_en FROM specialist_applications a LEFT JOIN branches b ON b.id=a.branch_id WHERE a.status='approved' ORDER BY a.full_name,a.id")}
 @Get('public/:id/photo') @Header('Cache-Control','public, max-age=300') async publicPhoto(@Param('id',ParseUUIDPipe) id:string,@Res() res:Response){
  const [r]=await this.db.query("SELECT photo_storage_key,photo_mime FROM specialist_applications WHERE status='approved' AND (id=$1 OR approved_staff_id=$1) AND photo_storage_key IS NOT NULL LIMIT 1",[id]);
  if(!r)throw new NotFoundException();
  const dir=root(), full=resolve(dir,r.photo_storage_key);
  if(!full.startsWith(dir+sep))throw new NotFoundException();
  let data:Buffer;try{data=await readFile(full);}catch{throw new NotFoundException();}
  res.setHeader('Content-Type',r.photo_mime||'image/jpeg');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(data);
 }
 @Get('public/:id') @Header('Cache-Control','no-store') async publicOne(@Param('id',ParseUUIDPipe) id:string){const [r]=await this.db.query("SELECT a.id,a.full_name,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,a.license_number,a.approved_staff_id,a.branch_id,(a.photo_storage_key IS NOT NULL) AS has_photo,a.faq_json,b.name_fa AS branch_name_fa,b.name_en AS branch_name_en FROM specialist_applications a LEFT JOIN branches b ON b.id=a.branch_id WHERE a.status='approved' AND (a.id=$1 OR a.approved_staff_id=$1) LIMIT 1",[id]);if(!r)throw new NotFoundException();return r;}
}
@Controller('api/v1/manager/specialist-applications') @UseGuards(ManagerGuard) export class SpecialistApplicationsManagerController{constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store') async list(@Query('status') status?:string){if(status&&!['pending','approved','rejected'].includes(status))throw new BadRequestException('status invalid');const rows=await this.db.query(`SELECT a.id,a.full_name,a.phone,a.email,a.specialty_fa,a.specialty_en,a.bio_fa,a.bio_en,a.education_fa,a.education_en,a.approaches_fa,a.approaches_en,a.languages,a.intro_video_url,(a.photo_storage_key IS NOT NULL) AS has_photo,a.faq_json,a.license_number,a.license_expires_at,a.status,a.review_note,a.reviewed_by,a.reviewed_at,a.approved_staff_id,a.created_at,a.updated_at,COALESCE(json_agg(json_build_object('id',d.id,'doc_type',d.doc_type,'original_name',d.original_name,'mime_type',d.mime_type,'size_bytes',d.size_bytes,'sha256_hex',d.sha256_hex,'created_at',d.created_at)) FILTER(WHERE d.id IS NOT NULL),'[]'::json) AS documents FROM specialist_applications a LEFT JOIN specialist_application_documents d ON d.application_id=a.id WHERE ($1::text IS NULL OR a.status=$1) GROUP BY a.id ORDER BY a.created_at DESC`,[status??null]);return rows}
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
}
