'use client';
import Bi from './Bi';
import SocialIcon from './SocialIcon';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import './contact.css';
import {BranchDirectory} from './Branches';
import Foot from './Foot';
import SocialLinks from './SocialLinks';
import {SupportChat} from './SupportAcademyDesk';
import SiteHeader from './SiteHeader';
import {CLINIC} from './clinic-info';

export default function Contact({en}:{en:boolean}) {
 const t=(fa:string,eng:string)=>en?eng:fa, home=en?'/en/':'/';
 const [copiedEmail,setCopiedEmail]=useState(false);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[reference,setReference]=useState('');
 const [settings,setSettings]=useState<Record<string,string>>({});
 const [fbMessage,setFbMessage]=useState(''),[fbBusy,setFbBusy]=useState(false),[fbDone,setFbDone]=useState('');

 useEffect(()=>{fetch('/api/v1/site/settings',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(setSettings).catch(()=>{})},[]);

 const area=useRef<HTMLDivElement>(null), sending=useRef(false);
 useEffect(()=>{if(!area.current||!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.remove('waiting');observer.unobserve(e.target)}}));
  for(const el of area.current.children){el.classList.add('waiting','reveal');observer.observe(el)}
  const pass=()=>document.querySelectorAll('.reveal.waiting').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*0.98)el.classList.remove('waiting')});
  addEventListener('scroll',pass,{passive:true});pass();
  return ()=>{observer.disconnect();removeEventListener('scroll',pass)};},[]);

 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(sending.current)return;
  const form=e.currentTarget,fields=new FormData(form);sending.current=true;setBusy(true);setMessage('');
  try{const res=await fetch('/api/v1/contact-requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:String(fields.get('email')).trim(),topic:fields.get('topic'),locale:en?'en':'fa',consent:fields.has('consent')})});
   if(res.status===429){setMessage(t('تعداد درخواست‌ها زیاد است. کمی بعد دوباره امتحان کنید.','Too many requests. Please try again later.'));return;}
   if(!res.ok) throw Error();const data=await res.json();if(!data.reference)throw Error();setReference(data.reference);form.reset();}
  catch{setMessage(t('ثبت درخواست تأیید نشد. لطفاً ایمیل و اتصال را بررسی کنید.','Submission was not confirmed. Check your email address and connection.'));}
  finally{sending.current=false;setBusy(false);}}

 const landline = settings.phone && settings.phone.replace(/[^\d]/g,'') !== CLINIC.mobileTel ? settings.phone : CLINIC.landline;
 const email = settings.email || CLINIC.email;
 const address = (en ? settings.address_en : settings.address_fa) || (en ? `${CLINIC.addressEn} · Postal Code: ${CLINIC.postalEn}` : `${CLINIC.addressFa} · کدپستی: ${CLINIC.postalFa}`);
 const hours = en ? settings.hours_en : settings.hours_fa;

 return <>
  <SiteHeader en={en} active={'contact'} switchHref={home+'contact/'}/>
  <main id="main" className="contact">
   <section className="contact-top">
    <div className="wrap">
     <span>{t('پذیرش  /  ارتباط با مرکز','Reception  /  Contact')}</span>
     <h1>{t('تماس با ما و موقعیت کلینیک','Contact & Clinic Location')}</h1>
     <p>{t('راه‌های تماس مستقیم، نشانی و نقشهٔ کلینیک، فرم درخواست تماس و ثبت بازخورد.', 'Direct phone numbers, clinic address and interactive map, contact request, and feedback.')}</p>
    </div>
   </section>

   <div className="wrap contact-grid" ref={area}>
    <aside className="contact-info-card">
     <div className="mail-art" aria-hidden="true"><svg><use href="/icons.svg#mail"/></svg></div>
     <h2>{t('مؤسسه آرامش بادصبا','Aramesh Badsaba Institute')}</h2>
     <p>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا · بنیان‌گذار و مسئول علمی: دکتر ابوالفضل رحمانی بادی (روان‌شناس و مدرس دانشگاه)','Aramesh Badsaba Educational Psychology & Academic Services Institute · Founder & Scientific Director: Dr. Abolfazl Rahmani Badi (Psychologist & University Lecturer)')}</p>

     <div className="saba-direct-channels">
      <div className="saba-phone-pair">
       <a className="saba-contact-row" href={'tel:'+landline.replace(/[^+\d]/g,'')}>
        <SocialIcon name="phone"/>
        <span className="saba-contact-row-meta">
         <small>{t('تلفن ثابت کلینیک','Clinic Landline')}</small>
         <strong dir="ltr">{landline}</strong>
        </span>
       </a>
       <a className="saba-contact-row" href={'tel:'+CLINIC.mobileTel}>
        <SocialIcon name="phone"/>
        <span className="saba-contact-row-meta">
         <small>{t('تلفن همراه و پذیرش','Mobile & Reception')}</small>
         <strong dir="ltr">{CLINIC.mobile}</strong>
        </span>
       </a>
      </div>

      <div className="saba-email-card">
       <div className="saba-email-card-main">
        <SocialIcon name="mail"/>
        <div className="saba-email-meta">
         <span className="saba-email-label">{t('ایمیل رسمی مؤسسه','Official Email')}</span>
         <a dir="ltr" href={'mailto:'+email} className="saba-email-addr">{email}</a>
        </div>
       </div>
       <button type="button" className="saba-copy-btn" onClick={()=>{navigator.clipboard?.writeText(email).catch(()=>{});setCopiedEmail(true);setTimeout(()=>setCopiedEmail(false),2200)}}>{copiedEmail?<><Bi name="bi-check2" /> {t('کپی شد','Copied')}</>:t('کپی','Copy')}</button>
      </div>

      <div className="saba-address-mini">
       <div className="saba-address-mini-head">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        <div>
         <strong>{t('نشانی شعبه مرکزی تهران','Tehran Main Branch Address')}</strong>
         <p>{address}</p>
         {hours&&<p className="saba-hours-line">{t('ساعات پاسخ‌گویی: ','Hours: ')}{hours}</p>}
        </div>
       </div>
       <div className="saba-address-mini-actions">
        <a href={CLINIC.neshanUrl} target="_blank" rel="noopener noreferrer" className="saba-map-chip primary">{t('مسیریابی در نشان ↗','Open in Neshan ↗')}</a>
        <a href="#branches" className="saba-map-chip">{t('مشاهده روی نقشه ↓','View on map ↓')}</a>
       </div>
      </div>
     </div>

     <SocialLinks en={en} variant="light" settings={settings}/>

     <div className="contact-notice-box">
      <h3>{t('پیش از ارسال','Before sending')}</h3>
      <p>{t('این فرم برای امور پذیرش است، نه رزرو نوبت یا مشاورهٔ فوری. هیچ اطلاعات بالینی وارد نکنید.','This is a reception form, not an appointment or urgent support service. Do not submit clinical information.')}</p>
     </div>
    </aside>

    <div className="contact-forms-col">
     <section className="contact-panel">
      <span className="eyebrow">{t('فرم پذیرش','Reception desk')}</span>
      <h2>{t('درخواست تماس','Contact request')}</h2>
      {!reference&&<form onSubmit={submit}>
       <label htmlFor="contact-topic">{t('موضوع درخواست','Topic')}
        <select id="contact-topic" name="topic" defaultValue="general">
         <option value="general">{t('اطلاعات عمومی','General information')}</option>
         <option value="counselling">{t('خدمات مشاوره','Counselling services')}</option>
         <option value="academy">{t('دوره‌های آکادمی','Academy courses')}</option>
        </select>
       </label>
       <label htmlFor="contact-email">{t('ایمیل برای پاسخ','Reply email')}
        <input id="contact-email" dir="ltr" type="email" name="email" maxLength={254} placeholder="name@example.com" required/>
       </label>
       <label className="consent" htmlFor="contact-consent">
        <input id="contact-consent" type="checkbox" name="consent" required/>
        {t('با ذخیرهٔ ایمیل و موضوع برای پیگیری همین درخواست موافقم.','I agree to my email and topic being stored to follow up this request.')}
       </label>
       <button className="solid" disabled={busy}>{busy?t('در حال ثبت…','Sending…'):t('ثبت درخواست','Submit request')}</button>
      </form>}
      <div role="status">{message}{reference&&<><h3>{t('درخواست ثبت شد','Request saved')}</h3><p>{t('شناسهٔ درخواست شما:','Your reference:')}</p><code dir="ltr">{reference}</code><p className="saba-mail-sent-note">{t('تأییدیهٔ ثبت درخواست و شناسهٔ پیگیری به ایمیل شما نیز ارسال شد.','A confirmation email with your reference ID has also been sent.')}</p></>}</div>
     </section>

     <section className="contact-panel">
      <span className="eyebrow">{t('شکایت یا بازخورد','Complaints & feedback')}</span>
      <h2>{t('صدای شما شنیده می‌شود','Your voice matters')}</h2>
      <p>{t('شکایت‌ها و بازخوردها برای بهبود مرکز ثبت می‌شوند. اطلاعات بالینی ننویسید.','Logged to improve the centre. Do not include clinical information.')}</p>
      {!fbDone?<form onSubmit={async e=>{e.preventDefault();setFbBusy(true);setFbMessage('');const f=e.currentTarget;try{const v=new FormData(f);const r=await fetch('/api/v1/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic:v.get('fb-topic'),email:v.get('fb-email'),message:v.get('fb-message'),locale:en?'en':'fa'})});const b=await r.json().catch(()=>({}));if(r.ok){setFbDone(b.reference);f.reset()}else setFbMessage(t('ثبت نشد؛ متن را بررسی کنید.','Not saved; please check the fields.'))}catch{setFbMessage(t('ارتباط برقرار نشد.','Connection failed.'))}finally{setFbBusy(false)}}}>
       <label htmlFor="feedback-topic">{t('نوع','Type')}
        <select id="feedback-topic" name="fb-topic" required>
         <option value="complaint">{t('شکایت','Complaint')}</option>
         <option value="feedback">{t('بازخورد','Feedback')}</option>
         <option value="suggestion">{t('پیشنهاد','Suggestion')}</option>
        </select>
       </label>
       <label htmlFor="feedback-email">{t('ایمیل برای پاسخ','Reply email')}
        <input id="feedback-email" name="fb-email" dir="ltr" type="email" required maxLength={254}/>
       </label>
       <label htmlFor="feedback-message">{t('متن (۱۰ تا ۲۰۰۰ نویسه)','Message (10–2000 characters)')}
        <textarea id="feedback-message" name="fb-message" required minLength={10} maxLength={2000} rows={4}/>
       </label>
       <button className="outline" disabled={fbBusy}>{fbBusy?t('در حال ثبت…','Saving…'):t('ثبت بازخورد','Submit feedback')}</button>
       <p role="status">{fbMessage}</p>
      </form>:<div role="status"><p>{t('ثبت شد؛ کد پیگیری شما:','Saved. Your tracking code:')}</p><code dir="ltr">{fbDone}</code><p className="saba-mail-sent-note">{t('کد پیگیری به ایمیل شما نیز ارسال شد.','Your tracking code has also been sent to your email.')}</p></div>}
     </section>
    </div>

    <div className="contact-full-span"><BranchDirectory en={en}/></div>
    <div className="contact-full-span"><SupportChat en={en} guest/></div>
   </div>
  </main>
  <Foot en={en} switchHref={home+'contact/'}/>
 </>;
}
