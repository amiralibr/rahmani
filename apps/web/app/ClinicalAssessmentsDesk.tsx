'use client';
import {useState} from 'react';
type SubRow={id:string;slug:string;title_fa:string;title_en:string;form_type:string;age_group:string;respondent_meta:any;scores_json:any;assigned_specialist_id:string|null;assigned_specialist_username:string|null;interpretation_text:string|null;interpreted_at:string|null;interpreted_by_username:string|null;created_at:string};
export default function ClinicalAssessmentsDesk({en,isManager,busy,run,request}:{en:boolean;isManager:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(fa:string,eng:string)=>en?eng:fa;const loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [rows,setRows]=useState<SubRow[]>([]),[staffList,setStaffList]=useState<{id:string;username:string;role:string;active:boolean}[]>([]),[msg,setMsg]=useState('');
 async function load(){const list=await request('/api/v1/clinical-assessments/specialist/submissions');setRows(Array.isArray(list)?list:[]);if(isManager){try{const st=await request('/api/v1/manager/staff');setStaffList(Array.isArray(st)?st.filter((x:any)=>x.active&&['specialist','manager','super_admin'].includes(x.role)):[]);}catch{}}}
 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(load)}}>
  <summary>{t('تخصیص آزمون‌های روان‌شناختی و ثبت تفسیر تخصصی','Assessment specialist assignment & clinical interpretation')}</summary>
  <p>{t('نتایج خودکار آزمون به‌تنهایی تشخیص بالینی نیست؛ متخصص مجاز تفسیر تخصصی خود را در این بخش ثبت و نگهداری می‌کند.','Automated scores are not a clinical diagnosis; authorized specialists record and maintain professional interpretations here.')}</p>
  <div className="desk-tabs"><button type="button" disabled={busy} onClick={()=>void run(load)}>{t('تازه‌سازی','Refresh')}</button></div>
  {!rows.length&&<p>{t('پاسخ‌نامه‌ای برای نمایش یا تخصیص وجود ندارد.','No assessment submissions assigned or available.')}</p>}
  {rows.map(r=><article key={r.id} className="desk-item">
   <strong>{en?r.title_en:r.title_fa}</strong> · <small>{r.form_type} · {r.age_group} · {new Date(r.created_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small>
   <p><small>{t('متخصص مسئول: ','Assigned specialist: ')}<bdi>{r.assigned_specialist_username||t('تخصیص‌داده‌نشده','Unassigned')}</bdi></small></p>
   {isManager&&<form onSubmit={e=>{e.preventDefault();const sp=String(new FormData(e.currentTarget).get('specialist_id')||'');void run(async()=>{await request(`/api/v1/clinical-assessments/manager/submissions/${r.id}/assign`,{method:'PATCH',body:JSON.stringify({specialist_id:sp||null})});setMsg(t('متخصص مسئول به‌روز شد.','Specialist assignment updated.'));await load();});}}><label>{t('تخصیص به متخصص مجاز','Assign to specialist')}<select name="specialist_id" defaultValue={r.assigned_specialist_id||''}><option value="">{t('بدون تخصیص','Unassigned')}</option>{staffList.map(s=><option key={s.id} value={s.id}>{s.username} ({s.role})</option>)}</select></label><button className="outline" disabled={busy}>{t('ذخیرهٔ تخصیص','Save assignment')}</button></form>}
   <form onSubmit={e=>{e.preventDefault();const text=String(new FormData(e.currentTarget).get('interpretation_text')||'').trim();if(!text)return;void run(async()=>{await request(`/api/v1/clinical-assessments/specialist/submissions/${r.id}/interpretation`,{method:'PATCH',body:JSON.stringify({interpretation_text:text})});setMsg(t('تفسیر تخصصی با ثبت ممیزی ذخیره شد.','Clinical interpretation saved with audit trail.'));await load();});}}><label>{t('تفسیر تخصصی و سوابق ارزیابی','Clinical interpretation & notes')}<textarea name="interpretation_text" rows={3} maxLength={4000} required defaultValue={r.interpretation_text||''}/></label><button className="outline" disabled={busy}>{r.interpreted_at?t('به‌روزرسانی تفسیر','Update interpretation'):t('ثبت تفسیر تخصصی','Save interpretation')}</button></form>
   {r.interpreted_at&&<small>{t('آخرین تفسیر توسط ','Last interpreted by ')}<bdi>{r.interpreted_by_username}</bdi> · {new Date(r.interpreted_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small>}
  </article>)}
  {msg&&<p role="status">{msg}</p>}
 </details>;
}
