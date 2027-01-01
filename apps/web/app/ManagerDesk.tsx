'use client';
import AcademicTrackingAdmin from './AcademicTrackingAdmin';
import WebinarsAdmin from './WebinarsAdmin';
import AdminGuideDesk from './AdminGuideDesk';
import SocialSyncAdmin from './SocialSyncAdmin';
import FeaturedArticleTranslator from './FeaturedArticleTranslator';
import {useState, useEffect, type ReactNode} from 'react';
import AssessmentsAdmin from './AssessmentsAdmin';import {SupportQueue,AcademyManager} from './SupportAcademyDesk';
import FinanceAdvancedDesk from './FinanceAdvancedDesk';
import {AcademyAssignmentsStaff} from './AcademyAssignmentsDesk';
import AcademyHubAdmin from './AcademyHubAdmin';
import {AcademyEnhancedStaff} from './AcademyFullDesk';
import ClinicalAssessmentsDesk from './ClinicalAssessmentsDesk';
import {PublishCohort} from './Cohorts';
import type {CmsEntry,CmsKind} from './cms-client';

function slugifyEn(v:string){
 return v.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100);
}
function safeParseObj(raw:string){
 try{const v=JSON.parse(raw||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}
}

function CmsManager({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a;
 const statusLabel=(s:string)=>({draft:t('پیش‌نویس','Draft'),published:t('منتشرشده','Published'),archived:t('بایگانی‌شده','Archived')}[s]||s);
 const [kind,setKind]=useState<CmsKind>('service'),[status,setStatus]=useState(''),[rows,setRows]=useState<CmsEntry[]>([]),[entry,setEntry]=useState<any>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const blank=(k:CmsKind=kind)=>({kind:k,slug:'',status:'published',sort_order:0,category:'',title_fa:'',title_en:'',summary_fa:'',summary_en:'',body_fa:'',body_en:'',metadata_json:'{}'});

 async function load(k:CmsKind=kind,st:string=status){
  setLoading(true);setError('');
  try{
   const q=new URLSearchParams({kind:k,...(st?{status:st}:{})});
   setRows(await request('/api/v1/manager/cms?'+q));
  }catch(e:any){setError(String(e?.message||e))}
  finally{setLoading(false)}
 }

 async function save(e:React.FormEvent){
  e.preventDefault();setError('');
  await run(async()=>{
   try{
    const data={...entry,sort_order:Number(entry.sort_order),category:entry.category||null,metadata_json:JSON.parse(entry.metadata_json||'{}')};
    await request(entry.id?'/api/v1/manager/cms/'+entry.id:'/api/v1/manager/cms',{method:entry.id?'PATCH':'POST',body:JSON.stringify(data)});
    setEntry(null);
    await load();
   }catch(x:any){setError(String(x?.message||x))}
  });
 }

 const fieldMeta:{key:'slug'|'category'|'sort_order'|'title_fa'|'title_en'|'summary_fa'|'summary_en'|'body_fa'|'body_en'|'metadata_json';fa:string;en:string;rows:number;ltr?:boolean}[]=[
  {key:'title_fa',fa:'عنوان فارسی',en:'Persian title',rows:1},
  {key:'title_en',fa:'عنوان انگلیسی',en:'English title',rows:1,ltr:true},
  {key:'slug',fa:'شناسه آدرس صفحه (لاتین و خط‌تیره)',en:'Page slug',rows:1,ltr:true},
  {key:'category',fa:'دسته‌بندی (اختیاری)',en:'Category (optional)',rows:1},
  {key:'sort_order',fa:'ترتیب نمایش (عدد کمتر = بالاتر)',en:'Sort order',rows:1,ltr:true},
  {key:'summary_fa',fa:'خلاصه فارسی',en:'Persian summary',rows:2},
  {key:'summary_en',fa:'خلاصه انگلیسی',en:'English summary',rows:2,ltr:true},
  {key:'body_fa',fa:'متن کامل فارسی',en:'Persian full text',rows:5},
  {key:'body_en',fa:'متن کامل انگلیسی',en:'English full text',rows:5,ltr:true},
  {key:'metadata_json',fa:'تنظیمات تکمیلی JSON (خودکار همگام می‌شود)',en:'Additional JSON metadata',rows:3,ltr:true},
 ];

 function patchMeta(updater:(m:Record<string,any>)=>Record<string,any>){
  setEntry((prev:any)=>{
   if(!prev)return prev;
   const next=updater({...safeParseObj(prev.metadata_json)});
   return {...prev,metadata_json:JSON.stringify(next,null,2)};
  });
 }

 const parsedMeta=entry?safeParseObj(entry.metadata_json):{};

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(()=>load())}}>
  <summary>{t('مدیریت محتوای سایت','Website content (CMS)')}</summary>
  <p>{t('برای نمایش دوره در صفحهٔ «آکادمی»، نوع را روی «دوره‌ها» بگذارید، روی «محتوای تازه» بزنید و وضعیت را «منتشرشده» ذخیره کنید. برای مقالات و خدمات نیز به همین ترتیب عمل کنید.','Manage bilingual services, articles, and courses. To show a course on /academy/, select Courses, create an entry, and set Status to Published.')}</p>
  <div className="actions">
   <select value={kind} onChange={e=>{const next=e.target.value as CmsKind;setKind(next);setEntry(null);void run(()=>load(next,status))}}>
    <option value="service">{t('خدمات','Services')}</option>
    <option value="article">{t('مقاله‌ها','Articles')}</option>
    <option value="course">{t('دوره‌ها','Courses')}</option>
   </select>
   <select value={status} onChange={e=>{const next=e.target.value;setStatus(next);void run(()=>load(kind,next))}}>
    <option value="">{t('همه وضعیت‌ها','All statuses')}</option>
    <option value="draft">{statusLabel('draft')}</option>
    <option value="published">{statusLabel('published')}</option>
    <option value="archived">{statusLabel('archived')}</option>
   </select>
   <button type="button" className="outline" disabled={loading} onClick={()=>void run(()=>load())}>{t('بازخوانی','Refresh')}</button>
   <button type="button" className="solid" onClick={()=>setEntry(blank(kind))}>{t('محتوای تازه','New entry')}</button>
  </div>
  {loading&&<p role="status">{t('در حال بارگذاری…','Loading…')}</p>}
  {error&&<p role="alert">{error}</p>}
  {!loading&&!rows.length&&<p>{t('محتوایی در این دسته ثبت نشده است. برای افزودن روی «محتوای تازه» بزنید.','No entries found in this category yet. Click New entry to add one.')}</p>}
  {rows.map(r=><article className="desk-item" key={r.id}>
   <strong>{r.title_fa} / {r.title_en}</strong>
   <p><bdi>{r.slug}</bdi> · {statusLabel(r.status)} · {t('ترتیب: ','Order: ')}{r.sort_order}</p>
   <div className="actions">
    <button type="button" className="outline" disabled={busy} onClick={()=>void run(async()=>{await request('/api/v1/manager/cms/'+r.id,{method:'PATCH',body:JSON.stringify({status:r.status==='published'?'draft':'published'})});await load()})}>{r.status==='published'?t('به پیش‌نویس','Make draft'):t('انتشار','Publish')}</button>
    <button type="button" className="outline" onClick={()=>{setEntry({...r,metadata_json:JSON.stringify(r.metadata_json,null,2)});setTimeout(()=>document.getElementById('cms-editor-form')?.scrollIntoView({behavior:'smooth',block:'start'}),60)}}>{t('ویرایش','Edit')}</button>
    <button type="button" className="outline" disabled={busy||r.status==='archived'} onClick={()=>{if(confirm(t('بایگانی شود؟ (قابل بازگردانی است)','Archive this entry? (Reversible)')))void run(async()=>{await request('/api/v1/manager/cms/'+r.id,{method:'DELETE'});await load()})}}>{t('بایگانی','Archive')}</button>
    <button type="button" className="outline" style={{borderColor:'#b91c1c',color:'#b91c1c'}} disabled={busy} onClick={()=>{if(confirm(t('این محتوا برای همیشه حذف شود؟ این عمل قابل بازگشت نیست.','Permanently delete this entry? This cannot be undone.')))void run(async()=>{await request('/api/v1/manager/cms/'+r.id+'?hard=1',{method:'DELETE'});if(entry?.id===r.id)setEntry(null);await load()})}}>{t('حذف دائم','Delete permanently')}</button>
   </div>
  </article>)}

  {entry&&<form id="cms-editor-form" onSubmit={save} className="desk-item">
   <h3>{entry.id?t('ویرایش محتوا','Edit content'):t('ثبت محتوای تازه','Create new content')}</h3>
   <div className="actions">
    <button type="button" className="outline" onClick={()=>{const auto=slugifyEn(entry.title_en||'');if(auto)setEntry({...entry,slug:auto})}}>{t('تولید خودکار شناسه از عنوان انگلیسی','Auto-generate slug from English title')}</button>
   </div>
   {entry.kind==='course'&&<div className="mgr-grid-2 mgr-subblock">
    <label>{t('شیوهٔ برگزاری دوره (تنظیم آسان)','Course format (easy toggle)')}
     <select value={parsedMeta.online===false?'office':'online'} onChange={e=>patchMeta(m=>({...m,online:e.target.value==='online'}))}>
      <option value="online">{t('آنلاین','Online')}</option>
      <option value="office">{t('حضوری','In person')}</option>
     </select>
    </label>
    <label>{t('مسیر تصویر شاخص (اختیاری، مثلاً /assets/counselling.jpg)','Cover image path (optional, e.g. /assets/counselling.jpg)')}
     <input dir="ltr" value={String(parsedMeta.image_fa||'')} onChange={e=>{const val=e.target.value.trim();patchMeta(m=>{if(val){m.image_fa=val;m.image_en=val}else{delete m.image_fa;delete m.image_en}return m})}} placeholder="/assets/counselling.jpg"/>
    </label>
   </div>}
   {fieldMeta.map(f=><label key={f.key}>
    <span>{t(f.fa,f.en)} <small className="mgr-muted-key" dir="ltr">({f.key})</small></span>
    <textarea rows={f.rows} dir={f.ltr?'ltr':undefined} value={entry[f.key]??''} onChange={e=>{
     const val=e.target.value;
     setEntry((prev:any)=>{
      const next={...prev,[f.key]:val};
      if(f.key==='title_en'&&!prev.id&&(!prev.slug||prev.slug===slugifyEn(prev.title_en||''))){
       next.slug=slugifyEn(val);
      }
      return next;
     });
    }}/>
   </label>)}
   <label>{t('وضعیت','Status')}
    <select value={entry.status} onChange={e=>setEntry({...entry,status:e.target.value})}>
     <option value="draft">{statusLabel('draft')}</option>
     <option value="published">{statusLabel('published')}</option>
     <option value="archived">{statusLabel('archived')}</option>
    </select>
   </label>
   <div className="actions">
    <button disabled={busy} className="solid">{t('ذخیره','Save')}</button>
    <button type="button" className="outline" onClick={()=>setEntry(null)}>{t('لغو','Cancel')}</button>
   </div>
  </form>}
 </details>;
}

