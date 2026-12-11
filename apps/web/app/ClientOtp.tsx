'use client';
import {useState} from 'react';

export function toLatinDigits(raw:string){
 return raw.replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x06f0)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x0660));
}

export function normalizePhoneToE164(raw:string){
 const clean=toLatinDigits(raw).replace(/[\s\-()]+/g,'');
 if(clean.startsWith('00'))return '+'+clean.slice(2);
 if(/^09[0-9]{9}$/.test(clean))return '+98'+clean.slice(1);
 if(/^9[0-9]{9}$/.test(clean))return '+98'+clean;
 if(/^989[0-9]{9}$/.test(clean))return '+'+clean;
 return clean;
}

export function formatPhoneDisplay(e164?:string|null){
 if(!e164)return '';
 return /^\+989[0-9]{9}$/.test(e164)?'0'+e164.slice(3):e164;
}

export function ClientOtpLogin({en,busy,onBusy,onDone,onMessage}:{en:boolean;busy:boolean;onBusy:(v:boolean)=>void;onDone:()=>Promise<void>;onMessage:(v:string)=>void}){
 const [sent,setSent]=useState(false);
 const [phoneRaw,setPhoneRaw]=useState('');
 const t=(fa:string,eng:string)=>en?eng:fa;
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();
  const values=new FormData(e.currentTarget);
  const phone=normalizePhoneToE164(phoneRaw||String(values.get('phone')||''));
  if(!/^\+[1-9][0-9]{7,14}$/.test(phone)){
   onMessage(t('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).','Enter a valid mobile number (e.g. 09123456789).'));
   return;
  }
  onBusy(true);onMessage('');
  try{
   const path=sent?'/login/otp':'/otp/request';
   const code=toLatinDigits(String(values.get('code')||'')).trim();
   const body=sent?{phone,username:String(values.get('username')||'').trim().toLowerCase(),password:String(values.get('password')||''),code}:{phone};
   const r=await fetch('/api/v1/client'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},body:JSON.stringify(body),cache:'no-store'});
   if(!r.ok)throw Error();
   if(sent){await onDone()}else{setSent(true);onMessage(t('اگر شماره به حسابی متصل باشد، کد ۶ رقمی ارسال می‌شود.','If the number is linked to an account, a 6-digit code will be sent.'))}
  }catch{
   onMessage(t('درخواست انجام نشد. اطلاعات یا کد پیامکی را بررسی کنید.','Request failed. Check your details or SMS code.'));
  }finally{onBusy(false)}
 }
 return <details><summary>{t('ورود دو مرحله‌ای با پیامک و گذرواژه','Sign in with SMS code & password')}</summary><p className="cp-hint" style={{margin:'10px 0 12px'}}>{t('برای حساب‌هایی که شماره موبایل تأییدشده دارند.','For accounts with a verified mobile number.')}</p><form onSubmit={submit}><label>{t('شماره موبایل','Mobile number')}<input name="phone" type="tel" value={phoneRaw} onChange={e=>setPhoneRaw(e.target.value)} placeholder="09123456789" required dir="ltr"/></label>{sent&&<><label>{t('نام کاربری','Username')}<input name="username" autoComplete="username" required dir="ltr"/></label><label>{t('گذرواژه','Password')}<input name="password" type="password" minLength={8} required/></label><label>{t('کد ۶ رقمی پیامک','6-digit SMS code')}<input name="code" className="cp-otp-input" inputMode="numeric" maxLength={6} required dir="ltr"/></label></>}<button className="cp-btn-outline" disabled={busy}>{sent?t('تأیید کد و ورود','Verify and sign in'):t('ارسال کد پیامکی','Send SMS code')}</button></form></details>;
}

export function ClientPhoneLink({en,busy,currentPhone,onSave}:{en:boolean;busy:boolean;currentPhone?:string|null;onSave:(v:{phone:string;password:string})=>Promise<void>}){
 const [err,setErr]=useState('');
 const t=(fa:string,eng:string)=>en?eng:fa;
 return <div className="cp-card"><div className="cp-card-top"><strong className="cp-card-title">{t('شماره موبایل حساب','Account mobile number')}</strong>{currentPhone?<span className="cp-pill cp-pill-green">{t('تأییدشده','Verified')} · <bdi>{formatPhoneDisplay(currentPhone)}</bdi></span>:<span className="cp-pill cp-pill-amber">{t('ثبت نشده','Not linked')}</span>}</div><p>{t('این شماره برای ارسال کد تأیید ورود، بازیابی رمز عبور و یادآوری نوبت‌ها استفاده می‌شود.','Used for sign-in OTP, account recovery, and appointment reminders.')}</p><details><summary style={{cursor:'pointer',fontWeight:700,color:'#1b5e8a',fontSize:'13.5px'}}>{currentPhone?t('تغییر شماره موبایل','Change mobile number'):t('ثبت شماره موبایل','Link a mobile number')}</summary><form style={{marginTop:'12px'}} onSubmit={e=>{e.preventDefault();setErr('');const f=e.currentTarget,v=new FormData(f),phone=normalizePhoneToE164(String(v.get('phone')||''));if(!/^\+[1-9][0-9]{7,14}$/.test(phone)){setErr(t('شماره موبایل معتبر وارد کنید (مثلاً 09123456789).','Enter a valid mobile number.'));return}void onSave({phone,password:String(v.get('password')||'')});f.reset()}}><label>{t('شماره موبایل جدید','New mobile number')}<input type="tel" name="phone" placeholder="09123456789" required dir="ltr"/></label><label>{t('گذرواژه فعلی','Current password')}<input type="password" name="password" minLength={8} required/></label>{err&&<p className="cp-alert cp-alert-error">{err}</p>}<button className="cp-btn-outline" disabled={busy}>{t('ذخیره شماره موبایل','Save mobile number')}</button></form></details></div>;
}
