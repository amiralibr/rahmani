import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {ConflictException} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';

export class Cancellation1795046400015 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE cancellation_requests (
 quote_id uuid PRIMARY KEY REFERENCES booking_quotes(id), requested_slot uuid NOT NULL REFERENCES appointment_slots(id),
 requested_at timestamptz NOT NULL DEFAULT now(), reviewer uuid REFERENCES staff_accounts(id), seen_at timestamptz,
 CHECK ((reviewer IS NULL) = (seen_at IS NULL)))`)}
 async down(q:QueryRunner){await q.query('DROP TABLE cancellation_requests')}
}
// A request is not a cancellation or a refund. The paid booking stays intact.
export async function requestCancellation(db:DataSource,client:string,quote:string){
 await db.transaction(async m=>{const [slot]=await m.query(`SELECT s.id FROM appointment_slots s JOIN booking_quotes q ON q.id=s.confirmed_quote WHERE q.id=$1 AND q.client_id=$2 AND s.starts_at>clock_timestamp() FOR UPDATE OF s`,[quote,client]);
  if(!slot)throw new ConflictException();await m.query('INSERT INTO cancellation_requests(quote_id,requested_slot) VALUES($1,$2) ON CONFLICT DO NOTHING',[quote,slot.id]);});
 void (async()=>{
  try{
   const [info]=await db.query('SELECT c.full_name,c.username,c.email,s.starts_at FROM booking_quotes q JOIN client_accounts c ON c.id=q.client_id JOIN appointment_slots s ON s.confirmed_quote=q.id WHERE q.id=$1',[quote]);
   if(!info)return;
   const whenFa=new Date(info.starts_at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'full',timeStyle:'short'});
   const name=info.full_name||info.username;
   fireEmail(info.email,'cancellation_requested',{
    subject:'ثبت درخواست لغو نوبت — مؤسسه آرامش بادصبا',
    title:'درخواست لغو نوبت شما ثبت شد',
    intro:`${name} عزیز، درخواست لغو نوبت شما در صف بررسی پذیرش ثبت شد. نتیجهٔ بررسی و وضعیت بازپرداخت از طریق ایمیل به اطلاع شما خواهد رسید.`,
    rows:[['زمان جلسه',whenFa]],
    ctaUrl:PUB_ORIGIN()+'/account/',
    ctaLabel:'پیگیری وضعیت در پنل کاربری'
   });
   fireEmail(ADMIN_EMAIL(),'cancellation_requested_admin',{
    subject:`درخواست لغو نوبت جدید (${name})`,
    title:'ثبت درخواست لغو نوبت توسط مراجع',
    intro:'یک درخواست لغو نوبت جدید نیازمند بررسی پذیرش است:',
    rows:[['مراجع',`${name} (@${info.username})`],['زمان جلسه',whenFa]],
    ctaUrl:PUB_ORIGIN()+'/reception/',
    ctaLabel:'بررسی در پنل پذیرش'
   });
  }catch{}
 })();
 return {ok:true};
}
export async function requestInstitutionCancellation(db:DataSource,slot:string,quote:string,staff:string){
 const out=await db.transaction(async m=>{
  const [s]=await m.query('SELECT id,starts_at FROM appointment_slots WHERE id=$1 AND confirmed_quote=$2 AND starts_at>now() FOR UPDATE',[slot,quote]);if(!s)throw new ConflictException();
  const [r]=await m.query(`INSERT INTO cancellation_requests(quote_id,requested_slot,reviewer,seen_at,decision,decided_by,decided_at,initiated_by,refund_percent,decision_reason) VALUES($1,$2,$3,now(),'approved',$3,now(),'institution',100,'provider cancellation') ON CONFLICT(quote_id) DO NOTHING RETURNING quote_id`,[quote,slot,staff]);if(!r)throw new ConflictException();
  await m.query('UPDATE appointment_slots SET confirmed_quote=NULL WHERE id=$1',[slot]);return {ok:true,refund_percent:100,starts_at:s.starts_at};
 });
 void (async()=>{
  try{
   const [c]=await db.query('SELECT c.full_name,c.username,c.email FROM booking_quotes q JOIN client_accounts c ON c.id=q.client_id WHERE q.id=$1',[quote]);
   const whenFa=new Date(out.starts_at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'full',timeStyle:'short'});
   fireEmail(c?.email,'institution_cancellation',{
    subject:'اطلاعیه لغو جلسه از سوی مرکز (بازپرداخت ۱۰۰٪) — آرامش بادصبا',
    title:'جلسه مشاوره شما از سوی مرکز لغو شد',
    intro:`${c?.full_name||c?.username||''} عزیز، ضمن پوزش، جلسهٔ زیر از سوی مؤسسه لغو گردید و مشمول بازپرداخت ۱۰۰٪ یا رزرو وقت جایگزین است.`,
    rows:[['زمان جلسه لغوشده',whenFa],['درصد بازپرداخت', '۱۰۰٪']],
    ctaUrl:PUB_ORIGIN()+'/account/',
    ctaLabel:'مشاهده وضعیت در پنل کاربری'
   });
  }catch{}
 })();
 return {ok:true,refund_percent:100};
}
export async function acknowledgeCancellation(db:DataSource,quote:string,staff:string){const rows=await db.query(`WITH changed AS (UPDATE cancellation_requests SET reviewer=$2,seen_at=now() WHERE quote_id=$1 AND reviewer IS NULL RETURNING quote_id) SELECT quote_id FROM changed`,[quote,staff]);if(!rows.length)throw new ConflictException();return {ok:true};}

export class Decisions1795046400016 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`ALTER TABLE cancellation_requests ADD decision text CHECK(decision IN ('approved','declined')), ADD decided_by uuid REFERENCES staff_accounts(id), ADD decided_at timestamptz, ADD CHECK ((decision IS NULL)=(decided_at IS NULL) AND (decision IS NULL)=(decided_by IS NULL))`)}
 async down(q:QueryRunner){await q.query('ALTER TABLE cancellation_requests DROP decision,DROP decided_by,DROP decided_at')}
}
export async function decideCancellation(db:DataSource,slot:string,quote:string,decision:'approved'|'declined',staff:string){
 const slotAt=await db.transaction(async m=>{
  const [s]=await m.query('SELECT id,starts_at FROM appointment_slots WHERE id=$1 AND confirmed_quote=$2 FOR UPDATE',[slot,quote]);if(!s)throw new ConflictException();
  const changed=await m.query(`WITH u AS (UPDATE cancellation_requests SET decision=$3,decided_by=$4,decided_at=now() WHERE quote_id=$1 AND reviewer IS NOT NULL AND decision IS NULL AND ($3='declined' OR (requested_slot=$2 AND EXISTS(SELECT 1 FROM appointment_slots WHERE id=$2 AND starts_at>clock_timestamp()))) RETURNING quote_id) SELECT * FROM u`,[quote,slot,decision,staff]);if(!changed.length)throw new ConflictException();
  if(decision==='approved')await m.query('UPDATE appointment_slots SET confirmed_quote=NULL WHERE id=$1',[slot]);
  return s.starts_at;
 });
 void (async()=>{
  try{
   const [c]=await db.query('SELECT c.full_name,c.username,c.email FROM booking_quotes q JOIN client_accounts c ON c.id=q.client_id WHERE q.id=$1',[quote]);
   const whenFa=new Date(slotAt).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'full',timeStyle:'short'});
   const approved=decision==='approved';
   fireEmail(c?.email,'cancellation_decision',{
    subject:approved?'تأیید درخواست لغو نوبت — آرامش بادصبا':'نتیجه بررسی درخواست لغو نوبت — آرامش بادصبا',
    title:approved?'درخواست لغو نوبت شما تأیید شد':'درخواست لغو نوبت تأیید نشد',
    intro:approved?`${c?.full_name||c?.username||''} عزیز، درخواست لغو نوبت شما تأیید گردید. در صورت مشمولیت بازپرداخت، پرونده وارد مرحلهٔ بررسی مالی شده و رسید واریز برای شما ارسال خواهد شد.`:`${c?.full_name||c?.username||''} عزیز، درخواست لغو نوبت شما مورد تأیید قرار نگرفت و نوبت شما همچنان برقرار است.`,
    rows:[['زمان جلسه',whenFa],['نتیجه',approved?'تأیید لغو':'رد درخواست (نوبت برقرار است)']],
    ctaUrl:PUB_ORIGIN()+'/account/',
    ctaLabel:'مشاهده جزئیات در پنل کاربری'
   });
  }catch{}
 })();
 return {ok:true};
}
export function cancellationResults(db:DataSource,client:string){return db.query(`SELECT (SELECT reference FROM refund_receipts f WHERE f.quote_id=r.quote_id) AS refund_reference,(SELECT refund_decision FROM cancellation_reviews f WHERE f.quote_id=r.quote_id) AS refund_decision,(SELECT proposed_irr FROM cancellation_reviews f WHERE f.quote_id=r.quote_id) AS proposed_irr, EXISTS(SELECT 1 FROM cancellation_reviews f WHERE f.quote_id=r.quote_id) AS finance_started,r.quote_id,r.decision,r.decided_at,s.starts_at FROM cancellation_requests r JOIN booking_quotes q ON q.id=r.quote_id JOIN appointment_slots s ON s.id=r.requested_slot WHERE q.client_id=$1 AND decision IS NOT NULL ORDER BY decided_at DESC LIMIT 20`,[client])}