type Overview={contacts_week:number;contacts_fresh:number;payments_month_count:number;payments_month_irr:string;refunds_month_count:number;refunds_month_irr:string;upcoming_sessions:number;academy_enrolments:number;tuition_reviews_open:number;cancellations_open:number};
type Staff={id:string;username:string;role:string;active:boolean;refund_approver:boolean};
type Sub={id:string;title:string;author:string;email:string;abstract:string;locale:string;submitted_at:string};
type FaqItem={q_fa:string;a_fa:string;q_en:string;a_en:string};

function SpecialistProfileEditor({item,en,busy,run,request,onSaved}:{item:any;en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>;onSaved:()=>Promise<void>}){
 const t=(a:string,b:string)=>en?b:a;
 const initialFaq:FaqItem[]=Array.isArray(item.faq_json)?item.faq_json.map((x:any)=>({q_fa:String(x?.q_fa||x?.q||''),a_fa:String(x?.a_fa||x?.a||''),q_en:String(x?.q_en||''),a_en:String(x?.a_en||'')})):[];
 const [faqs,setFaqs]=useState<FaqItem[]>(initialFaq);

 return <details className="desk-item">
  <summary>{t('تکمیل پروفایل عمومی متخصص (سوابق، رویکردها، ویدئو و پرسش‌های متداول)','Edit public specialist profile (credentials, approaches, video, FAQ)')}</summary>
  <form onSubmit={e=>{
   e.preventDefault();const fd=new FormData(e.currentTarget);
   const cleanFaqs=faqs.filter(f=>f.q_fa.trim()||f.q_en.trim()).map(f=>({q_fa:f.q_fa.trim(),a_fa:f.a_fa.trim(),q_en:f.q_en.trim()||f.q_fa.trim(),a_en:f.a_en.trim()||f.a_fa.trim()}));
   void run(async()=>{
    await request(`/api/v1/manager/specialist-applications/${item.id}/profile`,{method:'PATCH',body:JSON.stringify({education_fa:String(fd.get('education_fa')||''),education_en:String(fd.get('education_en')||''),approaches_fa:String(fd.get('approaches_fa')||''),approaches_en:String(fd.get('approaches_en')||''),languages:String(fd.get('languages')||'fa'),intro_video_url:String(fd.get('intro_video_url')||''),faq_json:cleanFaqs})});
    await onSaved();
   });
  }}>
   <div className="mgr-grid-2">
    <label>{t('سوابق تحصیلی (فارسی)','Education (FA)')}<textarea name="education_fa" rows={2} maxLength={1000} defaultValue={item.education_fa||''}/></label>
    <label>{t('سوابق تحصیلی (انگلیسی)','Education (EN)')}<textarea name="education_en" dir="ltr" rows={2} maxLength={1000} defaultValue={item.education_en||''}/></label>
    <label>{t('رویکردهای درمانی (فارسی)','Therapeutic approaches (FA)')}<input name="approaches_fa" maxLength={1000} defaultValue={item.approaches_fa||''}/></label>
    <label>{t('رویکردهای درمانی (انگلیسی)','Therapeutic approaches (EN)')}<input name="approaches_en" dir="ltr" maxLength={1000} defaultValue={item.approaches_en||''}/></label>
    <label>{t('زبان‌های ارائه خدمات (مثلاً fa,en)','Languages')}<input name="languages" dir="ltr" maxLength={120} defaultValue={item.languages||'fa'}/></label>
    <label>{t('پیوند ویدئوی معرفی (اختیاری، https)','Intro video URL (optional, https)')}<input name="intro_video_url" type="url" dir="ltr" maxLength={500} defaultValue={item.intro_video_url||''}/></label>
   </div>
   <div className="mgr-subblock">
    <div className="actions">
     <strong>{t('پرسش‌های متداول پروفایل (بدون نیاز به JSON)','Profile FAQ (no JSON needed)')}</strong>
     <button type="button" className="outline" onClick={()=>setFaqs(fs=>[...fs,{q_fa:'',a_fa:'',q_en:'',a_en:''}])}>{t('+ افزودن پرسش و پاسخ','+ Add FAQ')}</button>
    </div>
    {faqs.map((fq,idx)=><div key={idx} className="desk-item">
     <div className="mgr-grid-2">
      <label>{t('پرسش (فارسی)','Question (FA)')}<input value={fq.q_fa} onChange={e=>setFaqs(fs=>fs.map((x,k)=>k===idx?{...x,q_fa:e.target.value}:x))}/></label>
      <label>{t('پاسخ (فارسی)','Answer (FA)')}<input value={fq.a_fa} onChange={e=>setFaqs(fs=>fs.map((x,k)=>k===idx?{...x,a_fa:e.target.value}:x))}/></label>
      <label>{t('پرسش (انگلیسی — اختیاری)','Question (EN — optional)')}<input dir="ltr" value={fq.q_en} onChange={e=>setFaqs(fs=>fs.map((x,k)=>k===idx?{...x,q_en:e.target.value}:x))}/></label>
      <label>{t('پاسخ (انگلیسی — اختیاری)','Answer (EN — optional)')}<input dir="ltr" value={fq.a_en} onChange={e=>setFaqs(fs=>fs.map((x,k)=>k===idx?{...x,a_en:e.target.value}:x))}/></label>
     </div>
     <button type="button" className="outline" onClick={()=>setFaqs(fs=>fs.filter((_,k)=>k!==idx))}>{t('حذف پرسش','Remove')}</button>
    </div>)}
   </div>
   <button className="solid" disabled={busy}>{t('ذخیرهٔ پروفایل عمومی','Save public profile')}</button>
  </form>
  <div style={{display:'flex',alignItems:'center',gap:14,flexWrap:'wrap',marginTop:10,padding:10,borderRadius:10,background:'#f5fafc',border:'1px solid #cde0e8'}}>
   {item.has_photo?<img src={`/api/v1/manager/specialist-applications/${item.id}/photo?v=${encodeURIComponent(item.updated_at||'')}`} alt={item.full_name} style={{width:76,height:76,borderRadius:'50%',objectFit:'cover',objectPosition:'center 20%',border:'2px solid #0f6b6e'}}/>:<div style={{width:76,height:76,borderRadius:'50%',background:'#e2eef4',color:'#3b5c70',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,textAlign:'center',padding:4}}>{t('بدون تصویر رسمی','No portrait')}</div>}
   <form style={{flex:1,minWidth:220}} onSubmit={e=>{e.preventDefault();const fEl=e.currentTarget;const inp=fEl.elements.namedItem('photo') as HTMLInputElement|null;const file=inp?.files?.[0];if(!file)return;const up=new FormData();up.append('photo',file,file.name);void run(async()=>{await request(`/api/v1/manager/specialist-applications/${item.id}/photo`,{method:'POST',body:up});fEl.reset();await onSaved()})}} encType="multipart/form-data">
    <label>{t('تصویر رسمی پرسنلی متخصص (JPEG/PNG/WebP تا ۵ مگابایت)','Official specialist portrait (JPEG/PNG/WebP up to 5 MB)')}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
    <div className="actions">
     <button className="solid" disabled={busy}>{item.has_photo?t('تغییر تصویر رسمی','Replace portrait'):t('بارگذاری تصویر رسمی','Upload portrait')}</button>
     {item.has_photo&&<button type="button" className="outline" disabled={busy} onClick={()=>{if(window.confirm(t('تصویر رسمی این متخصص حذف شود؟','Remove this specialist portrait?')))void run(async()=>{await request(`/api/v1/manager/specialist-applications/${item.id}/photo`,{method:'DELETE'});await onSaved()})}}>{t('حذف تصویر','Remove photo')}</button>}
    </div>
   </form>
  </div>
 </details>;
}

