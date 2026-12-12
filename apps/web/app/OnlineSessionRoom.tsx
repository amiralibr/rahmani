'use client';
import {useState} from 'react';
type Props={en:boolean;role:'client'|'specialist';targetId:string;busy?:boolean;request?:(path:string,opts?:RequestInit)=>Promise<any>};
export default function OnlineSessionRoom({en,role,targetId,busy,request}:Props){
 const t=(fa:string,eng:string)=>en?eng:fa;const loc=en?'en-GB':'fa-IR-u-ca-persian-nu-arabext';
 const [open,setOpen]=useState(false),[checking,setChecking]=useState(false),[deviceStatus,setDeviceStatus]=useState(''),[recordingConsent,setRecordingConsent]=useState(false),[session,setSession]=useState<{url:string;started_at:string|null;ended_at:string|null;recording_consent:boolean;authenticated_room?:boolean}|null>(null),[working,setWorking]=useState(false),[error,setError]=useState('');
 async function checkDevices(){
  setChecking(true);setDeviceStatus('');
  try{
   if(!navigator.mediaDevices?.getUserMedia){setDeviceStatus(t('مرورگر شما دسترسی مستقیم به دوربین/میکروفون را گزارش نداد؛ هنگام ورود به اتاق اجازهٔ دسترسی بدهید.','Browser did not expose direct media check; grant camera/mic permissions when joining the room.'));return;}
   const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true});stream.getTracks().forEach(tr=>tr.stop());
   setDeviceStatus(t('دوربین و میکروفون شما آماده و فعال هستند.','Your camera and microphone are ready.'));
  }catch{setDeviceStatus(t('دسترسی به دوربین یا میکروفون تایید نشد؛ تنظیمات مرورگر را بررسی کنید یا فقط با صدا وارد شوید.','Camera/microphone permission was not granted; check browser settings or join audio-only.'));}finally{setChecking(false);}
 }
 async function callApi(action:'enter'|'leave'){
  const path=`/api/v1/meeting-sessions/${role}/${targetId}/${action}`;
  if(role==='specialist'&&request)return request(path,{method:'POST',body:JSON.stringify({})});
  const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},body:JSON.stringify(action==='enter'?{recording_consent:recordingConsent}:{})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(typeof d?.message==='string'?d.message:t('اتاق جلسه در دسترس نیست.','Session room is unavailable.'));
  return d;
 }
 async function enter(){setWorking(true);setError('');try{const data=await callApi('enter');setSession(data);if(data?.url)window.open(data.url,'_blank','noopener,noreferrer');}catch(e:any){setError(e?.message||t('خطا در باز کردن اتاق جلسه.','Could not open session room.'));}finally{setWorking(false);}}
 async function leave(){setWorking(true);setError('');try{const data=await callApi('leave');setSession(prev=>prev?{...prev,ended_at:data.meeting_ended_at||new Date().toISOString()}:null);}catch(e:any){setError(e?.message||t('ثبت پایان جلسه انجام نشد.','Could not record session end.'));}finally{setWorking(false);}}
 return <div className="desk-item">
  <button type="button" className="outline" disabled={busy||working} onClick={()=>setOpen(v=>!v)}>{open?t('بستن اتاق انتظار جلسهٔ آنلاین','Close online waiting room'):t('اتاق انتظار و ورود به جلسهٔ آنلاین','Waiting room & join online session')}</button>
  {open&&<div className="pro-waiting-room">
   <strong>{t('اتاق انتظار و راهنمای فنی پیش از ورود','Waiting room & pre-join technical guide')}</strong>
   <ul className="pro-checklist">
    <li>{t('از اینترنت پایدار و هدفون در محیطی آرام و خصوصی استفاده کنید.','Use a stable connection and headphones in a quiet, private space.')}</li>
    <li>{t('در صورت قطع ارتباط، می‌توانید با همین دکمه دوباره به اتاق جلسه برگردید.','If disconnected, you can re-enter the same room at any time during your slot.')}</li>
    <li>{t('ضبط جلسات به‌صورت پیش‌فرض کاملاً غیرفعال است.','Session recording is disabled by default.')}</li>
   </ul>
   <div className="desk-tabs"><button type="button" className="outline" disabled={checking} onClick={()=>void checkDevices()}>{checking?t('در حال بررسی دوربین و میکروفون…','Testing camera & mic…'):t('تست دوربین و میکروفون','Test camera & microphone')}</button></div>
   {deviceStatus&&<p role="status">{deviceStatus}</p>}
   {role==='client'&&<label className="pro-consent-check"><input type="checkbox" checked={recordingConsent} onChange={e=>setRecordingConsent(e.target.checked)}/><span>{t('در صورت ضرورت درمانی و هماهنگی دوطرفه، رضایت اختیاری برای ضبط جلسه را ثبت می‌کنم (پیش‌فرض: بدون ضبط).','Optional consent for recording if mutually agreed for clinical purposes (default: no recording).')}</span></label>}
   <div className="desk-tabs"><button type="button" className="solid" disabled={busy||working} onClick={()=>void enter()}>{session?t('ورود مجدد به اتاق جلسه','Re-enter session room'):t('تأیید و ورود به اتاق جلسه','Confirm & join session room')}</button>{session&&<button type="button" className="outline" disabled={busy||working} onClick={()=>void leave()}>{t('ثبت پایان جلسه','Record session end')}</button>}</div>
   {session?.authenticated_room&&<p role="status"><strong>{t('اتاق با احراز هویت اختصاصی JWT و لابی امن باز شد.','Room opened with signed JWT lobby authentication.')}</strong></p>}{session?.started_at&&<small>{t('زمان ورود ثبت‌شده: ','Entered at: ')}{new Date(session.started_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}{session.ended_at?` · ${t('پایان: ','Ended: ')}${new Date(session.ended_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}`:''}</small>}
   {error&&<p role="alert">{error}</p>}
  </div>}
 </div>;
}
