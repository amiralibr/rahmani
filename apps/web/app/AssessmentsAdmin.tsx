'use client';
import {JalaliDateInput} from './JalaliCalendar';
import {useEffect,useState} from 'react';import AssessmentReport from './AssessmentReport';
type Test={id:string;slug:string;title_fa:string;title_en:string;version_label?:string;instructions_fa?:string;instructions_en?:string;is_paid:boolean;price_irr:number;status:string};
type Group={id:string;test_id:string;title:string;access_code:string;max_participants:number;participant_count:number;expires_at:string|null;is_active:boolean;is_paid_by_org:boolean;slug:string};
function toSlug(v:string){return v.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,100)}

export default function AssessmentsAdmin({en,request,run,busy}:{en:boolean;request:(p:string,o?:RequestInit)=>Promise<any>;run:(f:()=>Promise<void>)=>Promise<void>;busy:boolean}){
 const t=(a:string,b:string)=>en?b:a,loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext',api='/api/v1/manager/assessments';
 const statusLabel=(s:string)=>({draft:t('پیش‌نویس','Draft'),published:t('منتشرشده','Published'),archived:t('بایگانی‌شده','Archived')}[s]||s);
 const formLabel=(f:string)=>({parent:t('فرم والدین','Parent'),teacher:t('فرم معلم','Teacher')}[f]||f);
 const [tab,setTab]=useState('tests'),[tests,setTests]=useState<Test[]>([]),[groups,setGroups]=useState<Group[]>([]),[rows,setRows]=useState<any[]>([]),[err,setErr]=useState(''),[notice,setNotice]=useState(''),[raw,setRaw]=useState(''),[testId,setTest]=useState(''),[groupId,setGroup]=useState(''),[form,setForm]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[selected,setSelected]=useState<any>(null),[downloading,setDownloading]=useState('');
 const [impTitleEn,setImpTitleEn]=useState(''),[impSlug,setImpSlug]=useState(''),[impSlugManual,setImpSlugManual]=useState(false);

 async function loadTests(){setTests(await request(api+'/tests'))}
 async function loadGroups(){setGroups(await request(api+'/groups'+(testId?'?test_id='+testId:'')))}
 async function loadRows(){const p=new URLSearchParams();if(testId)p.set('test_id',testId);if(groupId)p.set('group_id',groupId);if(form)p.set('form_type',form);if(from)p.set('from',new Date(from).toISOString());if(to)p.set('to',new Date(to).toISOString());setRows((await request(api+'/submissions?'+p)).items)}
 useEffect(()=>{void loadTests()},[]);
 useEffect(()=>{if(tab==='groups')void loadGroups();if(tab==='history')void loadRows()},[tab]);

 async function importJson(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setErr('');setNotice('');
  try{
   const fd=new FormData(e.currentTarget);let schema:any;
   try{schema=JSON.parse(raw)}catch{throw Error(t('ساختار فایل JSON آزمون قابل‌خواندن نیست.','Invalid JSON syntax.'))}
   await request(api+'/tests/import',{method:'POST',body:JSON.stringify({slug:impSlug.trim()||toSlug(impTitleEn),title_fa:String(fd.get('title_fa')),title_en:impTitleEn.trim(),description_fa:String(fd.get('description_fa')),description_en:String(fd.get('description_en')),version_label:String(fd.get('version_label')||'1.0'),instructions_fa:String(fd.get('instructions_fa')||''),instructions_en:String(fd.get('instructions_en')||''),is_paid:fd.get('is_paid')==='on',price_irr:Number(fd.get('price_irr')||0),status:String(fd.get('status')),schema_json:schema})});
   await loadTests();e.currentTarget.reset();setRaw('');setImpTitleEn('');setImpSlug('');setImpSlugManual(false);setNotice(t('آزمون ذخیره شد.','Assessment saved.'));
  }catch(x:any){setErr(x?.message||t('ورودی نامعتبر است','Invalid input'))}
 }

 async function createGroup(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setErr('');setNotice('');const f=new FormData(e.currentTarget);
  try{
   await request(api+'/groups',{method:'POST',body:JSON.stringify({test_id:f.get('test_id'),title:f.get('title'),max_participants:Number(f.get('max')),expires_at:f.get('expires')?new Date(String(f.get('expires'))).toISOString():null,is_active:true,is_paid_by_org:f.get('org')==='on'})});
   await loadGroups();e.currentTarget.reset();setNotice(t('گروه آزمون ساخته شد.','Assessment group created.'));
  }catch(x:any){setErr(x?.message||'Invalid input')}
 }

 async function downloadGroup(id:string,ext:'xlsx'|'pdf'){
  setErr('');setDownloading(id+ext);
  try{const file=await request(`${api}/groups/${id}/export.${ext}`);const url=URL.createObjectURL(file.blob);const a=document.createElement('a');a.href=url;a.download=file.filename||`assessment-group-${id}.${ext}`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)}
  catch(x:any){setErr(x?.message||t('دانلود انجام نشد.','Download failed.'))}
  finally{setDownloading('')}
 }

 const tabs=[['tests',t('آزمون‌ها و افزودن آزمون','Tests & import')],['groups',t('آزمون‌های گروهی (مدرسه/سازمان)','Group assessments')],['history',t('سوابق نتایج','Results history')]];
 return <details className="desk-item">
  <summary>{t('مدیریت آزمون‌های روان‌شناختی','Psychological assessment management')}</summary>
  <nav className="desk-tabs">{tabs.map(([key,label])=><button type="button" key={key} aria-pressed={tab===key} onClick={()=>{setTab(key);setErr('');setNotice('')}}>{label}</button>)}</nav>
  {err&&<p role="alert">{err}</p>}
  {notice&&<p role="status" className="mgr-status-ok">{notice}</p>}

  {tab==='tests'&&<>
   <h3>{t('فهرست آزمون‌های موجود','Existing assessments')}</h3>
   {tests.map(x=><article className="desk-item" key={x.id}>
    <b>{en?x.title_en:x.title_fa}</b>
    <p><code>{x.slug}</code> · {statusLabel(x.status)} · {x.is_paid?`${Number(x.price_irr).toLocaleString(loc)} ${t('ریال','IRR')}`:t('رایگان','Free')}</p>
    <div className="mgr-grid-2">
     <label>{t('وضعیت انتشار','Status')}<select value={x.status} onChange={e=>void run(async()=>{await request(`${api}/tests/${x.id}`,{method:'PATCH',body:JSON.stringify({status:e.target.value})});await loadTests()})}>
      <option value="draft">{statusLabel('draft')}</option><option value="published">{statusLabel('published')}</option><option value="archived">{statusLabel('archived')}</option>
     </select></label>
     <label>{t('قیمت (ریال — صفر برای رایگان)','Price (IRR — 0 for free)')}<input type="number" dir="ltr" min="0" value={x.price_irr} onChange={e=>setTests(a=>a.map(y=>y.id===x.id?{...y,price_irr:Number(e.target.value),is_paid:Number(e.target.value)>0}:y))}/></label>
     <label>{t('نسخه آزمون','Version')}<input dir="ltr" maxLength={40} value={x.version_label||'1.0'} onChange={e=>setTests(a=>a.map(y=>y.id===x.id?{...y,version_label:e.target.value}:y))}/></label>
     <label>{t('دستورالعمل اجرا (فارسی)','Instructions (FA)')}<textarea rows={2} maxLength={3000} value={x.instructions_fa||''} onChange={e=>setTests(a=>a.map(y=>y.id===x.id?{...y,instructions_fa:e.target.value}:y))}/></label>
     <label>{t('دستورالعمل اجرا (انگلیسی)','Instructions (EN)')}<textarea dir="ltr" rows={2} maxLength={3000} value={x.instructions_en||''} onChange={e=>setTests(a=>a.map(y=>y.id===x.id?{...y,instructions_en:e.target.value}:y))}/></label>
    </div>
    <button className="outline" onClick={()=>void run(async()=>{const v=tests.find(y=>y.id===x.id)!;await request(`${api}/tests/${x.id}`,{method:'PATCH',body:JSON.stringify({is_paid:v.price_irr>0||v.is_paid,price_irr:v.price_irr,version_label:v.version_label||'1.0',instructions_fa:v.instructions_fa||'',instructions_en:v.instructions_en||''})});setNotice(t('تنظیمات آزمون ذخیره شد.','Assessment settings saved.'));await loadTests()})}>{t('ذخیره تنظیمات و دستورالعمل','Save settings & instructions')}</button>
   </article>)}
   <details className="desk-item">
    <summary>{t('+ افزودن آزمون جدید از فایل استاندارد JSON','+ Import new assessment from JSON file')}</summary>
    <form onSubmit={importJson}>
     <div className="mgr-grid-2">
      <label>{t('عنوان فارسی','Persian title')}<input name="title_fa" required maxLength={200}/></label>
      <label>{t('عنوان انگلیسی','English title')}<input name="title_en" dir="ltr" required maxLength={200} value={impTitleEn} onChange={e=>{setImpTitleEn(e.target.value);if(!impSlugManual)setImpSlug(toSlug(e.target.value))}}/></label>
      <label>{t('شناسه لاتین (تولید خودکار)','Slug (auto-generated)')}<input name="slug" dir="ltr" required pattern="[a-z0-9][a-z0-9-]{2,100}" value={impSlug} onChange={e=>{setImpSlug(e.target.value);setImpSlugManual(true)}}/></label>
      <label>{t('نسخه و اعتبار آزمون','Version / validity label')}<input name="version_label" defaultValue="1.0" maxLength={40} dir="ltr"/></label>
      <label>{t('توضیح فارسی','Persian description')}<textarea name="description_fa" maxLength={2000}/></label>
      <label>{t('توضیح انگلیسی','English description')}<textarea name="description_en" dir="ltr" maxLength={2000}/></label>
      <label>{t('دستورالعمل اجرا (فارسی)','Execution instructions (FA)')}<textarea name="instructions_fa" rows={2} maxLength={3000}/></label>
      <label>{t('دستورالعمل اجرا (انگلیسی)','Execution instructions (EN)')}<textarea name="instructions_en" dir="ltr" rows={2} maxLength={3000}/></label>
      <label className="mgr-check-row"><input type="checkbox" name="is_paid"/>{t('آزمون پولی است','Paid assessment')}</label>
      <label>{t('قیمت (ریال)','Price (IRR)')}<input name="price_irr" type="number" dir="ltr" min="0" step="1" defaultValue="0"/></label>
      <label>{t('وضعیت','Status')}<select name="status"><option value="draft">{statusLabel('draft')}</option><option value="published">{statusLabel('published')}</option><option value="archived">{statusLabel('archived')}</option></select></label>
      <label>{t('انتخاب فایل JSON آزمون','JSON file')}<input type="file" accept="application/json,.json" onChange={async e=>{const file=e.target.files?.[0];if(file){if(file.size>1_000_000){setErr(t('حداکثر اندازه فایل یک مگابایت است.','JSON file limit is 1 MB.'));return}setRaw(await file.text())}}}/></label>
     </div>
     <label>{t('یا متن JSON استاندارد','Or standard JSON text')}<textarea dir="ltr" value={raw} onChange={e=>setRaw(e.target.value)} rows={6} required/></label>
     <button disabled={busy} className="solid">{t('اعتبارسنجی و ذخیره آزمون','Validate and save')}</button>
    </form>
   </details>
  </>}

  {tab==='groups'&&<>
   <form onSubmit={createGroup} className="desk-item">
    <h3>{t('ساخت گروه آزمون (مدرسه / سازمان)','Create group')}</h3>
    <div className="mgr-grid-2">
     <label>{t('انتخاب آزمون','Assessment')}<select name="test_id" required>{tests.map(x=><option key={x.id} value={x.id}>{en?x.title_en:x.title_fa}</option>)}</select></label>
     <label>{t('عنوان مدرسه یا گروه','School/group title')}<input name="title" required maxLength={200}/></label>
     <label>{t('حداکثر تعداد شرکت‌کنندگان','Participant limit')}<input name="max" type="number" dir="ltr" min="1" max="100000" required/></label>
     <label>{t('تاریخ انقضا (اختیاری)','Expiry (optional)')}<JalaliDateInput en={en} mode="datetime" name="expires"/></label>
    </div>
    <label className="mgr-check-row"><input type="checkbox" name="org"/>{t('پرداخت سازمانی (شرکت‌کنندگان بدون پرداخت وارد شوند)','Organization paid')}</label>
    <button disabled={busy} className="solid">{t('ساخت گروه','Create group')}</button>
   </form>
   {groups.map(g=><article className="desk-item" key={g.id}>
    <b>{g.title}</b>
    <p>{t('ظرفیت مصرف‌شده','Capacity')}: {g.participant_count} / {g.max_participants} · {t('کد ورود: ','Code: ')}<code>{g.access_code}</code> · {g.is_active?t('فعال','Active'):t('غیرفعال','Inactive')}</p>
    <div className="actions">
     <button type="button" className="outline" onClick={()=>{void navigator.clipboard?.writeText(`${location.origin}/assessments/?code=${encodeURIComponent(g.access_code)}`);setNotice(t('لینک آزمون گروهی کپی شد.','Group assessment link copied.'))}}>{t('کپی لینک آزمون گروهی','Copy group assessment link')}</button>
     <button type="button" className="outline" onClick={()=>void run(async()=>{await request(`${api}/groups/${g.id}`,{method:'PATCH',body:JSON.stringify({is_active:!g.is_active})});await loadGroups()})}>{g.is_active?t('غیرفعال‌سازی','Deactivate'):t('فعال‌سازی','Activate')}</button>
     <button type="button" className="outline" disabled={busy||downloading===g.id+'xlsx'} onClick={()=>void run(()=>downloadGroup(g.id,'xlsx'))}>{downloading===g.id+'xlsx'?t('در حال دریافت…','Downloading…'):t('دانلود اکسل گروهی (.xlsx)','Download group Excel (.xlsx)')}</button>
     <button type="button" className="outline" disabled={busy||downloading===g.id+'pdf'} onClick={()=>void run(()=>downloadGroup(g.id,'pdf'))}>{downloading===g.id+'pdf'?t('در حال دریافت…','Downloading…'):t('دانلود گزارش PDF گروهی','Download group PDF report')}</button>
    </div>
   </article>)}
  </>}

  {tab==='history'&&<>
   <div className="desk-tabs">
    <select value={testId} onChange={e=>setTest(e.target.value)}><option value="">{t('همه آزمون‌ها','All tests')}</option>{tests.map(x=><option key={x.id} value={x.id}>{en?x.title_en:x.title_fa}</option>)}</select>
    <select value={groupId} onChange={e=>setGroup(e.target.value)}><option value="">{t('همه گروه‌ها','All groups')}</option>{groups.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select>
    <select value={form} onChange={e=>setForm(e.target.value)}><option value="">{t('همه فرم‌ها','All forms')}</option><option value="parent">{formLabel('parent')}</option><option value="teacher">{formLabel('teacher')}</option></select>
    <label>{t('از تاریخ','From')}<JalaliDateInput en={en} mode="date" value={from} onChange={setFrom}/></label>
    <label>{t('تا تاریخ','To')}<JalaliDateInput en={en} mode="date" value={to} onChange={setTo}/></label>
    <button type="button" className="outline" onClick={()=>void run(loadRows)}>{t('اعمال فیلتر','Filter')}</button>
   </div>
   <div className="pro-table-wrap"><table><thead><tr><th>{t('آزمون','Test')}</th><th>{t('گروه','Group')}</th><th>{t('فرم','Form')}</th><th>{t('گروه سنی','Age')}</th><th>{t('تاریخ','Date')}</th><th>{t('نتیجه','Scores')}</th></tr></thead><tbody>{rows.map(x=><tr key={x.id}><td>{x.title_fa}</td><td>{x.group_title||'—'}</td><td>{formLabel(x.form_type)}</td><td>{x.age_group}</td><td>{new Date(x.created_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})}</td><td><button type="button" className="outline" onClick={()=>setSelected(selected?.id===x.id?null:x)}>{selected?.id===x.id?t('بستن نتیجه','Hide result'):t('نمایش نتیجه','View result')}</button></td></tr>)}</tbody></table></div>
   {selected&&<AssessmentReport schema={selected.schema_json} result={{subscales:selected.scores_json,recommendations:selected.recommendations_json,total:selected.total||{hp:0,tc:0,level:''}}} meta={selected.respondent_meta} form={selected.form_type} age={selected.age_group} en={en} createdAt={selected.created_at}/>}
  </>}
 </details>;
}