function SpecialistApplicationsAdmin({en,role,busy,run,request}:{en:boolean;role:string;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a;
 const statusLabel=(s:string)=>({pending:t('در انتظار بررسی','Pending'),approved:t('تأییدشده','Approved'),rejected:t('ردشده','Rejected')}[s]||s);
 const [status,setStatus]=useState('pending'),[items,setItems]=useState<any[]>([]),[notes,setNotes]=useState<Record<string,string>>({}),[error,setError]=useState(''),[loaded,setLoaded]=useState(false);
 const elevated=role==='super_admin';
 async function load(st=status){
  setError('');
  try{const q=st?`?status=${encodeURIComponent(st)}`:'';setItems(await request('/api/v1/manager/specialist-applications'+q));setLoaded(true)}
  catch(e:any){setError(String(e?.message||e))}
 }
 async function action(id:string,verb:'approve'|'reject'){setError('');try{await request(`/api/v1/manager/specialist-applications/${id}/${verb}`,{method:'POST',body:JSON.stringify({review_note:notes[id]||''})});await load()}catch(e:any){setError(String(e?.message||e))}}
 async function download(id:string,doc:any){setError('');try{const result=await request(`/api/v1/manager/specialist-applications/${id}/documents/${doc.id}`);if(!result?.blob)throw new Error(t('پاسخ دانلود معتبر نیست.','Invalid download response.'));const url=URL.createObjectURL(result.blob),a=document.createElement('a');a.href=url;a.download=result.filename||doc.original_name||'document';document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url)}catch(e:any){setError(String(e?.message||e))}}

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(()=>load())}}>
  <summary>{t('بررسی درخواست‌های همکاری متخصصان','Specialist applications')}</summary>
  <p>{elevated?t('دسترسی تأیید نهایی و دریافت مدارک با نقش مدیر ارشد فعال است.','Final review and secure document access are available to super_admin.'):t('مشاهده درخواست‌ها مجاز است؛ تأیید نهایی و دریافت مدارک فقط برای مدیر ارشد فعال است.','You may view applications; final approval and document downloads are restricted to super_admin.')}</p>
  <div className="actions">
   <label>{t('فیلتر وضعیت','Status filter')}<select value={status} onChange={e=>{const next=e.target.value;setStatus(next);void run(()=>load(next))}}>
    <option value="pending">{statusLabel('pending')}</option>
    <option value="approved">{statusLabel('approved')}</option>
    <option value="rejected">{statusLabel('rejected')}</option>
    <option value="">{t('همه','All')}</option>
   </select></label>
   <button type="button" className="outline" disabled={busy} onClick={()=>void run(()=>load())}>{t('تازه‌سازی','Refresh')}</button>
  </div>
  {error&&<p role="alert">{error}</p>}
  {loaded&&items.map((item:any)=><article className="desk-item" key={item.id}>
   <h3>{item.full_name} · {statusLabel(item.status)}</h3>
   <p><bdi>{item.email}</bdi> · <bdi>{item.phone}</bdi></p>
   <p>{item.specialty_fa} / {item.specialty_en}</p>
   <p>{item.bio_fa}</p>
   <p>{item.bio_en}</p>
   <p>{t('شماره پروانه','Licence number')}: <bdi>{item.license_number}</bdi></p>
   {item.agreement_accepted_at?<div style={{margin:'8px 0',padding:'8px 12px',borderRadius:8,background:'#edf8f2',border:'1px solid #b5dfc8',fontSize:13,color:'#125434'}}><strong>{t('پذیرش قانونی توافق‌نامه همکاری مستقل ✓','Independent Collaboration Agreement Accepted ✓')}</strong><div>{t('نسخه: ','Version: ')}<bdi>{item.agreement_version}</bdi> · {t('زمان پذیرش: ','Accepted at: ')}{new Date(item.agreement_accepted_at).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}{item.agreement_phone_e164?<> · {t('موبایل احرازشده با پیامک: ','SMS-verified mobile: ')}<bdi>{item.agreement_phone_e164}</bdi></>:null}{item.agreement_ip?<> · IP: <bdi>{item.agreement_ip}</bdi></>:null}</div>{item.agreement_hash&&<small dir="ltr" style={{opacity:0.8}}>SHA-256: {String(item.agreement_hash).slice(0,24)}…</small>}</div>:<p style={{color:'#9a3412',fontSize:13}}>{t('سابقه پذیرش توافق‌نامه جدید برای این درخواست ثبت نشده است (درخواست قدیمی).','Legacy application without new electronic agreement record.')}</p>}
   {item.status!=='approved'&&item.has_photo&&<div style={{display:'flex',alignItems:'center',gap:10,margin:'8px 0'}}><img src={`/api/v1/manager/specialist-applications/${item.id}/photo?v=${encodeURIComponent(item.updated_at||'')}`} alt={item.full_name} style={{width:60,height:60,borderRadius:'50%',objectFit:'cover',objectPosition:'center 20%',border:'2px solid #0f6b6e'}}/><small>{t('تصویر رسمی بارگذاری‌شده توسط متقاضی','Official portrait uploaded by applicant')}</small></div>}
   <h4>{t('مدارک','Documents')}</h4>
   {(item.documents||[]).map((doc:any)=><div key={doc.id} className="actions"><span>{doc.doc_type} · {doc.original_name} · {Number(doc.size_bytes).toLocaleString(en?'en':'fa')} B</span><button type="button" className="outline" disabled={!elevated||busy} title={!elevated?t('فقط مدیر ارشد مجاز است','Only super_admin may download'):''} onClick={()=>void download(item.id,doc)}>{t('دانلود امن','Secure download')}</button></div>)}
   {item.status==='approved'&&<SpecialistProfileEditor item={item} en={en} busy={busy} run={run} request={request} onSaved={load}/>}
   {item.status==='pending'&&<><label>{t('یادداشت بررسی','Review note')}<textarea maxLength={2000} rows={2} value={notes[item.id]||''} onChange={e=>setNotes(n=>({...n,[item.id]:e.target.value}))}/></label><div className="actions"><button type="button" disabled={!elevated||busy} title={!elevated?t('فقط مدیر ارشد مجاز است','Only super_admin may approve'):''} onClick={()=>void run(()=>action(item.id,'approve'))}>{t('تأیید نهایی','Approve')}</button><button type="button" className="outline" disabled={!elevated||busy||!(notes[item.id]||'').trim()} title={!elevated?t('فقط مدیر ارشد مجاز است','Only super_admin may reject'):''} onClick={()=>void run(()=>action(item.id,'reject'))}>{t('رد درخواست','Reject')}</button></div></>}
  </article>)}
  {loaded&&!items.length&&<p>{t('درخواستی در این وضعیت نیست.','No applications found.')}</p>}
 </details>;
}

