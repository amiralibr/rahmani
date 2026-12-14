'use client';
import Bi from './Bi';
import {useEffect,useState} from 'react';
import SocialIcon from './SocialIcon';
import {CLINIC,baladUrl,googleMapsUrl,osmEmbedUrl} from './clinic-info';

export type Address={name_fa:string;name_en:string;address_fa:string;address_en:string;timezone?:string;latitude?:number|null;longitude?:number|null;map_url?:string|null};
export type Branch=Address&{id:string};

export function locationLabel(branch:Address|null|undefined,en:boolean){
  return branch?en?`${branch.name_en} · ${branch.address_en}`:`${branch.name_fa} · ${branch.address_fa}`:'';
}

export function branchMapHref(b:Address|null|undefined):string|null{
  if(!b)return null;
  if(b.map_url&&/^https:\/\//i.test(b.map_url))return b.map_url;
  if(typeof b.latitude==='number'&&typeof b.longitude==='number'&&Number.isFinite(b.latitude)&&Number.isFinite(b.longitude)){
    return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(String(b.latitude))}&mlon=${encodeURIComponent(String(b.longitude))}#map=16/${encodeURIComponent(String(b.latitude))}/${encodeURIComponent(String(b.longitude))}`;
  }
  return null;
}

export function BranchDirectory({en}:{en:boolean}){
  const [rows,setRows]=useState<Branch[]|null>(null);
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);
  const [copiedId,setCopiedId]=useState<string|null>(null);
  const t=(a:string,b:string)=>en?b:a;
  const home=en?'/en/':'/';

  useEffect(()=>{
    const c=new AbortController();
    setFailed(false);
    const timeout=setTimeout(()=>{if(!c.signal.aborted)setFailed(true);c.abort()},12000);
    fetch('/api/v1/branches',{cache:'no-store',signal:c.signal})
      .then(r=>{if(!r.ok)throw Error();return r.json()})
      .then(data=>{if(!Array.isArray(data))throw Error('Invalid branch response');setRows(data)})
      .catch(()=>{if(!c.signal.aborted)setFailed(true)})
      .finally(()=>clearTimeout(timeout));
    return()=>{clearTimeout(timeout);c.abort()};
  },[retry]);

  return (
    <section className="saba-branches-section" id="branches" data-reveal>
      <div className="saba-branches-head">
        <div>
          <span className="eyebrow">{t('مراجعهٔ حضوری و موقعیت مکانی','In-Person Visits & Location')}</span>
          <h2>{t('شعب مرکز آرامش بادصبا','Aramesh Badsaba Locations')}</h2>
          <p>{t('نشانی دقیق کلینیک، شماره تماس‌های مستقیم و موقعیت روی نقشه برای مراجعهٔ حضوری با نوبت قبلی.','Verified clinic address, direct phone numbers, and interactive map for scheduled in-person visits.')}</p>
        </div>
        <a className="solid" href={home+'profile/#calendar'}>{t('رزرو نوبت حضوری','Book an in-person session')}</a>
      </div>

      {failed ? (
        <div className="saba-branch-state" role="alert">
          <p>{t('دریافت نشانی شعب ممکن نشد یا بیش از ۱۲ ثانیه طول کشید. پیش از مراجعه با پذیرش هماهنگ کنید.','Could not load locations, or the request timed out after 12 seconds. Contact reception before visiting.')}</p>
          <button type="button" className="outline" onClick={()=>{setRows(null);setRetry(n=>n+1)}}>{t('تلاش دوباره','Try again')}</button>
        </div>
      ) : rows===null ? (
        <p className="saba-branch-state" role="status" aria-live="polite">{t('در حال دریافت نشانی شعب و نقشه…','Loading locations and map…')}</p>
      ) : rows.length ? (
        <div className="saba-branch-list">
          {rows.map(b=>{
            const hasCoords = typeof b.latitude==='number' && typeof b.longitude==='number' && Number.isFinite(b.latitude) && Number.isFinite(b.longitude);
            const lat = hasCoords ? Number(b.latitude) : null;
            const lng = hasCoords ? Number(b.longitude) : null;
            const primaryMapHref = branchMapHref(b) || CLINIC.neshanUrl;
            const addrText = en ? b.address_en : b.address_fa;
            const isNeshan = /nshn\.ir|neshan\.org/i.test(primaryMapHref);

            return (
              <article className="saba-branch-card" key={b.id}>
                <div className="saba-branch-info">
                  <div className="saba-branch-badge-row">
                    <span className="saba-branch-status"><i aria-hidden="true"/>{t('شعبه فعال · مراجعه با نوبت قبلی','Active Branch · By Appointment')}</span>
                    <span className="saba-branch-tz">{t('منطقهٔ زمانی: ','Timezone: ')}<bdi>{b.timezone||'Asia/Tehran'}</bdi></span>
                  </div>

                  <h3>{en?b.name_en:b.name_fa}</h3>

                  <div className="saba-branch-address-box">
                    <div className="saba-branch-address-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    </div>
                    <div className="saba-branch-address-body">
                      <address>{addrText}</address>
                      <button
                        type="button"
                        className="saba-copy-inline"
                        onClick={()=>{
                          navigator.clipboard?.writeText(addrText).catch(()=>{});
                          setCopiedId(b.id);
                          setTimeout(()=>setCopiedId(prev=>prev===b.id?null:prev),2200);
                        }}
                      >
                        {copiedId===b.id ? <><Bi name="bi-check2" /> {t('نشانی کپی شد','Address copied')}</> : t('کپی نشانی','Copy address')}
                      </button>
                    </div>
                  </div>

                  <div className="saba-branch-contacts">
                    <a className="saba-branch-contact-pill" href={'tel:'+CLINIC.landlineTel}>
                      <SocialIcon name="phone"/>
                      <span><small>{t('تلفن ثابت','Landline')}</small><strong dir="ltr">{CLINIC.landline}</strong></span>
                    </a>
                    <a className="saba-branch-contact-pill" href={'tel:'+CLINIC.mobileTel}>
                      <SocialIcon name="phone"/>
                      <span><small>{t('همراه و پذیرش','Mobile')}</small><strong dir="ltr">{CLINIC.mobile}</strong></span>
                    </a>
                    <a className="saba-branch-contact-pill" href={'mailto:'+CLINIC.email}>
                      <SocialIcon name="mail"/>
                      <span><small>{t('ایمیل رسمی','Email')}</small><strong dir="ltr">{CLINIC.email}</strong></span>
                    </a>
                  </div>

                  <div className="saba-branch-nav">
                    <a className="saba-nav-btn neshan" href={primaryMapHref} target="_blank" rel="noopener noreferrer">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                      <span>{isNeshan ? t('مسیریابی در نشان','Navigate in Neshan') : t('مشاهده روی نقشه','View on map')}</span>
                    </a>
                    {lat!==null && lng!==null && <>
                      <a className="saba-nav-btn" href={baladUrl(lat,lng)} target="_blank" rel="noopener noreferrer">
                        <span>{t('مسیریابی در بلد','Open in Balad')}</span>
                      </a>
                      <a className="saba-nav-btn" href={googleMapsUrl(lat,lng)} target="_blank" rel="noopener noreferrer">
                        <span>{t('گوگل‌مپ','Google Maps')}</span>
                      </a>
                    </>}
                  </div>
                </div>

                <div className="saba-branch-map-wrap">
                  {lat!==null && lng!==null ? (
                    <>
                      <iframe
                        title={en ? `Map of ${b.name_en}` : `نقشهٔ ${b.name_fa}`}
                        src={osmEmbedUrl(lat,lng)}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="saba-branch-map-frame"
                      />
                      <div className="saba-branch-map-bar">
                        <span dir="ltr">{lat.toFixed(5)}, {lng.toFixed(5)}</span>
                        <a href={primaryMapHref} target="_blank" rel="noopener noreferrer">{t('باز کردن نقشه کامل ↗','Open full map ↗')}</a>
                      </div>
                    </>
                  ) : (
                    <div className="saba-branch-map-fallback">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                      <p>{t('برای مسیریابی دقیق، موقعیت کلینیک را روی نقشه باز کنید.','Open the clinic pin on the map for turn-by-turn directions.')}</p>
                      <a className="solid" href={primaryMapHref} target="_blank" rel="noopener noreferrer">{t('مشاهده روی نقشه نشان','Open on Neshan Map')}</a>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="saba-branch-state" role="status">{t('هنوز نشانی شعبه‌ای منتشر نشده است. پیش از مراجعه با پذیرش هماهنگ کنید.','No location has been published yet. Contact reception before visiting.')}</p>
      )}
    </section>
  );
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
