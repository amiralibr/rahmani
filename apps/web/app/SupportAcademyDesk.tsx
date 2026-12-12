'use client';
import {useEffect,useState} from 'react';
export function SupportChat({en,request,guest=false}:{en:boolean;request?:(path:string,opts?:RequestInit)=>Promise<any>;guest?:boolean}){const t=(a:string,b:string)=>en?b:a;const [threads,S]=useState<any[]>([]),[selected,Q]=useState<any>(null),[messages,M]=useState<any[]>([]),[error,E]=useState(''),[refresh,R]=useState(0);const [guestToken,G]=useState('');const [form,F]=useState({subject:'',body:'',guest_name:'',guest_phone:''});const api=async(path:string,opts:RequestInit={})=>{const headers:any={'Content-Type':'application/json',...(opts.headers||{})};if(guestToken)headers['X-Support-Guest-Token']=guestToken;if(request)return request(path, {...opts,headers});const r=await fetch('/api/v1/support/threads'+path,{...opts,headers,cache:'no-store'});const d=await r.json().catch(()=>null);if(!r.ok){const er:any=Error(d?.message||t('درخواست انجام نشد.','Request failed.'));er.status=r.status;throw er}return d};useEffect(()=>{try{G(sessionStorage.getItem('rahmani.support.guest')||'')}catch{}},[]);useEffect(()=>{let live=true;api('').then(x=>{if(live){S(Array.isArray(x)?x:[]);E('')}}).catch(e=>{if(live&&!(guest&&e?.status===403))E(String(e.message||e))});return()=>{live=false}},[refresh,guestToken]);useEffect(()=>{if(!selected)return;let live=true;api('/'+selected.id+'/messages').then(x=>live&&M(x)).catch(e=>E(String(e.message||e)));return()=>{live=false}},[selected,refresh,guestToken]);async function create(e:React.FormEvent){e.preventDefault();E('');try{const row=await api('',{method:'POST',body:JSON.stringify(form)});if(row.guest_token){G(row.guest_token);try{sessionStorage.setItem('rahmani.support.guest',row.guest_token)}catch{}}Q(row);F({...form,body:''});R(x=>x+1)}catch(e:any){E(e.message)}}async function send(e:React.FormEvent){e.preventDefault();if(!selected||!form.body.trim())return;try{await api('/'+selected.id+'/messages',{method:'POST',body:JSON.stringify({body:form.body})});F({...form,body:''});R(x=>x+1)}catch(e:any){E(e.message)}}return <section className="desk-item"><h2>{t('گفت‌وگوی پشتیبانی','Support chat')}</h2>{error&&<p role="alert">{error}</p>}<button type="button" className="outline" onClick={()=>R(x=>x+1)}>{t('به‌روزرسانی پیام‌ها','Refresh messages')}</button><div className="actions"><label>{t('گفت‌وگوها','Conversations')}<select value={selected?.id||''} onChange={e=>Q(threads.find(x=>x.id===e.target.value)||null)}><option value="">{t('گفت‌وگوی تازه','New conversation')}</option>{threads.map(x=><option key={x.id} value={x.id}>{x.subject} · ${({open:t('باز','Open'),answered:t('پاسخ‌داده‌شده','Answered'),closed:t('بسته','Closed')}[x.status as string]||x.status)}</option>)}</select></label></div>{selected&&<div aria-live="polite">{messages.map(m=><p key={m.id}><b>{({client:t('مراجع','Client'),guest:t('مهمان','Guest'),staff:t('کارشناس','Staff')}[m.sender_type as string]||m.sender_type)}</b>: {m.body}</p>)}</div>}<form onSubmit={selected?send:create}>{!selected&&<><label>{t('موضوع','Subject')}<input required maxLength={160} value={form.subject} onChange={e=>F({...form,subject:e.target.value})}/></label>{guest&&<><label>{t('نام','Name')}<input required maxLength={120} value={form.guest_name} onChange={e=>F({...form,guest_name:e.target.value})}/></label><label>{t('تلفن (اختیاری)','Phone (optional)')}<input maxLength={32} value={form.guest_phone} onChange={e=>F({...form,guest_phone:e.target.value})}/></label></>}</>}<label>{t('پیام','Message')}<textarea required maxLength={4000} value={form.body} onChange={e=>F({...form,body:e.target.value})}/></label><button className="solid">{selected?t('ارسال پیام','Send message'):t('شروع گفت‌وگو','Start conversation')}</button>{selected&&<button type="button" className="outline" onClick={()=>Q(null)}>{t('گفت‌وگوی تازه','New conversation')}</button>}</form></section>}