function ClientConsentHistory({en,run,request}:{en:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a,loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [rows,setRows]=useState<any[]>([]),[error,setError]=useState('');
 async function load(){try{setError('');setRows(await request('/api/v1/manager/client-consents'))}catch(e:any){setError(String(e?.message||e))}}
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(load)}}>
  <summary>{t('سوابق رضایت مراجعان','Client consent history')}</summary>
  <p>{t('این سوابق نسخه‌دار و فقط‌افزودنی هستند؛ از این بخش امکان ویرایش یا حذف وجود ندارد.','Consent history is versioned and append-only; records cannot be edited or deleted here.')}</p>
  <button type="button" className="outline" onClick={()=>void run(load)}>{t('تازه‌سازی','Refresh')}</button>
  {error&&<p role="alert">{error}</p>}
  {!rows.length&&<p>{t('سابقه‌ای ثبت نشده است.','No consent records yet.')}</p>}
  {rows.map((r:any)=><article className="desk-item" key={r.id}><strong><bdi>{r.username}</bdi> · {r.policy_version}</strong><p>{t('قوانین: ','Terms: ')}{new Date(r.terms_accepted_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})} · {t('محرمانگی: ','Privacy: ')}{new Date(r.privacy_accepted_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})}</p>{r.is_minor&&<p>{t('مراجع زیر ۱۸ سال · ولی/سرپرست: ','Minor · parent/guardian: ')}{r.guardian_full_name} · {r.guardian_relation} · <bdi>{r.guardian_phone}</bdi>{r.guardian_consent_accepted_at&&<> · {t('رضایت: ','Consent: ')}{new Date(r.guardian_consent_accepted_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})}</>}</p>}</article>)}
 </details>;
}

