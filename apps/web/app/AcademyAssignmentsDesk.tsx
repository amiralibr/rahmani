'use client';
import {JalaliDateInput} from './JalaliCalendar';
import {useEffect,useState} from 'react';
import {fetchCmsList,type CmsEntry} from './cms-client';

type ClientAssignment={
 id:string;course_slug:string;title:string;instructions:string;due_at:string|null;
 submission_id:string|null;body:string|null;link:string|null;submitted_at:string|null;
 grade:number|null;feedback:string|null;reviewed_at:string|null;
};
type StaffAssignment={
 id:string;course_slug:string;title:string;instructions:string;due_at:string|null;
 created_at:string;archived:boolean;submissions:number;unreviewed:number;
};
type StaffSubmission={
 id:string;client_id:string;username:string|null;body:string;link:string|null;
 submitted_at:string;grade:number|null;feedback:string|null;reviewed_at:string|null;
};

export function AcademyAssignmentsClient({en,course}:{en:boolean;course?:string}){
 const t=(fa:string,eng:string)=>en?eng:fa;
 const loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [rows,setRows]=useState<ClientAssignment[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busyId,setBusyId]=useState('');
 const [notice,setNotice]=useState('');

 async function load(){
  setLoading(true);setError('');
  try{
   const r=await fetch('/api/v1/client/academy/assignments',{cache:'no-store'});
   if(!r.ok){setError(t('دریافت تکالیف ممکن نشد.','Could not load assignments.'));setRows([]);return;}
   const data:ClientAssignment[]=await r.json();
   setRows(course?data.filter(x=>x.course_slug===course):data);
  }catch{setError(t('خطا در ارتباط با سرور.','Network error.'));}
  finally{setLoading(false);}
 }

 useEffect(()=>{void load();},[course]);

 async function submit(e:React.FormEvent<HTMLFormElement>,assignmentId:string){
  e.preventDefault();setBusyId(assignmentId);setNotice('');setError('');
  const fd=new FormData(e.currentTarget);
  const body=String(fd.get('body')||'').trim();
  const link=String(fd.get('link')||'').trim();
  try{
   const r=await fetch(`/api/v1/client/academy/assignments/${assignmentId}/submit`,{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},
    body:JSON.stringify({body,...(link?{link}:{})}),
   });
   const d=await r.json().catch(()=>({}));
   if(!r.ok){
    setError(typeof d?.message==='string'?d.message:t('ثبت تکلیف انجام نشد.','Assignment submission failed.'));
   }else{
    setNotice(t('پاسخ تکلیف با موفقیت ثبت شد.','Assignment submitted.'));
    await load();
   }
  }catch{setError(t('ارتباط برقرار نشد.','Connection failed.'));}
  finally{setBusyId('');}
 }

 if(loading)return <p role="status">{t('در حال دریافت تکالیف دوره…','Loading course assignments…')}</p>;
 if(!rows.length&&!error)return null;

 return <section className="desk-item">
  <h4>{t('تکالیف دوره','Course assignments')}</h4>
  {error&&<p role="alert">{error}</p>}
  {notice&&<p role="status">{notice}</p>}
  {rows.map(a=><article key={a.id} className="desk-item">
   <strong>{a.title}</strong>
   {a.due_at&&<small> · {t('مهلت: ','Due: ')}{new Date(a.due_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small>}
   <p dir="auto">{a.instructions}</p>
   {a.reviewed_at?<div>
    <p><strong>{t('ارزیابی‌شده','Reviewed')}</strong>{a.grade!==null&&<> · {t('نمره: ','Grade: ')}{a.grade.toLocaleString(loc)} / 100</>}</p>
    {a.feedback&&<p dir="auto">{t('بازخورد مدرس: ','Instructor feedback: ')}{a.feedback}</p>}
    {a.body&&<p dir="auto"><small>{t('پاسخ ارسال‌شده: ','Submitted answer: ')}{a.body}</small></p>}
   </div>:<form onSubmit={e=>void submit(e,a.id)}>
    <label>{t('پاسخ تکلیف','Assignment response')}<textarea name="body" required minLength={1} maxLength={8000} rows={3} defaultValue={a.body||''}/></label>
    <label>{t('پیوند فایل/پروژه (اختیاری، https)','Attachment/project URL (optional, https)')}<input name="link" type="url" dir="ltr" maxLength={500} defaultValue={a.link||''}/></label>
    <button className="outline" disabled={busyId===a.id}>{a.submission_id?t('به‌روزرسانی پاسخ','Update submission'):t('ارسال تکلیف','Submit assignment')}</button>
   </form>}
  </article>)}
 </section>;
}

export function AcademyAssignmentsStaff({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(fa:string,eng:string)=>en?eng:fa;
 const loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [rows,setRows]=useState<StaffAssignment[]>([]);
 const [cmsCourses,setCmsCourses]=useState<CmsEntry[]>([]);
 const [selected,setSelected]=useState<{assignment:{id:string;course_slug:string;title:string};submissions:StaffSubmission[]}|null>(null);
 const [msg,setMsg]=useState('');

 async function load(){
  const [list,crs]=await Promise.all([request('/api/v1/staff/academy/assignments'),fetchCmsList('course')]);
  setRows(Array.isArray(list)?list:[]);
  setCmsCourses(crs.items);
 }

 async function openSubmissions(id:string){
  const data=await request(`/api/v1/staff/academy/assignments/${id}/submissions`);
  setSelected(data);
 }

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(load)}}>
  <summary>{t('مدیریت تکالیف آکادمی و نمره‌دهی','Academy assignments & grading')}</summary>
  <p>{t('برای دوره‌های منتشرشده تکلیف تعریف کنید و پاسخ دانشجویان ثبت‌نام‌شده را بررسی و نمره‌دهی نمایید.','Post assignments for published courses and review enrolled student submissions.')}</p>
  <form onSubmit={e=>{
   e.preventDefault();const f=e.currentTarget,v=new FormData(f);
   const dueRaw=String(v.get('due_at')||'').trim();
   void run(async()=>{
    await request('/api/v1/staff/academy/assignments',{method:'POST',body:JSON.stringify({
     course_slug:String(v.get('course_slug')||'').trim(),
     title:String(v.get('title')||'').trim(),
     instructions:String(v.get('instructions')||'').trim(),
     ...(dueRaw?{due_at:new Date(dueRaw).toISOString()}:{}),
    })});
    f.reset();setMsg(t('تکلیف ثبت شد.','Assignment created.'));await load();
   });
  }}>
   <label>{t('دوره','Course')}<select name="course_slug" required>
    <option value="">{t('انتخاب دوره منتشرشده…','Select a published course…')}</option>
    {cmsCourses.map(c=><option key={c.slug} value={c.slug}>{en?c.title_en:c.title_fa} ({c.slug})</option>)}
   </select></label>
   <label>{t('عنوان تکلیف','Assignment title')}<input name="title" required maxLength={160}/></label>
   <label>{t('شرح و دستورالعمل','Instructions')}<textarea name="instructions" required maxLength={4000} rows={3}/></label>
   <label>{t('مهلت ارسال (اختیاری)','Due date (optional)')}<JalaliDateInput en={en} mode="datetime" name="due_at"/></label>
   <button className="outline" disabled={busy}>{t('ایجاد تکلیف','Create assignment')}</button>
  </form>
  <div className="desk-tabs"><button type="button" disabled={busy} onClick={()=>void run(load)}>{t('تازه‌سازی فهرست','Refresh list')}</button></div>
  {rows.map(a=><article key={a.id} className="desk-item">
   <strong>{a.title}</strong> · <small><bdi>{a.course_slug}</bdi></small>
   <p dir="auto">{a.instructions}</p>
   <small>{t('تحویل‌شده: ','Submissions: ')}{a.submissions} · {t('بررسی‌نشده: ','Unreviewed: ')}{a.unreviewed}{a.due_at&&<> · {t('مهلت: ','Due: ')}{new Date(a.due_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</>}</small>
   <div className="desk-tabs"><button type="button" className="outline" disabled={busy} onClick={()=>void run(()=>openSubmissions(a.id))}>{t('مشاهدهٔ پاسخ‌ها و نمره‌دهی','View submissions & grade')}</button></div>
  </article>)}
  {!rows.length&&<p>{t('هنوز تکلیفی ثبت نشده است.','No assignments yet.')}</p>}
  {selected&&<section className="desk-item">
   <h4>{t('پاسخ‌های تکلیف: ','Submissions for: ')}{selected.assignment.title}</h4>
   {!selected.submissions.length&&<p>{t('هنوز پاسخی ارسال نشده است.','No submissions yet.')}</p>}
   {selected.submissions.map(s=><article key={s.id} className="desk-item">
    <strong><bdi>{s.username||s.client_id}</bdi></strong> · <small>{new Date(s.submitted_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small>
    <p dir="auto">{s.body}</p>
    {s.link&&/^https?:\/\//i.test(s.link)&&<p><a href={s.link} target="_blank" rel="noreferrer">{s.link}</a></p>}
    <form onSubmit={e=>{
     e.preventDefault();const v=new FormData(e.currentTarget);
     const gRaw=String(v.get('grade')||'').trim();
     const fb=String(v.get('feedback')||'').trim();
     void run(async()=>{
      await request(`/api/v1/staff/academy/assignments/${selected.assignment.id}/submissions/${s.id}`,{
       method:'PATCH',
       body:JSON.stringify({grade:gRaw===''?null:Number(gRaw),feedback:fb||null}),
      });
      setMsg(t('ارزیابی و نمره ثبت شد.','Review saved.'));
      await openSubmissions(selected.assignment.id);
      await load();
     });
    }}>
     <label>{t('نمره (۰ تا ۱۰۰)','Grade (0–100)')}<input name="grade" type="number" min={0} max={100} step={1} dir="ltr" defaultValue={s.grade??''}/></label>
     <label>{t('بازخورد مدرس','Feedback')}<textarea name="feedback" maxLength={2000} rows={2} defaultValue={s.feedback||''}/></label>
     <button className="outline" disabled={busy}>{s.reviewed_at?t('ویرایش نمره','Update review'):t('ثبت نمره و بازخورد','Save grade & feedback')}</button>
    </form>
   </article>)}
  </section>}
  {msg&&<p role="status">{msg}</p>}
 </details>;
}