export function SupportQueue({en,request,busy}:{en:boolean;request:(path:string,opts?:RequestInit)=>Promise<any>;busy:boolean}){
 const t=(a:string,b:string)=>en?b:a;
 const statusLabel=(s:string)=>({open:t('باز','Open'),answered:t('پاسخ‌داده‌شده','Answered'),closed:t('بسته','Closed')}[s]||s);
 const senderLabel=(s:string)=>({client:t('مراجع','Client'),guest:t('مهمان','Guest'),staff:t('کارشناس','Staff')}[s]||s);
 const [status,S]=useState('open'),[rows,R]=useState<any[]>([]),[selected,Q]=useState<any>(null),[msgs,M]=useState<any[]>([]),[body,B]=useState(''),[err,E]=useState('');
 async function load(){try{E('');R(await request('/api/v1/staff/support/threads?status='+status))}catch(e:any){E(e.message)}}
 useEffect(()=>{void load()},[status]);
 async function select(x:any){Q(x);try{E('');M(await request('/api/v1/staff/support/threads/'+x.id+'/messages'))}catch(e:any){E(e.message)}}
 async function send(e:React.FormEvent){e.preventDefault();try{E('');await request('/api/v1/staff/support/threads/'+selected.id+'/messages',{method:'POST',body:JSON.stringify({body})});B('');await select(selected);await load()}catch(e:any){E(e.message)}}
 async function state(v:string){try{E('');await request('/api/v1/staff/support/threads/'+selected.id,{method:'PATCH',body:JSON.stringify({status:v})});await load();Q({...selected,status:v})}catch(e:any){E(e.message)}}
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void load()}}>
  <summary>{t('صف پشتیبانی و گفت‌وگو با مراجعان','Support queue')} {rows.length>0&&`(${rows.length})`}</summary>
  <div className="actions">
   <label>{t('فیلتر وضعیت','Status')}<select value={status} onChange={e=>S(e.target.value)}>{['open','answered','closed'].map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>
   <button type="button" className="outline" disabled={busy} onClick={()=>void load()}>{t('تازه‌سازی','Refresh')}</button>
  </div>
  {err&&<p role="alert">{err}</p>}
  {!rows.length&&<p>{t('گفت‌وگویی در این وضعیت وجود ندارد.','No conversations in this status.')}</p>}
  <div className="actions">{rows.map(x=><button type="button" className={selected?.id===x.id?'solid':'outline'} key={x.id} onClick={()=>void select(x)}>{x.subject} · {statusLabel(x.status)}</button>)}</div>
  {selected&&<div className="desk-item">
   <h3>{selected.subject}</h3>
   {msgs.map(m=><p key={m.id}><b>{senderLabel(m.sender_type)}</b>: {m.body}</p>)}
   <form onSubmit={send}><label>{t('متن پاسخ','Reply')}<textarea required maxLength={4000} rows={3} value={body} onChange={e=>B(e.target.value)}/></label><button className="solid" disabled={busy}>{t('ارسال پاسخ','Send reply')}</button></form>
   <div className="actions"><button type="button" className="outline" onClick={()=>void state('closed')}>{t('بستن گفت‌وگو','Close conversation')}</button><button type="button" className="outline" onClick={()=>void state('open')}>{t('بازگشایی گفت‌وگو','Reopen conversation')}</button></div>
  </div>}
 </details>;
}

type CandClient={id:string;username:string};
type CandCourse={slug:string;title_fa:string;title_en:string;status:string};
type CandEnrol={client_id:string;username:string;course_slug:string;total_lessons:number;completed_lessons:number};