type AuditRow={id:number;actor_id:string|null;actor_username:string|null;actor_role:string|null;action:string;method:string;path:string;status_code:number;redacted:boolean;created_at:string};
function AuditLogViewer({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a;const [rows,setRows]=useState<AuditRow[]>([]),[actionFilter,setActionFilter]=useState('');
 async function load(filter=actionFilter){const q=new URLSearchParams({limit:'100',...(filter.trim()?{action:filter.trim()}:{})});const data=await request('/api/v1/manager/audit?'+q.toString());setRows(Array.isArray(data)?data:[]);}
 const presets:[string,string][]=[
  ['',t('همه رویدادها','All')],
  ['/cms',t('محتوا (CMS)','CMS')],
  ['/academy',t('آکادمی و گواهی','Academy')],
  ['/finance',t('امور مالی','Finance')],
  ['/staff',t('حساب کارکنان','Staff')],
  ['/assessments',t('آزمون‌ها','Assessments')],
 ];
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(()=>load())}}>
  <summary>{t('گزارش ممیزی و رویدادهای امنیتی','Security & staff audit log')}</summary>
  <p>{t('نمای فقط‌خواندنی از عملیات حساس کارکنان (Fail-Closed). برای فیلتر سریع روی دکمه‌های آماده بزنید.','Read-only trail of sensitive staff actions (fail-closed). Use quick filters below.')}</p>
  <div className="desk-tabs">{presets.map(([val,label])=><button key={val||'all'} type="button" aria-pressed={actionFilter===val} disabled={busy} onClick={()=>{setActionFilter(val);void run(()=>load(val))}}>{label}</button>)}</div>
  <form onSubmit={e=>{e.preventDefault();void run(()=>load())}}><label>{t('جست‌وجوی دستی (اختیاری)','Manual filter (optional)')}<input value={actionFilter} onChange={e=>setActionFilter(e.target.value)} dir="ltr" maxLength={200}/></label><div className="desk-tabs"><button disabled={busy} className="outline">{t('بارگذاری گزارش','Load audit log')}</button>{actionFilter&&<button type="button" disabled={busy} onClick={()=>{setActionFilter('');void run(()=>load(''))}}>{t('پاک کردن فیلتر','Clear filter')}</button>}</div></form>
  {rows.length===0&&<p>{t('رویدادی برای نمایش نیست.','No audit entries to display.')}</p>}
  {rows.map(r=><article key={r.id} className="desk-item"><strong><bdi>{r.action}</bdi></strong> · <small>{r.status_code}{r.redacted?' · redacted':''}</small><p><bdi>{r.actor_username||r.actor_id||'system'}</bdi> ({r.actor_role||'-'}) · {new Date(r.created_at).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</p></article>)}
 </details>;
}

type ManagerClientRow={full_name?:string|null;phone_e164?:string|null;id:string;username:string;has_phone:boolean;
 email?:string|null;
 email_verified?:boolean;created_at:string|null;confirmed_bookings:number;academy_enrolments:number;consents_count:number;assigned_specialist:string|null};
