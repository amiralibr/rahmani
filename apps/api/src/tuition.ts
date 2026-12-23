import {randomUUID} from 'node:crypto';
import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {BadGatewayException,BadRequestException,Body,ConflictException,Controller,Get,Header,Inject,NotFoundException,Param,Patch,Query,Redirect,Req,ServiceUnavailableException,UseGuards} from '@nestjs/common';
import {IsIn} from 'class-validator';
import {ReceptionGuard} from './reception';
import {assertAuditable} from './audit-log';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {gateway,paymentEnabled,startPay} from './payments';
export const tuitionEnabled=()=>process.env.ACADEMY_CHECKOUT==='enabled'&&paymentEnabled();
export class Tuition1795046400025 implements MigrationInterface{
 async up(q:QueryRunner){await q.query(`CREATE TABLE tuition_payments(authority text PRIMARY KEY,cohort uuid NOT NULL REFERENCES academy_cohorts(id),client_id uuid NOT NULL REFERENCES client_accounts(id),amount_irr integer NOT NULL CHECK(amount_irr>0),expires_at timestamptz NOT NULL,state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','confirmed','review')),reference text UNIQUE,created_at timestamptz NOT NULL DEFAULT now())`);await q.query('CREATE INDEX tuition_capacity ON tuition_payments(cohort,expires_at) WHERE state=\'pending\'');}
 async down(q:QueryRunner){await q.query('DROP TABLE tuition_payments')}
}
export class TuitionReviews1795046400027 implements MigrationInterface{
 async up(q:QueryRunner){await q.query(`ALTER TABLE tuition_payments ADD claimed_by uuid REFERENCES staff_accounts(id), ADD claimed_at timestamptz, ADD outcome text CHECK(outcome IN ('admitted','rejected')), ADD resolved_by uuid REFERENCES staff_accounts(id), ADD resolved_at timestamptz`)}
 async down(q:QueryRunner){await q.query('ALTER TABLE tuition_payments DROP resolved_at,DROP resolved_by,DROP outcome,DROP claimed_at,DROP claimed_by')}
}
export const reserved=`(SELECT count(*)::int FROM tuition_payments t WHERE t.cohort=c.id AND t.state='pending' AND t.expires_at>clock_timestamp())`;
export function tuitionCheckout(db:DataSource,id:string,client:string){if(!tuitionEnabled())throw new ServiceUnavailableException();return db.transaction(async m=>{
 const [c]=await m.query('SELECT fee_irr,starts_at FROM academy_cohorts WHERE id=$1 AND starts_at>clock_timestamp() AND fee_irr>0 FOR UPDATE',[id]);if(!c)throw new ConflictException();
 const [old]=await m.query(`SELECT authority,state FROM tuition_payments WHERE cohort=$1 AND client_id=$2 AND (state<>'pending' OR expires_at>clock_timestamp()) ORDER BY created_at DESC LIMIT 1`,[id,client]);if(old){if(old.state!=='pending')throw new ConflictException();return {url:startPay+old.authority}}
 const [space]=await m.query(`SELECT 1 FROM academy_cohorts c WHERE id=$1 AND capacity>${reserved}+(SELECT count(*) FROM academy_enrolments WHERE cohort=$1)`,[id]);if(!space)throw new ConflictException();
 const result=await gateway('request',{amount:c.fee_irr,currency:'IRR',description:'Rahmani Academy tuition',callback_url:process.env.PUBLIC_ORIGIN+'/api/v1/academy-payments/return'});if(result.code!==100||!/^A[a-zA-Z0-9]{35}$/.test(result.authority))throw new BadGatewayException();await m.query(`INSERT INTO tuition_payments(authority,cohort,client_id,amount_irr,expires_at) VALUES($1,$2,$3,$4,least(clock_timestamp()+interval '10 minutes',$5))`,[result.authority,id,client,c.fee_irr,c.starts_at]);return {url:startPay+result.authority};});}