export function AcademyManager({en,request,busy}:{en:boolean;request:(path:string,opts?:RequestInit)=>Promise<any>;busy:boolean}){
 const t=(a:string,b:string)=>en?b:a,loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [rows,R]=useState<any[]>([]),[certs,C]=useState<any[]>([]),[err,E]=useState(''),[okMsg,setOkMsg]=useState('');
 const [clients,setClients]=useState<CandClient[]>([]),[courses,setCourses]=useState<CandCourse[]>([]),[enrolments,setEnrolments]=useState<CandEnrol[]>([]);
 const [customSlugMode,setCustomSlugMode]=useState(false);
 const emptyLesson={course_slug:'',title_fa:'',title_en:'',summary_fa:'',summary_en:'',lesson_type:'video',sort_order:0,is_published:true,external_url:''};
 const [form,F]=useState<any>(emptyLesson);
 const [certForm,setCertForm]=useState({client_id:'',course_slug:'',recipient_name:'',course_title_fa:'',course_title_en:''});

 async function load(){
  try{
   E('');
   const [lessons,certList,cand]=await Promise.all([
    request('/api/v1/manager/academy/lessons'),
    request('/api/v1/manager/academy/certificates'),
    request('/api/v1/manager/academy/certificates/candidates').catch(()=>({clients:[],courses:[],enrolments:[]})),
   ]);
   R(Array.isArray(lessons)?lessons:[]);
   C(Array.isArray(certList)?certList:[]);
   const cList:CandCourse[]=Array.isArray(cand?.courses)?cand.courses:[];
   setClients(Array.isArray(cand?.clients)?cand.clients:[]);
   setCourses(cList);
   setEnrolments(Array.isArray(cand?.enrolments)?cand.enrolments:[]);
   if(cList.length&&!form.course_slug){
    F((prev:any)=>prev.course_slug?prev:{...prev,course_slug:cList[0].slug});
   }
  }catch(e:any){E(e.message)}
 }
 useEffect(()=>{void load()},[]);

 const courseTitle=(slug:string)=>{const c=courses.find(x=>x.slug===slug);return c?(en?c.title_en:c.title_fa):slug};

 function pickCourseForCert(slug:string){
  const c=courses.find(x=>x.slug===slug);
  setCertForm(prev=>({
   ...prev,
   course_slug:slug,
   course_title_fa:c?.title_fa||prev.course_title_fa,
   course_title_en:c?.title_en||prev.course_title_en,
  }));
 }

 function pickEnrolment(eRow:CandEnrol){
  const c=courses.find(x=>x.slug===eRow.course_slug);
  setCertForm({
   client_id:eRow.client_id,
   course_slug:eRow.course_slug,
   recipient_name:certForm.recipient_name||eRow.username,
   course_title_fa:c?.title_fa||eRow.course_slug,
   course_title_en:c?.title_en||eRow.course_slug,
  });
  setOkMsg(t(`اطلاعات «${eRow.username}» برای دورهٔ «${c?.title_fa||eRow.course_slug}» پر شد. کافی است نام روی گواهی را بررسی و دکمهٔ صدور را بزنید.`,`Pre-filled ${eRow.username} for ${c?.title_en||eRow.course_slug}. Review recipient name and click Issue.`));
 }

 async function save(e:React.FormEvent){
  e.preventDefault();E('');setOkMsg('');
  try{
   const payload={
    course_slug:String(form.course_slug||'').trim(),
    title_fa:String(form.title_fa||'').trim(),
    title_en:String(form.title_en||'').trim(),
    summary_fa:String(form.summary_fa||'').trim(),
    summary_en:String(form.summary_en||'').trim(),
    lesson_type:form.lesson_type,
    sort_order:Number(form.sort_order||0),
    is_published:Boolean(form.is_published),
    external_url:String(form.external_url||'').trim()||null,
   };
   if(form.id){
    const {course_slug:_,...patchPayload}=payload;
    await request('/api/v1/manager/academy/lessons/'+form.id,{method:'PATCH',body:JSON.stringify(patchPayload)});
    setOkMsg(t('تغییرات جلسه ذخیره شد.','Lesson updated.'));
   }else{
    await request('/api/v1/manager/academy/lessons',{method:'POST',body:JSON.stringify(payload)});
    setOkMsg(t('جلسهٔ جدید با موفقیت ثبت شد.','Lesson created.'));
   }
   F({...emptyLesson,course_slug:payload.course_slug,sort_order:payload.sort_order+1});
   setCustomSlugMode(false);
   await load();
  }catch(e:any){E(e.message)}
 }

 async function upload(id:string,file?:File){
  if(!file)return;E('');setOkMsg('');
  const fd=new FormData();fd.append('file',file);
  try{await request('/api/v1/manager/academy/lessons/'+id+'/media',{method:'POST',body:fd});setOkMsg(t('فایل جلسه با موفقیت بارگذاری شد.','Lesson media uploaded.'));await load()}catch(e:any){E(e.message)}
 }

 async function issue(e:React.FormEvent){
  e.preventDefault();E('');setOkMsg('');
  try{
   const created=await request('/api/v1/manager/academy/certificates',{method:'POST',body:JSON.stringify({
    client_id:certForm.client_id.trim(),
    course_slug:certForm.course_slug.trim(),
    recipient_name:certForm.recipient_name.trim(),
    course_title_fa:certForm.course_title_fa.trim(),
    course_title_en:certForm.course_title_en.trim(),
   })});
   setOkMsg(t(`گواهی با شناسه ${created.certificate_code} صادر شد.`,`Certificate ${created.certificate_code} issued.`));
   setCertForm({client_id:'',course_slug:'',recipient_name:'',course_title_fa:'',course_title_en:''});
   await load();
  }catch(e:any){E(e.message)}
 }

 async function download(code:string){
  try{
   const result=await request('/api/v1/academy/certificates/'+encodeURIComponent(code)+'/pdf');
   if(!result?.blob)throw Error(t('دریافت PDF انجام نشد.','PDF download failed.'));
   const a=document.createElement('a'),u=URL.createObjectURL(result.blob);a.href=u;a.download=result.filename||code+'.pdf';a.click();URL.revokeObjectURL(u);
  }catch(e:any){E(e.message)}
 }

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void load()}}>
  <summary>{t('مدیریت جلسات آکادمی و صدور گواهی','Academy lessons & certificates')}</summary>
  <p>{t('در این بخش جلسات ویدیویی/جزوهٔ دوره‌ها را مدیریت کنید و برای هنرجویانی که دوره را به پایان رسانده‌اند، بدون نیاز به شناسهٔ عددی، گواهی صادر نمایید.','Manage course lessons/media and issue completion certificates without copying UUIDs.')}</p>
  <div className="actions"><button type="button" className="outline" disabled={busy} onClick={()=>void load()}>{t('تازه‌سازی فهرست دوره‌ها و مراجعان','Refresh courses & clients')}</button></div>
  {err&&<p role="alert">{err}</p>}
  {okMsg&&<p role="status" className="mgr-status-ok">{okMsg}</p>}

  <form onSubmit={save} className="desk-item">
   <h3>{form.id?t('ویرایش جلسهٔ آموزشی','Edit lesson'):t('افزودن جلسهٔ آموزشی تازه','Add new lesson')}</h3>
   <div className="mgr-grid-2">
    {!form.id&&(!customSlugMode&&courses.length>0?<label>{t('انتخاب دوره','Course')}
     <select required value={form.course_slug} onChange={e=>{if(e.target.value==='__custom__'){setCustomSlugMode(true);F({...form,course_slug:''})}else F({...form,course_slug:e.target.value})}}>
      <option value="">{t('— یک دوره انتخاب کنید —','— Select a course —')}</option>
      {courses.map(c=><option key={c.slug} value={c.slug}>{en?c.title_en:c.title_fa} ({c.slug})</option>)}
      <option value="__custom__">{t('+ وارد کردن شناسه دورهٔ جدید به صورت دستی…','+ Enter a custom course slug…')}</option>
     </select>
    </label>:<label>{t('شناسه لاتین دوره (مثلاً parenting-workshop-1)','Course slug (e.g. parenting-workshop-1)')}
     <input required dir="ltr" value={form.course_slug} onChange={e=>F({...form,course_slug:e.target.value})} placeholder="parenting-workshop-1"/>
     {courses.length>0&&<button type="button" className="outline" onClick={()=>setCustomSlugMode(false)}>{t('بازگشت به فهرست دوره‌ها','Pick from course list')}</button>}
    </label>)}
    <label>{t('نوع محتوای جلسه','Lesson type')}
     <select value={form.lesson_type} onChange={e=>F({...form,lesson_type:e.target.value})}>
      <option value="video">{t('ویدیوی ضبط‌شده (MP4/WebM)','Recorded video (MP4/WebM)')}</option>
      <option value="reading">{t('جزوه و فایل مطالعه (PDF)','Reading / PDF')}</option>
      <option value="live_link">{t('لینک کلاس آنلاین زنده (https)','Live online link (https)')}</option>
     </select>
    </label>
    <label>{t('عنوان فارسی جلسه','Lesson title (FA)')}<input required value={form.title_fa} onChange={e=>F({...form,title_fa:e.target.value})} placeholder={t('مثلاً: جلسه اول: آشنایی با مفاهیم پایه','e.g. Session 1: Foundations')}/></label>
    <label>{t('عنوان انگلیسی جلسه','Lesson title (EN)')}<input required dir="ltr" value={form.title_en} onChange={e=>F({...form,title_en:e.target.value})} placeholder="Session 1: Foundations"/></label>
    <label>{t('توضیح کوتاه فارسی (اختیاری)','Summary (FA, optional)')}<input value={form.summary_fa} onChange={e=>F({...form,summary_fa:e.target.value})}/></label>
    <label>{t('توضیح کوتاه انگلیسی (اختیاری)','Summary (EN, optional)')}<input dir="ltr" value={form.summary_en} onChange={e=>F({...form,summary_en:e.target.value})}/></label>
    <label>{t('شماره ترتیب نمایش','Sort order')}<input type="number" dir="ltr" value={form.sort_order} onChange={e=>F({...form,sort_order:e.target.value})}/></label>
    <label>{t('لینک کلاس/منبع بیرونی (فقط https، اختیاری)','External HTTPS URL (optional)')}<input dir="ltr" type="url" value={form.external_url} onChange={e=>F({...form,external_url:e.target.value})} placeholder="https://..."/></label>
   </div>
   <label className="mgr-check-row"><input type="checkbox" checked={form.is_published} onChange={e=>F({...form,is_published:e.target.checked})}/>{t('منتشر شود (برای هنرجویان ثبت‌نام‌شده قابل مشاهده باشد)','Publish immediately for enrolled students')}</label>
   <div className="actions">
    <button disabled={busy} className="solid">{form.id?t('ذخیرهٔ تغییرات جلسه','Save lesson changes'):t('ثبت جلسه','Create lesson')}</button>
    {form.id&&<button type="button" className="outline" onClick={()=>{F(emptyLesson);setCustomSlugMode(false)}}>{t('لغو ویرایش','Cancel edit')}</button>}
   </div>
  </form>

  {rows.length>0&&<div className="mgr-subblock">
   <h4>{t('جلسات ثبت‌شده','Saved lessons')} ({rows.length})</h4>
   {rows.map(x=><article className="desk-item" key={x.id}>
    <strong>{courseTitle(x.course_slug)} — {x.title_fa}</strong> <small className="mgr-muted-key">({x.title_en})</small>
    <p>{t('ترتیب','Order')} #{x.sort_order} · {x.is_published?t('منتشرشده','Published'):t('پیش‌نویس','Draft')} · {x.media_storage_key?t(`فایل پیوست موجود است (${x.media_mime_type})`,`Media attached (${x.media_mime_type})`):t('بدون فایل پیوست','No media uploaded')}</p>
    <label>{t('آپلود فایل خصوصی ویدیو (MP4/WebM) یا جزوه (PDF)','Upload private MP4/WebM/PDF')}<input type="file" accept="video/mp4,video/webm,application/pdf" onChange={e=>void upload(x.id,e.target.files?.[0])}/></label>
    <div className="actions">
     <button type="button" className="outline" onClick={()=>F({...x,id:x.id,external_url:x.external_url||''})}>{t('ویرایش','Edit')}</button>
     <button type="button" className="outline" onClick={()=>{if(window.confirm(t('این جلسه حذف شود؟','Delete this lesson?')))void request('/api/v1/manager/academy/lessons/'+x.id,{method:'DELETE'}).then(load)}}>{t('حذف','Delete')}</button>
    </div>
   </article>)}
  </div>}

  <div className="desk-item mgr-subblock">
   <h3>{t('صدور گواهی پایان دوره','Issue completion certificate')}</h3>
   {enrolments.length>0&&<div className="mgr-subblock">
    <p><strong>{t('انتخاب سریع از بین هنرجویان ثبت‌نام‌شده:','Quick select from enrolled students:')}</strong></p>
    <div className="mgr-card-row">
     {enrolments.map((enr,idx)=>{
      const ready=enr.total_lessons>0&&enr.completed_lessons===enr.total_lessons;
      return <article key={`${enr.client_id}-${enr.course_slug}-${idx}`} className="desk-item">
       <strong><bdi>{enr.username}</bdi></strong> · <span>{courseTitle(enr.course_slug)}</span>
       <p className={ready?'mgr-status-ok':'mgr-status-warn'}>
        {ready?t(`آمادهٔ صدور گواهی (${enr.completed_lessons} از ${enr.total_lessons} درس تکمیل شده)`,`Ready to issue (${enr.completed_lessons}/${enr.total_lessons} lessons completed)`):enr.total_lessons===0?t('هنوز درس منتشرشده‌ای برای این دوره نیست','No published lessons yet'):t(`در حال گذراندن (${enr.completed_lessons} از ${enr.total_lessons} درس تکمیل شده)`,`In progress (${enr.completed_lessons}/${enr.total_lessons} completed)`)}
       </p>
       <button type="button" className="outline" onClick={()=>pickEnrolment(enr)}>{t('انتخاب برای صدور گواهی','Select for certificate')}</button>
      </article>;
     })}
    </div>
   </div>}

   <form onSubmit={issue}>
    <div className="mgr-grid-2">
     <label>{t('انتخاب مراجع / هنرجو','Select student / client')}
      <select required value={certForm.client_id} onChange={e=>{const id=e.target.value;const cl=clients.find(x=>x.id===id);setCertForm(prev=>({...prev,client_id:id,recipient_name:prev.recipient_name||cl?.username||''}))}}>
       <option value="">{t('— مراجع را انتخاب کنید —','— Select a client —')}</option>
       {clients.map(cl=><option key={cl.id} value={cl.id}>{cl.username}</option>)}
      </select>
     </label>
     <label>{t('انتخاب دوره','Select course')}
      <select required value={certForm.course_slug} onChange={e=>pickCourseForCert(e.target.value)}>
       <option value="">{t('— دوره را انتخاب کنید —','— Select a course —')}</option>
       {courses.map(c=><option key={c.slug} value={c.slug}>{en?c.title_en:c.title_fa} ({c.slug})</option>)}
      </select>
     </label>
     <label>{t('نام کامل دریافت‌کننده (جهت درج روی گواهی)','Recipient full name (printed on certificate)')}
      <input required maxLength={200} value={certForm.recipient_name} onChange={e=>setCertForm({...certForm,recipient_name:e.target.value})} placeholder={t('مثلاً: سارا محمدی','e.g. Sara Mohammadi')}/>
     </label>
     <label>{t('عنوان فارسی دوره روی گواهی','Course title on certificate (FA)')}
      <input required maxLength={200} value={certForm.course_title_fa} onChange={e=>setCertForm({...certForm,course_title_fa:e.target.value})}/>
     </label>
     <label>{t('عنوان انگلیسی دوره روی گواهی','Course title on certificate (EN)')}
      <input required dir="ltr" maxLength={200} value={certForm.course_title_en} onChange={e=>setCertForm({...certForm,course_title_en:e.target.value})}/>
     </label>
    </div>
    <p><small>{t('شرط صدور: هنرجو باید در نوبت دوره ثبت‌نام کرده و تمام درس‌های منتشرشدهٔ آن دوره را به ۱۰۰٪ رسانده باشد.','Requirement: student must be enrolled and have completed 100% of published course lessons.')}</small></p>
    <button disabled={busy} className="solid">{t('صدور گواهی','Issue certificate')}</button>
   </form>
  </div>

  {certs.length>0&&<div className="mgr-subblock">
   <h4>{t('گواهی‌های صادرشده','Issued certificates')} ({certs.length})</h4>
   {certs.map(c=><article key={c.id} className="desk-item">
    <strong><bdi>{c.certificate_code}</bdi> · {c.recipient_name}</strong>
    <p>{en?c.course_title_en:c.course_title_fa}{c.client_username&&<> · <bdi>{c.client_username}</bdi></>} · {c.status==='valid'?t('معتبر','Valid'):t('باطل‌شده','Revoked')} · {new Date(c.issued_at).toLocaleDateString(loc,{timeZone:'Asia/Tehran'})}</p>
    <div className="actions">
     <button type="button" className="outline" onClick={()=>void download(c.certificate_code)}>{t('دانلود PDF','Download PDF')}</button>
     <button type="button" className="outline" onClick={()=>{void navigator.clipboard?.writeText(c.certificate_code);setOkMsg(t(`شناسه ${c.certificate_code} کپی شد.`,`Copied ${c.certificate_code}.`))}}>{t('کپی کد استعلام','Copy code')}</button>
     {c.status==='valid'&&<button type="button" className="outline" onClick={()=>{if(window.confirm(t('این گواهی باطل شود؟','Revoke this certificate?')))void request('/api/v1/manager/academy/certificates/'+c.id,{method:'PATCH',body:JSON.stringify({status:'revoked'})}).then(load)}}>{t('ابطال گواهی','Revoke')}</button>}
    </div>
   </article>)}
  </div>}
 </details>;
}

