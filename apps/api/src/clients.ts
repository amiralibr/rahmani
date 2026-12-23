import {meetingRoom} from './meeting';
import {exam,ExamAnswers} from './exams';
import {academyInstallmentCheckout,tuitionCheckout} from './tuition';
import {enrol,myCourses} from './cohorts';
import {savedCourses,updateLibrary} from './academy-library';
import {cancellationResults,requestCancellation} from './cancellation';
import {recentMoves} from './client-notices';
import {checkout,paymentEnabled,reconcile} from './payments';
import {branchInfo} from './branches';
import {issueQuote,recentQuotes} from './quotes';
import {BadRequestException,Body,CanActivate,ConflictException,Controller,Delete,ExecutionContext,ForbiddenException,Get,Header,Headers,Inject,Injectable,NotFoundException,OnModuleInit,Param,ParseUUIDPipe,Post,Res,ServiceUnavailableException,UnauthorizedException,UseGuards} from '@nestjs/common';
import {IsEmail,IsIn,IsOptional,IsString,Length,Matches} from 'class-validator';
import {randomBytes,randomInt,randomUUID,timingSafeEqual} from 'node:crypto';
import type {Response} from 'express';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {derive,digest} from './staff';
import {EnvNotificationProvider} from './notifications';
import {ACTIVE_CONSENT_POLICY,assertClientConsent,currentConsent,validateConsentSubmission} from './client-consent';

