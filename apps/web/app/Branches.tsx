'use client';
import {useEffect,useState} from 'react';
export type Address={name_fa:string;name_en:string;address_fa:string;address_en:string;timezone?:string;latitude?:number|null;longitude?:number|null;map_url?:string|null};
export type Branch=Address&{id:string};
export function locationLabel(branch:Address|null|undefined,en:boolean){return branch?en?`${branch.name_en} · ${branch.address_en}`:`${branch.name_fa} · ${branch.address_fa}`:''}
export function branchMapHref(b:Address|null|undefined):string|null{
 if(!b)return null;
 if(b.map_url&&/^https:\/\//i.test(b.map_url))return b.map_url;
 if(typeof b.latitude==='number'&&typeof b.longitude==='number'&&Number.isFinite(b.latitude)&&Number.isFinite(b.longitude)){
  return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(String(b.latitude))}&mlon=${encodeURIComponent(String(b.longitude))}#map=16/${encodeURIComponent(String(b.latitude))}/${encodeURIComponent(String(b.longitude))}`;
 }
 return null;
}
export function BranchDirectory({en}:{en:boolean}){
 const [rows,setRows]=useState<Branch[]|null>(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);const t=(a:string,b:string)=>en?b:a;
 useEffect(()=>{const c=new AbortController();setFailed(false);const timeout=setTimeout(()=>{if(!c.signal.aborted)setFailed(true);c.abort()},12000);fetch('/api/v1/branches',{cache:'no-store',signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!Array.isArray(data))throw Error('Invalid branch response');setRows(data)}).catch(()=>{if(!c.signal.aborted)setFailed(true)}).finally(()=>clearTimeout(timeout));return()=>{clearTimeout(timeout);c.abort()}},[retry]);
 return <section className="desk-item" id="branches" data-reveal><div className="eyebrow">{t('مراجعهٔ حضوری','Visiting in person')}</div><h2>{t('شعب مرکز','Centre locations')}</h2>{failed?<div role="alert"><p>{t('دریافت نشانی شعب ممکن نشد یا بیش از ۱۲ ثانیه طول کشید. پیش از مراجعه با پذیرش هماهنگ کنید.','Could not load locations, or the request timed out after 12 seconds. Contact reception before visiting.')}</p><button type="button" className="outline" onClick={()=>{setRows(null);setRetry(n=>n+1)}}>{t('تلاش دوباره','Try again')}</button></div>:rows===null?<p role="status" aria-live="polite">{t('در حال دریافت نشانی شعب…','Loading locations…')}</p>:rows.length?rows.map(b=>{const mapHref=branchMapHref(b);return <article className="desk-item" key={b.id}><strong>{en?b.name_en:b.name_fa}</strong><address>{en?b.address_en:b.address_fa}</address><small>{t('منطقهٔ زمانی: ','Timezone: ')}<bdi>{b.timezone||'Asia/Tehran'}</bdi></small>{mapHref&&<p><a className="outline" href={mapHref} target="_blank" rel="noreferrer">{t('مشاهده روی نقشه','View on map')}</a></p>}</article>}):<p role="status">{t('هنوز نشانی شعبه‌ای منتشر نشده است. پیش از مراجعه با پذیرش هماهنگ کنید.','No location has been published yet. Contact reception before visiting.')}</p>}</section>;
}
export function BranchForm({en,onCreate,busy}:{en:boolean;onCreate:(b:Address)=>Promise<void>;busy:boolean}){
 const t=(a:string,b:string)=>en?b:a;
 return <details className="desk-item"><summary>{t('افزودن شعبهٔ تأییدشده','Add an approved location')}</summary><p>{t('نام، نشانی، منطقهٔ زمانی و مختصات نقشه بلافاصله در صفحهٔ شعب و تماس منتشر می‌شوند.','Location name, address, timezone and map link will appear immediately on the locations and contact pages.')}</p><form onSubmit={async e=>{
  e.preventDefault();const form=e.currentTarget;const d=new FormData(form);
  const latRaw=String(d.get('latitude')||'').trim(), lngRaw=String(d.get('longitude')||'').trim(), mapRaw=String(d.get('map_url')||'').trim(), tzRaw=String(d.get('timezone')||'Asia/Tehran').trim();
  const payload:Address={name_fa:String(d.get('name_fa')||'').trim(),name_en:String(d.get('name_en')||'').trim(),address_fa:String(d.get('address_fa')||'').trim(),address_en:String(d.get('address_en')||'').trim(),timezone:tzRaw||'Asia/Tehran',...(latRaw!==''&&!Number.isNaN(Number(latRaw))?{latitude:Number(latRaw)}:{}),...(lngRaw!==''&&!Number.isNaN(Number(lngRaw))?{longitude:Number(lngRaw)}:{}),...(mapRaw?{map_url:mapRaw}:{})};
  await onCreate(payload);form.reset();
 }}>{(['name_fa','name_en','address_fa','address_en'] as const).map((k,i)=><label key={k}>{[t('نام فارسی','Persian name'),t('نام انگلیسی','English name'),t('نشانی فارسی','Persian address'),t('نشانی انگلیسی','English address')][i]}<input name={k} required maxLength={i<2?90:240} dir={i%2?'ltr':'rtl'}/></label>)}
 <label>{t('منطقهٔ زمانی (IANA، مثلاً Asia/Tehran)','Timezone (IANA, e.g. Asia/Tehran)')}<input name="timezone" defaultValue="Asia/Tehran" dir="ltr" maxLength={64}/></label>
 <label>{t('عرض جغرافیایی (اختیاری)','Latitude (optional)')}<input name="latitude" type="number" step="any" min={-90} max={90} dir="ltr"/></label>
 <label>{t('طول جغرافیایی (اختیاری)','Longitude (optional)')}<input name="longitude" type="number" step="any" min={-180} max={180} dir="ltr"/></label>
 <label>{t('پیوند نقشه (اختیاری، https)','Map URL (optional, https)')}<input name="map_url" type="url" dir="ltr" maxLength={400}/></label>
 <button disabled={busy} className="outline">{t('انتشار شعبه','Publish location')}</button></form></details>;
}