export function AcademyClient({en,course}:{en:boolean;course:string}){const t=(a:string,b:string)=>en?b:a;const [rows,R]=useState<any[]>([]),[certs,C]=useState<any[]>([]),[progressMap,P]=useState<Record<string,any>>({}),[error,E]=useState('');async function load(){try{const lessons=await(await fetch('/api/v1/academy/courses/'+encodeURIComponent(course)+'/lessons',{cache:'no-store'})).json();R(lessons);const p=await Promise.all(lessons.map(async(x:any)=>{const r=await fetch('/api/v1/academy/lessons/'+x.id+'/progress',{cache:'no-store'});return [x.id,r.ok?await r.json():{progress_percent:0}] as const}));P(Object.fromEntries(p));const r=await fetch('/api/v1/client/academy/certificates',{cache:'no-store'});if(r.ok)C(await r.json())}catch(e:any){E(e.message)}}useEffect(()=>{void load()},[course]);async function progress(id:string,p:number){const r=await fetch('/api/v1/academy/lessons/'+id+'/progress',{method:'POST',headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},body:JSON.stringify({progress_percent:p})});if(!r.ok)E(t('ثبت پیشرفت انجام نشد.','Progress update failed.'));else{const row=await r.json();P(v=>({...v,[id]:row}))}}return <section className="desk-item"><h2>{t('درس‌ها و پیشرفت دوره','Course lessons and progress')}</h2>{error&&<p role="alert">{error}</p>}{rows.map(x=><article key={x.id}><h3>{en?x.title_en:x.title_fa}</h3><p>{en?x.summary_en:x.summary_fa}</p>{x.lesson_type==='video'?<video controls src={'/api/v1/academy/lessons/'+x.id+'/media'} onEnded={()=>void progress(x.id,100)}/>:x.lesson_type==='reading'?<a href={'/api/v1/academy/lessons/'+x.id+'/media'}>{t('دانلود جزوه','Download PDF')}</a>:<a href={x.external_url} rel="noreferrer">{t('ورود به جلسه','Open session')}</a>}<progress max="100" value={progressMap[x.id]?.progress_percent||0}/><span>{progressMap[x.id]?.progress_percent||0}% {progressMap[x.id]?.completed_at?t('تکمیل‌شده','Complete'):t('در حال انجام','In progress')}</span><button className="outline" onClick={()=>void progress(x.id,100)}>{t('علامت‌گذاری به‌عنوان تکمیل‌شده','Mark complete')}</button></article>)}{certs.filter(c=>c.course_slug===course&&c.status==='valid').map(c=><button key={c.id} onClick={()=>location.assign('/api/v1/academy/certificates/'+c.certificate_code+'/pdf')}>{t('دانلود گواهی پایان دوره PDF','Download course completion certificate PDF')}</button>)}</section>}
