'use client';
import Bi from './Bi';
import {JalaliDateInput} from './JalaliCalendar';
import './staff-portal.css';
import {OpenExams} from './AcademyExam';
import TuitionReviews from './TuitionReviews';
import CashDesk from './CashDesk';
import SpecialistDesk from './SpecialistDesk';
import ManagerDesk from './ManagerDesk';
import FinanceAdvancedDesk from './FinanceAdvancedDesk';
import {PublishCohort} from './Cohorts';
import FinanceDesk from './FinanceDesk';
import SessionDesk from './SessionDesk';
import ReceptionReport from './ReceptionReport';
import SlotEditor from './SlotEditor';
import {useRef,useState} from 'react';
import {SupportQueue} from './SupportAcademyDesk';
import SiteHeader from './SiteHeader';

type State='new'|'in_progress'|'closed';
type EventRow={actor?:string;kind:'created'|'baseline'|'changed';previous:State|null;status:State;at:string};
type Item={id:string;topic:string;email:string;locale:string;created_at:string;status:State;assigned_to?:string|null;assigned_username?:string|null;lead_category?:string;next_followup_at?:string|null;followup_count?:number};
type Operator={id:string;username:string;role:string};
type Followup={id:string;channel:string;note:string;outcome:string;created_at:string;actor:string|null};
const states:State[]=['new','in_progress','closed'];

