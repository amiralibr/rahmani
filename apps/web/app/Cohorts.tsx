'use client';
import {JalaliDateInput} from './JalaliCalendar';
import {useEffect,useState} from 'react';
import {courses} from './courses';
import {fetchCmsList,type CmsEntry} from './cms-client';
type Row={payable:boolean;installment_eligible?:boolean;id:string;instructor:string;starts_at:string;fee_irr:number;remaining:number;schedule_fa?:string|null;schedule_en?:string|null};
export function Cohorts({course,en}:{course:string;en:boolean}){
 const t=(a:string,b:string)=>en?b:a;const [rows,set]=useState<Row[]>([]),[tick,refresh]=useState(0),[status,note]=useState(''),[state,load]=useState('loading'),[busy,lock]=useState(false),[instCount,setInstCount]=useState<Record<string,number>>({});
 useEffect(()=>{const ac=new AbortController();fetch(`/api/v1/academy/${course}/cohorts`,{signal:ac.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();set(await r.json());load('ready')}).catch(()=>{if(!ac.signal.aborted)load('error')});return()=>ac.abort()},[course,tick]);
 async function join(id:string,paid=false){lock(true);try{const r=await fetch('/api/v1/client/academy/'+id+(paid?'/checkout':'/enrol'),{method:'POST',headers:{'X-Rahmani-Client':'1'}});if(paid&&r.ok){location.assign((await r.json()).url);return}note(r.ok?t('ثبت‌نام قطعی شد. در حساب شما قابل مشاهده است.','Enrolled. View it in your account.'):r.status===401?t('ابتدا وارد حساب شوید.','Sign in first.'):t('ثبت‌نام ممکن نیست؛ ظرفیت و زمان را بررسی کنید.','Unable to enrol. Check time and availability.'));refresh(x=>x+1)}catch{note(t('ارتباط برقرار نشد.','Connection failed.'))}finally{lock(false)}}
 async function joinInstallment(id:string){
  lock(true);note('');
  try{
   const count=instCount[id]||3;
   const r=await fetch('/api/v1/client/academy/'+id+'/installment-checkout',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({installments_count:count})});
   const d=await r.json().catch(()=>null);
   if(r.ok&&d?.url){location.assign(d.url);return;}
   note(r.status===401?t('برای ثبت‌نام قسطی ابتدا وارد حساب کاربری خود شوید.','Please sign in first to enrol with installments.'):(d?.message||t('شروع پرداخت قسطی ممکن نشد.','Could not start installment checkout.')));
  }catch{note(t('ارتباط برقرار نشد.','Connection failed.'))}finally{lock(false)}
 }
 return <section className="course-save"><h3>{t('نوبت‌های برگزاری','Upcoming cohorts')}</h3>{state==='error'?<button onClick={()=>refresh(x=>x+1)}>{t('تلاش دوباره','Retry')}</button>:state==='loading'?<p>…</p>:!rows.length&&<p>{t('فعلاً نوبتی منتشر نشده است.','No dates published yet.')}</p>}{rows.map(r=>{
  const canInstallment=Boolean((r.installment_eligible||Number(r.fee_irr)>=100_000_000)&&r.payable);
  const cnt=instCount[r.id]||3;
  const perInstToman=Math.round((Number(r.fee_irr)/cnt)/10);
  return <article key={r.id}><strong>{r.instructor}</strong><p>{new Date(r.starts_at).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran'})} · {t('تهران','Tehran')}</p>{(en?r.schedule_en||r.schedule_fa:r.schedule_fa||r.schedule_en)&&<p>{en?r.schedule_en||r.schedule_fa:r.schedule_fa||r.schedule_en}</p>}<p>{r.remaining} {t('جای خالی','places available')} · {r.fee_irr?(en?`${r.fee_irr.toLocaleString('en')} IRR`:`${Math.round(r.fee_irr/10).toLocaleString('fa')} تومان (${r.fee_irr.toLocaleString('fa')} ریال)`):t('رایگان','Free')}</p>{r.fee_irr===0?<button disabled={busy||!r.remaining} onClick={()=>join(r.id)}>{t('ثبت‌نام رایگان','Enrol for free')}</button>:r.payable?<div style={{display:'grid',gap:'10px'}}><button disabled={busy} onClick={()=>join(r.id,true)}>{t('پرداخت یکجای شهریه (زرین‌پال)','Pay full tuition (Zarinpal)')}</button>{canInstallment&&<div style={{padding:'10px 12px',borderRadius:'10px',background:'#f2faf6',border:'1px solid #b7e2cb',display:'grid',gap:'8px'}}><strong style={{color:'#0f633c',fontSize:'13px'}}>{t('امکان پرداخت قسطی (ویژه دوره‌های ۱۰ میلیون تومان به بالا)','Installment payment available (for courses 10M+ Toman)')}</strong><div style={{display:'flex',flexWrap:'wrap',gap:'8px',alignItems:'center'}}><label style={{display:'inline-flex',alignItems:'center',gap:'6px',fontSize:'13px'}}>{t('تعداد اقساط ماهانه:','Monthly installments:')}<select value={cnt} onChange={e=>setInstCount(prev=>({...prev,[r.id]:Number(e.target.value)}))}>{[2,3,4].map(n=><option key={n} value={n}>{n} {t('قسط','installments')}</option>)}</select></label><small style={{color:'#2d5742'}}>{t(`هر قسط حدود ${perInstToman.toLocaleString('fa')} تومان`,`~${Math.round(r.fee_irr/cnt).toLocaleString('en')} IRR/installment`)}</small></div><button type="button" disabled={busy} style={{background:'#0f7a49',borderColor:'#0f7a49',color:'#fff'}} onClick={()=>void joinInstallment(r.id)}>{t('ثبت‌نام و پرداخت قسط اول (زرین‌پال)','Enrol & Pay 1st Installment (Zarinpal)')}</button></div>}</div>:<small>{t('ثبت‌نام پولی هنوز باز نیست.','Paid enrolment is not open.')}</small>}</article>;
 })}<p role="status">{status}</p>{status&&<a href={(en?'/en/':'/')+'account/'}>{t('حساب من','My account')}</a>}</section>
}
export function PublishCohort({en,request,run,busy,managerMode=false}:{en:boolean;request:(s:string,o?:RequestInit)=>Promise<any>;run:(f:()=>Promise<void>)=>Promise<void>;busy:boolean;managerMode?:boolean}){
 const t=(a:string,b:string)=>en?b:a,loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [published,set]=useState(false),[cmsCourses,setCmsCourses]=useState<CmsEntry[]>([]),[existing,setExisting]=useState<any[]>([]);
 async function loadData(){
  const r=await fetchCmsList('course');
  setCmsCourses(r.items);
  if(managerMode){
   try{const list=await request('/api/v1/academy/manager/cohorts');setExisting(Array.isArray(list)?list:[]);}catch{}
  }
 }
 useEffect(()=>{let active=true;void fetchCmsList('course').then(r=>{if(active)setCmsCourses(r.items)});return()=>{active=false}},[]);
 const cmsOptions=cmsCourses.map(x=>({slug:x.slug,label:en?x.title_en:x.title_fa}));
 const legacyOptions=courses.filter(c=>!cmsCourses.some(x=>x.slug===c.id)).map(c=>({slug:c.id,label:c.title[+en]}));
 const options=[...cmsOptions,...legacyOptions];
 const endpoint=managerMode?'/api/v1/academy/manager/cohorts':'/api/v1/academy/cohorts';
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(loadData)}}>
  <summary>{t('انتشار نوبت برگزاری دوره (برای ثبت‌نام هنرجو)','Publish an academy cohort (for student enrolment)')}</summary>
  <p>{t('برای اینکه هنرجویان بتوانند در یک دوره ثبت‌نام کنند، حداقل یک نوبت برگزاری برای آن منتشر کنید.','Publish at least one cohort date so students can enrol in the course.')}</p>
  <form onSubmit={e=>{
   e.preventDefault();const form=e.currentTarget,f=new FormData(form);set(false);
   const link=String(f.get('class_link')||'').trim(),sFa=String(f.get('schedule_fa')||'').trim(),sEn=String(f.get('schedule_en')||'').trim();
   void run(async()=>{
    await request(endpoint,{method:'POST',body:JSON.stringify({course:f.get('course'),instructor:f.get('instructor'),starts_at:new Date(String(f.get('start'))+':00+03:30').toISOString(),capacity:Number(f.get('capacity')),fee_irr:Number(f.get('fee')),...(link?{class_link:link}:{}),...(sFa?{schedule_fa:sFa}:{}),...(sEn?{schedule_en:sEn}:{})})});
    form.reset();set(true);await loadData();
   });
  }}>
   <div className="mgr-grid-2">
    <label>{t('دوره','Course')}<select name="course" required>{options.map(c=><option value={c.slug} key={c.slug}>{c.label}</option>)}</select></label>
    <label>{t('نام مدرس','Instructor')}<input name="instructor" required minLength={2} maxLength={100} placeholder={t('مثلاً: دکتر ابوالفضل رحمانی','e.g. Dr Abolfazl Rahmani')}/></label>
    <label>{t('تاریخ و ساعت شروع (وقت تهران)','Start date & time (Tehran)')}<JalaliDateInput en={en} mode="datetime" name="start" required/></label>
    <label>{t('ظرفیت ثبت‌نام (نفر)','Capacity')}<input type="number" name="capacity" required min={1} max={500} defaultValue={20} dir="ltr"/></label>
    <label>{t('شهریه (ریال — صفر برای رایگان)','Fee (IRR — 0 for free)')}<input type="number" name="fee" required min={0} max={2147483647} defaultValue={0} dir="ltr"/></label>
    <label>{t('لینک کلاس آنلاین (اختیاری، https)','Live class URL (optional, https)')}<input name="class_link" type="url" dir="ltr" maxLength={500} placeholder="https://..."/></label>
    <label>{t('برنامهٔ زمانی جلسات (فارسی، اختیاری)','Schedule (FA, optional)')}<input name="schedule_fa" maxLength={240} placeholder={t('مثلاً: دوشنبه‌ها ساعت ۱۸ تا ۲۰','e.g. Mondays 18:00–20:00')}/></label>
    <label>{t('برنامهٔ زمانی جلسات (انگلیسی، اختیاری)','Schedule (EN, optional)')}<input name="schedule_en" dir="ltr" maxLength={240} placeholder="e.g. Mondays 6–8 PM"/></label>
   </div>
   <div className="actions"><button disabled={busy} className="solid">{t('انتشار نوبت در آکادمی','Publish cohort')}</button><button type="button" className="outline" disabled={busy} onClick={()=>void run(loadData)}>{t('تازه‌سازی فهرست','Refresh')}</button></div>
   {published&&<p role="status" className="mgr-status-ok">{t('نوبت برگزاری با موفقیت منتشر شد و در صفحهٔ دوره نمایش داده می‌شود.','Cohort published and visible on the course page.')}</p>}
  </form>
  {managerMode&&existing.length>0&&<div className="mgr-subblock">
   <h4>{t('نوبت‌های منتشرشده','Published cohorts')} ({existing.length})</h4>
   {existing.map(c=><article key={c.id} className="desk-item">
    <strong>{en?(c.title_en||c.course):(c.title_fa||c.course)}</strong> · <small>{c.instructor}</small>
    <p>{new Date(c.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})} · {t('ثبت‌نام‌شده: ','Enrolled: ')}{c.enrolled}/{c.capacity} · {Number(c.fee_irr)?`${Number(c.fee_irr).toLocaleString(loc)} ${t('ریال','IRR')}`:t('رایگان','Free')}</p>
   </article>)}
  </div>}
 </details>;
}
