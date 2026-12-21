import {BadGatewayException,ConflictException,Controller,Get,Header,Inject,NotFoundException,Query,Redirect,ServiceUnavailableException} from '@nestjs/common';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {EnvNotificationProvider} from './notifications';

export class Payments1795046400012 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE gateway_payments(quote_id uuid PRIMARY KEY REFERENCES booking_quotes(id),authority text UNIQUE NOT NULL, state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','confirmed','review')),reference text UNIQUE,verified_at timestamptz)`);await q.query('ALTER TABLE appointment_slots ADD COLUMN confirmed_quote uuid UNIQUE REFERENCES booking_quotes(id)');}
 async down(q:QueryRunner){await q.query('ALTER TABLE appointment_slots DROP COLUMN confirmed_quote');await q.query('DROP TABLE gateway_payments');}
}
const bank=(process.env.ZARINPAL_BASE_URL||'https://payment.zarinpal.com/pg/v4/payment/').replace(/\/+$/,'')+'/';export const startPay=(process.env.ZARINPAL_STARTPAY_URL||'https://payment.zarinpal.com/pg/StartPay/').replace(/\/+$/,'')+'/';
export function paymentEnabled(){return process.env.RAHMANI_TEST_MODE!=='1' && !!process.env.ZARINPAL_MERCHANT_ID && /^https:\/\/[a-zA-Z0-9.-]+(:\d+)?$/.test(process.env.PUBLIC_ORIGIN||'')}
export async function gateway(action:'request'|'verify',payload:Record<string,unknown>){
 if(!paymentEnabled())throw new ServiceUnavailableException('Gateway not configured');
 try{const r=await fetch(bank+action+'.json',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({merchant_id:process.env.ZARINPAL_MERCHANT_ID,...payload}),redirect:'error',signal:AbortSignal.timeout(8000)});const body=await r.json();if(!r.ok||!body?.data)throw Error();return body.data;}catch{throw new BadGatewayException('Gateway did not confirm the request')}
}
export async function checkout(db:DataSource,client:string,quote:string){
 if(!paymentEnabled())throw new ServiceUnavailableException('Gateway not configured');
 return db.transaction(async m=>{const [q]=await m.query(`SELECT q.* FROM booking_quotes q JOIN appointment_slots s ON s.id=q.slot_id WHERE q.id=$1 AND q.client_id=$2 AND q.expires_at>clock_timestamp() AND s.hold_hash=q.hold_key AND s.held_by=q.client_id AND NOT s.withdrawn AND s.confirmed_quote IS NULL FOR UPDATE OF q,s`,[quote,client]);if(!q)throw new ConflictException('Quote not payable');
 const [prior]=await m.query('SELECT authority,state FROM gateway_payments WHERE quote_id=$1',[quote]);if(prior){if(prior.state!=='pending')throw new ConflictException();return {url:startPay+prior.authority}}
 const data=await gateway('request',{amount:q.amount_irr,currency:'IRR',description:'Aramesh Badsaba Institute appointment',callback_url:process.env.PUBLIC_ORIGIN+'/api/v1/payments/return'});if(data.code!==100||typeof data.authority!=='string'||!/^A[A-Za-z0-9]{35}$/.test(data.authority))throw new BadGatewayException('Gateway request rejected');
 await m.query('INSERT INTO gateway_payments(quote_id,authority) VALUES($1,$2)',[quote,data.authority]);return {url:startPay+data.authority};});
}
export async function reconcile(db:DataSource,authority:string){
 if(typeof authority!=='string'||!/^A[A-Za-z0-9]{35}$/.test(authority))throw new NotFoundException();
 const res=await db.transaction(async m=>{const [p]=await m.query(`SELECT p.state,q.* FROM gateway_payments p JOIN booking_quotes q ON q.id=p.quote_id WHERE p.authority=$1 FOR UPDATE OF p`,[authority]);if(!p)throw new NotFoundException();if(p.state!=='pending')return {state:p.state as string,newlyConfirmed:false,quoteId:p.id,clientId:p.client_id,slotId:p.slot_id,amountIrr:p.amount_irr,refId:''};
 const v=await gateway('verify',{amount:p.amount_irr,authority});if(![100,101].includes(v.code)||!/^\d{1,24}$/.test(String(v.ref_id))||String(v.ref_id)==='0')throw new BadGatewayException('Payment not verified');
 const updated=await m.query(`WITH booked AS (UPDATE appointment_slots SET confirmed_quote=$1,hold_until=NULL,hold_hash=NULL,held_by=NULL WHERE id=$2 AND hold_hash=$3 AND held_by=$4 AND NOT withdrawn AND confirmed_quote IS NULL AND hold_until>clock_timestamp() RETURNING id) SELECT id FROM booked`,[p.id,p.slot_id,p.hold_key,p.client_id]);
 const state=updated.length?'confirmed':'review';await m.query('UPDATE gateway_payments SET state=$1,reference=$2,verified_at=now() WHERE authority=$3',[state,String(v.ref_id),authority]);if(state==='confirmed')await m.query("UPDATE discount_redemptions SET status='redeemed' WHERE quote_id=$1 AND status='applied'",[p.id]);return {state,newlyConfirmed:state==='confirmed',quoteId:p.id,clientId:p.client_id,slotId:p.slot_id,amountIrr:p.amount_irr,refId:String(v.ref_id)};
 });
 if(res.newlyConfirmed){
  void (async()=>{
   try{
    const [info]=await db.query('SELECT c.full_name,c.username,c.email,c.phone_e164,s.starts_at,s.mode FROM client_accounts c JOIN appointment_slots s ON s.id=$2 WHERE c.id=$1',[res.clientId,res.slotId]);
    if(!info)return;
    const notify=new EnvNotificationProvider();
    const whenFa=new Date(info.starts_at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'full',timeStyle:'short'});
    const modeFa=info.mode==='online'?'آنلاین (تصویری در پنل)':'حضوری در مرکز';
    const amountToman=Math.round(Number(res.amountIrr||0)/10).toLocaleString('fa-IR')+' تومان';
    const pub=(process.env.PUBLIC_ORIGIN||'https://saba-aramesh.ir').replace(/\/+$/,'');
    const name=info.full_name||info.username;
    if(info.email){
     await notify.sendEmail({
      to:info.email,
      template:'booking_confirmed_receipt',
      data:{
       subject:'تأیید رزرو نوبت و رسید پرداخت — مؤسسه آرامش بادصبا',
       title:'نوبت مشاوره شما قطعی شد',
       intro:`${name} عزیز، پرداخت شما با موفقیت تأیید و نوبت مشاوره ثبت قطعی گردید.`,
       rows:[['زمان جلسه (تهران)',whenFa],['شیوه برگزاری',modeFa],['مبلغ پرداختی',amountToman],['کد رهگیری پرداخت',res.refId]],
       ctaUrl:pub+'/account/',
       ctaLabel:'مشاهده نوبت در پنل کاربری',
       note:'۲۴ ساعت پیش از شروع جلسه، یادآوری پیامکی و ایمیلی برای شما ارسال خواهد شد.'
      }
     });
    }
    await notify.sendEmail({
     to:process.env.ADMIN_NOTIFY_EMAIL||'info@saba-aramesh.ir',
     template:'booking_confirmed_admin',
     data:{
      subject:`رزرو قطعی جدید (${name})`,
      title:'ثبت پرداخت موفق و رزرو قطعی نوبت',
      intro:'یک نوبت جدید با پرداخت آنلاین قطعی شد:',
      rows:[['مراجع',`${name} (@${info.username})`],['موبایل',info.phone_e164||'—'],['ایمیل',info.email||'—'],['زمان جلسه',whenFa],['شیوه',modeFa],['مبلغ',amountToman],['کد رهگیری',res.refId]],
      ctaUrl:pub+'/reception/',
      ctaLabel:'مشاهده در پنل پذیرش'
     }
    });
   }catch{}
  })();
 }
 return res.state;
}
@Controller('api/v1/payments') export class GatewayController {
 constructor(@Inject(DataSource) private db:DataSource){}
 @Get('return') @Header('Cache-Control','no-store') @Redirect('/account/',303) async callback(@Query('Authority') authority:string,@Query('Status') status:string){if(status==='OK')await reconcile(this.db,authority);return {url:'/account/'};}
}