export default function Reception({en}:{en:boolean}){
 const t=(a:string,b:string)=>en?b:a,root=en?'/en/':'/';
 const labels=[t('تازه','New'),t('در پیگیری','In progress'),t('بسته','Closed')];
 const [mode,setMode]=useState<'locked'|'live'>('locked'),[items,setItems]=useState<Item[]>([]),[state,setState]=useState<State>('new'),[page,setPage]=useState(0),[more,setMore]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const token=useRef('');
 const [readOnly,setReadOnly]=useState(false);
 const [role,setRole]=useState(''),[refundApprover,setRefundApprover]=useState(false);
 const [expanded,setExpanded]=useState(''),[events,setEvents]=useState<EventRow[]>([]),[operators,setOperators]=useState<Operator[]>([]),[followupOpen,setFollowupOpen]=useState(''),[followups,setFollowups]=useState<Followup[]>([]);

 function collapse(){setExpanded('');setEvents([])}
 function history(item:Item){
  if(expanded===item.id){collapse();return}
  void run(async()=>{const rows=await request(`/api/v1/reception/${item.id}/history`);setEvents(rows);setExpanded(item.id)});
 }
 function lock(){setReadOnly(false);setRole('');setRefundApprover(false);collapse();token.current='';setMode('locked');setItems([]);setState('new');setPage(0);setMore(false);setMessage('')}
 async function request(url:string,opts:RequestInit={}){
  const r=await fetch(url,{...opts,cache:'no-store',headers:{Authorization:`Bearer ${token.current}`,...(opts.body&&!(opts.body instanceof FormData)?{'Content-Type':'application/json'}:{})}});
  if(r.status===401){lock();throw Error(t('دسترسی تأیید نشد.','Access was not authorised.'))}
  if(!r.ok&&url.startsWith('/api/v1/availability'))throw Error(r.status===409?t('این زمان با جلسهٔ دیگری هم‌پوشانی دارد.','Time overlaps another session.'):t('تغییر تقویم انجام نشد. تاریخ و دسترسی را بررسی کنید.','Calendar update failed. Check the date and permissions.'));
  if(!r.ok){
   const detail=await r.clone().json().catch(()=>null);
   const msg=Array.isArray(detail?.message)?detail.message.join(' · '):typeof detail?.message==='string'?detail.message:null;
   throw Error(msg||(r.status===409?t('وضعیت تغییر کرده است. فهرست را تازه کنید.','Status changed. Refresh the queue.'):t('درخواست کامل نشد. دوباره امتحان کنید.','Request failed. Please try again.')));
  }
  if(r.headers.get('content-disposition')?.includes('attachment')){
   const disposition=r.headers.get('content-disposition')||'';
   const filename=disposition.match(/filename=\"?([^\";]+)\"?/i)?.[1]||'download';
   return {blob:await r.blob(),filename};
  }
  return r.json();
 }
 async function load(st:State,p:number){const data=await request(`/api/v1/reception?status=${st}&page=${p}`);setMode('live');setItems(data.items);setMore(data.more);setState(st);setPage(p)}
 async function run(fn:()=>Promise<void>){setBusy(true);setMessage('');try{await fn()}catch(e){setMessage(e instanceof Error?e.message:t('خطا','Error'))}finally{setBusy(false)}}
 async function loadOperators(){try{const ops=await request('/api/v1/crm/operators');if(Array.isArray(ops))setOperators(ops);}catch{}}
 async function toggleFollowups(id:string){if(followupOpen===id){setFollowupOpen('');return}await run(async()=>{const rows=await request(`/api/v1/crm/requests/${id}/followups`);setFollowups(Array.isArray(rows)?rows:[]);setFollowupOpen(id);if(!operators.length)await loadOperators()})}
 function select(st:State,p=0){collapse();setFollowupOpen('');void run(async()=>{await load(st,p);if(!operators.length)await loadOperators()})}
 function update(item:Item,next:State){collapse();void run(async()=>{await request('/api/v1/reception/'+item.id,{method:'PATCH',body:JSON.stringify({previous:item.status,status:next})});await load(state,items.length===1&&page>0?page-1:page)})}

 const roleLabel=({super_admin:t('مدیر ارشد','Super Admin'),manager:t('مدیر','Manager'),reception:t('پذیرش','Reception'),specialist:t('متخصص','Specialist'),viewer:t('مشاهده‌گر','Viewer'),senior_supervisor:t('ناظر ارشد','Senior Supervisor')}[role]||role);

 const crmInbox=<section className="sp-card">
  <div className="sp-card-head">
   <div><h3>{t('صندوق درخواست‌های تماس و پیگیری (CRM)','Contact requests & CRM queue')}</h3><p>{t('مدیریت سرنخ‌ها، ارجاع به اپراتور و ثبت گزارش تماس‌های پیگیری.','Manage leads, assign operators, and log follow-up calls.')}</p></div>
   <button type="button" className="outline" disabled={busy} onClick={()=>select(state,page)}>{t('تازه‌سازی','Refresh')}</button>
  </div>
  <div className="desk-tabs">{states.map((st,i)=><button type="button" disabled={busy} aria-pressed={state===st} key={st} onClick={()=>select(st)}>{labels[i]}</button>)}</div>
  {items.map(i=><article className="desk-item" key={i.id}>
   <strong>{({academy:t('آکادمی','Academy'),general:t('اطلاعات عمومی','General information'),counselling:t('مشاوره','Counselling')} as Record<string,string>)[i.topic]||i.topic}</strong>
   <p dir="ltr">{i.email}</p>
   <small>{new Date(i.created_at).toLocaleDateString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran'})} · {i.locale==='fa'?'فارسی':'English'}</small>
   <label>{t('وضعیت درخواست','Request status')}<select disabled={busy||readOnly} value={i.status} onChange={e=>update(i,e.target.value as State)}>{states.map((s,k)=><option value={s} key={s}>{labels[k]}</option>)}</select></label>
   <small>{t('اپراتور مسئول: ','Assigned operator: ')}<bdi>{i.assigned_username||t('تخصیص‌داده‌نشده','Unassigned')}</bdi>{i.lead_category?` · ${t('دسته: ','Category: ')}${i.lead_category}`:''}{i.followup_count?` · ${i.followup_count} ${t('پیگیری','follow-ups')}`:''}</small>
   {!readOnly&&<details className="desk-item" onToggle={e=>{if(e.currentTarget.open&&!operators.length)void loadOperators()}}><summary>{t('ارجاع به اپراتور و دسته‌بندی سرنخ (CRM)','Assign operator & categorize lead (CRM)')}</summary><form onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const nextRaw=String(fd.get('next_followup_at')||'').trim();void run(async()=>{await request(`/api/v1/crm/requests/${i.id}/assign`,{method:'PATCH',body:JSON.stringify({assigned_to:String(fd.get('assigned_to')||'')||null,lead_category:String(fd.get('lead_category')||'general'),next_followup_at:nextRaw?new Date(nextRaw).toISOString():null})});setMessage(t('ارجاع سرنخ ذخیره شد.','Lead assignment saved.'));await load(state,page)})}}><label>{t('اپراتور مسئول','Operator')}<select name="assigned_to" defaultValue={i.assigned_to||''}><option value="">{t('بدون تخصیص','Unassigned')}</option>{operators.map(o=><option key={o.id} value={o.id}>{o.username} ({o.role})</option>)}</select></label><label>{t('دسته‌بندی درخواست','Lead category')}<select name="lead_category" defaultValue={i.lead_category||'general'}><option value="general">{t('عمومی','General')}</option><option value="counselling">{t('مشاوره','Counselling')}</option><option value="academy">{t('آکادمی','Academy')}</option><option value="assessment">{t('آزمون','Assessment')}</option><option value="urgent">{t('پیگیری فوری','Urgent follow-up')}</option></select></label><label>{t('زمان پیگیری بعدی (اختیاری)','Next follow-up (optional)')}<JalaliDateInput en={en} mode="datetime" name="next_followup_at"/></label><button className="solid" disabled={busy}>{t('ثبت ارجاع','Save assignment')}</button></form></details>}
   <div className="actions">
    <button type="button" className="outline" disabled={busy} onClick={()=>void toggleFollowups(i.id)} aria-expanded={followupOpen===i.id}>{t('تماس‌ها و یادداشت‌های پیگیری','Follow-up calls & notes')}</button>
    <button type="button" className="timeline-toggle" disabled={busy} onClick={()=>history(i)} aria-expanded={expanded===i.id}>{t('تاریخچهٔ درخواست','Request history')}</button>
   </div>
   {followupOpen===i.id&&<div className="desk-history">{!readOnly&&<form onSubmit={e=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f);void run(async()=>{await request(`/api/v1/crm/requests/${i.id}/followups`,{method:'POST',body:JSON.stringify({channel:String(fd.get('channel')||'phone'),outcome:String(fd.get('outcome')||'contacted'),note:String(fd.get('note')||'')})});f.reset();const rows=await request(`/api/v1/crm/requests/${i.id}/followups`);setFollowups(Array.isArray(rows)?rows:[]);await load(state,page)})}}><label>{t('کانال ارتباط','Channel')}<select name="channel"><option value="phone">{t('تماس تلفنی','Phone call')}</option><option value="sms">{t('پیامک','SMS')}</option><option value="email">{t('ایمیل','Email')}</option><option value="in_person">{t('حضوری','In person')}</option><option value="note">{t('یادداشت داخلی','Internal note')}</option></select></label><label>{t('نتیجه پیگیری','Outcome')}<input name="outcome" maxLength={60} defaultValue={t('تماس برقرار شد','Contacted')}/></label><label>{t('گزارش پیگیری (بدون اطلاعات بالینی)','Follow-up note (no clinical details)')}<textarea name="note" required rows={2} maxLength={2000}/></label><button className="solid" disabled={busy}>{t('ثبت تماس پیگیری','Log follow-up')}</button></form>}{followups.length===0&&<p>{t('هنوز پیگیری‌ای ثبت نشده است.','No follow-ups logged yet.')}</p>}<ol>{followups.map(f=><li key={f.id}><strong>{f.channel} · {f.outcome}</strong><p dir="auto">{f.note}</p><small>{f.actor||'—'} · {new Date(f.created_at).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small></li>)}</ol></div>}
   {expanded===i.id&&<div className="desk-history"><small>{t('آخرین ۵۰ رویداد · به وقت تهران','Latest 50 events · Tehran time')}</small><ol>{events.map((e,n)=><li key={n}><strong>{e.kind==='baseline'?t('وضعیت در آغاز ثبت تاریخچه','State when tracking began'):e.kind==='created'?t('ثبت درخواست','Request created'):t('تغییر وضعیت','Status change')}</strong><span>{e.previous?labels[states.indexOf(e.previous)]+t(' به ',' to '):''}{labels[states.indexOf(e.status)]}</span>{e.actor&&<small>{t('کاربر: ','Operator: ')}{e.actor}</small>}<time dateTime={e.at}>{new Date(e.at).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</time></li>)}</ol></div>}
  </article>)}
  {!items.length&&<p>{t('درخواستی در این وضعیت نیست.','No requests in this queue.')}</p>}
  <div className="desk-tabs">{page>0&&<button type="button" disabled={busy} onClick={()=>select(state,page-1)}>{t('قبلی','Previous')}</button>}{more&&<button type="button" disabled={busy} onClick={()=>select(state,page+1)}>{t('بعدی','Next')}</button>}</div>
 </section>;

 const superAdminOps=<>
  <SlotEditor en={en} request={request} busy={busy} run={run}/>
  <SessionDesk en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
  <CashDesk en={en} request={request} run={run} busy={busy}/>
  <TuitionReviews {...{en,request,run,busy}}/>
  <OpenExams {...{en,request,run,busy}}/>
  <FinanceDesk key={mode} en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
  <ReceptionReport en={en} request={request} busy={busy} run={run}/>
  {crmInbox}
 </>;

 return <><SiteHeader en={en} switchHref={root+'reception/'} minimal/><main id="main">
  <section className="sp-hero"><div className="wrap sp-hero-inner">
   <div>
    <span className="sp-hero-tag">{t('مؤسسه آرامش بادصبا · پنل اختصاصی','Aramesh Badsaba · Staff Portal')}</span>
    <h1>{mode==='live'&&['manager','super_admin'].includes(role)?t('پیشخوان مدیریت کلینیک و آکادمی','Clinic & Academy Management Dashboard'):mode==='live'&&role==='specialist'?t('میز کار متخصص','Specialist Workspace'):t('میز کار مدیریت و پذیرش','Management & Reception Workspace')}</h1>
    <p>{t('مدیریت متمرکز نوبت‌ها، مراجعان، آکادمی، آزمون‌ها و مالی؛ کاملاً تفکیک‌شده از پرونده‌های بالینی.','Centralised booking, client, academy, assessment, and finance operations, separated from clinical records.')}</p>
   </div>
  </div></section>

  <section className="sp-shell"><div className="wrap">
   {mode==='locked'?<div className="sp-auth-wrap"><section className="sp-auth-card">
    <div className="sp-auth-head">
     <div className="sp-auth-badge" aria-hidden="true"><Bi name="bi-shield-lock" /></div>
     <h2>{t('ورود کارکنان و مدیریت','Staff & Manager Sign In')}</h2>
     <p>{t('احراز هویت دوعاملی با گذرواژه و کد ۶ رقمی برنامهٔ رمزساز','Two-factor sign-in with password and 6-digit authenticator code')}</p>
    </div>
    <form onSubmit={e=>{e.preventDefault();const f=e.currentTarget;const fields=new FormData(f);void run(async()=>{const r=await request('/api/v1/staff/login',{method:'POST',body:JSON.stringify({username:String(fields.get('username')).trim().toLowerCase(),password:fields.get('password'),code:String(fields.get('otp')).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/\D/g,'')})});token.current=r.token;f.reset();setReadOnly(r.role==='viewer');setRole(r.role);setRefundApprover(Boolean(r.refund_approver));await load('new',0)})}}>
     <label>{t('نام کاربری','Username')}<input name="username" autoComplete="username" dir="ltr" required/></label>
     <label>{t('گذرواژه','Password')}<input autoComplete="current-password" type="password" required name="password" dir="ltr"/></label>
     <label>{t('کد شش‌رقمی برنامهٔ رمزساز','Six-digit authenticator code')}<input className="sp-otp-input" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9۰-۹٠-٩]{6}" maxLength={6} required name="otp" dir="ltr" placeholder="••••••"/></label>
     <button disabled={busy} className="solid" style={{width:'100%',minHeight:'48px',fontSize:'15px'}}>{busy?t('در حال ورود…','Signing in…'):t('ورود امن به میز کار','Sign in securely')}</button>
    </form>
    {message&&<p className="sp-status" role="alert" style={{marginTop:'14px'}}>{message}</p>}
   </section></div>
   :<div className="sp-workspace">
    <div className="sp-topbar">
     <div className="sp-topbar-title">
      <h2>{['manager','super_admin'].includes(role)?t('داشبورد مدیریت','Management Dashboard'):role==='specialist'?t('میز کار متخصص','Specialist Desk'):t('میز کار پذیرش','Reception Desk')}</h2>
      {role&&<span className="role-badge">{roleLabel}</span>}
      <span className="sp-live-dot">{t('نشست فعال','Active session')}</span>
     </div>
     <button type="button" className="sp-exit-btn" disabled={busy} onClick={()=>void run(async()=>{await request('/api/v1/staff/logout',{method:'POST'});lock()})}>{t('خروج امن','Sign out')}</button>
    </div>

    {(busy||message)&&<p className={'sp-status'+(busy?' is-busy':'')} role="status">{busy?t('در حال پردازش…','Working…'):message}</p>}

    {role==='specialist'&&<SpecialistDesk en={en} request={request} run={run} busy={busy}/>}
    {['manager','super_admin'].includes(role)&&<ManagerDesk en={en} role={role} refundApprover={refundApprover} request={request} run={run} busy={busy} operationsSlot={role==='super_admin'?superAdminOps:undefined}/>}

    {role==='reception'&&<div className="sp-section-stack">
     <SupportQueue en={en} request={request} busy={busy}/>
     {refundApprover&&<FinanceAdvancedDesk en={en} role={role} refundApprover={refundApprover} request={request} run={run} busy={busy}/>}
     <TuitionReviews {...{en,request,run,busy}}/>
     <OpenExams {...{en,request,run,busy}}/>
     <PublishCohort {...{en,request,run,busy}}/>
     <FinanceDesk key={mode} en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
     <SessionDesk en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
     <ReceptionReport en={en} request={request} busy={busy} run={run}/>
     <CashDesk en={en} request={request} run={run} busy={busy}/>
     <SlotEditor en={en} request={request} busy={busy} run={run}/>
     {crmInbox}
    </div>}

    {role==='viewer'&&<div className="sp-section-stack">
     <FinanceDesk key={mode} en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
     <SessionDesk en={en} readOnly={readOnly} busy={busy} run={run} request={request}/>
     <ReceptionReport en={en} request={request} busy={busy} run={run}/>
     {crmInbox}
    </div>}
   </div>}
  </div></section>
 </main></>;
}
