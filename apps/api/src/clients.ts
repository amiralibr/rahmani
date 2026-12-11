import {meetingRoom} from './meeting';
import {exam,ExamAnswers} from './exams';
import {tuitionCheckout} from './tuition';
import {enrol,myCourses} from './cohorts';
import {savedCourses,updateLibrary} from './academy-library';
import {cancellationResults,requestCancellation} from './cancellation';
import {recentMoves} from './client-notices';
import {checkout,paymentEnabled,reconcile} from './payments';
import {branchInfo} from './branches';
import {issueQuote,recentQuotes} from './quotes';
import {BadRequestException,Body,CanActivate,ConflictException,Controller,Delete,ExecutionContext,ForbiddenException,Get,Header,Headers,Inject,Injectable,NotFoundException,OnModuleInit,Param,ParseUUIDPipe,Post,Res,ServiceUnavailableException,UnauthorizedException,UseGuards} from '@nestjs/common';
import {IsString,Length,Matches} from 'class-validator';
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
class Credentials { @Matches(/^[a-z0-9._-]{3,48}$/) username!:string; @IsString() @Length(8,128) password!:string; }
class RegisterOtpInput { @Matches(/^[a-z0-9._-]{3,48}$/) username!:string; @IsString() @Length(2,120) full_name!:string; @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; }
class RegisterInput { @Matches(/^[a-z0-9._-]{3,48}$/) username!:string; @IsString() @Length(2,120) full_name!:string; @IsString() @Length(8,128) password!:string; @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; @Matches(/^[0-9]{6}$/) code!:string; }
class ProfileUpdate { @IsString() @Length(2,120) full_name!:string; }
class RecoveryInput extends Credentials { @Matches(/^[a-f0-9]{40}$/) code!:string; }
class PasswordCheck { @IsString() @Length(8,128) password!:string; }
class LinkHold { @Matches(/^[a-f0-9]{64}$/) token!:string; }
class PhoneInput { @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; @IsString() @Length(8,128) password!:string; }
class OtpRequest { @Matches(/^\+[1-9][0-9]{7,14}$/) phone!:string; }
class OtpLogin extends OtpRequest { @IsString() @Length(3,48) username!:string; @IsString() @Length(8,128) password!:string; @Matches(/^[0-9]{6}$/) code!:string; }
class OtpReset extends OtpRequest { @Matches(/^[0-9]{6}$/) code!:string; @IsString() @Length(8,128) new_password!:string; }
const cookieName='rahmani_client',cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/api/v1'};
function sessionHash(cookie=''){const raw=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);return raw&&/^[a-f0-9]{64}$/.test(raw)?digest(raw):''}
@Injectable() export class ClientOriginGuard implements CanActivate {
 canActivate(ctx:ExecutionContext){const req=ctx.switchToHttp().getRequest();if(req.method!=='GET'&&req.headers['x-rahmani-client']!=='1')throw new ForbiddenException();return true;}
}
@Controller('api/v1/client') @UseGuards(ClientOriginGuard) export class ClientController implements OnModuleInit {
 constructor(@Inject(DataSource) private db:DataSource,@Inject(EnvNotificationProvider) private notifications:EnvNotificationProvider){}
 async onModuleInit(){await this.db.query('ALTER TABLE client_accounts ADD COLUMN IF NOT EXISTS full_name text').catch(()=>{});}
 private async account(cookie:string){const [a]=await this.db.query('SELECT a.id,a.username,a.full_name,a.phone_e164 FROM client_accounts a JOIN client_sessions s ON s.client_id=a.id WHERE s.token_hash=$1 AND s.expires_at>now()',[sessionHash(cookie)]);if(!a)throw new UnauthorizedException();return a;}
 private async consumeOtp(phone:string,code:string){return this.db.transaction(async m=>{const [challenge]=await m.query("SELECT id,code_hash,attempts FROM client_otp_challenges WHERE phone_e164=$1 AND expires_at>now() AND consumed_at IS NULL AND attempts<5 ORDER BY created_at DESC LIMIT 1 FOR UPDATE",[phone]);if(!challenge)throw new UnauthorizedException('OTP_INVALID');const valid=timingSafeEqual(Buffer.from(challenge.code_hash,'hex'),Buffer.from(digest(code),'hex'));if(!valid){await m.query("UPDATE client_otp_challenges SET attempts=attempts+1,consumed_at=CASE WHEN attempts>=4 THEN now() ELSE consumed_at END WHERE id=$1",[challenge.id]);throw new UnauthorizedException('OTP_INVALID');}await m.query('UPDATE client_otp_challenges SET consumed_at=now() WHERE id=$1',[challenge.id]);return true;});}
 private async session(id:string,res:Response,verifier:Buffer){const token=randomBytes(32).toString('hex');await this.db.query('DELETE FROM client_sessions WHERE expires_at<=now()');await this.db.transaction(async m=>{const rows=await m.query('SELECT id FROM client_accounts WHERE id=$1 AND verifier=$2 FOR SHARE',[id,verifier]);if(!rows.length)throw new UnauthorizedException();await m.query("INSERT INTO client_sessions VALUES($1,$2,now()+interval '1 hour')",[digest(token),id])});res.cookie(cookieName,token,{...cookieOptions,maxAge:3600000});return {ok:true};}
 @Post('register/otp') @Header('Cache-Control','no-store') async registerOtp(@Body() body:RegisterOtpInput){
  const username=body.username.trim().toLowerCase(), fullName=body.full_name.trim();
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  const [u]=await this.db.query('SELECT id FROM client_accounts WHERE username=$1',[username]);
  if(u)throw new ConflictException('USERNAME_TAKEN');
  const [p]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);
  if(p)throw new ConflictException('PHONE_TAKEN');
  const [rate]=await this.db.query("SELECT count(*)::int AS n, max(created_at) AS last_at FROM client_otp_challenges WHERE phone_e164=$1 AND created_at>now()-interval '15 minutes'",[body.phone]);
  if(rate.n>=5)throw new BadRequestException('OTP_RATE_LIMIT');
  if(rate.last_at&&Date.now()-new Date(rate.last_at).getTime()<45000)throw new BadRequestException('OTP_COOLDOWN');
  const code=String(randomInt(0,1_000_000)).padStart(6,'0'),id=randomUUID();
  await this.db.query("INSERT INTO client_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '5 minutes')",[id,body.phone,digest(code)]);
  try{
   await this.notifications.sendSms({to:body.phone,template:'client_login_otp',data:{code}});
  }catch{
   await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[id]);
   throw new ServiceUnavailableException('SMS_SEND_FAILED');
  }
  return {ok:true,expires_in:300};
 }
 @Post('register') @Header('Cache-Control','no-store') async register(@Body() body:RegisterInput,@Res({passthrough:true}) res:Response){
  const username=body.username.trim().toLowerCase(), fullName=body.full_name.trim();
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  const [u]=await this.db.query('SELECT id FROM client_accounts WHERE username=$1',[username]);
  if(u)throw new ConflictException('USERNAME_TAKEN');
  const [p]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);
  if(p)throw new ConflictException('PHONE_TAKEN');
  await this.consumeOtp(body.phone,body.code);
  const salt=randomBytes(16).toString('hex'),id=randomUUID(),verifier=await derive(body.password,salt,64) as Buffer;
  let rows:any[];
  try{
   rows=await this.db.query('INSERT INTO client_accounts(id,username,full_name,phone_e164,salt,verifier) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING id',[id,username,fullName,body.phone,salt,verifier]);
  }catch{
   throw new ConflictException('ACCOUNT_CONFLICT');
  }
  if(!rows.length)throw new ConflictException('ACCOUNT_CONFLICT');
  return this.session(id,res,verifier);
 }
 @Post('profile') @Header('Cache-Control','no-store') async updateProfile(@Headers('cookie') cookie:string,@Body() body:ProfileUpdate){
  const a=await this.account(cookie), fullName=body.full_name.trim();
  if(fullName.length<2)throw new BadRequestException('INVALID_FULL_NAME');
  await this.db.query('UPDATE client_accounts SET full_name=$1 WHERE id=$2',[fullName,a.id]);
  return {ok:true,full_name:fullName};
 }
 @Post('login') async login(@Body() body:Credentials,@Res({passthrough:true}) res:Response){const [a]=await this.db.query('SELECT * FROM client_accounts WHERE username=$1',[body.username.trim().toLowerCase()]);const calculated=await derive(body.password,a?.salt??'00000000000000000000000000000000',64) as Buffer;if(!timingSafeEqual(calculated,a?.verifier??Buffer.alloc(64))||!a)throw new UnauthorizedException();return this.session(a.id,res,a.verifier);}
 @Post('phone') @Header('Cache-Control','no-store') async linkPhone(@Headers('cookie') cookie:string,@Body() body:PhoneInput){const a=await this.account(cookie);const [row]=await this.db.query('SELECT salt,verifier FROM client_accounts WHERE id=$1',[a.id]);const check=await derive(body.password,row.salt,64) as Buffer;if(!timingSafeEqual(check,row.verifier))throw new ForbiddenException();try{const changed=await this.db.query('UPDATE client_accounts SET phone_e164=$1 WHERE id=$2 RETURNING id',[body.phone,a.id]);if(!changed.length)throw new ConflictException('PHONE_TAKEN');}catch{throw new ConflictException('PHONE_TAKEN');}return {ok:true};}
 @Post('otp/request') @Header('Cache-Control','no-store') async requestOtp(@Body() body:OtpRequest){
  const [account]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);
  if(account){const [rate]=await this.db.query("SELECT count(*)::int AS n FROM client_otp_challenges WHERE phone_e164=$1 AND created_at>now()-interval '15 minutes'",[body.phone]);if(rate.n<5){const code=String(randomInt(0,1_000_000)).padStart(6,'0'),id=randomUUID();await this.db.query("INSERT INTO client_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '5 minutes')",[id,body.phone,digest(code)]);try{await this.notifications.sendSms({to:body.phone,template:'client_login_otp',data:{code}})}catch{await this.db.query('DELETE FROM client_otp_challenges WHERE id=$1',[id]);}}
  }return {ok:true};
 }
 @Post('login/otp') @Header('Cache-Control','no-store') async loginOtp(@Body() body:OtpLogin,@Res({passthrough:true}) res:Response){const [a]=await this.db.query('SELECT * FROM client_accounts WHERE username=$1 AND phone_e164=$2',[body.username.trim().toLowerCase(),body.phone]);const calculated=await derive(body.password,a?.salt??'00000000000000000000000000000000',64) as Buffer;if(!a||!timingSafeEqual(calculated,a.verifier))throw new UnauthorizedException();await this.consumeOtp(body.phone,body.code);return this.session(a.id,res,a.verifier);}
 @Post('recovery/otp') @Header('Cache-Control','no-store') async recoveryOtp(@Body() body:OtpReset){const [a]=await this.db.query('SELECT id FROM client_accounts WHERE phone_e164=$1',[body.phone]);if(!a)throw new UnauthorizedException();const salt=randomBytes(16).toString('hex'),verifier=await derive(body.new_password,salt,64);await this.consumeOtp(body.phone,body.code);await this.db.query('UPDATE client_accounts SET salt=$1,verifier=$2 WHERE id=$3',[salt,verifier,a.id]);await this.db.query('DELETE FROM client_sessions WHERE client_id=$1',[a.id]);return {ok:true};}
 @Post('recovery/code') @Header('Cache-Control','no-store') async issueCode(@Headers('cookie') cookie:string,@Body() body:PasswordCheck){
   const a=await this.account(cookie);const [row]=await this.db.query('SELECT salt,verifier FROM client_accounts WHERE id=$1',[a.id]);
   const check=await derive(body.password,row.salt,64) as Buffer;if(!timingSafeEqual(check,row.verifier))throw new ForbiddenException();
   const code=randomBytes(20).toString('hex');const updated=await this.db.query('WITH u AS (UPDATE client_accounts SET recovery_hash=$1 WHERE id=$2 AND verifier=$3 RETURNING id) SELECT id FROM u',[digest(code),a.id,check]);if(!updated.length)throw new UnauthorizedException();return {code};
 }
 @Post('recovery/reset') @Header('Cache-Control','no-store') async recover(@Body() body:RecoveryInput){
   const salt=randomBytes(16).toString('hex'),verifier=await derive(body.password,salt,64);
   await this.db.transaction(async m=>{const rows=await m.query('WITH u AS (UPDATE client_accounts SET salt=$1,verifier=$2,recovery_hash=NULL WHERE username=$3 AND recovery_hash=$4 RETURNING id) SELECT id FROM u',[salt,verifier,body.username.trim().toLowerCase(),digest(body.code)]);if(!rows.length)throw new UnauthorizedException();await m.query('DELETE FROM client_sessions WHERE client_id=$1',[rows[0].id]);});return {ok:true};
 }
 @Post('logout') async logout(@Headers('cookie') cookie:string,@Res({passthrough:true}) res:Response){await this.db.query('DELETE FROM client_sessions WHERE token_hash=$1',[sessionHash(cookie)]);res.clearCookie(cookieName,cookieOptions);return {ok:true};}
 @Get('consent') @Header('Cache-Control','no-store') async getConsent(@Headers('cookie') cookie:string){const a=await this.account(cookie);return currentConsent(this.db,a.id)}
 @Post('consent') @Header('Cache-Control','no-store') async saveConsent(@Headers('cookie') cookie:string,@Body() body:any){const a=await this.account(cookie),v=validateConsentSubmission(body);await this.db.query('INSERT INTO client_consents(id,client_id,policy_version,terms_accepted_at,privacy_accepted_at,is_minor,client_birth_date,guardian_full_name,guardian_relation,guardian_phone,guardian_consent_accepted_at) VALUES(gen_random_uuid(),$1,$2,now(),now(),$3,$4,$5,$6,$7,CASE WHEN $3 THEN now() ELSE NULL END)',[a.id,ACTIVE_CONSENT_POLICY,v.is_minor,v.client_birth_date,v.guardian_full_name,v.guardian_relation,v.guardian_phone]);return currentConsent(this.db,a.id)}
 @Get('academy/:id/exam') @Header('Cache-Control','no-store') async questions(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return exam(this.db,id,(await this.account(cookie)).id)}
 @Post('academy/:id/exam') async grade(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string,@Body() body:ExamAnswers){return exam(this.db,id,(await this.account(cookie)).id,body.answers)}
 @Post('academy/:id/checkout') async tuition(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return tuitionCheckout(this.db,id,(await this.account(cookie)).id)}
 @Post('academy/:id/enrol') async joinCourse(@Param('id',ParseUUIDPipe) id:string,@Headers('cookie') cookie:string){return enrol(this.db,id,(await this.account(cookie)).id)}
 @Get('library') @Header('Cache-Control','no-store') async library(@Headers('cookie') cookie:string){return savedCourses(this.db,(await this.account(cookie)).id)}
 @Post('library/:course') async save(@Headers('cookie') cookie:string,@Param('course') course:string){return updateLibrary(this.db,(await this.account(cookie)).id,course,true)}
 @Delete('library/:course') async unsave(@Headers('cookie') cookie:string,@Param('course') course:string){return updateLibrary(this.db,(await this.account(cookie)).id,course,false)}
 @Get() @Header('Cache-Control','no-store') async dashboard(@Headers('cookie') cookie:string){const a=await this.account(cookie);const holds=await this.db.query(`SELECT id,service,mode,starts_at,ends_at,fee_irr,hold_until,${branchInfo} FROM appointment_slots WHERE held_by=$1 AND NOT withdrawn AND hold_until>now() ORDER BY starts_at`,[a.id]);const confirmed=await this.db.query(`SELECT appointment_slots.id,service,mode,starts_at,ends_at,${branchInfo},(SELECT CASE WHEN decision IS NOT NULL THEN decision WHEN reviewer IS NULL THEN 'pending' ELSE 'seen' END FROM cancellation_requests WHERE quote_id=q.id) AS cancellation,q.id AS quote,q.amount_irr AS fee_irr,coalesce(p.reference,c2.reference) AS reference FROM appointment_slots JOIN booking_quotes q ON q.id=confirmed_quote LEFT JOIN gateway_payments p ON p.quote_id=q.id LEFT JOIN cash_receipts c2 ON c2.quote_id=q.id WHERE q.client_id=$1 AND ends_at>now() ORDER BY starts_at`,[a.id]);const past=await this.db.query(`SELECT s.id,s.service,s.starts_at,s.mode,(SELECT status FROM attendance_events WHERE slot_id=s.id ORDER BY revision DESC LIMIT 1) AS status FROM appointment_slots s JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE q.client_id=$1 AND s.ends_at<=now() ORDER BY s.starts_at DESC,s.id LIMIT 20`,[a.id]);return {username:a.username,full_name:a.full_name||null,phone_e164:a.phone_e164||null,tuition:await this.db.query(`SELECT c.course,t.amount_irr,t.state,t.reference,t.expires_at,t.outcome FROM tuition_payments t JOIN academy_cohorts c ON c.id=t.cohort WHERE t.client_id=$1 ORDER BY t.created_at DESC LIMIT 20`,[a.id]),enrolments:await myCourses(this.db,a.id),library:await savedCourses(this.db,a.id),decisions:await cancellationResults(this.db,a.id),moves:await recentMoves(this.db,a.id),holds,confirmed,past,payment_enabled:paymentEnabled(),quotes:await recentQuotes(this.db,a.id)};}
 @Post('quotes/:id/cancellation') async cancelRequest(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);return requestCancellation(this.db,a.id,id);}
 @Post('quotes/:id/checkout') @Header('Cache-Control','no-store') async checkout(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);return checkout(this.db,a.id,id);}
 @Post('quotes/:id/meeting') async meeting(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){return meetingRoom(this.db,id,(await this.account(cookie)).id)}
 @Post('quotes/:id/recheck') async recheck(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);const [p]=await this.db.query('SELECT authority FROM gateway_payments p JOIN booking_quotes q ON q.id=p.quote_id WHERE q.id=$1 AND q.client_id=$2',[id,a.id]);if(!p)throw new NotFoundException();return {state:await reconcile(this.db,p.authority)};}
 @Post('holds/:id/quote') @Header('Cache-Control','no-store') async quote(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);return issueQuote(this.db,a.id,id);}
 @Post('holds') async link(@Headers('cookie') cookie:string,@Body() body:LinkHold){const a=await this.account(cookie);await assertClientConsent(this.db,a.id);const rows=await this.db.query('WITH u AS (UPDATE appointment_slots SET held_by=$1 WHERE hold_hash=$2 AND held_by IS NULL AND NOT withdrawn AND hold_until>now() RETURNING id) SELECT id FROM u',[a.id,digest(body.token)]);if(!rows.length)throw new ConflictException();return rows[0];}
 @Delete('holds/:id') async release(@Headers('cookie') cookie:string,@Param('id',ParseUUIDPipe) id:string){const a=await this.account(cookie);const rows=await this.db.query('WITH u AS (UPDATE appointment_slots SET hold_hash=NULL,hold_until=NULL,held_by=NULL WHERE id=$1 AND held_by=$2 AND hold_until>now() RETURNING id) SELECT id FROM u',[id,a.id]);if(!rows.length)throw new NotFoundException();return {ok:true};}
}
