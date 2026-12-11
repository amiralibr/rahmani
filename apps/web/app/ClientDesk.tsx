'use client';
import {locationLabel} from './Branches';
import {Notices,CalendarReminder,type MoveNotice} from './AppointmentTools';
import {Exam} from './AcademyExam';
import {courses} from './courses';
import Recovery from './Recovery';
import {ClientOtpLogin,ClientPhoneLink,formatPhoneDisplay,normalizePhoneToE164,toLatinDigits} from './ClientOtp';
import {formatFee} from './fees';
import {useEffect,useState} from 'react';
import {serviceNames,type Slot} from './SlotEditor';
import './contact.css';
import './client-portal.css';
import {SupportChat,AcademyClient} from './SupportAcademyDesk';
import {AcademyAssignmentsClient} from './AcademyAssignmentsDesk';
import {AcademyEnhancedClient} from './AcademyFullDesk';
import OnlineSessionRoom from './OnlineSessionRoom';
import {fetchCmsList} from './cms-client';
import SiteHeader from './SiteHeader';
import Foot from './Foot';

type Quote={payment_state:'confirmed'|'pending'|'review'|null;reference:string|null;id:string;slot_id:string;amount_irr:number;gross_amount_irr:number|null;discount_code_id:string|null;discount_code:string|null;discount_irr:number;expires_at:string;issued_at:string;service:number;mode:string;starts_at:string;state:'active'|'inactive'|'expired'};
type Account={tuition:{course:string;amount_irr:number;reference:string|null;state:string;expires_at:string;outcome:'admitted'|'rejected'|null}[];enrolments:{exam_open:boolean;id:string;course:string;starts_at:string;instructor:string;class_link?:string|null;schedule_fa?:string|null;schedule_en?:string|null}[];library:string[];decisions:{refund_reference:string|null;refund_decision:string|null;proposed_irr:number|null;finance_started:boolean;quote_id:string;decision:string;starts_at:string}[];moves:MoveNotice[];past:{id:string;service:number;mode:string;starts_at:string;status:string|null}[];confirmed:(Slot&{reference:string;cancellation:string|null;quote:string})[];payment_enabled:boolean;username:string;full_name?:string|null;phone_e164?:string|null;quotes:Quote[];holds:(Slot&{hold_until:string})[]};
type TabKey='appointments'|'finance'|'academy'|'support'|'profile';

const base='/api/v1/client',holdKey='rahmani.session.hold';