function ClientDirectoryManager({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a;const [rows,setRows]=useState<ManagerClientRow[]>([]),[q,setQ]=useState('');
 async function load(term=q){const qs=new URLSearchParams({limit:'100',...(term.trim()?{q:term.trim()}:{})});const data=await request('/api/v1/manager/clients?'+qs.toString());setRows(Array.isArray(data)?data:[]);}
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(()=>load())}}>
  <summary>{t('مدیریت مراجعان (نمای عملیاتی غیربالینی)','Client management (non-clinical operational view)')} {rows.length>0&&`(${rows.length})`}</summary>
  <p>{t('نمای عملیاتی حساب‌های مراجعان، تعداد جلسات قطعی، ثبت‌نام‌های آکادمی و متخصص مسئول — بدون نمایش هیچ محتوای بالینی.','Operational summary of client accounts, confirmed bookings, academy enrolments and assigned specialist — strictly without clinical content.')}</p>
  <form onSubmit={e=>{e.preventDefault();void run(()=>load())}}>
   <label>{t('جست‌وجو بر اساس نام، نام کاربری، موبایل یا ایمیل','Search by name, username, phone or email')}<input value={q} onChange={e=>setQ(e.target.value)} dir="ltr" maxLength={80}/></label>
   <div className="desk-tabs"><button className="outline" disabled={busy}>{t('جست‌وجو / تازه‌سازی','Search / Refresh')}</button>{q&&<button type="button" disabled={busy} onClick={()=>{setQ('');void run(()=>load(''))}}>{t('پاک کردن','Clear')}</button>}</div>
  </form>
  {rows.length===0?<p>{t('حساب مراجعی یافت نشد.','No client accounts found.')}</p>:<div className="pro-table-wrap"><table><thead><tr><th>{t('نام و نام خانوادگی','Full name')}</th><th>{t('نام کاربری','Username')}</th><th>{t('شماره موبایل','Mobile')}</th><th>{t('ایمیل','Email')}</th><th>{t('متخصص مسئول','Assigned specialist')}</th><th>{t('جلسات قطعی','Confirmed sessions')}</th><th>{t('دوره‌های آکادمی','Academy enrolments')}</th><th>{t('رضایت‌نامه‌ها','Consents')}</th><th>{t('تاریخ عضویت','Created')}</th></tr></thead><tbody>{rows.map(c=><tr key={c.id}><td>{c.full_name||'—'}</td><td><bdi>{c.username}</bdi></td><td><bdi>{c.phone_e164?(/^\+989\d{9}$/.test(c.phone_e164)?'0'+c.phone_e164.slice(3):c.phone_e164):(c.has_phone?t('ثبت‌شده','Linked'):'—')}</bdi></td><td><bdi>{c.email?`${c.email}${c.email_verified?' ':''}`:'—'}</bdi></td><td><bdi>{c.assigned_specialist||'—'}</bdi></td><td>{c.confirmed_bookings}</td><td>{c.academy_enrolments}</td><td>{c.consents_count}</td><td>{c.created_at?new Date(c.created_at).toLocaleDateString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',{timeZone:'Asia/Tehran'}):'—'}</td></tr>)}</tbody></table></div>}
 </details>;
}

type MgrTab='overview'|'operations'|'clients'|'cms'|'academy'|'webinars'|'assessments'|'tracking'|'finance'|'guide'|'all';

function JournalManager({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(a:string,b:string)=>en?b:a;
 const [jStatus,setJStatus]=useState<'pending'|'accepted'|'rejected'>('pending');
 const [subs,setSubs]=useState<Sub[]>([]);
 const [read,setRead]=useState<Record<string,string>>({});
 const [editing,setEditing]=useState<any>(null);
 const [err,setErr]=useState('');
 const [loading,setLoading]=useState(false);

 async function loadSubs(st:'pending'|'accepted'|'rejected'=jStatus){
  setLoading(true);setErr('');
  try{const j=await request('/api/v1/journal/submissions?status='+st);setSubs(j.items||[]);}
  catch(e:any){setErr(e?.message||t('بارگذاری فهرست ناموفق بود.','Failed to load submissions.'))}
  finally{setLoading(false)}
 }
 async function openBody(id:string){
  if(read[id])return;
  const v=await request('/api/v1/journal/submissions/'+id);
  setRead(r=>({...r,[id]:v.body}));
 }
 async function startEdit(id:string){
  setErr('');
  const v=await request('/api/v1/journal/submissions/'+id);
  setEditing({id:v.id,title:v.title,author:v.author,abstract:v.abstract,body:v.body,status:v.status});
  setTimeout(()=>document.getElementById('journal-editor-form')?.scrollIntoView({behavior:'smooth',block:'start'}),60);
 }
 async function saveEdit(e:{preventDefault:()=>void}){
  e.preventDefault();if(!editing)return;setErr('');
  await run(async()=>{
   try{
    await request('/api/v1/journal/submissions/'+editing.id+'/edit',{
     method:'PATCH',
     body:JSON.stringify({title:editing.title,author:editing.author,abstract:editing.abstract,body:editing.body,status:editing.status}),
    });
    setRead(r=>{const n={...r};delete n[editing.id];return n});
    setEditing(null);
    await loadSubs(jStatus);
   }catch(x:any){setErr(x?.message||t('ذخیره ویرایش ناموفق بود.','Failed to save edits.'))}
  });
 }

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(()=>loadSubs(jStatus))}}>
  <summary>{t('مدیریت و بازبینی مقالات ارسالی مجله','Journal submissions (review, edit & delete)')}</summary>
  <p>{t('مقالات در انتظار بررسی، منتشرشده در مجله و ردشده را می‌توانید بخوانید، ویرایش کنید، از انتشار خارج کنید یا برای همیشه حذف کنید.','Review, edit, unpublish, or permanently delete pending, published, and rejected journal submissions.')}</p>
  <div className="actions">
   {(['pending','accepted','rejected'] as const).map(st=>(
    <button key={st} type="button" className={jStatus===st?'solid':'outline'} disabled={loading} onClick={()=>{setJStatus(st);setEditing(null);void run(()=>loadSubs(st))}}>
     {st==='pending'?t('در انتظار بررسی','Pending'):st==='accepted'?t('منتشرشده در مجله','Published'):t('ردشده','Rejected')}
    </button>
   ))}
   <button type="button" className="outline" disabled={loading} onClick={()=>void run(()=>loadSubs(jStatus))}>{t('بازخوانی','Refresh')}</button>
  </div>
  {loading&&<p role="status">{t('در حال بارگذاری…','Loading…')}</p>}
  {err&&<p role="alert">{err}</p>}
  {subs.map(s=><article key={s.id} className="desk-item">
   <strong>{s.title}</strong>
   <p><bdi>{s.author}</bdi> · <bdi>{s.email}</bdi> · {s.locale==='en'?'EN':'FA'}</p>
   <p>{s.abstract}</p>
   {read[s.id]&&<div style={{margin:'8px 0',padding:'10px 12px',background:'#f6f8fa',borderRadius:8}}>{read[s.id].split(/\n+/).map((p,i)=><p key={i}>{p}</p>)}</div>}
   <div className="actions">
    <button type="button" className="outline" disabled={busy} onClick={()=>void run(()=>openBody(s.id))}>{read[s.id]?t('متن کامل دیده شد','Full text loaded'):t('خواندن متن کامل','Read full text')}</button>
    <button type="button" className="outline" disabled={busy} onClick={()=>void run(()=>startEdit(s.id))}>{t('ویرایش','Edit')}</button>
    {jStatus==='pending'&&<>
     <button type="button" className="solid" disabled={busy} onClick={()=>{if(window.confirm(t('این مقاله منتشر شود؟','Publish this article?')))void run(async()=>{await request('/api/v1/journal/submissions/'+s.id,{method:'PATCH',body:JSON.stringify({status:'accepted'})});await loadSubs('pending')})}}>{t('پذیرش و انتشار','Accept and publish')}</button>
     <button type="button" className="outline" disabled={busy} onClick={()=>{if(window.confirm(t('این مقاله رد شود؟','Reject this article?')))void run(async()=>{await request('/api/v1/journal/submissions/'+s.id,{method:'PATCH',body:JSON.stringify({status:'rejected'})});await loadSubs('pending')})}}>{t('رد کردن','Reject')}</button>
    </>}
    {jStatus==='accepted'&&<button type="button" className="outline" disabled={busy} onClick={()=>{if(window.confirm(t('این مقاله از صفحهٔ مجله برداشته شود؟','Unpublish this article from the journal?')))void run(async()=>{await request('/api/v1/journal/submissions/'+s.id+'/edit',{method:'PATCH',body:JSON.stringify({status:'pending'})});await loadSubs('accepted')})}}>{t('لغو انتشار','Unpublish')}</button>}
    {jStatus==='rejected'&&<button type="button" className="solid" disabled={busy} onClick={()=>{if(window.confirm(t('این مقاله منتشر شود؟','Publish this article?')))void run(async()=>{await request('/api/v1/journal/submissions/'+s.id+'/edit',{method:'PATCH',body:JSON.stringify({status:'accepted'})});await loadSubs('rejected')})}}>{t('انتشار مجدد','Publish')}</button>}
    <button type="button" className="outline" style={{borderColor:'#b91c1c',color:'#b91c1c'}} disabled={busy} onClick={()=>{if(window.confirm(t('این مقاله برای همیشه حذف شود؟ این عمل قابل بازگشت نیست.','Permanently delete this submission? This cannot be undone.')))void run(async()=>{await request('/api/v1/journal/submissions/'+s.id,{method:'DELETE'});if(editing?.id===s.id)setEditing(null);await loadSubs(jStatus)})}}>{t('حذف دائم','Delete permanently')}</button>
   </div>
  </article>)}
  {!loading&&!subs.length&&<p>{t('مقاله‌ای در این بخش نیست.','No submissions in this tab.')}</p>}

  {editing&&<form id="journal-editor-form" onSubmit={saveEdit} className="desk-item">
   <h3>{t('ویرایش مقاله ارسالی','Edit journal submission')}</h3>
   <label>{t('عنوان مقاله','Article title')}<input value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})} required minLength={3} maxLength={200}/></label>
   <label>{t('نام نویسنده','Author')}<input value={editing.author} onChange={e=>setEditing({...editing,author:e.target.value})} required minLength={2} maxLength={80}/></label>
   <label>{t('چکیده (۱۰ تا ۵۰۰ کاراکتر)','Abstract (10-500 chars)')}<textarea rows={3} value={editing.abstract} onChange={e=>setEditing({...editing,abstract:e.target.value})} required minLength={10} maxLength={500}/></label>
   <label>{t('متن کامل مقاله (حداقل ۱۰۰ کاراکتر)','Full article body (min 100 chars)')}<textarea rows={8} value={editing.body} onChange={e=>setEditing({...editing,body:e.target.value})} required minLength={100} maxLength={20000}/></label>
   <label>{t('وضعیت انتشار','Status')}
    <select value={editing.status} onChange={e=>setEditing({...editing,status:e.target.value})}>
     <option value="pending">{t('در انتظار بررسی','Pending')}</option>
     <option value="accepted">{t('منتشرشده در مجله','Published')}</option>
     <option value="rejected">{t('ردشده','Rejected')}</option>
    </select>
   </label>
   <div className="actions">
    <button disabled={busy} className="solid">{t('ذخیره تغییرات','Save changes')}</button>
    <button type="button" className="outline" onClick={()=>setEditing(null)}>{t('لغو','Cancel')}</button>
   </div>
  </form>}
 </details>;
}

