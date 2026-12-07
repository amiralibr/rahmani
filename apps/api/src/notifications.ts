import {Injectable,Logger,OnModuleDestroy,OnModuleInit} from '@nestjs/common';
import {DataSource} from 'typeorm';import {syncSpecialistSettlements} from './finance-advanced';

export type NotificationMessage={to:string;template:string;data:Record<string,unknown>};
export interface NotificationProvider {sendSms(message:NotificationMessage):Promise<void>;sendEmail(message:NotificationMessage):Promise<void>}
@Injectable() export class MockNotificationProvider implements NotificationProvider {
 private readonly log=new Logger('MockNotificationProvider');
 async sendSms(m:NotificationMessage){this.log.log(`[MOCK SMS] template=${m.template} recipient=${m.to}`)}
 async sendEmail(m:NotificationMessage){this.log.log(`[MOCK EMAIL] template=${m.template} recipient=${m.to}`)}
}
/** Generic env-configured adapter. Dev defaults to mock; production refuses startup if credentials are absent. */
@Injectable() export class EnvNotificationProvider implements NotificationProvider {
 private readonly mock=new MockNotificationProvider();
 private async send(kind:'sms'|'email',m:NotificationMessage){
  if(process.env.NODE_ENV!=='production'||process.env.NOTIFICATION_MODE==='mock')return kind==='sms'?this.mock.sendSms(m):this.mock.sendEmail(m);
  if(kind==='sms'&&process.env.SMS_PROVIDER==='smsir'&&process.env.SMSIR_API_KEY)return new SmsIrProvider().sendSms(m);
  const endpoint=process.env.NOTIFICATION_API_URL,token=process.env.NOTIFICATION_API_TOKEN;
  if(!endpoint||!token)throw new Error('Notification provider is not configured');
  const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${token}`},body:JSON.stringify({kind,...m}),redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw new Error(`Notification provider returned ${response.status}`);
 }
 sendSms(m:NotificationMessage){return this.send('sms',m)} sendEmail(m:NotificationMessage){return this.send('email',m)}
}

/** sms.ir adapter. Credentials come only from env; no secrets in the repo. */
@Injectable() export class SmsIrProvider implements NotificationProvider {
 private readonly log=new Logger('SmsIrProvider');
 private readonly templates:Record<string,number>={
  client_login_otp:Number(process.env.SMSIR_OTP_TEMPLATE_ID||0),
  appointment_reminder_24h:Number(process.env.SMSIR_REMINDER_TEMPLATE_ID||0)
 };
 async sendEmail(m:NotificationMessage){new MockNotificationProvider().sendEmail(m)}
 async sendSms(m:NotificationMessage){
  const key=process.env.SMSIR_API_KEY, line=process.env.SMSIR_LINE_NUMBER, base=(process.env.SMSIR_BASE_URL||'https://api.sms.ir').replace(/\/+$/,'');
  const templateId=this.templates[m.template];
  if(!key||!line)throw new Error('sms.ir is not configured (SMSIR_API_KEY / SMSIR_LINE_NUMBER)');
  const numbers=m.to.replace(/^\+/, '');
  if(templateId){
   const params=Object.entries(m.data||{}).map(([name,value])=>({name,value:String(value)}));
   const r=await fetch(base+'/v1/send/verify',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,Accept:'text/plain'},body:JSON.stringify({mobile:numbers,templateId,parameters:params}),redirect:'error',signal:AbortSignal.timeout(8000)});
   if(!r.ok)throw new Error('sms.ir verify returned '+r.status);
   return;
  }
  const text=`${String(m.data?.code??m.data?.starts_at??'')}`.trim();
  const r=await fetch(base+'/v1/send/sms',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,Accept:'text/plain'},body:JSON.stringify({lineNumber:line,messageText:text||m.template,mobiles:[numbers]}),redirect:'error',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw new Error('sms.ir send returned '+r.status);
  this.log.log(`sms.ir accepted template=${m.template}`);
 }
}
@Injectable() export class Phase1Worker implements OnModuleInit,OnModuleDestroy {
 private timer?:NodeJS.Timeout;
 constructor(private readonly db:DataSource,private readonly notify:EnvNotificationProvider){}
 onModuleInit(){if(process.env.PHASE1_WORKER==='disabled')return;this.timer=setInterval(()=>void this.tick().catch(e=>new Logger('Phase1Worker').error(String(e))),60_000);this.timer.unref()}
 onModuleDestroy(){if(this.timer)clearInterval(this.timer)}
 async tick(){
  await this.db.query("UPDATE appointment_slots SET hold_hash=NULL,hold_until=NULL,held_by=NULL WHERE hold_until<=now() AND confirmed_quote IS NULL");
  const due=await this.db.query(`SELECT q.id,q.client_id,c.phone_e164,s.starts_at FROM booking_quotes q JOIN appointment_slots s ON s.confirmed_quote=q.id JOIN client_accounts c ON c.id=q.client_id WHERE s.starts_at BETWEEN now()+interval '23 hours 59 minutes' AND now()+interval '24 hours 1 minute' AND c.phone_e164 IS NOT NULL AND NOT EXISTS(SELECT 1 FROM notification_jobs j WHERE j.template='appointment_reminder_24h' AND j.payload->>'quote_id'=q.id::text)`);
  for(const r of due){const job=await this.db.query(`INSERT INTO notification_jobs(kind,recipient,template,payload) VALUES('sms',$1,'appointment_reminder_24h',jsonb_build_object('quote_id',$2::text,'starts_at',$3::text)) RETURNING id`,[r.phone_e164,r.id,r.starts_at]);try{await this.notify.sendSms({to:r.phone_e164,template:'appointment_reminder_24h',data:{quote_id:r.id,starts_at:r.starts_at}});await this.db.query("UPDATE notification_jobs SET state='sent',sent_at=now() WHERE id=$1",[job[0].id])}catch{await this.db.query("UPDATE notification_jobs SET state='failed',attempts=attempts+1 WHERE id=$1",[job[0].id])}}
  await this.db.query(`INSERT INTO settlement_candidates(slot_id,professional_id,eligible_at) SELECT s.id,s.specialist_id,s.ends_at+interval '72 hours' FROM appointment_slots s WHERE s.confirmed_quote IS NOT NULL AND s.specialist_id IS NOT NULL AND s.ends_at+interval '72 hours'<=now() ON CONFLICT(slot_id) DO NOTHING`);
  await syncSpecialistSettlements(this.db);
  // Identification only: no clinical content copied, changed, or deleted. Human/legal review is required before archival.
  await this.db.query(`INSERT INTO clinical_archive_candidates(client_id,last_session_at) SELECT q.client_id,max(s.ends_at) FROM booking_quotes q JOIN appointment_slots s ON s.confirmed_quote=q.id WHERE s.ends_at BETWEEN now()-interval '3 years' AND now()-interval '2 years' GROUP BY q.client_id ON CONFLICT(client_id) DO UPDATE SET last_session_at=EXCLUDED.last_session_at WHERE clinical_archive_candidates.state='review'`);
 }
}