export class Clients1795046400007 implements MigrationInterface {
 async up(q:QueryRunner){await q.query('CREATE TABLE client_accounts(id uuid PRIMARY KEY,username text UNIQUE NOT NULL,salt text NOT NULL,verifier bytea NOT NULL)');await q.query('CREATE TABLE client_sessions(token_hash text PRIMARY KEY,client_id uuid NOT NULL REFERENCES client_accounts(id) ON DELETE CASCADE,expires_at timestamptz NOT NULL)');await q.query('ALTER TABLE appointment_slots ADD COLUMN held_by uuid REFERENCES client_accounts(id)');await q.query('CREATE INDEX client_slots ON appointment_slots(held_by) WHERE held_by IS NOT NULL');}
 async down(q:QueryRunner){await q.query('ALTER TABLE appointment_slots DROP COLUMN held_by');await q.query('DROP TABLE client_sessions,client_accounts');}
}
class Credentials { @IsString() @Length(3,254) username!:string; @IsString() @Length(8,128) password!:string; }
class EmailLoginVerifyInput { @IsEmail() @Length(5,254) email!:string; @Matches(/^[0-9]{6}$/) code!:string; }
class EmailRecoveryResetInput { @IsEmail() @Length(5,254) email!:string; @Matches(/^[0-9]{6}$/) code!:string; @IsString() @Length(8,128) new_password!:string; }
class RegisterOtpInput { @Matches(/^[a-z0-9._-]{3,48}$/) username!:string; @IsString() @Length(2,120) full_name!:string; @IsOptional() @IsIn(['sms','email','both']) verify_via?:'sms'|'email'|'both'; @IsOptional() @IsString() @Length(0,24) phone?:string; @IsOptional() @IsString() @Length(0,254) email?:string; }
class RegisterInput { @Matches(/^[a-z0-9._-]{3,48}$/) username!:string; @IsString() @Length(2,120) full_name!:string; @IsString() @Length(8,128) password!:string; @IsOptional() @IsIn(['sms','email','both']) verify_via?:'sms'|'email'|'both'; @IsOptional() @IsString() @Length(0,24) phone?:string; @IsOptional() @IsString() @Length(0,254) email?:string; @IsOptional() @IsString() @Length(0,6) code?:string; @IsOptional() @IsString() @Length(0,6) email_code?:string; }
class EmailOtpInput { @IsEmail() @Length(5,254) email!:string; }
class EmailVerifyInput { @IsEmail() @Length(5,254) email!:string; @Matches(/^[0-9]{6}$/) code!:string; }
class ProfileUpdate { @IsString() @Length(2,120) full_name!:string; }
class RecoveryInput extends Credentials { @Matches(/^[a-f0-9]{40}$/) code!:string; }
class PasswordCheck { @IsString() @Length(8,128) password!:string; }
class LinkHold { @Matches(/^[a-f0-9]{64}$/) token!:string; }
class PhoneInput { @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; @IsString() @Length(8,128) password!:string; }
class OtpRequest { @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; }
class OtpLogin extends OtpRequest { @IsString() @Length(3,254) username!:string; @IsString() @Length(8,128) password!:string; @Matches(/^[0-9]{6}$/) code!:string; }
class OtpReset extends OtpRequest { @Matches(/^[0-9]{6}$/) code!:string; @IsString() @Length(8,128) new_password!:string; }
const cookieName='rahmani_client',cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/api/v1'};
function sessionHash(cookie=''){const raw=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);return raw&&/^[a-f0-9]{64}$/.test(raw)?digest(raw):''}
@Injectable() export class ClientOriginGuard implements CanActivate {
 canActivate(ctx:ExecutionContext){const req=ctx.switchToHttp().getRequest();if(req.method!=='GET'&&req.headers['x-rahmani-client']!=='1')throw new ForbiddenException();return true;}
}
@Controller('api/v1/client') @UseGuards(ClientOriginGuard) export class ClientController implements OnModuleInit {
 constructor(@Inject(DataSource) private db:DataSource,@Inject(EnvNotificationProvider) private notifications:EnvNotificationProvider){}
 async onModuleInit(){
  await this.db.query('ALTER TABLE client_accounts ADD COLUMN IF NOT EXISTS full_name text').catch(()=>{});
  await this.db.query('ALTER TABLE client_accounts ADD COLUMN IF NOT EXISTS email text').catch(()=>{});
  await this.db.query('ALTER TABLE client_accounts ADD COLUMN IF NOT EXISTS email_verified_at timestamptz').catch(()=>{});
  await this.db.query('CREATE UNIQUE INDEX IF NOT EXISTS client_accounts_email_lower_uidx ON client_accounts (lower(email)) WHERE email IS NOT NULL').catch(()=>{});
  await this.db.query(`CREATE TABLE IF NOT EXISTS client_email_challenges(id uuid PRIMARY KEY,email text NOT NULL,purpose text NOT NULL DEFAULT 'register',client_id uuid REFERENCES client_accounts(id) ON DELETE CASCADE,code_hash text NOT NULL,attempts integer NOT NULL DEFAULT 0,expires_at timestamptz NOT NULL,consumed_at timestamptz,created_at timestamptz NOT NULL DEFAULT now())`).catch(()=>{});
  await this.db.query('CREATE INDEX IF NOT EXISTS client_email_challenges_lookup ON client_email_challenges (lower(email),purpose,created_at DESC)').catch(()=>{});
 }
 private async account(cookie:string){const [a]=await this.db.query('SELECT a.id,a.username,a.full_name,a.phone_e164,a.email,a.email_verified_at FROM client_accounts a JOIN client_sessions s ON s.client_id=a.id WHERE s.token_hash=$1 AND s.expires_at>now()',[sessionHash(cookie)]);if(!a)throw new UnauthorizedException();return a;}
 private async consumeOtp(phone:string,code:string){
  const [challenge]=await this.db.query("SELECT id,code_hash,attempts FROM client_otp_challenges WHERE phone_e164=$1 AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1",[phone]);
  if(!challenge)throw new UnauthorizedException('OTP_INVALID');
  const valid=timingSafeEqual(Buffer.from(challenge.code_hash,'hex'),Buffer.from(digest(code),'hex'));
  if(!valid){
   await this.db.query("UPDATE client_otp_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[challenge.id]);
   throw new UnauthorizedException('OTP_INVALID');
  }
  const done=await this.db.query('UPDATE client_otp_challenges SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL RETURNING id',[challenge.id]);
  if(!done.length)throw new UnauthorizedException('OTP_INVALID');
  return true;
 }
 private async consumeEmailOtp(email:string,code:string,purpose:'register'|'link'|'login'|'recovery',clientId?:string){
  const norm=email.trim().toLowerCase();
  const [ch]=await this.db.query("SELECT id,code_hash,attempts FROM client_email_challenges WHERE lower(email)=$1 AND purpose=$2 AND ($3::uuid IS NULL OR client_id=$3) AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1",[norm,purpose,clientId??null]);
  if(!ch)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  const valid=timingSafeEqual(Buffer.from(ch.code_hash,'hex'),Buffer.from(digest(code),'hex'));
  if(!valid){
   await this.db.query("UPDATE client_email_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[ch.id]);
   throw new UnauthorizedException('EMAIL_OTP_INVALID');
  }
  const done=await this.db.query('UPDATE client_email_challenges SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL RETURNING id',[ch.id]);
  if(!done.length)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  return true;
 }
 private async verifyAndConsumeRegisterOtps(phone:string,smsCode:string,email:string,emailCode:string){
  const normEmail=email.trim().toLowerCase();
  const [smsCh]=await this.db.query("SELECT id,code_hash,attempts FROM client_otp_challenges WHERE phone_e164=$1 AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1",[phone]);
  if(!smsCh)throw new UnauthorizedException('OTP_INVALID');
  const smsValid=timingSafeEqual(Buffer.from(smsCh.code_hash,'hex'),Buffer.from(digest(smsCode),'hex'));
  if(!smsValid){
   await this.db.query("UPDATE client_otp_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[smsCh.id]);
   throw new UnauthorizedException('OTP_INVALID');
  }
  const [emailCh]=await this.db.query("SELECT id,code_hash,attempts FROM client_email_challenges WHERE lower(email)=$1 AND purpose='register' AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1",[normEmail]);
  if(!emailCh)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  const emailValid=timingSafeEqual(Buffer.from(emailCh.code_hash,'hex'),Buffer.from(digest(emailCode),'hex'));
  if(!emailValid){
   await this.db.query("UPDATE client_email_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[emailCh.id]);
   throw new UnauthorizedException('EMAIL_OTP_INVALID');
  }
  await this.db.transaction(async m=>{
   const a=await m.query('UPDATE client_otp_challenges SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL RETURNING id',[smsCh.id]);
   if(!a.length)throw new UnauthorizedException('OTP_INVALID');
   const b=await m.query('UPDATE client_email_challenges SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL RETURNING id',[emailCh.id]);
   if(!b.length)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  });
 }
 private async session(id:string,res:Response,verifier:Buffer){const token=randomBytes(32).toString('hex');await this.db.query('DELETE FROM client_sessions WHERE expires_at<=now()');await this.db.transaction(async m=>{const rows=await m.query('SELECT id FROM client_accounts WHERE id=$1 AND verifier=$2 FOR SHARE',[id,verifier]);if(!rows.length)throw new UnauthorizedException();await m.query("INSERT INTO client_sessions VALUES($1,$2,now()+interval '1 hour')",[digest(token),id])});res.cookie(cookieName,token,{...cookieOptions,maxAge:3600000});return {ok:true};}
 @Post('register/otp') @Header('Cache-Control','no-store') async registerOtp(@Body() body:RegisterOtpInput){
  const username=body.username.trim().toLowerCase(), fullName=body.full_name.trim();
  const phone=(body.phone||'').trim(), email=(body.email||'').trim().toLowerCase();
  const via=body.verify_via||(phone?'sms':'email');
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  if((via==='sms'||via==='both')&&!/^\+[1-9][0-9]{7,14}$/.test(phone))throw new BadRequestException('INVALID_PHONE');
  if((via==='email'||via==='both')&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))throw new BadRequestException('INVALID_EMAIL');
  if(phone&&!/^\+[1-9][0-9]{7,14}$/.test(phone))throw new BadRequestException('INVALID_PHONE');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))throw new BadRequestException('INVALID_EMAIL');
  const [u]=await this.db.query('SELECT id FROM client_accounts WHERE username=$1',[username]);
  if(u)throw new ConflictException('USERNAME_TAKEN');
  if(phone){const [p]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[phone]);if(p)throw new ConflictException('PHONE_TAKEN');}
  if(email){const [em]=await this.db.query('SELECT id FROM client_accounts WHERE lower(email)=$1',[email]);if(em)throw new ConflictException('EMAIL_TAKEN');}
  let smsId:string|null=null, emailId:string|null=null;
  if(via==='sms'||via==='both'){
   const [rate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_otp_challenges WHERE phone_e164=$1 AND created_at>now()-interval '15 minutes'",[phone]);
   if(rate.n>=5)throw new BadRequestException('OTP_RATE_LIMIT');
   if(rate.last_at&&Date.now()-new Date(rate.last_at).getTime()<45000)throw new BadRequestException('OTP_COOLDOWN');
   const smsCode=String(randomInt(0,1_000_000)).padStart(6,'0'); smsId=randomUUID();
   await this.db.query("INSERT INTO client_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '10 minutes')",[smsId,phone,digest(smsCode)]);
   try{
    await this.notifications.sendSms({to:phone,template:'client_login_otp',data:{code:smsCode}});
   }catch{
    await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[smsId]);
    throw new ServiceUnavailableException('SMS_SEND_FAILED');
   }
  }
  if(via==='email'||via==='both'){
   const [erate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_email_challenges WHERE lower(email)=$1 AND created_at>now()-interval '15 minutes'",[email]);
   if(erate.n>=5){if(smsId)await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[smsId]);throw new BadRequestException('OTP_RATE_LIMIT');}
   if(erate.last_at&&Date.now()-new Date(erate.last_at).getTime()<45000){if(smsId)await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[smsId]);throw new BadRequestException('OTP_COOLDOWN');}
   const emailCode=String(randomInt(0,1_000_000)).padStart(6,'0'); emailId=randomUUID();
   await this.db.query("INSERT INTO client_email_challenges(id,email,purpose,code_hash,expires_at) VALUES($1,$2,'register',$3,now()+interval '10 minutes')",[emailId,email,digest(emailCode)]);
   try{
    await this.notifications.sendEmail({
     to:email,
     template:'client_register_email_otp',
     data:{
      subject:'کد تأیید ایمیل ثبت‌نام — مؤسسه آرامش بادصبا',
      title:'تأیید نشانی ایمیل برای ساخت حساب کاربری',
      intro:`${fullName} عزیز، برای تکمیل ثبت‌نام در سامانهٔ مؤسسه آرامش بادصبا، کد ۶ رقمی زیر را وارد کنید:`,
      code:emailCode,
      rows:[['نام کاربری','@'+username],['نشانی ایمیل',email]],
      note:'این کد تا ۱۰ دقیقه معتبر است. اگر شما درخواست ثبت‌نام نداده‌اید، این پیام را نادیده بگیرید.'
     }
    });
   }catch{
    if(smsId)await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[smsId]);
    await this.db.query('DELETE FROM client_email_challenges WHERE id=$1',[emailId]);
    throw new ServiceUnavailableException('EMAIL_SEND_FAILED');
   }
  }
  return {ok:true,verify_via:via,expires_in:600};
 }
 @Post('register') @Header('Cache-Control','no-store') async register(@Body() body:RegisterInput,@Res({passthrough:true}) res:Response){
  const username=body.username.trim().toLowerCase(), fullName=body.full_name.trim();
  const phone=(body.phone||'').trim(), email=(body.email||'').trim().toLowerCase();
  const via=body.verify_via||(body.code&&body.email_code?'both':body.email_code?'email':'sms');
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  if((via==='sms'||via==='both')&&(!/^\+[1-9][0-9]{7,14}$/.test(phone)||!/^[0-9]{6}$/.test(body.code||'')))throw new BadRequestException('OTP_INVALID');
  if((via==='email'||via==='both')&&(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)||!/^[0-9]{6}$/.test(body.email_code||'')))throw new BadRequestException('EMAIL_OTP_INVALID');
  if(phone&&!/^\+[1-9][0-9]{7,14}$/.test(phone))throw new BadRequestException('INVALID_PHONE');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))throw new BadRequestException('INVALID_EMAIL');
  const [u]=await this.db.query('SELECT id FROM client_accounts WHERE username=$1',[username]);
  if(u)throw new ConflictException('USERNAME_TAKEN');
  if(phone){const [p]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[phone]);if(p)throw new ConflictException('PHONE_TAKEN');}
  if(email){const [em]=await this.db.query('SELECT id FROM client_accounts WHERE lower(email)=$1',[email]);if(em)throw new ConflictException('EMAIL_TAKEN');}
  if(via==='both'){
   await this.verifyAndConsumeRegisterOtps(phone,body.code!,email,body.email_code!);
  }else if(via==='sms'){
   await this.consumeOtp(phone,body.code!);
  }else{
   await this.consumeEmailOtp(email,body.email_code!,'register');
  }
  const salt=randomBytes(16).toString('hex'),id=randomUUID(),verifier=await derive(body.password,salt,64) as Buffer;
  const emailVerifiedAt=(via==='email'||via==='both')?new Date().toISOString():null;
  let rows:any[];
  try{
   rows=await this.db.query('INSERT INTO client_accounts(id,username,full_name,phone_e164,email,email_verified_at,salt,verifier) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING id',[id,username,fullName,phone||null,email||null,emailVerifiedAt,salt,verifier]);
  }catch{
   throw new ConflictException('ACCOUNT_CONFLICT');
  }
  if(!rows.length)throw new ConflictException('ACCOUNT_CONFLICT');
  if(email){
   const pub=(process.env.PUBLIC_ORIGIN||'https://saba-aramesh.ir').replace(/\/+$/,'');
   void this.notifications.sendEmail({
    to:email,
    template:'client_welcome',
    data:{
     subject:'خوش آمدید به مؤسسه آرامش بادصبا',
     title:'حساب کاربری شما با موفقیت ساخته شد',
     intro:`${fullName} عزیز، ثبت‌نام شما در سامانهٔ مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا با موفقیت تکمیل شد.`,
     rows:[['نام و نام خانوادگی',fullName],['نام کاربری','@'+username],...(email?[['ایمیل',email]]:[]),...(phone?[['شماره موبایل',phone]]:[])],
     ctaUrl:pub+'/account/',
     ctaLabel:'ورود به پنل کاربری',
     note:'از این پس می‌توانید نوبت‌ها، وبینارها، آزمون‌ها و رسیدهای پرداخت خود را در پنل کاربری پیگیری کنید.'
    }
   }).catch(()=>{});
  }
  return this.session(id,res,verifier);
 }
 @Post('email/otp') @Header('Cache-Control','no-store') async requestEmailOtp(@Headers('cookie') cookie:string,@Body() body:EmailOtpInput){
  const a=await this.account(cookie), email=body.email.trim().toLowerCase();
  const [exists]=await this.db.query('SELECT id FROM client_accounts WHERE lower(email)=$1 AND id<>$2',[email,a.id]);
  if(exists)throw new ConflictException('EMAIL_TAKEN');
  const [erate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_email_challenges WHERE lower(email)=$1 AND created_at>now()-interval '15 minutes'",[email]);
  if(erate.n>=5)throw new BadRequestException('OTP_RATE_LIMIT');
  if(erate.last_at&&Date.now()-new Date(erate.last_at).getTime()<45000)throw new BadRequestException('OTP_COOLDOWN');
  const code=String(randomInt(0,1_000_000)).padStart(6,'0'), id=randomUUID();
  await this.db.query("INSERT INTO client_email_challenges(id,email,purpose,client_id,code_hash,expires_at) VALUES($1,$2,'link',$3,$4,now()+interval '10 minutes')",[id,email,a.id,digest(code)]);
  try{
   await this.notifications.sendEmail({
    to:email,
    template:'client_email_verify',
    data:{
     subject:'کد تأیید ایمیل حساب کاربری — آرامش بادصبا',
     title:'تأیید نشانی ایمیل در پنل مراجع',
     intro:`${a.full_name||a.username} عزیز، برای ثبت و تأیید این ایمیل روی حساب کاربری خود، کد ۶ رقمی زیر را وارد کنید:`,
     code,
     rows:[['نام کاربری','@'+a.username],['نشانی ایمیل',email]],
     note:'این کد تا ۱۰ دقیقه معتبر است.'
    }
   });
  }catch{
   await this.db.query('DELETE FROM client_email_challenges WHERE id=$1',[id]);
   throw new ServiceUnavailableException('EMAIL_SEND_FAILED');
  }
  return {ok:true,expires_in:600};
 }
 @Post('email/verify') @Header('Cache-Control','no-store') async verifyEmail(@Headers('cookie') cookie:string,@Body() body:EmailVerifyInput){
  const a=await this.account(cookie), email=body.email.trim().toLowerCase();
  const [exists]=await this.db.query('SELECT id FROM client_accounts WHERE lower(email)=$1 AND id<>$2',[email,a.id]);
  if(exists)throw new ConflictException('EMAIL_TAKEN');
  await this.consumeEmailOtp(email,body.code,'link',a.id);
  await this.db.query('UPDATE client_accounts SET email=$1,email_verified_at=now() WHERE id=$2',[email,a.id]);
  return {ok:true,email,email_verified:true};
 }
 @Post('profile') @Header('Cache-Control','no-store') async updateProfile(@Headers('cookie') cookie:string,@Body() body:ProfileUpdate){
  const a=await this.account(cookie), fullName=body.full_name.trim();
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  await this.db.query('UPDATE client_accounts SET full_name=$1 WHERE id=$2',[fullName,a.id]);
  return {ok:true,full_name:fullName};
 }
 @Post('login') async login(@Body() body:Credentials,@Res({passthrough:true}) res:Response){
  const idf=body.username.trim().toLowerCase(), isEmail=idf.includes('@');
  if(isEmail){if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(idf))throw new UnauthorizedException();}
  else if(!/^[a-z0-9._-]{3,48}$/.test(idf))throw new UnauthorizedException();
  const [a]=await this.db.query(isEmail?'SELECT * FROM client_accounts WHERE lower(email)=$1':'SELECT * FROM client_accounts WHERE username=$1',[idf]);
  const calculated=await derive(body.password,a?.salt??'00000000000000000000000000000000',64) as Buffer;
  if(!timingSafeEqual(calculated,a?.verifier??Buffer.alloc(64))||!a)throw new UnauthorizedException();
  return this.session(a.id,res,a.verifier);
 }
 @Post('email/login/request') @Header('Cache-Control','no-store') async requestEmailLoginOtp(@Body() body:EmailOtpInput){
  const email=body.email.trim().toLowerCase();
  const [a]=await this.db.query('SELECT id,username,full_name FROM client_accounts WHERE lower(email)=$1',[email]);
  if(a){
   const [erate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_email_challenges WHERE lower(email)=$1 AND created_at>now()-interval '15 minutes'",[email]);
   if(erate.n<5&&(!erate.last_at||Date.now()-new Date(erate.last_at).getTime()>=45000)){
    const code=String(randomInt(0,1_000_000)).padStart(6,'0'), id=randomUUID();
    await this.db.query("INSERT INTO client_email_challenges(id,email,purpose,client_id,code_hash,expires_at) VALUES($1,$2,'login',$3,$4,now()+interval '10 minutes')",[id,email,a.id,digest(code)]);
    try{
     await this.notifications.sendEmail({
      to:email,
      template:'client_email_login_otp',
      data:{
       subject:'کد یک‌بارمصرف ورود به حساب — مؤسسه آرامش بادصبا',
       title:'ورود سریع به پنل کاربری با ایمیل',
       intro:`${a.full_name||a.username} عزیز، برای ورود به حساب کاربری خود در مؤسسه آرامش بادصبا کد ۶ رقمی زیر را وارد کنید:`,
       code,
       rows:[['نام کاربری','@'+a.username],['نشانی ایمیل',email]],
       note:'این کد تا ۱۰ دقیقه معتبر است. اگر شما درخواست ورود نداده‌اید، این پیام را نادیده بگیرید.'
      }
     });
    }catch{
     await this.db.query('DELETE FROM client_email_challenges WHERE id=$1',[id]);
     throw new ServiceUnavailableException('EMAIL_SEND_FAILED');
    }
   }
  }
  return {ok:true,expires_in:600};
 }
 @Post('email/login/verify') @Header('Cache-Control','no-store') async verifyEmailLoginOtp(@Body() body:EmailLoginVerifyInput,@Res({passthrough:true}) res:Response){
  const email=body.email.trim().toLowerCase();
  const [a]=await this.db.query('SELECT id,verifier FROM client_accounts WHERE lower(email)=$1',[email]);
  if(!a)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  await this.consumeEmailOtp(email,body.code,'login',a.id);
  await this.db.query('UPDATE client_accounts SET email_verified_at=COALESCE(email_verified_at,now()) WHERE id=$1',[a.id]).catch(()=>{});
  return this.session(a.id,res,a.verifier);
 }
 @Post('email/recovery/request') @Header('Cache-Control','no-store') async requestEmailRecoveryOtp(@Body() body:EmailOtpInput){
  const email=body.email.trim().toLowerCase();
  const [a]=await this.db.query('SELECT id,username,full_name FROM client_accounts WHERE lower(email)=$1',[email]);
  if(a){
   const [erate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_email_challenges WHERE lower(email)=$1 AND created_at>now()-interval '15 minutes'",[email]);
   if(erate.n<5&&(!erate.last_at||Date.now()-new Date(erate.last_at).getTime()>=45000)){
    const code=String(randomInt(0,1_000_000)).padStart(6,'0'), id=randomUUID();
    await this.db.query("INSERT INTO client_email_challenges(id,email,purpose,client_id,code_hash,expires_at) VALUES($1,$2,'recovery',$3,$4,now()+interval '10 minutes')",[id,email,a.id,digest(code)]);
    try{
     await this.notifications.sendEmail({
      to:email,
      template:'client_email_recovery_otp',
      data:{
       subject:'کد بازیابی گذرواژه — مؤسسه آرامش بادصبا',
       title:'درخواست تغییر گذرواژه حساب کاربری',
       intro:`${a.full_name||a.username} عزیز، برای تنظیم گذرواژهٔ جدید در سامانهٔ مؤسسه آرامش بادصبا کد ۶ رقمی زیر را وارد کنید:`,
       code,
       rows:[['نام کاربری','@'+a.username],['نشانی ایمیل',email]],
       note:'این کد تا ۱۰ دقیقه معتبر است و پس از تغییر گذرواژه، نشست‌های قبلی شما بسته خواهند شد.'
      }
     });
    }catch{
     await this.db.query('DELETE FROM client_email_challenges WHERE id=$1',[id]);
     throw new ServiceUnavailableException('EMAIL_SEND_FAILED');
    }
   }
  }
  return {ok:true,expires_in:600};
 }
 @Post('email/recovery/reset') @Header('Cache-Control','no-store') async resetEmailRecoveryOtp(@Body() body:EmailRecoveryResetInput){
  const email=body.email.trim().toLowerCase();
  const [a]=await this.db.query('SELECT id FROM client_accounts WHERE lower(email)=$1',[email]);
  if(!a)throw new UnauthorizedException('EMAIL_OTP_INVALID');
  await this.consumeEmailOtp(email,body.code,'recovery',a.id);
  const salt=randomBytes(16).toString('hex'), verifier=await derive(body.new_password,salt,64) as Buffer;
  await this.db.query('UPDATE client_accounts SET salt=$1,verifier=$2,email_verified_at=COALESCE(email_verified_at,now()) WHERE id=$3',[salt,verifier,a.id]);
  await this.db.query('DELETE FROM client_sessions WHERE client_id=$1',[a.id]);
  return {ok:true};
 }
 @Post('phone') @Header('Cache-Control','no-store') async linkPhone(@Headers('cookie') cookie:string,@Body() body:PhoneInput){const a=await this.account(cookie);const [row]=await this.db.query('SELECT salt,verifier FROM client_accounts WHERE id=$1',[a.id]);const check=await derive(body.password,row.salt,64) as Buffer;if(!timingSafeEqual(check,row.verifier))throw new ForbiddenException();try{const changed=await this.db.query('UPDATE client_accounts SET phone_e164=$1 WHERE id=$2 RETURNING id',[body.phone,a.id]);if(!changed.length)throw new ConflictException('PHONE_TAKEN');}catch{throw new ConflictException('PHONE_TAKEN');}return {ok:true};}
 @Post('otp/request') @Header('Cache-Control','no-store') async requestOtp(@Body() body:OtpRequest){
  const [account]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);
  if(account){const [rate]=await this.db.query("SELECT count(*)::int AS n FROM client_otp_challenges WHERE phone_e164=$1 AND created_at>now()-interval '15 minutes'",[body.phone]);if(rate.n<5){const code=String(randomInt(0,1_000_000)).padStart(6,'0'),id=randomUUID();await this.db.query("INSERT INTO client_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '5 minutes')",[id,body.phone,digest(code)]);try{await this.notifications.sendSms({to:body.phone,template:'client_login_otp',data:{code}})}catch{await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[id]);}}
  }return {ok:true};
 }
 @Post('login/otp') @Header('Cache-Control','no-store') async loginOtp(@Body() body:OtpLogin,@Res({passthrough:true}) res:Response){const [a]=await this.db.query('SELECT * FROM client_accounts WHERE (username=$1 OR lower(email)=$1) AND phone_e164=$2',[body.username.trim().toLowerCase(),body.phone]);const calculated=await derive(body.password,a?.salt??'00000000000000000000000000000000',64) as Buffer;if(!a||!timingSafeEqual(calculated,a.verifier))throw new UnauthorizedException();await this.consumeOtp(body.phone,body.code);return this.session(a.id,res,a.verifier);}
 @Post('recovery/otp') @Header('Cache-Control','no-store') async recoveryOtp(@Body() body:OtpReset){const [a]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);if(!a)throw new UnauthorizedException();const salt=randomBytes(16).toString('hex'),verifier=await derive(body.new_password,salt,64);await this.consumeOtp(body.phone,body.code);await this.db.query('UPDATE client_accounts SET salt=$1,verifier=$2 WHERE id=$3',[salt,verifier,a.id]);await this.db.query('DELETE FROM client_sessions WHERE client_id=$1',[a.id]);return {ok:true};}
 @Post('recovery/code') @Header('Cache-Control','no-store') async issueCode(@Headers('cookie') cookie:string,@Body() body:PasswordCheck){
   const a=await this.account(cookie);const [row]=await this.db.query('SELECT salt,verifier FROM client_accounts WHERE id=$1',[a.id]);
   const check=await derive(body.password,row.salt,64) as Buffer;if(!timingSafeEqual(check,row.verifier))throw new ForbiddenException();
   const code=randomBytes(20).toString('hex');const updated=await this.db.query('WITH u AS (UPDATE client_accounts SET recovery_hash=$1 WHERE id=$2 AND verifier=$3 RETURNING id) SELECT id FROM u',[digest(code),a.id,check]);if(!updated.length)throw new UnauthorizedException();return {code};
 }
 @Post('recovery/reset') @Header('Cache-Control','no-store') async recover(@Body() body:RecoveryInput){
   const salt=randomBytes(16).toString('hex'),verifier=await derive(body.password,salt,64);
   await this.db.transaction(async m=>{const rows=await m.query('WITH u AS (UPDATE client_accounts SET salt=$1,verifier=$2,recovery_hash=NULL WHERE (username=$3 OR lower(email)=$3) AND recovery_hash=$4 RETURNING id) SELECT id FROM u',[salt,verifier,body.username.trim().toLowerCase(),digest(body.code)]);if(!rows.length)throw new UnauthorizedException();await m.query('DELETE FROM client_sessions WHERE client_id=$1',[rows[0].id]);});return {ok:true};
 }
 @Post('logout') async logout(@Headers('cookie') cookie:string,@Res({passthrough:true}) res:Response){await this.db.query('DELETE FROM client_sessions WHERE token_hash=$1',[sessionHash(cookie)]);res.clearCookie(cookieName,cookieOptions);return {ok:true};}
 @Get('consent') @Header('Cache-Control','no-store') async getConsent(@Headers('cookie') cookie:string){const a=await this.account(cookie);return currentConsent(this.db,a.id)}
 @Post('consent') @Header('Cache-Control','no-store') async saveConsent(@Headers('cookie') cookie:string,@Body() body:any){const a=await this.account(cookie),v=validateConsentSubmission(body);if(v.client_birth_date){const todayTehran=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());if(String(v.client_birth_date).slice(0,10)>todayTehran)throw new BadRequestException('Birth date cannot be in the future');}await this.db.query('INSERT INTO client_consents(id,client_id,policy_version,terms_accepted_at,privacy_accepted_at,is_minor,client_birth_date,guardian_full_name,guardian_relation,guardian_phone,guardian_consent_accepted_at) VALUES(gen_random_uuid(),$1,$2,now(),now(),$3,$4,$5,$6,$7,CASE WHEN $3 THEN now() ELSE NULL END)',[a.id,ACTIVE_CONSENT_POLICY,v.is_minor,v.client_birth_date,v.guardian_full_name,v.guardian_relation,v.guardian_phone]);return currentConsent(this.db,a.id)}
 @Get('academy/:id/exam') @Header('Cache-Control','no-store') async questions(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return exam(this.db,id,(await this.account(cookie)).id)}
 @Post('academy/:id/exam') async grade(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string,@Body() body:ExamAnswers){return exam(this.db,id,(await this.account(cookie)).id,body.answers)}
 @Post('academy/:id/checkout') async tuition(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return tuitionCheckout(this.db,id,(await this.account(cookie)).id)}
 @Post('academy/:id/installment-checkout') async tuitionInstallment(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string,@Body() body:any){return academyInstallmentCheckout(this.db,id,(await this.account(cookie)).id,body?.installments_count)}
 @Post('academy/:id/enrol') async joinCourse(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return enrol(this.db,id,(await this.account(cookie)).id)}
 @Get('library') @Header('Cache-Control','no-store') async library(@Headers('cookie') cookie:string){return savedCourses(this.db,(await this.account(cookie)).id)}
 @Post('library/:course') async save(@Headers('cookie') cookie:string,@Param('course') course:string){return updateLibrary(this.db,(await this.account(cookie)).id,course,true)}
 @Delete('library/:course') async unsave(@Headers('cookie') cookie:string,@Param('course') course:string){return updateLibrary(this.db,(await this.account(cookie)).id,course,false)}
 @Get() @Header('Cache-Control','no-store') async dashboard(@Headers('cookie') cookie:string){
  const a=await this.account(cookie);
  const spSub=`COALESCE((SELECT sp.full_name FROM specialist_applications sp WHERE sp.status='approved' AND sp.approved_staff_id=appointment_slots.specialist_id ORDER BY sp.updated_at DESC LIMIT 1),(SELECT sa.username FROM staff_accounts sa WHERE sa.id=appointment_slots.specialist_id),'مشاور مؤسسه') AS specialist_name`;
  const holds=await this.db.query(`SELECT appointment_slots.id,service,mode,starts_at,ends_at,fee_irr,hold_until,${spSub},${branchInfo} FROM appointment_slots WHERE held_by=$1 AND NOT withdrawn AND hold_until>now() ORDER BY starts_at`,[a.id]);
  const confirmed=await this.db.query(`SELECT appointment_slots.id,service,mode,starts_at,ends_at,${spSub},${branchInfo},(SELECT CASE WHEN decision IS NOT NULL THEN decision WHEN reviewer IS NULL THEN 'pending' ELSE 'seen' END FROM cancellation_requests WHERE quote_id=q.id) AS cancellation,q.id AS quote,q.amount_irr AS fee_irr,coalesce(p.reference,c2.reference) AS reference FROM appointment_slots JOIN booking_quotes q ON q.id=confirmed_quote LEFT JOIN gateway_payments p ON p.quote_id=q.id LEFT JOIN cash_receipts c2 ON c2.quote_id=q.id WHERE q.client_id=$1 AND ends_at>now() ORDER BY starts_at`,[a.id]);
  const past=await this.db.query(`SELECT s.id,s.service,s.starts_at,s.mode,(SELECT status FROM attendance_events WHERE slot_id=s.id ORDER BY revision DESC LIMIT 1) AS status FROM appointment_slots s JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE q.client_id=$1 AND s.ends_at<=now() ORDER BY s.starts_at DESC,s.id LIMIT 20`,[a.id]);
  const rawPhone=String(a.phone_e164||'');
  const localPhone=rawPhone.startsWith('+98')?'0'+rawPhone.slice(3):rawPhone;
  const normEmail=String(a.email||'').trim().toLowerCase();
  const webinars=await this.db.query(
   `SELECT r.id, w.slug, w.title_fa, w.title_en, w.speaker_fa, w.speaker_en, w.starts_at, w.duration_minutes, w.fee_irr,
      CASE
        WHEN w.status='cancelled' THEN 'cancelled'
        WHEN w.status='completed' OR now()>w.starts_at+make_interval(mins => GREATEST(w.duration_minutes,15)+30) THEN 'completed'
        WHEN now()<w.starts_at THEN 'scheduled'
        ELSE 'live'
      END AS status,
      r.payment_status, r.attended,
      CASE WHEN r.payment_status='pending' THEN '' ELSE r.join_code END AS join_code,
      CASE WHEN r.payment_status='pending' THEN '' ELSE r.certificate_code END AS certificate_code,
      r.payment_ref
    FROM webinar_registrations r
    JOIN webinars w ON w.id=r.webinar_id
    WHERE w.status<>'cancelled' AND (($1<>'' AND r.phone IN ($1,$2)) OR ($3<>'' AND lower(r.email)=$3))
    ORDER BY w.starts_at DESC LIMIT 30`,
   [localPhone,rawPhone,normEmail]
  ).catch(()=>[]);
  const upcoming_webinars=await this.db.query(
   `SELECT id, slug, title_fa, title_en, speaker_fa, speaker_en, starts_at, duration_minutes, fee_irr,
      CASE
        WHEN status='completed' OR now()>starts_at+make_interval(mins => GREATEST(duration_minutes,15)+30) THEN 'completed'
        WHEN now()<starts_at THEN 'scheduled'
        ELSE 'live'
      END AS status
    FROM webinars
    WHERE status<>'cancelled' AND starts_at+make_interval(mins => GREATEST(duration_minutes,15)+30)>now()
    ORDER BY starts_at ASC LIMIT 10`
  ).catch(()=>[]);
  return {username:a.username,full_name:a.full_name||null,phone_e164:a.phone_e164||null,email:a.email||null,email_verified:Boolean(a.email_verified_at),tuition:await this.db.query(`SELECT c.course,t.amount_irr,t.state,t.reference,t.expires_at,t.outcome FROM tuition_payments t JOIN academy_cohorts c ON c.id=t.cohort WHERE t.client_id=$1 ORDER BY t.created_at DESC LIMIT 20`,[a.id]),enrolments:await myCourses(this.db,a.id),library:await savedCourses(this.db,a.id),decisions:await cancellationResults(this.db,a.id),moves:await recentMoves(this.db,a.id),holds,confirmed,past,webinars,upcoming_webinars,payment_enabled:paymentEnabled(),quotes:await recentQuotes(this.db,a.id)};
 }
 @Post('quotes/:id/cancellation') async cancelRequest(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);return requestCancellation(this.db,a.id,id);}
 @Post('quotes/:id/checkout') @Header('Cache-Control','no-store') async checkout(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);return checkout(this.db,a.id,id);}
 @Post('quotes/:id/meeting') async meeting(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){return meetingRoom(this.db,id,(await this.account(cookie)).id)}
 @Post('quotes/:id/recheck') async recheck(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);const [p]=await this.db.query('SELECT authority FROM gateway_payments p JOIN booking_quotes q ON q.id=p.quote_id WHERE q.id=$1 AND q.client_id=$2',[id,a.id]);if(!p)throw new NotFoundException();return {state:await reconcile(this.db,p.authority)};}
 @Post('holds/:id/quote') @Header('Cache-Control','no-store') async quote(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);return issueQuote(this.db,a.id,id);}
 @Post('holds') async link(@Headers('cookie') cookie:string,@Body() body:LinkHold){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);const rows=await this.db.query('WITH u AS (UPDATE appointment_slots SET held_by=$1 WHERE hold_hash=$2 AND held_by IS NULL AND NOT withdrawn AND hold_until>now() RETURNING id) SELECT id FROM u',[a.id,digest(body.token)]);if(!rows.length)throw new ConflictException();return rows[0];}
 @Delete('holds/:id') async release(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);const rows=await this.db.query('WITH u AS (UPDATE appointment_slots SET hold_hash=NULL,hold_until=NULL,held_by=NULL WHERE id=$1 AND held_by=$2 AND hold_until>now() RETURNING id) SELECT id FROM u',[id,a.id]);if(!rows.length)throw new NotFoundException();return {ok:true};}
}