export default function ManagerDesk({en,role,refundApprover,busy,run,request,operationsSlot}:{en:boolean;role:string;refundApprover:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>;operationsSlot?:ReactNode}){
 const t=(a:string,b:string)=>en?b:a;
 const [sectionTab,setSectionTab]=useState<MgrTab>('overview');
 const [data,setData]=useState<Overview|null>(null),[staff,setStaff]=useState<Staff[]>([]);const [settings,setSettings]=useState<Record<string,string>>({});
 const api='/api/v1/manager';
 async function load(){setData(await request(api+'/overview'));setStaff(await request(api+'/staff'));setSettings(await request('/api/v1/site/settings'))}
 useEffect(()=>{void run(load)},[]);
 const roleName=(r:string)=>({reception:t('پذیرش','Reception'),viewer:t('فقط مشاهده','Viewer'),specialist:t('متخصص','Specialist'),manager:t('مدیریت','Manager'),super_admin:t('مدیر ارشد','Super Admin'),senior_supervisor:t('ناظر ارشد','Senior Supervisor')}[r]||r);
 const show=(group:MgrTab)=>sectionTab==='all'||sectionTab===group;

 const navTabs:[MgrTab,string][]=[
  ['overview',t('نمای کلی و تنظیمات','Overview & Settings')],
  ...(operationsSlot?[['operations',t('پذیرش، نوبت‌دهی و CRM','Booking & CRM')] as [MgrTab,string]]:[]),
  ['clients',t('مراجعان، پشتیبانی و متخصصان','Clients & Team')],
  ['cms',t('محتوا و مجله','Content & Journal')],
  ['academy',t('آکادمی و گواهی‌ها','Academy & Certs')],
  ['webinars',t('وبینارها و کارگاه‌ها','Webinars')],
  ['assessments',t('آزمون‌های روان‌شناختی','Assessments')],
  ['tracking',t('رصد تحصیلی','Academic Tracking')],
  ['guide',t('راهنمای پنل','Admin Guide')],
  ['finance',t('امور مالی','Finance')],
  ['all',t('همه بخش‌ها','All')],
 ];

 return <div className="sp-section-stack">
  <nav className="mgr-nav" aria-label={t('بخش‌های پنل مدیریت','Manager sections')}>
   {navTabs.map(([key,label])=><button key={key} type="button" className="mgr-pill" aria-pressed={sectionTab===key} onClick={()=>setSectionTab(key)}>{label}</button>)}
  </nav>

  <div className="sp-section-stack" hidden={!show('overview')} style={show('overview')?undefined:{display:"none"}}>
   <section className="sp-card">
    <div className="sp-card-head">
     <div><h3>{t('نمای کلی عملیات کلینیک','Clinic operations overview')}</h3><p>{t('آمار زندهٔ عملیاتی؛ بدون دادهٔ بالینی و بدون جابه‌جایی وجه.','Live operational totals; no clinical data or money movement.')}</p></div>
     <button type="button" className="outline" disabled={busy} onClick={()=>void run(load)}>{t('به‌روزرسانی آمار','Refresh stats')}</button>
    </div>
    {data?<div className="pro-kpi-grid"><article className="pro-kpi-card kpi-blue"><span className="kpi-label">{t('درخواست‌های ۷ روز اخیر','Contact requests (7d)')}</span><strong className="kpi-value"><bdi>{data.contacts_week}</bdi></strong><small className="kpi-sub">{t('تازه: ','Fresh: ')}<bdi>{data.contacts_fresh}</bdi></small></article><article className="pro-kpi-card kpi-emerald"><span className="kpi-label">{t('پرداخت‌های تأییدشدهٔ ماه','Verified payments (mo)')}</span><strong className="kpi-value"><bdi>{data.payments_month_count}</bdi></strong><small className="kpi-sub">{Number(data.payments_month_irr).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext')} {t('ریال','IRR')}</small></article><article className="pro-kpi-card kpi-amber"><span className="kpi-label">{t('بازپرداخت‌های ثبت‌شدهٔ ماه','Refunds recorded (mo)')}</span><strong className="kpi-value"><bdi>{data.refunds_month_count}</bdi></strong><small className="kpi-sub">{Number(data.refunds_month_irr).toLocaleString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext')} {t('ریال','IRR')}</small></article><article className="pro-kpi-card kpi-navy"><span className="kpi-label">{t('جلسات قطعی پیش رو','Upcoming sessions')}</span><strong className="kpi-value"><bdi>{data.upcoming_sessions}</bdi></strong><small className="kpi-sub">{t('ثبت‌نام آکادمی: ','Academy: ')}<bdi>{data.academy_enrolments}</bdi></small></article><article className="pro-kpi-card kpi-amber"><span className="kpi-label">{t('شهریه‌های در انتظار بررسی','Open tuition reviews')}</span><strong className="kpi-value"><bdi>{data.tuition_reviews_open}</bdi></strong></article><article className="pro-kpi-card kpi-blue"><span className="kpi-label">{t('لغوهای در انتظار تصمیم','Open cancellations')}</span><strong className="kpi-value"><bdi>{data.cancellations_open}</bdi></strong></article></div>:<p role="status">{t('در حال بارگذاری آمار…','Loading statistics…')}</p>}
   </section>

   <details className="desk-item" onToggle={e=>{if(e.currentTarget.open&&!Object.keys(settings).length)void run(load)}}><summary>{t('تنظیمات عمومی سایت و شبکه‌های اجتماعی','Site settings & social links')}</summary><p>{t('این اطلاعات در صفحهٔ «تماس با مرکز» و لینک‌های ارتباطی نمایش داده می‌شود. برای حذف هر مورد، آن را خالی ذخیره کنید.','Public details shown on the contact page and social links. Leave blank to remove.')}</p><div className="sp-settings-grid">{([['phone',t('شمارهٔ تماس','Phone')],['email',t('ایمیل مرکز','Centre email')],['address_fa',t('آدرس (فارسی)','Address (FA)')],['address_en',t('آدرس (انگلیسی)','Address (EN)')],['hours_fa',t('ساعات کار (فارسی)','Hours (FA)')],['hours_en',t('ساعات کار (انگلیسی)','Hours (EN)')],['instagram',t('لینک اینستاگرام (https)','Instagram URL (https)')],['telegram',t('لینک تلگرام (https)','Telegram URL (https)')],['eitaa',t('لینک ایتا','Eitaa link')],['bale',t('لینک بله','Bale link')],['website',t('وب‌سایت (https)','Website (https)')]] as [string,string][]).map(([key,label])=><form className="sp-setting-row" key={key+':'+(settings[key]||'')} onSubmit={e=>{e.preventDefault();const input=new FormData(e.currentTarget).get('value') as string;void run(async()=>{await request('/api/v1/site/settings',{method:'PATCH',body:JSON.stringify({key,value:input})});setSettings(s=>{const n={...s};if(input.trim())n[key]=input.trim();else delete n[key];return n})})}}><label>{label}<input name="value" dir={key.startsWith('address')||key.startsWith('hours')?(key.endsWith('_fa')?'rtl':'ltr'):'ltr'} defaultValue={settings[key]||''} maxLength={300}/></label><button className="solid" disabled={busy}>{t('ذخیره','Save')}</button></form>)}</div></details>

   <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(load)}}><summary>{t('حساب‌های کارکنان و مدیران','Staff accounts')}</summary><p>{t('غیرفعال‌سازی دسترسی و نشست‌ها را فوری باطل می‌کند. حساب فعال خودتان محافظت شده است.','Deactivation revokes sessions immediately. Your own active account is protected.')}</p>{staff.map(s=><article key={s.id} className="desk-item"><strong><bdi>{s.username}</bdi> · {roleName(s.role)}</strong><p>{s.active?t('فعال','Active'):t('غیرفعال','Inactive')}{s.refund_approver&&<> · {t('مجاز به تأیید استرداد','Refund approver')}</>}</p><div className='actions'><button type="button" className={s.active?'outline':'solid'} disabled={busy} onClick={()=>{if(window.confirm(s.active?t('دسترسی این حساب باطل شود؟','Deactivate this account?'):t('این حساب دوباره فعال شود؟','Reactivate this account?')))void run(async()=>{await request(api+'/staff/'+s.id+'/active',{method:'PATCH',body:JSON.stringify({active:!s.active})});await load()})}}>{s.active?t('غیرفعال‌سازی','Deactivate'):t('فعال‌سازی','Reactivate')}</button><button type="button" className='outline' disabled={busy} onClick={()=>{if(window.confirm(t('این حساب به طور کامل حذف شود؟','Delete this account permanently?')))void run(async()=>{await request(api+'/staff/'+s.id,{method:'DELETE'});await load()})}}>{t('حذف حساب','Delete account')}</button></div></article>)}{!staff.length&&!busy&&<p>{t('حسابی نیست.','No accounts.')}</p>}</details>

   <AuditLogViewer en={en} busy={busy} run={run} request={request}/>
  </div>

  {operationsSlot&&<div className="sp-section-stack" hidden={!show('operations')} style={show('operations')?undefined:{display:"none"}}>{operationsSlot}</div>}

  <div className="sp-section-stack" hidden={!show('clients')} style={show('clients')?undefined:{display:"none"}}>
   <SupportQueue en={en} request={request} busy={busy}/>
   <ClientDirectoryManager en={en} busy={busy} run={run} request={request}/>
   <ClientConsentHistory en={en} request={request} run={run}/>
   <SpecialistApplicationsAdmin en={en} role={role} request={request} run={run} busy={busy}/>
  </div>

  <div className="sp-section-stack" hidden={!show('cms')} style={show('cms')?undefined:{display:"none"}}>
   <FeaturedArticleTranslator en={en} request={request} run={run} busy={busy}/>
   <SocialSyncAdmin en={en} request={request} run={run} busy={busy}/>
   <CmsManager en={en} request={request} run={run} busy={busy}/>
   <JournalManager en={en} busy={busy} run={run} request={request}/>
  </div>

  <div className="sp-section-stack" hidden={!show('academy')} style={show('academy')?undefined:{display:"none"}}>
   <AcademyHubAdmin en={en} request={request} run={run} busy={busy}/>
   <PublishCohort en={en} request={request} run={run} busy={busy} managerMode={true}/>
   <AcademyManager en={en} request={request} busy={busy}/>
   <AcademyAssignmentsStaff en={en} busy={busy} run={run} request={request}/>
   <AcademyEnhancedStaff en={en} busy={busy} run={run} request={request}/>
  </div>

  <div className="sp-section-stack" hidden={!show('guide')} style={show('guide')?undefined:{display:"none"}}>
   <AdminGuideDesk en={en} onNavigate={(tb)=>setSectionTab(tb as MgrTab)}/>
  </div>
  <div className="sp-section-stack" hidden={!show('webinars')} style={show('webinars')?undefined:{display:"none"}}>
   <WebinarsAdmin en={en} request={request} run={run} busy={busy}/>
  </div>

  <div className="sp-section-stack" hidden={!show('assessments')} style={show('assessments')?undefined:{display:"none"}}>
   <AssessmentsAdmin en={en} request={request} run={run} busy={busy}/>
   <ClinicalAssessmentsDesk en={en} isManager={true} busy={busy} run={run} request={request}/>
  </div>

  <div className="sp-section-stack" hidden={!show('tracking')} style={show('tracking')?undefined:{display:"none"}}>
   <AcademicTrackingAdmin en={en} isManager={true} busy={busy} run={run} request={request}/>
  </div>

  <div className="sp-section-stack" hidden={!show('finance')} style={show('finance')?undefined:{display:"none"}}>
   <FinanceAdvancedDesk en={en} role={role} refundApprover={refundApprover} request={request} run={run} busy={busy}/>
  </div>
 </div>;
}