export async function verifyTuition(db:DataSource,authority:string){if(typeof authority!=='string'||!/^A[a-zA-Z0-9]{35}$/.test(authority))throw new NotFoundException();
 const out=await db.transaction(async m=>{
  const [c]=await m.query('SELECT c.id,c.course,c.starts_at FROM academy_cohorts c JOIN tuition_payments t ON t.cohort=c.id WHERE authority=$1 FOR UPDATE OF c',[authority]);if(!c)throw new NotFoundException();const [p]=await m.query('SELECT * FROM tuition_payments WHERE authority=$1',[authority]);if(p.state!=='pending')return {state:p.state as string,fresh:false,client_id:p.client_id,amount_irr:p.amount_irr,course:c.course,refId:''};
  const v=await gateway('verify',{authority,amount:p.amount_irr});if(![100,101].includes(v.code)||!/^\d{1,24}$/.test(String(v.ref_id))||String(v.ref_id)==='0')throw new BadGatewayException();const rows=await m.query(`INSERT INTO academy_enrolments(cohort,client_id) SELECT cohort,client_id FROM tuition_payments WHERE authority=$1 AND expires_at>clock_timestamp() ON CONFLICT DO NOTHING RETURNING cohort`,[authority]);const state=rows.length?'confirmed':'review';await m.query('UPDATE tuition_payments SET state=$2,reference=$3 WHERE authority=$1',[authority,state,String(v.ref_id)]);return {state,fresh:true,client_id:p.client_id,amount_irr:p.amount_irr,course:c.course,refId:String(v.ref_id)};
 });
 if(out.fresh){
  void (async()=>{
   try{
    const [cl]=await db.query('SELECT full_name,username,email FROM client_accounts WHERE id=$1',[out.client_id]);
    const toman=Math.round(Number(out.amount_irr)/10).toLocaleString('fa-IR')+' تومان';
    const name=cl?.full_name||cl?.username||'دانشجو';
    fireEmail(cl?.email,'tuition_confirmed',{
     subject:out.state==='confirmed'?'تأیید ثبت‌نام و رسید شهریه آکادمی — آرامش بادصبا':'رسید پرداخت شهریه (در انتظار بررسی ظرفیت) — آرامش بادصبا',
     title:out.state==='confirmed'?'ثبت‌نام شما در دوره آکادمی قطعی شد':'پرداخت شهریه ثبت شد (نیازمند بررسی پذیرش)',
     intro:out.state==='confirmed'?`${name} عزیز، پرداخت شهریه شما با موفقیت تأیید و ثبت‌نامتان در دوره قطعی گردید.`:`${name} عزیز، پرداخت شما تأیید شد اما به دلیل اتمام مهلت/ظرفیت، پرونده جهت تصمیم نهایی به بخش پذیرش ارجاع شد.`,
     rows:[['شناسه دوره',out.course],['مبلغ پرداختی',toman],['کد رهگیری پرداخت',out.refId]],
     ctaUrl:PUB_ORIGIN()+'/account/',
     ctaLabel:'ورود به بخش آکادمی در پنل کاربری'
    });
    fireEmail(ADMIN_EMAIL(),'tuition_confirmed_admin',{
     subject:`پرداخت شهریه آکادمی (${name})`,
     title:'ثبت پرداخت جدید شهریه آکادمی',
     intro:`وضعیت ثبت‌نام: ${out.state}`,
     rows:[['دانشجو',name],['دوره',out.course],['مبلغ',toman],['کد رهگیری',out.refId]]
    });
   }catch{}
  })();
 }
 return out.state;
}
export const tuitionAuthority=/^A[a-zA-Z0-9]{35}$/;
export function reviewList(db:DataSource,resolved:boolean){return db.query(`SELECT t.authority,t.amount_irr,t.reference,t.created_at,t.claimed_at,t.outcome,c.course,c.instructor,c.starts_at,c.capacity,(SELECT count(*)::int FROM academy_enrolments WHERE cohort=c.id) AS enrolled,u.username AS claimed_by FROM tuition_payments t JOIN academy_cohorts c ON c.id=t.cohort LEFT JOIN staff_accounts u ON u.id=t.claimed_by WHERE t.state='review' AND (t.outcome IS NOT NULL)=$1 ORDER BY t.created_at LIMIT 20`,[resolved])}
export function claimReview(db:DataSource,authority:string,staff:string){if(!tuitionAuthority.test(authority))throw new BadRequestException();return db.query(`WITH u AS (UPDATE tuition_payments SET claimed_by=$2,claimed_at=now() WHERE authority=$1 AND state='review' AND outcome IS NULL AND claimed_by IS NULL RETURNING authority) SELECT * FROM u`,[authority,staff]).then(r=>{if(!r.length)throw new ConflictException();return {ok:true}})}
export function resolveReview(db:DataSource,authority:string,staff:string,outcome:'admitted'|'rejected'){if(!tuitionAuthority.test(authority))throw new BadRequestException();return db.transaction(async m=>{
 const [p]=await m.query('SELECT t.*,starts_at FROM tuition_payments t JOIN academy_cohorts c ON c.id=t.cohort WHERE authority=$1 FOR UPDATE OF t',[authority]);if(!p||p.state!=='review'||p.outcome)throw new ConflictException();if(p.claimed_by!==staff)throw new ConflictException();
 if(outcome==='admitted'){if(new Date(p.starts_at)<=new Date())throw new ConflictException();await m.query('INSERT INTO academy_enrolments(cohort,client_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[p.cohort,p.client_id]);}
 await m.query("UPDATE tuition_payments SET outcome=$2,resolved_by=$3,resolved_at=now() WHERE authority=$1",[authority,outcome,staff]);
 void (async()=>{
  try{
   const [cl]=await db.query('SELECT full_name,username,email FROM client_accounts WHERE id=$1',[p.client_id]);
   const admitted=outcome==='admitted';
   fireEmail(cl?.email,'tuition_review_outcome',{
    subject:admitted?'تأیید نهایی ثبت‌نام دوره آکادمی — آرامش بادصبا':'نتیجه بررسی ثبت‌نام دوره آکادمی — آرامش بادصبا',
    title:admitted?'ثبت‌نام شما در دوره تأیید شد':'ثبت‌نام شما در این دوره پذیرفته نشد',
    intro:admitted?`${cl?.full_name||cl?.username||''} عزیز، ثبت‌نام شما پس از بررسی مرکز تأیید شد و اکنون می‌توانید از پنل کاربری به محتوای دوره دسترسی داشته باشید.`:`${cl?.full_name||cl?.username||''} عزیز، متأسفانه امکان ثبت‌نام در این دوره میسر نشد. جهت هماهنگی استرداد وجه با پذیرش در تماس باشید.`,
    ctaUrl:PUB_ORIGIN()+'/account/',
    ctaLabel:'مشاهده در پنل کاربری'
   });
  }catch{}
 })();
 return {ok:true};})}
class tuitionOutcome{@IsIn(['admitted','rejected']) outcome!:'admitted'|'rejected'}
@UseGuards(ReceptionGuard) @Controller('api/v1/academy/tuition-reviews') export class TuitionReviewsController{constructor(@Inject(DataSource) private db:DataSource){}
 @Get() @Header('Cache-Control','no-store') list(@Query('resolved') r='false'){if(!/^(true|false)$/.test(r))throw new BadRequestException();return reviewList(this.db,r==='true')}
 @Patch(':authority/claim') async claim(@Param('authority') a:string,@Req() req:{staff:{id:string}}){await assertAuditable(this.db,'tuition.payment.claim');return claimReview(this.db,a,req.staff.id)}
 @Patch(':authority/outcome') async resolve(@Param('authority') a:string,@Body() b:tuitionOutcome,@Req() req:{staff:{id:string}}){await assertAuditable(this.db,'tuition.payment.outcome');return resolveReview(this.db,a,req.staff.id,b.outcome)}
}

export const INSTALLMENT_MIN_IRR = 100_000_000; // 10,000,000 Toman

async function ensureInstallmentAuthorityCol(db: DataSource) {
  await db.query('ALTER TABLE installment_items ADD COLUMN IF NOT EXISTS payment_authority text').catch(() => {});
  await db.query('CREATE UNIQUE INDEX IF NOT EXISTS idx_installment_items_authority ON installment_items(payment_authority) WHERE payment_authority IS NOT NULL').catch(() => {});
}

export async function academyInstallmentCheckout(db: DataSource, cohortId: string, clientId: string, countRaw?: unknown) {
  if (!tuitionEnabled()) throw new ServiceUnavailableException('درگاه پرداخت شهریه در حال حاضر فعال نیست');
  await ensureInstallmentAuthorityCol(db);
  const count = [2, 3, 4].includes(Number(countRaw)) ? Number(countRaw) : 3;

  const prep = await db.transaction(async (m) => {
    const [c] = await m.query(
      'SELECT id, course, fee_irr, starts_at, capacity, publisher FROM academy_cohorts WHERE id=$1 AND starts_at>clock_timestamp() FOR UPDATE',
      [cohortId],
    );
    if (!c) throw new ConflictException('این نوبت دوره در دسترس نیست یا زمان ثبت‌نام آن گذشته است');
    const fee = Number(c.fee_irr || 0);
    if (fee < INSTALLMENT_MIN_IRR) {
      throw new BadRequestException('پرداخت قسطی آنلاین فقط برای دوره‌های ۱۰ میلیون تومان به بالا فعال است');
    }
    const [alreadyEnrolled] = await m.query('SELECT 1 FROM academy_enrolments WHERE cohort=$1 AND client_id=$2', [cohortId, clientId]);
    let [plan] = await m.query(
      "SELECT * FROM installment_plans WHERE client_id=$1 AND reference_type='course' AND reference_id=$2 AND status='active' ORDER BY created_at DESC LIMIT 1",
      [clientId, cohortId],
    );
    if (!plan) {
      if (alreadyEnrolled) throw new ConflictException('شما قبلاً در این دوره ثبت‌نام کرده‌اید');
      const [space] = await m.query(
        `SELECT 1 FROM academy_cohorts c WHERE id=$1 AND capacity>${reserved}+(SELECT count(*) FROM academy_enrolments WHERE cohort=$1)`,
        [cohortId],
      );
      if (!space) throw new ConflictException('ظرفیت این نوبت تکمیل شده است');
      const planId = randomUUID();
      const [created] = await m.query(
        `INSERT INTO installment_plans(id,client_id,reference_type,reference_id,total_amount_irr,installments_count,created_by)
         VALUES($1,$2,'course',$3,$4,$5,$6) RETURNING *`,
        [planId, clientId, cohortId, fee, count, c.publisher],
      );
      plan = created;
      const baseAmt = Math.floor(fee / count);
      const firstAmt = fee - baseAmt * (count - 1);
      for (let i = 0; i < count; i++) {
        const amt = i === 0 ? firstAmt : baseAmt;
        const due = new Date(Date.now() + i * 30 * 86400_000).toISOString().slice(0, 10);
        await m.query(
          'INSERT INTO installment_items(id,plan_id,seq_no,amount_irr,due_date) VALUES($1,$2,$3,$4,$5)',
          [randomUUID(), plan.id, i + 1, amt, due],
        );
      }
    }
    const [nextItem] = await m.query(
      "SELECT * FROM installment_items WHERE plan_id=$1 AND status IN ('pending','overdue') ORDER BY seq_no ASC LIMIT 1",
      [plan.id],
    );
    if (!nextItem) throw new ConflictException('تمامی اقساط این دوره پرداخت شده است');
    return { plan, item: nextItem, course: c.course };
  });

  const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
  const result = await gateway('request', {
    amount: Number(prep.item.amount_irr),
    currency: 'IRR',
    description: `قسط ${prep.item.seq_no} از ${prep.plan.installments_count} شهریه دوره (${prep.course})`.slice(0, 200),
    callback_url: `${origin}/api/v1/academy-payments/installment-return`,
  });
  if (result.code !== 100 || !/^A[a-zA-Z0-9]{35}$/.test(result.authority)) {
    throw new BadGatewayException('درگاه زرین‌پال درخواست پرداخت قسط را تأیید نکرد');
  }
  await db.query('UPDATE installment_items SET payment_authority=$2 WHERE id=$1', [prep.item.id, result.authority]);
  return {
    url: startPay + result.authority,
    plan_id: prep.plan.id,
    item_id: prep.item.id,
    seq_no: prep.item.seq_no,
    amount_irr: Number(prep.item.amount_irr),
  };
}

export async function payInstallmentItemOnline(db: DataSource, clientId: string, planId: string, itemId: string) {
  if (!paymentEnabled()) throw new ServiceUnavailableException('درگاه پرداخت آنلاین فعال نیست');
  await ensureInstallmentAuthorityCol(db);
  const [row] = await db.query(
    `SELECT i.*, p.client_id, p.reference_type, p.reference_id, p.installments_count
     FROM installment_items i
     JOIN installment_plans p ON p.id = i.plan_id
     WHERE i.id = $1 AND i.plan_id = $2 AND p.client_id = $3`,
    [itemId, planId, clientId],
  );
  if (!row) throw new NotFoundException('قسط مورد نظر یافت نشد');
  if (row.status === 'paid') throw new ConflictException('این قسط قبلاً پرداخت شده است');

  const origin = (process.env.PUBLIC_ORIGIN || 'https://saba-aramesh.ir').replace(/\/+$/, '');
  const result = await gateway('request', {
    amount: Number(row.amount_irr),
    currency: 'IRR',
    description: `پرداخت قسط ${row.seq_no} از ${row.installments_count} — مؤسسه آرامش بادصبا`.slice(0, 200),
    callback_url: `${origin}/api/v1/academy-payments/installment-return`,
  });
  if (result.code !== 100 || !/^A[a-zA-Z0-9]{35}$/.test(result.authority)) {
    throw new BadGatewayException('درگاه زرین‌پال درخواست را تأیید نکرد');
  }
  await db.query('UPDATE installment_items SET payment_authority=$2 WHERE id=$1', [row.id, result.authority]);
  return { url: startPay + result.authority, amount_irr: Number(row.amount_irr), seq_no: row.seq_no };
}

export async function verifyInstallmentPayment(db: DataSource, authority: string) {
  await ensureInstallmentAuthorityCol(db);
  if (typeof authority !== 'string' || !/^A[a-zA-Z0-9]{35}$/.test(authority)) {
    return { ok: false, refId: '' };
  }
  const [row] = await db.query(
    `SELECT i.*, p.client_id, p.reference_type, p.reference_id, p.installments_count
     FROM installment_items i
     JOIN installment_plans p ON p.id = i.plan_id
     WHERE i.payment_authority = $1`,
    [authority],
  );
  if (!row) return { ok: false, refId: '' };
  if (row.status === 'paid') return { ok: true, refId: String(row.payment_ref || '') };

  const v = await gateway('verify', { authority, amount: Number(row.amount_irr) });
  if (![100, 101].includes(v.code) || !/^\d{1,24}$/.test(String(v.ref_id)) || String(v.ref_id) === '0') {
    return { ok: false, refId: '' };
  }
  const refId = String(v.ref_id);
  await db.transaction(async (m) => {
    await m.query(
      "UPDATE installment_items SET status='paid', paid_at=now(), payment_ref=$2 WHERE id=$1 AND status IN ('pending','overdue')",
      [row.id, refId],
    );
    await m.query(
      "UPDATE installment_plans SET status='completed' WHERE id=$1 AND NOT EXISTS(SELECT 1 FROM installment_items WHERE plan_id=$1 AND status<>'paid')",
      [row.plan_id],
    );
    if (row.reference_type === 'course') {
      await m.query(
        'INSERT INTO academy_enrolments(cohort,client_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
        [row.reference_id, row.client_id],
      );
    }
  });

  void (async () => {
    try {
      const [cl] = await db.query('SELECT full_name,username,email FROM client_accounts WHERE id=$1', [row.client_id]);
      const name = cl?.full_name || cl?.username || 'دانشجو';
      const toman = Math.round(Number(row.amount_irr) / 10).toLocaleString('fa-IR') + ' تومان';
      fireEmail(cl?.email, 'installment_paid', {
        subject: `رسید پرداخت قسط ${row.seq_no} از ${row.installments_count} — آرامش بادصبا`,
        title: `پرداخت قسط ${row.seq_no} با موفقیت تأیید شد`,
        intro: `${name} عزیز، پرداخت قسط شماره ${row.seq_no} از ${row.installments_count} شما با موفقیت ثبت شد.`,
        rows: [
          ['مبلغ قسط', toman],
          ['کد رهگیری زرین‌پال', refId],
        ],
        ctaUrl: PUB_ORIGIN() + '/account/?tab=finance',
        ctaLabel: 'مشاهده طرح اقساط در پنل کاربری',
      });
      fireEmail(ADMIN_EMAIL(), 'installment_paid_admin', {
        subject: `پرداخت قسط آنلاین (${name})`,
        title: `پرداخت قسط ${row.seq_no} از ${row.installments_count}`,
        intro: `مبلغ: ${toman} | کد پیگیری: ${refId}`,
      });
    } catch {}
  })();

  return { ok: true, refId };
}

@Controller('api/v1/academy-payments') export class TuitionController{constructor(@Inject(DataSource) private db:DataSource){} @Get('return') @Header('Cache-Control','no-store') @Redirect('/account/',303) async callback(@Query('Authority') a:string,@Query('Status') s:string){if(s==='OK')await verifyTuition(this.db,a);return {url:'/account/'}} @Get('installment-return') @Header('Cache-Control','no-store') @Redirect('/account/?tab=finance',303) async installmentCallback(@Query('Authority') a:string,@Query('Status') s:string){if(s==='OK'){try{const r=await verifyInstallmentPayment(this.db,a);if(r.ok)return {url:'/account/?tab=finance&installment_paid=1&ref='+encodeURIComponent(r.refId)};}catch{}}return {url:'/account/?tab=finance&installment_paid=0'};}}
