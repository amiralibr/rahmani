'use client';
import Bi from './Bi';
import {formatJalaliFromIsoDate} from './jalali';
import {JalaliDateInput} from './JalaliCalendar';
import {useState} from 'react';
type Props={en:boolean;role:string;refundApprover?:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>};
type InstRow={amount_irr:number;due_date:string};

function toSlug(v:string){
 return v.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90);
}
function addMonthsIso(baseIso:string,months:number){
 const d=new Date(baseIso+'T12:00:00Z');
 if(Number.isNaN(d.getTime()))return baseIso;
 d.setUTCMonth(d.getUTCMonth()+months);
 return d.toISOString().slice(0,10);
}

export default function FinanceAdvancedDesk({en,role,refundApprover=false,busy,run,request}:Props){
 const t=(fa:string,b:string)=>en?b:fa,loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [discounts,setDiscounts]=useState<any[]>([]),[packages,setPackages]=useState<any[]>([]),[settlements,setSettlements]=useState<any[]>([]),[installments,setInstallments]=useState<any[]>([]);
 const [options,setOptions]=useState<{clients:any[];bookings:any[];packages:any[];cohorts:any[]}>({clients:[],bookings:[],packages:[],cohorts:[]});
 const [payRefs,setPayRefs]=useState<Record<string,string>>({}),[error,setError]=useState(''),[info,setInfo]=useState('');
 const [notes,setNotes]=useState<Record<string,string>>({}),[refs,setRefs]=useState<Record<string,string>>({}),[early,setEarly]=useState<Record<string,boolean>>({});
 const [deptReport,setDeptReport]=useState<any>(null),[deptFrom,setDeptFrom]=useState(''),[deptTo,setDeptTo]=useState('');

 // Session package creation state (auto slug from EN title)
 const [pkgTitleEn,setPkgTitleEn]=useState(''),[pkgSlug,setPkgSlug]=useState(''),[pkgSlugManual,setPkgSlugManual]=useState(false);

 // Visual installment plan builder (ZERO JSON / ZERO raw UUID typing)
 const [instClient,setInstClient]=useState('');
 const [instType,setInstType]=useState<'booking'|'package'|'course'>('booking');
 const [instRef,setInstRef]=useState('');
 const [instTotal,setInstTotal]=useState<number>(1000000);
 const [instCount,setInstCount]=useState<number>(2);
 const [instFirstDate,setInstFirstDate]=useState<string>(()=>new Date(Date.now()+7*86400000).toISOString().slice(0,10));
 const [instRows,setInstRows]=useState<InstRow[]>(()=>[
  {amount_irr:500000,due_date:new Date(Date.now()+7*86400000).toISOString().slice(0,10)},
  {amount_irr:500000,due_date:addMonthsIso(new Date(Date.now()+7*86400000).toISOString().slice(0,10),1)},
 ]);

 const superAdmin=role==='super_admin';
 const num=(n:any)=>Number(n||0).toLocaleString(loc);
 const planStatus=(s:string)=>({active:t('فعال','Active'),completed:t('تسویه‌شده','Completed'),defaulted:t('معوق','Defaulted')}[s]||s);
 const itemStatus=(s:string)=>({pending:t('در انتظار پرداخت','Pending'),paid:t('پرداخت‌شده','Paid'),overdue:t('سررسید گذشته','Overdue')}[s]||s);
 const settleStatus=(s:string)=>({pending:t('در انتظار ۷۲ ساعت','Waiting 72h'),eligible:t('آماده تسویه','Eligible'),settled:t('تسویه‌شده','Settled')}[s]||s);

 async function act(f:()=>Promise<any>){
  setError('');setInfo('');
  try{await run(async()=>{try{await f()}catch(e:any){setError(String(e?.message||e));throw e}})}
  catch(e:any){setError(String(e?.message||e))}
 }
 async function loadOptions(){
  try{
   const o=await request('/api/v1/manager/finance/installments/options');
   setOptions({
    clients:Array.isArray(o?.clients)?o.clients:[],
    bookings:Array.isArray(o?.bookings)?o.bookings:[],
    packages:Array.isArray(o?.packages)?o.packages:[],
    cohorts:Array.isArray(o?.cohorts)?o.cohorts:[],
   });
  }catch{}
 }
 async function loadDiscounts(){setDiscounts(await request('/api/v1/manager/finance/discounts'))}
 async function loadPackages(){const [p]=await Promise.all([request('/api/v1/manager/finance/packages'),loadOptions()]);setPackages(Array.isArray(p)?p:[])}
 async function loadSettlements(){setSettlements(await request('/api/v1/manager/finance/settlements'))}
 async function loadInstallments(){const [ins]=await Promise.all([request('/api/v1/manager/finance/installments'),loadOptions()]);setInstallments(Array.isArray(ins)?ins:[])}
 async function loadDeptRevenue(f=deptFrom,to=deptTo){const q=new URLSearchParams({...(f?{from:f}:{}),...(to?{to}:{})});setDeptReport(await request('/api/v1/manager/finance/revenue-by-department'+(q.toString()?'?'+q.toString():'')))}

 function splitInstallments(total=instTotal,count=instCount,firstDate=instFirstDate){
  const n=Math.max(2,Math.min(24,Math.floor(Number(count)||2)));
  const tot=Math.max(n,Math.floor(Number(total)||0));
  const base=Math.floor(tot/n);
  const rem=tot-base*n;
  const rows:InstRow[]=Array.from({length:n},(_,i)=>({
   amount_irr:i===n-1?base+rem:base,
   due_date:addMonthsIso(firstDate,i),
  }));
  setInstRows(rows);
 }

 function handleSelectRef(refId:string,kind=instType){
  setInstRef(refId);
  let amt=0;
  if(kind==='booking'){const b=options.bookings.find(x=>x.id===refId);if(b){amt=Number(b.amount_irr||0);if(!instClient&&b.client_id)setInstClient(b.client_id);}}
  else if(kind==='package'){const p=options.packages.find(x=>x.id===refId);if(p)amt=Number(p.price_irr||0);}
  else if(kind==='course'){const c=options.cohorts.find(x=>x.id===refId);if(c)amt=Number(c.fee_irr||0);}
  if(amt>0){setInstTotal(amt);splitInstallments(amt,instCount,instFirstDate);}
 }

 const instSum=instRows.reduce((a,x)=>a+(Number(x.amount_irr)||0),0);
 const instDiff=Number(instTotal||0)-instSum;
 const matchingBookings=instClient?options.bookings.filter(b=>b.client_id===instClient):options.bookings;
 const bookingsToShow=matchingBookings.length?matchingBookings:options.bookings;

 const field=(name:string,label:string,type='text')=><label key={name}>{label}<input name={name} type={type} required={name!=='max_uses'&&name!=='expires_at'} dir={name==='code'||type==='number'?'ltr':undefined}/></label>;

 return <section className="desk-item">
  <h2>{t('امور مالی پیشرفته','Advanced finance')}</h2>
  {error&&<p role="alert">{error}</p>}
  {info&&<p role="status" className="mgr-status-ok">{info}</p>}

  <details className="desk-item" hidden={!['manager','super_admin'].includes(role)} onToggle={e=>{if(e.currentTarget.open)void act(loadDiscounts)}}>
   <summary>{t('کدهای تخفیف','Discount codes')}</summary>
   <form onSubmit={e=>{
    e.preventDefault();const f=e.currentTarget,v=Object.fromEntries(new FormData(f));
    void act(async()=>{
     await request('/api/v1/manager/finance/discounts',{method:'POST',body:JSON.stringify({...v,code:String(v.code).toUpperCase(),value:Number(v.value),max_uses:v.max_uses?Number(v.max_uses):null,min_amount_irr:Number(v.min_amount_irr||0),expires_at:v.expires_at||null})});
     f.reset();setInfo(t('کد تخفیف ایجاد شد.','Discount code created.'));await loadDiscounts();
    });
   }}>
    <div className="mgr-grid-2">
     {field('code',t('کد تخفیف (حروف و عدد انگلیسی، مثلاً BAHAR20)','Code (uppercase, e.g. BAHAR20)'))}
     <label>{t('نوع تخفیف','Discount type')}<select name="discount_type"><option value="percent">{t('درصدی (%)','Percentage (%)')}</option><option value="fixed_irr">{t('مبلغ ثابت (ریال)','Fixed amount (IRR)')}</option></select></label>
     {field('value',t('مقدار تخفیف (درصد یا ریال)','Discount value'),'number')}
     {field('max_uses',t('سقف استفاده (خالی = نامحدود)','Maximum uses (blank = unlimited)'),'number')}
     {field('min_amount_irr',t('حداقل مبلغ سفارش (ریال)','Minimum order amount (IRR)'),'number')}
     {field('expires_at',t('تاریخ انقضا (اختیاری)','Expiry date (optional)'),'datetime-local')}
    </div>
    <button disabled={busy} className="solid">{t('ایجاد کد تخفیف','Create code')}</button>
   </form>
   {discounts.map(d=><article className="desk-item" key={d.id}>
    <strong><bdi>{d.code}</bdi> · {d.discount_type==='percent'?`${d.value}%`:`${num(d.value)} ${t('ریال','IRR')}`}</strong>
    <p>{t('مصرف‌شده: ','Used: ')}{num(d.used_count)}{d.max_uses?` / ${num(d.max_uses)}`:''} · {d.is_active?t('فعال','Active'):t('غیرفعال','Inactive')}</p>
    <button className="outline" disabled={busy||!d.is_active} onClick={()=>void act(async()=>{await request('/api/v1/manager/finance/discounts/'+d.id,{method:'PATCH',body:JSON.stringify({is_active:false})});await loadDiscounts()})}>{t('غیرفعال‌سازی','Deactivate')}</button>
   </article>)}
  </details>

  <details className="desk-item" hidden={!['manager','super_admin'].includes(role)} onToggle={e=>{if(e.currentTarget.open)void act(loadPackages)}}>
   <summary>{t('بسته‌های چندجلسه‌ای','Session packages')}</summary>
   <form onSubmit={e=>{
    e.preventDefault();const f=e.currentTarget,v=Object.fromEntries(new FormData(f));
    void act(async()=>{
     await request('/api/v1/manager/finance/packages',{method:'POST',body:JSON.stringify({...v,slug:pkgSlug.trim()||toSlug(pkgTitleEn),title_en:pkgTitleEn.trim(),sessions_count:Number(v.sessions_count),price_irr:Number(v.price_irr),valid_days:Number(v.valid_days)})});
     f.reset();setPkgTitleEn('');setPkgSlug('');setPkgSlugManual(false);setInfo(t('بسته چندجلسه‌ای تعریف شد.','Session package created.'));await loadPackages();
    });
   }}>
    <div className="mgr-grid-2">
     <label>{t('عنوان فارسی بسته (اگر خالی باشد خودکار ترجمه می‌شود)','Persian title (auto-translated if blank)')}<input name="title_fa" maxLength={200}/></label>
     <label>{t('عنوان انگلیسی بسته (اگر خالی باشد خودکار ترجمه می‌شود)','English title (auto-translated if blank)')}<input name="title_en" dir="ltr" maxLength={200} value={pkgTitleEn} onChange={e=>{setPkgTitleEn(e.target.value);if(!pkgSlugManual)setPkgSlug(toSlug(e.target.value))}}/></label>
     <label>{t('شناسه لاتین (خودکار ساخته می‌شود)','Slug (auto-generated)')}<input name="slug" dir="ltr" placeholder={t('خودکار از عنوان','Auto from title')} value={pkgSlug} onChange={e=>{setPkgSlug(e.target.value);setPkgSlugManual(true)}}/></label>
     {field('sessions_count',t('تعداد جلسات (حداقل ۲)','Sessions count (min 2)'),'number')}
     {field('price_irr',t('قیمت کل بسته (ریال)','Price (IRR)'),'number')}
     {field('valid_days',t('مدت اعتبار (روز)','Validity (days)'),'number')}
    </div>
    <button disabled={busy} className="solid">{t('تعریف بسته','Create package')}</button>
   </form>
   {packages.map(p=><article className="desk-item" key={p.id}>
    <strong>{p.title_fa} / {p.title_en}</strong>
    <p>{num(p.sessions_count)} {t('جلسه','sessions')} · {num(p.price_irr)} {t('ریال','IRR')} · {num(p.valid_days)} {t('روز اعتبار','days validity')}</p>
    <form onSubmit={e=>{
     e.preventDefault();const f=e.currentTarget,v=Object.fromEntries(new FormData(f));
     void act(async()=>{
      await request(`/api/v1/manager/finance/packages/${p.id}/assign`,{method:'POST',body:JSON.stringify(v)});
      f.reset();setInfo(t('بسته پس از ثبت مرجع پرداخت به حساب مراجع تخصیص یافت.','Package assigned to client.'));
     });
    }}>
     <div className="mgr-grid-2">
      <label>{t('انتخاب مراجع','Select client')}
       <select name="client_id" required>
        <option value="">{t('— مراجع را انتخاب کنید —','— Select client —')}</option>
        {options.clients.map(c=><option key={c.id} value={c.id}>{c.username}</option>)}
       </select>
      </label>
      <label>{t('شماره مرجع/پیگیری پرداخت تأییدشده','Verified payment reference')}<input name="payment_ref" required dir="ltr" placeholder="REF-12345"/></label>
     </div>
     <button disabled={busy} className="outline">{t('تخصیص بسته به مراجع','Assign package')}</button>
    </form>
   </article>)}
  </details>

  <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void act(loadInstallments)}}>
   <summary>{t('طرح‌های اقساط','Installment plans')}</summary>
   <p>{t('مراجع و خدمت مربوطه را از فهرست انتخاب کنید و با دکمهٔ «تقسیم خودکار اقساط»، جدول اقساط را بسازید. ثبت طرح، انتقال وجه انجام نمی‌دهد.','Select client and reference from the lists and split installments automatically. No raw JSON or UUIDs required.')}</p>
   <form onSubmit={e=>{
    e.preventDefault();
    if(instDiff!==0){setError(t('جمع مبلغ اقساط باید دقیقاً برابر با مبلغ کل باشد.','Installments sum must exactly equal total amount.'));return;}
    const items=instRows.map((r,idx)=>({seq_no:idx+1,amount_irr:Number(r.amount_irr),due_date:r.due_date}));
    void act(async()=>{
     await request('/api/v1/manager/finance/installments',{method:'POST',body:JSON.stringify({client_id:instClient,reference_type:instType,reference_id:instRef,total_amount_irr:Number(instTotal),items})});
     setInfo(t('طرح اقساط با موفقیت ثبت شد.','Installment plan created.'));
     await loadInstallments();
    });
   }}>
    <div className="mgr-grid-2">
     <label>{t('انتخاب مراجع','Client')}
      <select required value={instClient} onChange={e=>setInstClient(e.target.value)}>
       <option value="">{t('— مراجع را انتخاب کنید —','— Select client —')}</option>
       {options.clients.map(c=><option key={c.id} value={c.id}>{c.username}</option>)}
      </select>
     </label>
     <label>{t('بابت (نوع خدمت)','Reference type')}
      <select value={instType} onChange={e=>{const next=e.target.value as 'booking'|'package'|'course';setInstType(next);setInstRef('')}}>
       <option value="booking">{t('جلسه مشاوره','Counselling booking')}</option>
       <option value="package">{t('بسته چندجلسه‌ای','Session package')}</option>
       <option value="course">{t('دوره آکادمی','Academy course')}</option>
      </select>
     </label>
     <label>{t('انتخاب مورد مربوطه','Select item')}
      <select required value={instRef} onChange={e=>handleSelectRef(e.target.value)}>
       <option value="">{t('— یک مورد انتخاب کنید —','— Select an item —')}</option>
       {instType==='booking'&&bookingsToShow.map(b=><option key={b.id} value={b.id}>{b.client_username} · {b.starts_at?new Date(b.starts_at).toLocaleDateString(loc,{timeZone:'Asia/Tehran'}):''} · {num(b.amount_irr)} {t('ریال','IRR')}</option>)}
       {instType==='package'&&options.packages.map(p=><option key={p.id} value={p.id}>{en?p.title_en:p.title_fa} · {num(p.price_irr)} {t('ریال','IRR')}</option>)}
       {instType==='course'&&options.cohorts.map(c=><option key={c.id} value={c.id}>{en?(c.title_en||c.course):(c.title_fa||c.course)} · {c.instructor} · {num(c.fee_irr)} {t('ریال','IRR')}</option>)}
      </select>
     </label>
     <label>{t('مبلغ کل (ریال)','Total amount (IRR)')}<input type="number" dir="ltr" min={2} required value={instTotal} onChange={e=>setInstTotal(Number(e.target.value)||0)}/></label>
     <label>{t('تعداد قسط (۲ تا ۲۴)','Number of installments (2–24)')}<input type="number" dir="ltr" min={2} max={24} value={instCount} onChange={e=>setInstCount(Number(e.target.value)||2)}/></label>
     <label>{t('تاریخ سررسید قسط اول','First due date')}<JalaliDateInput en={en} mode="date" value={instFirstDate} onChange={setInstFirstDate}/></label>
    </div>
    <div className="actions">
     <button type="button" className="outline" onClick={()=>splitInstallments()}>{t('تقسیم خودکار اقساط (ماهانه)','Auto-split monthly installments')}</button>
     <button type="button" className="outline" disabled={instRows.length>=24} onClick={()=>setInstRows(r=>[...r,{amount_irr:Math.max(1,instDiff>0?instDiff:0),due_date:addMonthsIso(r[r.length-1]?.due_date||instFirstDate,1)}])}>{t('+ افزودن قسط','+ Add row')}</button>
    </div>
    <div className="mgr-subblock">
     {instRows.map((row,idx)=><div key={idx} className="mgr-inline-row">
      <strong>{t(`قسط ${idx+1}`,`#${idx+1}`)}</strong>
      <label>{t('مبلغ (ریال)','Amount (IRR)')}<input type="number" dir="ltr" min={1} required value={row.amount_irr} onChange={e=>setInstRows(rs=>rs.map((x,k)=>k===idx?{...x,amount_irr:Number(e.target.value)||0}:x))}/></label>
      <label>{t('تاریخ سررسید','Due date')}<JalaliDateInput en={en} mode="date" required value={row.due_date} onChange={v=>setInstRows(rs=>rs.map((x,k)=>k===idx?{...x,due_date:v}:x))}/></label>
      {instRows.length>2&&<button type="button" className="outline" onClick={()=>setInstRows(rs=>rs.filter((_,k)=>k!==idx))}>{t('حذف','Remove')}</button>}
     </div>)}
     <p className={instDiff===0?'mgr-status-ok':'mgr-status-warn'}>
      {t('جمع اقساط: ','Sum: ')}{num(instSum)} {t('ریال','IRR')} — {instDiff===0?<><Bi name="bi-check-lg" /> {t('دقیقاً مطابق با مبلغ کل','Matches total')}</>:t(`اختلاف با مبلغ کل: ${num(instDiff)} ریال`,`Difference: ${num(instDiff)} IRR`)}
     </p>
    </div>
    <button disabled={busy||instDiff!==0} className="solid">{t('ثبت طرح اقساط','Create installment plan')}</button>
   </form>

   <p>{t('ثبت پرداخت هر قسط فقط با شماره مرجع/پیگیری تأییدشده انجام می‌شود.','Recording an installment payment requires a verified payment reference.')}</p>
   {installments.map(plan=><article className="desk-item" key={plan.id}>
    <strong><bdi>{plan.client_username||plan.client_id}</bdi> · {planStatus(plan.status)} · {num(plan.total_amount_irr)} {t('ریال','IRR')}</strong>
    {(plan.items||[]).map((item:any)=><div className="actions" key={item.id}>
     <span>{t(`قسط ${item.seq_no}`,`#${item.seq_no}`)} · {num(item.amount_irr)} {t('ریال','IRR')} · {t('سررسید: ','Due: ')}<bdi>{formatJalaliFromIsoDate(item.due_date,en)}</bdi> · {itemStatus(item.status)}</span>
     {item.status!=='paid'&&<>
      <input aria-label={t('شماره مرجع پرداخت قسط','Installment payment reference')} placeholder={t('شماره پیگیری پرداخت','Payment ref')} value={payRefs[item.id]||''} onChange={e=>setPayRefs(p=>({...p,[item.id]:e.target.value}))} dir="ltr"/>
      <button disabled={busy||!(payRefs[item.id]||'').trim()} onClick={()=>void act(async()=>{await request(`/api/v1/manager/finance/installments/${plan.id}/items/${item.id}/pay`,{method:'POST',body:JSON.stringify({payment_ref:payRefs[item.id]})});await loadInstallments()})}>{t('ثبت پرداخت قسط','Record payment')}</button>
     </>}
    </div>)}
   </article>)}
  </details>

  <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void act(loadSettlements)}}>
   <summary>{t('صف تسویهٔ ۷۲ ساعتهٔ متخصصان','Specialist 72-hour settlements')}</summary>
   <p>{t('ثبت تسویه فقط ثبت مرجع انتقال بانکی است و انتقال وجه خودکار انجام نمی‌دهد. تسویهٔ زودهنگام فقط با دلیل و نقش مدیر ارشد ممکن است.','Records a transfer reference only; early settlement requires a reason and super_admin.')}</p>
   <button className="outline" disabled={busy} onClick={()=>void act(loadSettlements)}>{t('تازه‌سازی صف','Refresh queue')}</button>
   {!settlements.length&&<p>{t('موردی در صف تسویه نیست.','No settlements in queue.')}</p>}
   {settlements.map(s=><article className="desk-item" key={s.id}>
    <strong><bdi>{s.specialist_username}</bdi> · {settleStatus(s.status)}</strong>
    <p>{t('پایان جلسه: ','Completed: ')}{new Date(s.session_completed_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})} ← {t('زمان مجاز تسویه: ','Eligible: ')}{new Date(s.eligible_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})}</p>
    <p><strong>{num(s.amount_irr)} {t('ریال','IRR')}</strong></p>
    {s.status!=='settled'&&<form onSubmit={e=>{e.preventDefault();void act(async()=>{await request(`/api/v1/manager/finance/settlements/${s.id}/settle`,{method:'POST',body:JSON.stringify({transfer_ref:refs[s.id],note:notes[s.id],allow_early:early[s.id]||false})});setInfo(t('مرجع تسویه ثبت شد.','Settlement reference recorded.'));await loadSettlements()})}}>
     <label>{t('شماره مرجع/پیگیری انتقال بانکی','Transfer reference')}<input required value={refs[s.id]||''} onChange={e=>setRefs(r=>({...r,[s.id]:e.target.value}))} dir="ltr"/></label>
     <label>{t('یادداشت / دلیل (اختیاری)','Note / reason')}<textarea value={notes[s.id]||''} onChange={e=>setNotes(r=>({...r,[s.id]:e.target.value}))} maxLength={1000}/></label>
     {superAdmin&&<label className="mgr-check-row"><input type="checkbox" checked={early[s.id]||false} onChange={e=>setEarly(x=>({...x,[s.id]:e.target.checked}))}/>{t('تأیید صریح تسویه زودهنگام','Explicitly approve early settlement')}</label>}
     <button disabled={busy||(!superAdmin&&!refundApprover&&role!=='refund_approver')}>{t('ثبت تسویه','Record settlement')}</button>
    </form>}
   </article>)}
  </details>

  <details className="desk-item" hidden={!['manager','super_admin'].includes(role)} onToggle={e=>{if(e.currentTarget.open)void act(()=>loadDeptRevenue())}}>
   <summary>{t('گزارش درآمد به تفکیک دپارتمان','Revenue by department report')}</summary>
   <p>{t('تفکیک درآمد تأییدشدهٔ آنلاین و حضوری در دپارتمان‌های مشاوره، آکادمی و آزمون‌های روان‌شناختی.','Verified online and cash revenue broken down by counselling department, academy and assessments.')}</p>
   <div className="desk-tabs">
    <label>{t('از تاریخ','From')}<JalaliDateInput en={en} mode="date" value={deptFrom} onChange={setDeptFrom}/></label>
    <label>{t('تا تاریخ','To')}<JalaliDateInput en={en} mode="date" value={deptTo} onChange={setDeptTo}/></label>
    <button type="button" className="outline" disabled={busy} onClick={()=>void act(()=>loadDeptRevenue())}>{t('بروزرسانی گزارش','Run report')}</button>
   </div>
   {deptReport&&<>
    <p><strong>{t('جمع کل درآمد تأییدشده: ','Grand total verified revenue: ')}{num(deptReport.grand_total_irr)} {t('ریال','IRR')}</strong></p>
    <div className="pro-table-wrap"><table><thead><tr><th>{t('دپارتمان','Department')}</th><th>{t('تعداد تراکنش','Transactions')}</th><th>{t('آنلاین (ریال)','Online (IRR)')}</th><th>{t('حضوری/نقدی (ریال)','Cash (IRR)')}</th><th>{t('جمع (ریال)','Total (IRR)')}</th></tr></thead><tbody>{(deptReport.departments||[]).map((d:any)=><tr key={d.key}><td>{en?d.name_en:d.name_fa}</td><td>{num(d.transactions)}</td><td>{num(d.online_irr)}</td><td>{num(d.cash_irr)}</td><td><strong>{num(d.total_irr)}</strong></td></tr>)}</tbody></table></div>
   </>}
  </details>
 </section>;
}