export default function ClientDesk({en}:{en:boolean}){
 const [cmsCourseTitles,setCmsCourseTitles]=useState<Record<string,[string,string]>>({});
 useEffect(()=>{let active=true;void fetchCmsList('course').then(r=>{if(active){const m:Record<string,[string,string]>={};for(const x of r.items)m[x.slug]=[x.title_fa,x.title_en];setCmsCourseTitles(m)}});return()=>{active=false}},[]);
 const courseTitle=(slug:string)=>cmsCourseTitles[slug]?.[+en]||courses.find(x=>x.id===slug)?.title[+en]||slug;
 const t=(fa:string,eng:string)=>en?eng:fa,home=en?'/en/':'/',loc=en?'en-GB':'fa-IR';

 const [data,setData]=useState<Account|null>(null);
 const [consent,setConsent]=useState<any>(null);
 const [clientPackages,setClientPackages]=useState<any[]>([]);
 const [clientInstallments,setClientInstallments]=useState<any[]>([]);
 const [discountCode,setDiscountCode]=useState<Record<string,string>>({});
 const [discountPreview,setDiscountPreview]=useState<Record<string,any>>({});
 const [financeMessage,setFinanceMessage]=useState('');
 const [tab,setTab]=useState<TabKey>('appointments');
 const [pending,setPending]=useState(false);
 const [busy,setBusy]=useState(true);
 const [message,setMessage]=useState('');
 const [msgKind,setMsgKind]=useState<'info'|'error'|'success'>('info');
 const [consentError,setConsentError]=useState('');
 const [minorChoice,setMinorChoice]=useState(false);
 const [birthDate,setBirthDate]=useState('');
 const [profileName,setProfileName]=useState('');

 // Auth states
 const [register,setRegister]=useState(false);
 const [regStep,setRegStep]=useState<1|2>(1);
 const [regFullName,setRegFullName]=useState('');
 const [regUsername,setRegUsername]=useState('');
 const [regPhone,setRegPhone]=useState('');
 const [regNormalizedPhone,setRegNormalizedPhone]=useState('');
 const [regPassword,setRegPassword]=useState('');
 const [regConfirm,setRegConfirm]=useState('');
 const [regCode,setRegCode]=useState('');
 const [resendLeft,setResendLeft]=useState(0);
 const [showLoginPass,setShowLoginPass]=useState(false);
 const [showRegPass,setShowRegPass]=useState(false);

 function notify(text:string,kind:'info'|'error'|'success'='info'){setMessage(text);setMsgKind(kind);}

 function mapServerError(rawMsg:string,status:number,path:string){
  if(rawMsg.includes('USERNAME_TAKEN'))return t('این نام کاربری قبلاً انتخاب شده است. نام کاربری دیگری وارد کنید.','This username is already taken.');
  if(rawMsg.includes('PHONE_TAKEN'))return t('این شماره موبایل قبلاً در سامانه ثبت شده است. لطفاً وارد حساب خود شوید.','This mobile number is already registered. Please sign in.');
  if(rawMsg.includes('OTP_RATE_LIMIT'))return t('تعداد درخواست کد بیش از حد مجاز است. لطفاً ۱۵ دقیقه دیگر تلاش کنید.','Too many code requests. Please try again in 15 minutes.');
  if(rawMsg.includes('OTP_COOLDOWN'))return t('لطفاً چند ثانیه صبر کنید و دوباره درخواست کد بدهید.','Please wait a few seconds before requesting a new code.');
  if(rawMsg.includes('SMS_SEND_FAILED'))return t('ارسال پیامک تأیید انجام نشد. لطفاً لحظاتی دیگر دوباره تلاش کنید.','Could not send verification SMS. Please try again shortly.');
  if(rawMsg.includes('OTP_INVALID'))return t('کد تأیید پیامکی نادرست یا منقضی شده است.','The SMS verification code is incorrect or expired.');
  if(rawMsg.includes('INVALID_FULL_NAME'))return t('لطفاً نام و نام خانوادگی معتبر وارد کنید.','Please enter a valid full name.');
  if(status===429)return t('تعداد تلاش‌ها زیاد بوده است. لطفاً چند دقیقه دیگر دوباره تلاش کنید.','Too many attempts. Please wait a few minutes.');
  if(status===409){
   if(path.endsWith('/cancellation'))return t('این جلسه دیگر قابل درخواست نیست. صفحه را تازه کنید.','This session is no longer eligible. Refresh the page.');
   if(path.startsWith('/register'))return t('این نام کاربری یا شماره موبایل قبلاً ثبت شده است.','Username or phone number is already registered.');
   if(path==='/phone')return t('این شماره موبایل قبلاً به حساب دیگری متصل است.','This mobile number is already linked to another account.');
   return t('وقت منقضی یا قبلاً متصل شده است.','The hold expired or is already linked.');
  }
  if(status===401)return t('نام کاربری یا گذرواژه نادرست است.','Incorrect username or password.');
  return t('درخواست انجام نشد. لطفاً دوباره تلاش کنید.','Request failed. Please try again.');
 }

 async function load(){
  const r=await fetch(base,{cache:'no-store'});
  if(r.status===401){setData(null);setConsent(null);setClientPackages([]);setClientInstallments([]);return}
  if(!r.ok)throw Error();
  const acc:Account=await r.json();
  setData(acc);
  setProfileName(acc.full_name||'');
  const [c,p,i]=await Promise.all([
   fetch(base+'/consent',{cache:'no-store'}),
   fetch(base+'/finance/packages',{cache:'no-store'}),
   fetch(base+'/finance/installments',{cache:'no-store'})
  ]);
  if(!c.ok)throw Error();
  setConsent(await c.json());
  setClientPackages(p.ok?await p.json():[]);
  setClientInstallments(i.ok?await i.json():[]);
 }

 useEffect(()=>{
  try{setPending(!!sessionStorage.getItem(holdKey))}catch{}
  load().catch(()=>notify(t('دریافت اطلاعات حساب ممکن نشد.','Could not load your account.'),'error')).finally(()=>setBusy(false));
 },[]);

 useEffect(()=>{
  if(!data?.holds.length)return;
  const timer=setTimeout(()=>{load().catch(()=>notify(t('فهرست را تازه کنید.','Refresh the list.'),'info'))},Math.max(1000,Math.min(...data.holds.map(h=>Date.parse(h.hold_until)))-Date.now()+500));
  return()=>clearTimeout(timer);
 },[data]);

 useEffect(()=>{
  if(resendLeft<=0)return;
  const id=setTimeout(()=>setResendLeft(s=>Math.max(0,s-1)),1000);
  return()=>clearTimeout(id);
 },[resendLeft]);

 async function requestRegisterOtp(e?:React.FormEvent){
  if(e)e.preventDefault();
  setMessage('');
  const fullName=regFullName.trim();
  const username=regUsername.trim().toLowerCase();
  const phone=normalizePhoneToE164(regPhone);
  if(fullName.length<2){notify(t('لطفاً نام و نام خانوادگی خود را کامل وارد کنید.','Please enter your full name.'),'error');return}
  if(!/^[a-z0-9._-]{3,48}$/.test(username)){notify(t('نام کاربری باید ۳ تا ۴۸ کاراکتر انگلیسی کوچک، عدد، نقطه یا خط تیره باشد.','Username must be 3–48 lowercase Latin characters, digits, dots, hyphens, or underscores.'),'error');return}
  if(!/^\+[1-9][0-9]{7,14}$/.test(phone)){notify(t('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).','Enter a valid mobile number (e.g. 09123456789).'),'error');return}
  if(regPassword.length<8){notify(t('گذرواژه باید حداقل ۸ کاراکتر باشد.','Password must be at least 8 characters.'),'error');return}
  if(regPassword!==regConfirm){notify(t('گذرواژه و تکرار آن یکسان نیستند.','Passwords do not match.'),'error');return}
  setBusy(true);
  try{
   const r=await fetch(base+'/register/otp',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({username,full_name:fullName,phone}),cache:'no-store'});
   const payload=await r.json().catch(()=>null);
   if(!r.ok){
    const msg=Array.isArray(payload?.message)?payload.message.join(' '):String(payload?.message||'');
    throw Error(mapServerError(msg,r.status,'/register/otp'));
   }
   setRegNormalizedPhone(phone);
   setRegStep(2);
   setRegCode('');
   setResendLeft(60);
   notify(t(`کد تأیید ۶ رقمی به شماره ${formatPhoneDisplay(phone)} پیامک شد.`,`A 6-digit verification code was sent to ${formatPhoneDisplay(phone)}.`),'success');
  }catch(err:any){
   notify(err instanceof Error?err.message:t('خطا در ارسال کد تأیید.','Could not send verification code.'),'error');
  }finally{setBusy(false)}
 }

 async function completeRegister(e:React.FormEvent){
  e.preventDefault();
  setMessage('');
  const code=toLatinDigits(regCode).trim();
  if(!/^[0-9]{6}$/.test(code)){notify(t('کد تأیید ۶ رقمی را کامل وارد کنید.','Enter the 6-digit SMS verification code.'),'error');return}
  setBusy(true);
  try{
   const r=await fetch(base+'/register',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({username:regUsername.trim().toLowerCase(),full_name:regFullName.trim(),phone:regNormalizedPhone,password:regPassword,code}),cache:'no-store'});
   const payload=await r.json().catch(()=>null);
   if(!r.ok){
    const msg=Array.isArray(payload?.message)?payload.message.join(' '):String(payload?.message||'');
    throw Error(mapServerError(msg,r.status,'/register'));
   }
   setRegStep(1);setRegPassword('');setRegConfirm('');setRegCode('');
   await load();
   notify(t('شماره موبایل شما تأیید شد و حساب کاربری با موفقیت ساخته شد.','Your mobile number is verified and your account is ready.'),'success');
  }catch(err:any){
   notify(err instanceof Error?err.message:t('ثبت‌نام انجام نشد.','Could not complete registration.'),'error');
  }finally{setBusy(false)}
 }

 async function saveProfile(e:React.FormEvent){
  e.preventDefault();
  if(profileName.trim().length<2){notify(t('نام و نام خانوادگی معتبر وارد کنید.','Enter a valid full name.'),'error');return}
  setBusy(true);setMessage('');
  try{
   const r=await fetch(base+'/profile',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({full_name:profileName.trim()}),cache:'no-store'});
   if(!r.ok)throw Error();
   await load();
   notify(t('نام و نام خانوادگی با موفقیت ذخیره شد.','Full name updated.'),'success');
  }catch{
   notify(t('ذخیره نام انجام نشد.','Could not update full name.'),'error');
  }finally{setBusy(false)}
 }

 async function saveConsent(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setConsentError('');setMessage('');
  const f=e.currentTarget,v=new FormData(f),birth=String(v.get('birth_date')||'');
  const minor=v.get('is_minor')==='on'||Boolean(birth&&new Date(birth+'T00:00:00').getTime()&&((Date.now()-new Date(birth+'T00:00:00').getTime())/31557600000)<18);
  setBusy(true);
  try{
   const r=await fetch(base+'/consent',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({terms_accepted:v.get('terms')==='on',privacy_accepted:v.get('privacy')==='on',is_minor:minor,client_birth_date:birth||null,guardian_full_name:String(v.get('guardian_full_name')||''),guardian_relation:String(v.get('guardian_relation')||''),guardian_phone:String(v.get('guardian_phone')||''),guardian_consent_accepted:v.get('guardian_consent')==='on'})});
   const result=await r.json().catch(()=>null);
   if(!r.ok)throw Error(Array.isArray(result?.message)?result.message.join(' · '):result?.message||t('ثبت رضایت‌نامه انجام نشد.','Could not save consent.'));
   setConsent(result);
   notify(t('تأیید قوانین و رضایت‌نامه ثبت شد؛ اکنون می‌توانید نوبت خود را نهایی کنید.','Policy and consent saved. You can now link and confirm appointments.'),'success');
   await load();
  }catch(error:any){setConsentError(String(error?.message||error))}finally{setBusy(false)}
 }

 async function previewDiscount(quoteId:string){
  setFinanceMessage('');
  try{
   const r=await fetch(base+'/finance/discounts/preview',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({quote_id:quoteId,code:discountCode[quoteId]}),cache:'no-store'});
   const d=await r.json().catch(()=>null);
   if(!r.ok)throw Error(d?.message||t('کد تخفیف قابل اعمال نیست.','Discount code could not be applied.'));
   setDiscountPreview(p=>({...p,[quoteId]:d}));
  }catch(e:any){setFinanceMessage(String(e?.message||e))}
 }

 async function applyDiscount(quoteId:string){
  try{
   const r=await fetch(base+'/finance/discounts/apply',{method:'POST',headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:JSON.stringify({quote_id:quoteId,code:discountCode[quoteId]}),cache:'no-store'});
   const d=await r.json().catch(()=>null);
   if(!r.ok)throw Error(d?.message||t('اعمال کد تخفیف انجام نشد.','Discount could not be applied.'));
   setFinanceMessage(t('کد تخفیف با موفقیت اعمال شد.','Discount applied.'));
   setDiscountPreview(p=>{const n={...p};delete n[quoteId];return n});
   await load();
  }catch(e:any){setFinanceMessage(String(e?.message||e))}
 }

 async function action(path:string,body?:Record<string,string>,method='POST'){
  setBusy(true);setMessage('');
  try{
   const r=await fetch(base+path,{method,headers:{'X-Rahmani-Client':'1','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
   if(!r.ok){
    const payload=await r.json().catch(()=>null);
    const rawMsg=Array.isArray(payload?.message)?payload.message.join(' '):String(payload?.message||'');
    if(r.status===401)setData(null);
    if(r.status===409&&path==='/holds'){sessionStorage.removeItem(holdKey);setPending(false)}
    throw Error(mapServerError(rawMsg,r.status,path));
   }
   if(path.endsWith('/checkout')){const {url}=await r.json();window.location.assign(url);return}
   if(path==='/holds'){sessionStorage.removeItem(holdKey);setPending(false)}
   await load();
   if(path==='/phone')notify(t('شماره موبایل با موفقیت ذخیره شد.','Mobile number saved.'),'success');
   if(path==='/logout')notify(t('با موفقیت از حساب کاربری خارج شدید.','Signed out successfully.'),'info');
  }catch(e){
   notify(e instanceof Error?e.message:t('خطا در انجام درخواست.','Error'),'error');
  }finally{setBusy(false)}
 }

 const displayName=data?.full_name||data?.username||'';
 const initialChar=(displayName.trim()[0]||'؟').toUpperCase();
 const appointmentsCount=(data?.confirmed.length||0)+(data?.holds.length||0);
 const financeCount=(data?.quotes.length||0)+clientPackages.filter(p=>p.status==='active').length+clientInstallments.length;
 const academyCount=(data?.enrolments.length||0)+(data?.library.length||0);

 return <>
  <SiteHeader en={en} active={'account'} switchHref={home+'account/'}/>
  <main id="main">
   <section className="cp-hero">
    <div className="wrap cp-hero-inner">
     <div>
      <span className="cp-hero-tag">{t('سامانه مراجعین و دانشجویان آرامش بادصبا','Aramesh Badsaba Client & Student Portal')}</span>
      <h1>{data?t('پنل کاربری من','My Portal'):register?t('ایجاد حساب کاربری جدید','Create your account'):t('ورود به پنل کاربری','Sign in to your account')}</h1>
      <p>{data?t('مدیریت نوبت‌های مشاوره، پیش‌فاکتورها، دوره‌های آکادمی و ارتباط با پشتیبانی در یک فضای امن.','Manage consultations, billing, academy courses, and support in one secure workspace.'):t('برای رزرو نوبت، دسترسی به دوره‌های آموزشی و پیگیری جلسات وارد حساب خود شوید یا با تأیید پیامکی ثبت‌نام کنید.','Sign in or create a verified account with SMS confirmation to book sessions and access courses.')}</p>
     </div>
    </div>
   </section>

   <div className="wrap cp-shell">
    {data?<div className="cp-portal">
     {/* Top Profile Card */}
     <section className="cp-profile-bar" aria-label={t('مشخصات حساب','Account header')}>
      <div className="cp-user-meta">
       <div className="cp-avatar" aria-hidden="true">{initialChar}</div>
       <div className="cp-user-text">
        <h2>{displayName}</h2>
        <div className="cp-user-sub">
         <span className="cp-pill cp-pill-navy" dir="ltr">@{data.username}</span>
         {data.phone_e164?<span className="cp-pill cp-pill-green">✓ <bdi>{formatPhoneDisplay(data.phone_e164)}</bdi></span>:<span className="cp-pill cp-pill-amber">{t('شماره موبایل ثبت نشده','No mobile linked')}</span>}
         <span className="cp-pill cp-pill-slate">{t('مراجع / دانشجو','Client / Student')}</span>
        </div>
       </div>
      </div>
      <div className="cp-profile-actions">
       <a className="cp-link-cta" href={home+'profile/#calendar'}>{t('رزرو نوبت جدید','Book a session')}</a>
       <button className="cp-btn-outline" disabled={busy} onClick={()=>action('/logout')}>{t('خروج از حساب','Sign out')}</button>
      </div>
     </section>

     {message&&<div role="status" className={`cp-alert cp-alert-${msgKind}`}>{message}</div>}

     {/* KPI Strip */}
     <div className="cp-kpis" aria-label={t('خلاصه وضعیت','Overview')}>
      <article className="cp-kpi"><span>{t('جلسات قطعی پیش رو','Upcoming sessions')}</span><strong>{data.confirmed.length.toLocaleString(loc)}</strong></article>
      <article className="cp-kpi k-amber"><span>{t('وقت‌های موقت فعال','Active holds')}</span><strong>{data.holds.length.toLocaleString(loc)}</strong></article>
      <article className="cp-kpi k-green"><span>{t('دوره‌های آکادمی','Academy courses')}</span><strong>{data.enrolments.length.toLocaleString(loc)}</strong></article>
      <article className="cp-kpi k-navy"><span>{t('پیش‌فاکتورها و مالی','Billing & quotes')}</span><strong>{data.quotes.length.toLocaleString(loc)}</strong></article>
     </div>

     {/* Pending Hold Link Banner */}
     {pending&&<div className="cp-hold-banner">
      <div>
       <strong style={{color:'#0d3a5c',display:'block'}}>{t('یک وقت موقت رزرو نشده در مرورگر شما ذخیره شده است','You have an unlinked appointment hold in this browser')}</strong>
       <span className="cp-hint">{consent?.required?t('ابتدا فرم قوانین و رضایت‌نامه پایین را تأیید کنید تا امکان اتصال وقت باز شود.','Accept the terms and consent form below before linking this hold.'):t('برای ثبت نهایی و دریافت پیش‌فاکتور، وقت را به حساب خود متصل کنید.','Link it to your account to proceed to quote and payment.')}</span>
      </div>
      <button className="cp-btn-success" style={{width:'auto',padding:'0 18px'}} disabled={busy||consent?.required!==false} onClick={()=>action('/holds',{token:sessionStorage.getItem(holdKey)||''})}>{t('اتصال وقت موقت به حساب من','Link hold to my account')}</button>
     </div>}

     {/* Mandatory Consent Card (shown prominently only while required) */}
     {consent?.required&&<section className="cp-consent-box" aria-labelledby="client-consent-title">
      <h3 id="client-consent-title">{t('تکمیل قوانین، محرمانگی و رضایت‌نامه (الزامی برای رزرو)','Terms, Privacy & Guardian Consent (Required for Booking)')}</h3>
      <p className="cp-hint" style={{margin:0}}>{t('پیش از اتصال وقت یا پرداخت، مطالعه و تأیید قوانین خدمات و محرمانگی لازم است. برای مراجعین زیر ۱۸ سال تکمیل اطلاعات ولی/سرپرست قانونی الزامی است.','Before linking or paying for a session, accept the service terms and privacy notice. Guardian consent is required for clients under 18.')}</p>
      <form onSubmit={saveConsent}>
       <label className="cp-check"><input type="checkbox" name="terms" required/><span>{t('قوانین خدمات را خوانده‌ام و می‌پذیرم','I accept the service terms')} · <a href={home+'terms/'} target="_blank" rel="noreferrer">{t('مشاهده قوانین','Read terms')}</a></span></label>
       <label className="cp-check"><input type="checkbox" name="privacy" required/><span>{t('اطلاعیه محرمانگی را خوانده‌ام و می‌پذیرم','I accept the privacy notice')} · <a href={home+'privacy/'} target="_blank" rel="noreferrer">{t('مشاهده محرمانگی','Read privacy')}</a></span></label>
       <label className="cp-check"><input type="checkbox" name="is_minor" checked={minorChoice} onChange={e=>setMinorChoice(e.target.checked)}/><span>{t('مراجع زیر ۱۸ سال است','Client is under 18')}</span></label>
       <label>{t('تاریخ تولد مراجع (اختیاری)','Birth date (optional)')}<input type="date" name="birth_date" value={birthDate} onChange={e=>setBirthDate(e.target.value)}/></label>
       {(minorChoice||Boolean(birthDate&&((Date.now()-new Date(birthDate+'T00:00:00').getTime())/31557600000)<18))&&<fieldset style={{border:'1px solid #e3c891',borderRadius:'12px',padding:'14px',display:'grid',gap:'12px'}}><legend style={{fontWeight:700,color:'#7a4d03',padding:'0 6px'}}>{t('اطلاعات ولی/سرپرست قانونی','Parent / Legal Guardian Details')}</legend><div className="cp-field-grid"><label>{t('نام کامل ولی','Guardian full name')}<input name="guardian_full_name" required maxLength={160}/></label><label>{t('نسبت','Relationship')}<select name="guardian_relation" required defaultValue=""><option value="" disabled>{t('انتخاب کنید','Select')}</option><option value="father">{t('پدر','Father')}</option><option value="mother">{t('مادر','Mother')}</option><option value="legal_guardian">{t('قیم قانونی','Legal guardian')}</option></select></label></div><label>{t('شماره تماس ولی','Guardian phone')}<input name="guardian_phone" required maxLength={32} dir="ltr"/></label><label className="cp-check"><input type="checkbox" name="guardian_consent" required/><span>{t('من ولی/سرپرست قانونی هستم و رضایت خود را اعلام می‌کنم.','I am the parent/legal guardian and consent to services.')}</span></label></fieldset>}
       {consentError&&<div role="alert" className="cp-alert cp-alert-error">{consentError}</div>}
       <button className="cp-btn-primary" style={{maxWidth:'260px'}} disabled={busy}>{t('ثبت و تأیید قوانین','Save & confirm')}</button>
      </form>
     </section>}

     {/* Portal Tabs Navigation */}
     <nav className="cp-nav" role="tablist" aria-label={t('بخش‌های پنل کاربری','Portal sections')}>
      <button role="tab" aria-selected={tab==='appointments'} className="cp-tab-btn" onClick={()=>setTab('appointments')}>{t('نوبت‌ها و جلسات','Appointments')}<span className="cp-tab-count">{appointmentsCount.toLocaleString(loc)}</span></button>
      <button role="tab" aria-selected={tab==='finance'} className="cp-tab-btn" onClick={()=>setTab('finance')}>{t('مالی و پیش‌فاکتورها','Billing')}<span className="cp-tab-count">{financeCount.toLocaleString(loc)}</span></button>
      <button role="tab" aria-selected={tab==='academy'} className="cp-tab-btn" onClick={()=>setTab('academy')}>{t('آکادمی و دوره‌ها','Academy')}<span className="cp-tab-count">{academyCount.toLocaleString(loc)}</span></button>
      <button role="tab" aria-selected={tab==='support'} className="cp-tab-btn" onClick={()=>setTab('support')}>{t('پشتیبانی آنلاین','Support')}</button>
      <button role="tab" aria-selected={tab==='profile'} className="cp-tab-btn" onClick={()=>setTab('profile')}>{t('پروفایل و امنیت','Profile & Security')}{(consent?.required||!data.phone_e164)&&<span className="cp-dot-warn" aria-hidden="true"/>}</button>
     </nav>

     {/* TAB 1: APPOINTMENTS */}
     {tab==='appointments'&&<>
      <Notices items={data.moves} en={en}/>

      <section className="cp-section">
       <div className="cp-section-head">
        <div><h3>{t('جلسات قطعی پیش رو','Upcoming confirmed sessions')}</h3><p>{t('نوبت‌های تاییدشده همراه با لینک ورود آنلاین و یادآور تقویم','Confirmed appointments with online room links and calendar reminders')}</p></div>
        <a className="cp-link-cta" href={home+'profile/#calendar'}>{t('مشاهده تقویم نوبت‌دهی','Browse calendar')}</a>
       </div>
       {!data.confirmed.length?<div className="cp-empty"><p>{t('هنوز جلسه قطعی پیش‌رو ثبت نشده است. می‌توانید از تقویم زمان مورد نظر خود را رزرو کنید.','No upcoming confirmed sessions yet. Pick a slot from the booking calendar.')}</p></div>:
       <div className="cp-cards-grid">
        {data.confirmed.map(h=><article className="cp-card" key={h.id}>
         <div className="cp-card-top">
          <strong className="cp-card-title">{serviceNames[h.service][+en]}</strong>
          <span className={`cp-pill ${h.mode==='online'?'cp-pill-navy':'cp-pill-green'}`}>{h.mode==='office'?t('حضوری','In person'):t('آنلاین','Online')}</span>
         </div>
         <p>{new Date(h.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})} · {t('تهران','Tehran')}</p>
         {h.branch&&<p>{locationLabel(h.branch,en)}</p>}
         <p><strong>{formatFee(h.fee_irr,en)}</strong></p>
         <small>{t('شماره مرجع پرداخت: ','Payment reference: ')}<bdi>{h.reference}</bdi></small>
         <CalendarReminder en={en} quote={h.quote} start={h.starts_at} end={h.ends_at}/>
         {h.mode==='online'&&<OnlineSessionRoom en={en} role="client" targetId={h.quote} busy={busy}/>}
         {h.cancellation?<p className="cp-alert cp-alert-info" style={{margin:0}}>{h.cancellation==='declined'?t('درخواست لغو رد شد؛ نوبت برقرار است.','Cancellation declined; appointment retained.'):h.cancellation==='seen'?t('پذیرش درخواست لغو را دیده است؛ نوبت هنوز قطعی است.','Reception has seen your request; appointment remains confirmed.'):t('درخواست لغو در انتظار بررسی پذیرش است.','Cancellation request awaiting review.')}</p>:Date.parse(h.starts_at)>Date.now()&&<div className="cp-card-actions"><button className="cp-btn-outline" disabled={busy} onClick={()=>{if(window.confirm(t('درخواست بررسی لغو برای پذیرش ثبت شود؟ این کار نوبت را فوراً لغو نمی‌کند.','Ask reception to review cancellation?')))void action('/quotes/'+h.quote+'/cancellation')}}>{t('درخواست بررسی لغو','Request cancellation')}</button></div>}
        </article>)}
       </div>}
      </section>

      <section className="cp-section">
       <div className="cp-section-head">
        <div><h3>{t('وقت‌های موقت فعال','Active temporary holds')}</h3><p>{t('این زمان‌ها به‌صورت موقت برای شما نگه داشته شده‌اند؛ برای قطعی‌شدن پیش‌فاکتور بگیرید.','Temporarily reserved slots; issue a quote to confirm.')}</p></div>
       </div>
       {!data.holds.length?<div className="cp-empty"><p>{t('در حال حاضر وقت موقتی به حساب شما متصل نیست.','No active temporary holds linked to your account.')}</p></div>:
       <div className="cp-cards-grid">
        {data.holds.map(h=><article className="cp-card" key={h.id}>
         <div className="cp-card-top">
          <strong className="cp-card-title">{serviceNames[h.service][+en]}</strong>
          <span className="cp-pill cp-pill-amber">{h.mode==='office'?t('حضوری','In person'):t('آنلاین','Online')}</span>
         </div>
         <p>{new Date(h.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</p>
         {h.branch&&<p>{locationLabel(h.branch,en)}</p>}
         <p><strong>{formatFee(h.fee_irr,en)}</strong></p>
         <small>{t('مهلت نگهداری تا ساعت ','Held until ')}{new Date(h.hold_until).toLocaleTimeString(loc,{timeZone:'Asia/Tehran'})} ({t('تهران','Tehran')})</small>
         <div className="cp-card-actions">
          {h.fee_irr!=null&&!data.quotes.some(q=>q.slot_id===h.id&&q.state==='active')&&<button className="cp-btn-primary" style={{width:'auto',padding:'0 16px',minHeight:'42px'}} disabled={busy||consent?.required!==false} onClick={()=>action('/holds/'+h.id+'/quote')}>{t('دریافت پیش‌فاکتور','Get quote')}</button>}
          <button className="cp-btn-outline" disabled={busy} onClick={()=>action('/holds/'+h.id,undefined,'DELETE')}>{t('آزاد کردن وقت','Release hold')}</button>
         </div>
        </article>)}
       </div>}
      </section>

      {data.decisions.length>0&&<section className="cp-section">
       <div className="cp-section-head"><h3>{t('نتیجه درخواست‌های لغو','Cancellation decisions')}</h3></div>
       <div className="cp-cards-grid">
        {data.decisions.map(d=><article className="cp-card" key={d.quote_id}>
         <strong className="cp-card-title">{d.decision==='approved'?t('نوبت لغو شد','Appointment cancelled'):t('درخواست لغو رد شد','Cancellation declined')}</strong>
         {d.proposed_irr!=null?<p>{t('مبلغ پیشنهادی استرداد: ','Proposed refund: ')}{d.proposed_irr.toLocaleString(loc)} {d.refund_reference?<>{t('ریال · کد پیگیری واریز: ','IRR · Ref: ')}<bdi>{d.refund_reference}</bdi></>:d.refund_decision==='approved'?t('ریال (تأییدشده)','IRR (approved)'):d.refund_decision==='rejected'?t('ریال (ردشده)','IRR (rejected)'):t('ریال (در انتظار تأیید مالی)','IRR (awaiting approval)')}</p>:d.finance_started&&<p>{t('بررسی مالی آغاز شده است.','Financial review started.')}</p>}
         <small>{new Date(d.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})} · {t('تهران','Tehran')}</small>
        </article>)}
       </div>
      </section>}

      {data.past.length>0&&<section className="cp-section">
       <div className="cp-section-head"><h3>{t('جلسات گذشته اخیر','Recent past sessions')}</h3></div>
       <div className="cp-cards-grid">
        {data.past.map(h=><article className="cp-card" key={h.id}>
         <div className="cp-card-top">
          <strong className="cp-card-title">{serviceNames[h.service][+en]}</strong>
          <span className="cp-pill cp-pill-slate">{h.status==='attended'?t('حضور ثبت شد','Attended'):h.status==='absent'?t('عدم حضور','Absent'):t('ثبت نشده','Pending')}</span>
         </div>
         <p>{new Date(h.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</p>
        </article>)}
       </div>
      </section>}
     </>}

     {/* TAB 2: FINANCE */}
     {tab==='finance'&&<>
      <section className="cp-section">
       <div className="cp-section-head">
        <div><h3>{t('پیش‌فاکتورها و پرداخت آنلاین','Fee quotes & online payment')}</h3><p>{t('پیش‌فاکتور تا پایان مهلت وقت موقت معتبر است و می‌توانید کد تخفیف روی آن اعمال کنید.','Quotes are valid until hold expiry and support discount codes.')}</p></div>
       </div>
       {financeMessage&&<div role="status" className="cp-alert cp-alert-info">{financeMessage}</div>}
       {!data.quotes.length?<div className="cp-empty"><p>{t('هنوز پیش‌فاکتوری برای حساب شما صادر نشده است.','No fee quotes issued yet.')}</p></div>:
       <div className="cp-cards-grid">
        {data.quotes.map(q=><article className="cp-card" key={q.id}>
         <div className="cp-card-top">
          <strong className="cp-card-title">{formatFee(q.amount_irr,en)}</strong>
          <span className={`cp-pill ${q.payment_state==='confirmed'?'cp-pill-green':q.state==='active'?'cp-pill-navy':'cp-pill-slate'}`}>{q.payment_state==='confirmed'?t('پرداخت‌شده','Paid'):q.payment_state==='review'?t('نیاز به بررسی پذیرش','Needs review'):q.state==='active'?t('معتبر','Active'):q.state==='expired'?t('منقضی','Expired'):t('آزادشده','Released')}</span>
         </div>
         <p>{serviceNames[q.service][+en]} · {new Date(q.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</p>
         <small>{t('اعتبار تا: ','Valid until: ')}{new Date(q.expires_at).toLocaleString(loc,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})}</small>
         <small>{t('شناسه پیش‌فاکتور: ','Quote ID: ')}<bdi>{q.id}</bdi></small>
         {q.reference&&<p>{t('مرجع پرداخت: ','Payment ref: ')}<bdi>{q.reference}</bdi></p>}
         {q.discount_code_id&&<p className="cp-pill cp-pill-green">{t('تخفیف: ','Discount: ')}<bdi>{q.discount_code}</bdi> ({Number(q.discount_irr).toLocaleString(loc)} {t('ریال','IRR')})</p>}
         {!q.discount_code_id&&q.state==='active'&&<form className="cp-inline-row" onSubmit={e=>{e.preventDefault();void previewDiscount(q.id)}}><input placeholder={t('کد تخفیف','Discount code')} value={discountCode[q.id]||''} onChange={e=>setDiscountCode(d=>({...d,[q.id]:e.target.value.toUpperCase()}))} maxLength={48} dir="ltr" required/><button type="submit" className="cp-btn-outline" disabled={busy}>{t('بررسی','Preview')}</button></form>}
         {discountPreview[q.id]&&<div className="cp-alert cp-alert-success" style={{margin:0}}>{t('مبلغ پس از تخفیف: ','Payable: ')}{Number(discountPreview[q.id].payable_amount_irr).toLocaleString(loc)} {t('ریال','IRR')} <button type="button" className="cp-btn-ghost" onClick={()=>void applyDiscount(q.id)} disabled={busy}>{t('اعمال نهایی','Apply')}</button></div>}
         <div className="cp-card-actions">
          {data.payment_enabled&&q.state==='active'&&(!q.payment_state||q.payment_state==='pending')&&<button className="cp-btn-success" style={{width:'auto',padding:'0 16px',minHeight:'42px'}} disabled={busy||consent?.required!==false} onClick={()=>action('/quotes/'+q.id+'/checkout')}>{t('پرداخت آنلاین (زرین‌پال)','Pay with Zarinpal')}</button>}
          {data.payment_enabled&&q.payment_state==='pending'&&<button className="cp-btn-outline" disabled={busy} onClick={()=>action('/quotes/'+q.id+'/recheck')}>{t('استعلام وضعیت پرداخت','Recheck payment')}</button>}
         </div>
        </article>)}
       </div>}
      </section>

      {clientPackages.some(p=>p.status==='active')&&<section className="cp-section">
       <div className="cp-section-head"><h3>{t('بسته‌های فعال جلسات من','My active session packages')}</h3></div>
       <div className="cp-cards-grid">
        {clientPackages.filter(p=>p.status==='active').map(p=><article className="cp-card" key={p.id}><strong className="cp-card-title">{en?p.title_en:p.title_fa}</strong><p>{t('جلسات باقی‌مانده: ','Remaining: ')}<strong>{p.remaining_sessions} / {p.total_sessions}</strong></p><small>{t('اعتبار تا ','Valid until ')}{new Date(p.expires_at).toLocaleDateString(loc)}</small></article>)}
       </div>
      </section>}

      {clientInstallments.length>0&&<section className="cp-section">
       <div className="cp-section-head"><h3>{t('طرح‌های اقساط من','My installment plans')}</h3></div>
       <div className="cp-cards-grid">
        {clientInstallments.map(p=><article className="cp-card" key={p.id}><strong className="cp-card-title">{Number(p.total_amount_irr).toLocaleString(loc)} {t('ریال','IRR')} · {p.status}</strong>{p.items.map((item:any)=><p key={item.id}>#{item.seq_no} · {Number(item.amount_irr).toLocaleString(loc)} · {item.due_date} · {item.status}</p>)}</article>)}
       </div>
      </section>}

      {data.tuition.length>0&&<section className="cp-section">
       <div className="cp-section-head"><h3>{t('سوابق پرداخت شهریه آکادمی','Academy tuition payments')}</h3></div>
       <div className="cp-cards-grid">
        {data.tuition.map((p,i)=><article className="cp-card" key={i}><strong className="cp-card-title">{courseTitle(p.course)}</strong><p>{p.amount_irr.toLocaleString(loc)} {t('ریال','IRR')}</p><small>{p.outcome==='admitted'?t('ثبت‌نام با تصمیم مرکز','Admitted'):p.outcome==='rejected'?t('پذیرفته نشد','Not accepted'):p.state==='confirmed'?t('ثبت‌نام قطعی','Enrolled'):p.state==='review'?t('نیاز به بررسی مرکز','Contact centre'):Date.parse(p.expires_at)<=Date.now()?t('مهلت پایان یافته','Expired'):t('در انتظار تأیید','Pending')} {p.reference&&<bdi>· {p.reference}</bdi>}</small></article>)}
       </div>
      </section>}
     </>}

     {/* TAB 3: ACADEMY */}
     {tab==='academy'&&<section className="cp-section">
      <div className="cp-section-head">
       <div><h3>{t('دوره‌ها و آموزش‌های من','My academy courses')}</h3><p>{t('دسترسی به محتوای دوره‌ها، تکالیف، آزمون‌ها و گواهی پایان دوره','Access course content, assignments, exams, and certificates')}</p></div>
       <a className="cp-link-cta" href={home+'academy/'}>{t('مشاهده همه دوره‌ها','Browse academy')}</a>
      </div>
      {!data.enrolments.length&&!data.library.length?<div className="cp-empty"><p>{t('هنوز در هیچ دوره‌ای ثبت‌نام یا ذخیره‌ای انجام نداده‌اید.','You have no enrolled or saved courses yet.')}</p></div>:<>
       {data.enrolments.map(c=><article className="cp-card" key={c.id}>
        <div className="cp-card-top">
         <a href={home+'academy/'+c.course+'/'} style={{fontWeight:800,fontSize:'16px',color:'#0d3a5c'}}>{courseTitle(c.course)}</a>
         <span className="cp-pill cp-pill-green">{t('ثبت‌نام قطعی','Enrolled')}</span>
        </div>
        <p>{c.instructor} · {new Date(c.starts_at).toLocaleString(loc,{timeZone:'Asia/Tehran'})} ({t('تهران','Tehran')})</p>
        {c.exam_open&&<Exam id={c.id} en={en}/>}
        <AcademyClient en={en} course={c.course}/>
        <AcademyAssignmentsClient en={en} course={c.course}/>
        <AcademyEnhancedClient en={en} cohortId={c.id} courseSlug={c.course} classLink={c.class_link} scheduleFa={c.schedule_fa} scheduleEn={c.schedule_en}/>
       </article>)}
       {data.library.length>0&&<div className="cp-card"><strong className="cp-card-title">{t('دوره‌های ذخیره‌شده','Saved courses')}</strong><div className="cp-card-actions">{data.library.map(id=><a key={id} className="cp-pill cp-pill-navy" href={home+'academy/'+id+'/'}>{courseTitle(id)}</a>)}</div></div>}
      </>}
     </section>}

     {/* TAB 4: SUPPORT */}
     {tab==='support'&&<section className="cp-section">
      <div className="cp-section-head"><div><h3>{t('پشتیبانی آنلاین و پیام به مرکز','Online support chat')}</h3><p>{t('سوالات خود درباره نوبت‌ها، پرداخت یا دوره‌ها را مستقیماً با تیم پشتیبانی در میان بگذارید.','Message the institute support team directly.')}</p></div></div>
      <SupportChat en={en}/>
     </section>}

     {/* TAB 5: PROFILE & SECURITY */}
     {tab==='profile'&&<section className="cp-section">
      <div className="cp-section-head"><div><h3>{t('اطلاعات کاربری و امنیت حساب','Profile & account security')}</h3><p>{t('مدیریت نام و نام خانوادگی، شماره موبایل تأییدشده، رضایت‌نامه و کد بازیابی','Manage your full name, verified mobile number, consent record, and recovery code')}</p></div></div>
      <div className="cp-cards-grid">
       <div className="cp-card">
        <strong className="cp-card-title">{t('مشخصات فردی','Personal details')}</strong>
        <form onSubmit={saveProfile}>
         <label>{t('نام کاربری','Username')}<input value={data.username} disabled dir="ltr"/></label>
         <label>{t('نام و نام خانوادگی','Full name')}<input value={profileName} onChange={e=>setProfileName(e.target.value)} maxLength={120} placeholder={t('مثلاً: علی رضایی','e.g. Ali Rezaei')} required/></label>
         <button className="cp-btn-primary" disabled={busy}>{t('ذخیره نام و نام خانوادگی','Save full name')}</button>
        </form>
       </div>
       <ClientPhoneLink en={en} busy={busy} currentPhone={data.phone_e164} onSave={v=>action('/phone',{phone:v.phone,password:v.password})}/>
      </div>
      {consent?.consent&&<div className="cp-card">
       <div className="cp-card-top"><strong className="cp-card-title">{t('رضایت‌نامه معتبر ثبت‌شده','Recorded consent')}</strong><span className="cp-pill cp-pill-green">{consent.policy_version}</span></div>
       <p>{t('قوانین خدمات و محرمانگی تأیید شده‌اند.','Service terms and privacy notice accepted.')}{consent.consent.is_minor&&<> · {t('ولی/سرپرست: ','Guardian: ')}{consent.consent.guardian_full_name} ({consent.consent.guardian_relation}) · <bdi>{consent.consent.guardian_phone}</bdi></>}</p>
       <small>{t('زمان ثبت: ','Recorded at: ')}{new Date(consent.consent.created_at).toLocaleString(loc)}</small>
      </div>}
      <Recovery key={data.username} en={en} signedIn/>
     </section>}
    </div>:

    /* UNAUTHENTICATED VIEW */
    <div className="cp-auth-wrap">
     <section className="cp-auth-card">
      <div className="cp-segmented" role="group" aria-label={t('انتخاب ورود یا ثبت‌نام','Sign in or create account')}>
       <button type="button" className="cp-seg-btn" aria-pressed={!register} onClick={()=>{setRegister(false);setMessage('')}}>{t('ورود به حساب','Sign in')}</button>
       <button type="button" className="cp-seg-btn" aria-pressed={register} onClick={()=>{setRegister(true);setRegStep(1);setMessage('')}}>{t('ثبت‌نام جدید','Create account')}</button>
      </div>

      {!register?<>
       <form key="login-form" onSubmit={e=>{e.preventDefault();const f=e.currentTarget,v=new FormData(f);void action('/login',{username:String(v.get('username')||'').trim().toLowerCase(),password:String(v.get('password')||'')})}}>
        <label>{t('نام کاربری','Username')}<input autoComplete="username" name="username" placeholder="ali.rezaei" pattern="[a-zA-Z0-9._\-]{3,48}" dir="ltr" required/></label>
        <label>{t('گذرواژه','Password')}
         <div className="cp-pass-box">
          <input type={showLoginPass?'text':'password'} autoComplete="current-password" name="password" minLength={8} maxLength={128} required/>
          <button type="button" className="cp-eye-btn" onClick={()=>setShowLoginPass(v=>!v)}>{showLoginPass?t('مخفی','Hide'):t('نمایش','Show')}</button>
         </div>
        </label>
        <button disabled={busy} className="cp-btn-primary">{busy?t('لطفاً صبر کنید...','Please wait...'):t('ورود به پنل کاربری','Sign in')}</button>
       </form>
       {message&&<div role="status" className={`cp-alert cp-alert-${msgKind}`}>{message}</div>}
       <div className="cp-auth-extras">
        <ClientOtpLogin en={en} busy={busy} onBusy={setBusy} onDone={load} onMessage={m=>notify(m,'info')}/>
        <Recovery en={en} signedIn={false}/>
       </div>
      </>:<>
       {/* 2-Step Verified Registration */}
       <div className="cp-stepper" aria-label={t('مراحل ثبت‌نام','Registration steps')}>
        <div className={`cp-step ${regStep===1?'active':'done'}`}><span className="cp-step-num">{regStep===1?'۱':'✓'}</span><span>{t('اطلاعات حساب و موبایل','Account & Mobile')}</span></div>
        <div className={`cp-step ${regStep===2?'active':''}`}><span className="cp-step-num">۲</span><span>{t('تأیید کد پیامکی','SMS Verification')}</span></div>
       </div>

       {regStep===1?<form key="reg-step-1" onSubmit={requestRegisterOtp}>
        <label>{t('نام و نام خانوادگی','Full name')}
         <input name="full_name" autoComplete="name" value={regFullName} onChange={e=>setRegFullName(e.target.value)} placeholder={t('مثلاً: علی رضایی','e.g. Ali Rezaei')} minLength={2} maxLength={120} required/>
        </label>
        <div className="cp-field-grid">
         <label>{t('نام کاربری (انگلیسی)','Username (Latin)')}
          <input name="username" autoComplete="username" value={regUsername} onChange={e=>setRegUsername(e.target.value)} placeholder="ali.rezaei" dir="ltr" required/>
          <span className="cp-hint">{t('۳ تا ۴۸ حرف انگلیسی کوچک، عدد، نقطه یا خط تیره','3–48 lowercase letters, digits, . _ -')}</span>
         </label>
         <label>{t('شماره موبایل','Mobile number')}
          <input name="phone" type="tel" autoComplete="tel" value={regPhone} onChange={e=>setRegPhone(e.target.value)} placeholder="09123456789" dir="ltr" required/>
          <span className="cp-hint">{t('کد تأیید قبل از ساخت حساب به این شماره پیامک می‌شود','A verification SMS will be sent before creating the account')}</span>
         </label>
        </div>
        <div className="cp-field-grid">
         <label>{t('گذرواژه','Password')}
          <div className="cp-pass-box">
           <input type={showRegPass?'text':'password'} autoComplete="new-password" value={regPassword} onChange={e=>setRegPassword(e.target.value)} minLength={8} maxLength={128} required/>
           <button type="button" className="cp-eye-btn" onClick={()=>setShowRegPass(v=>!v)}>{showRegPass?t('مخفی','Hide'):t('نمایش','Show')}</button>
          </div>
          <span className="cp-hint">{t('حداقل ۸ کاراکتر','At least 8 characters')}</span>
         </label>
         <label>{t('تکرار گذرواژه','Confirm password')}
          <input type={showRegPass?'text':'password'} autoComplete="new-password" value={regConfirm} onChange={e=>setRegConfirm(e.target.value)} minLength={8} maxLength={128} required/>
         </label>
        </div>
        <button disabled={busy} className="cp-btn-primary">{busy?t('در حال ارسال کد پیامکی...','Sending verification SMS...'):t('دریافت کد تأیید پیامکی','Send SMS verification code')}</button>
       </form>:
       <form key="reg-step-2" onSubmit={completeRegister}>
        <div className="cp-otp-summary">
         <div>
          <strong>{regFullName} (<bdi>@{regUsername.trim().toLowerCase()}</bdi>)</strong>
          <span>{t('شماره موبایل: ','Mobile: ')}<bdi>{formatPhoneDisplay(regNormalizedPhone)}</bdi></span>
         </div>
         <button type="button" className="cp-btn-ghost" disabled={busy} onClick={()=>{setRegStep(1);setMessage('')}}>{t('ویرایش اطلاعات','Edit details')}</button>
        </div>
        <label>{t('کد تأیید ۶ رقمی پیامک‌شده','Enter 6-digit SMS code')}
         <input className="cp-otp-input" inputMode="numeric" autoComplete="one-time-code" value={regCode} onChange={e=>setRegCode(toLatinDigits(e.target.value).replace(/\D/g,'').slice(0,6))} placeholder="••••••" maxLength={6} dir="ltr" required autoFocus/>
        </label>
        <button disabled={busy||regCode.length<6} className="cp-btn-success">{busy?t('در حال تأیید و ساخت حساب...','Verifying & creating account...'):t('تأیید شماره و ساخت حساب کاربری','Verify mobile & create account')}</button>
        <div style={{display:'flex',justifyContent:'center',marginTop:'4px'}}>
         <button type="button" className="cp-btn-ghost" disabled={busy||resendLeft>0} onClick={()=>void requestRegisterOtp()}>
          {resendLeft>0?t(`ارسال مجدد کد پس از ${resendLeft} ثانیه`,`Resend code in ${resendLeft}s`):t('ارسال مجدد کد پیامکی','Resend verification code')}
         </button>
        </div>
       </form>}
       {message&&<div role="status" className={`cp-alert cp-alert-${msgKind}`}>{message}</div>}
      </>}
     </section>
    </div>}
   </div>
  </main>
  <Foot en={en} switchHref={home+'account/'}/>
 </>;
}
