import {toFaDigits,todayJalali} from './jalali';
import SocialIcon from './SocialIcon';
/**
 * Single global footer: 4 responsive columns + bottom bar.
 * Same component for every route and both directions (dir=rtl / dir=ltr).
 */
import InstituteLogo from './InstituteLogo';
import SocialLinks from './SocialLinks';
import {safePath} from './paths';
import {CLINIC} from './clinic-info';

export default function Foot({en,switchHref}:{en:boolean;switchHref?:string}){
  const t=(a:string,b:string)=>en?b:a,home=en?'/en/':'/';
  const rawTarget=safePath(switchHref||home,home);
  const langTarget=en?(rawTarget.startsWith('/en/')?rawTarget.slice(3):rawTarget==='/en'?'/':rawTarget):(rawTarget.startsWith('/en/')||rawTarget==='/en'?rawTarget:'/en'+(rawTarget.startsWith('/')?rawTarget:'/'+rawTarget));
  const year=en?new Date().getFullYear():toFaDigits(todayJalali().jy);
  return <footer className="foot">
    <div className="wrap foot-grid">
      <div className="foot-col foot-brand-col">
        <div className="foot-brand">
          <span className="foot-logo-plate"><InstituteLogo priority={false}/></span>
          <div>
            <strong>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا','Aramesh Badsaba Educational Psychology & Academic Services Institute')}</strong>
            <small>{t('دکتر ابوالفضل رحمانی · روان‌شناس و مدرس دانشگاه','Dr. Abolfazl Rahmani · Psychologist & University Lecturer')}</small>
          </div>
        </div>
        <p className="foot-note">{t('فضایی امن و حرفه‌ای برای گفت‌وگو، درمان و یادگیری؛ حضوری و آنلاین.','A safe, professional space for conversation, care and learning — in person and online.')}</p>
        <div className="foot-contact-card">
          <div className="foot-phone-grid">
            <a className="foot-phone-pill" href={'tel:'+CLINIC.landlineTel} aria-label={t('تماس با تلفن ثابت کلینیک','Call clinic landline')}>
              <SocialIcon name="phone"/>
              <span>
                <small>{t('تلفن ثابت','Landline')}</small>
                <b dir="ltr">{CLINIC.landline}</b>
              </span>
            </a>
            <a className="foot-phone-pill" href={'tel:'+CLINIC.mobileTel} aria-label={t('تماس با تلفن همراه و پذیرش','Call mobile & reception')}>
              <SocialIcon name="phone"/>
              <span>
                <small>{t('همراه و پذیرش','Mobile')}</small>
                <b dir="ltr">{CLINIC.mobile}</b>
              </span>
            </a>
          </div>
          <a className="foot-email-btn" dir="ltr" href={'mailto:'+CLINIC.email} aria-label={t('ارسال ایمیل به '+CLINIC.email,'Email '+CLINIC.email)}>
            <SocialIcon name="mail"/>
            <span>{CLINIC.email}</span>
          </a>
          <div className="foot-address-box">
            <div className="foot-address-head">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <p>{en?CLINIC.addressEn:CLINIC.addressFa}</p>
            </div>
            <div className="foot-address-meta">
              <span className="foot-postal-badge">{t('کدپستی: ','Postal Code: ')}{en?CLINIC.postalEn:CLINIC.postalFa}</span>
              <a className="foot-map-link" href={CLINIC.neshanUrl} target="_blank" rel="noopener noreferrer">{t('مسیریابی در نشان ↗','Directions on Neshan ↗')}</a>
              <a className="foot-map-link" href={home+'branches/'}>{t('نقشه و شعب','Map & Branch')}</a>
            </div>
          </div>
        </div>
        <SocialLinks en={en} variant="dark"/>
      </div>
      <nav className="foot-col" aria-label={t('مؤسسه','Institute')}>
        <strong>{t('مؤسسه','Institute')}</strong>
        <a href={home}>{t('صفحه اصلی','Home')}</a>
        <a href={home+'about/'}>{t('درباره ما','About')}</a>
        <a href={home+'services/'}>{t('خدمات مشاوره','Services')}</a>
        <a href={home+'specialists/'}>{t('متخصصان','Specialists')}</a>
        <a href={home+'academy/'}>{t('آکادمی','Academy')}</a>
        <a href={home+'journal/'}>{t('مجله','Journal')}</a>
      </nav>
      <nav className="foot-col" aria-label={t('دسترسی و شعب','Access and branches')}>
        <strong>{t('دسترسی','Access')}</strong>
        <a href={home+'profile/#calendar'}>{t('رزرو نوبت','Book a session')}</a>
        <a href={home+'assessments/'}>{t('آزمون‌های روان‌شناختی','Assessments')}</a>
        <a href={home+'account/'}>{t('پنل مراجع','Client area')}</a>
        <a href={home+'academy/verify/'}>{t('استعلام گواهی','Verify certificate')}</a>
        <a href={home+'branches/'}>{t('شعب مرکز','Our locations')}</a>
        <a href={home+'contact/'}>{t('تماس با ما','Contact')}</a>
      </nav>
      <nav className="foot-col" aria-label={t('قوانین و راهنما','Policies and help')}>
        <strong>{t('قوانین و راهنما','Policies')}</strong>
        <a href={home+'terms/'}>{t('قوانین خدمات','Service terms')}</a>
        <a href={home+'privacy/'}>{t('اطلاعیهٔ محرمانگی','Privacy notice')}</a>
        <a href={home+'faq/'}>{t('پرسش‌های متداول','FAQ')}</a>
        <a href={home+'search/'}>{t('جست‌وجو','Search')}</a>
        <a href={home+'reception/'}>{t('ورود کارکنان','Staff sign in')}</a>
        <div className="foot-trust" style={{marginTop:14,minHeight:96}} dangerouslySetInnerHTML={{__html: `<a referrerpolicy='origin' target='_blank' rel='noopener noreferrer' aria-label='${t('نماد اعتماد الکترونیکی مؤسسه آرامش بادصبا','eNamad Electronic Trust Seal')}' href='https://trustseal.enamad.ir/?id=9229400&Code=15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg'><img referrerpolicy='origin' loading='lazy' decoding='async' width='96' height='96' src='https://trustseal.enamad.ir/logo.aspx?id=9229400&Code=15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg' alt='${t('نماد اعتماد الکترونیکی','eNamad Trust Seal')}' style='cursor:pointer;width:96px;height:96px;object-fit:contain' code='15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg'></a>`}}/>
      </nav>
    </div>
    <div className="wrap foot-base">
      <small>© {year} {t('آرامش بادصبا','Aramesh Badsaba')} · {t('محتوا جایگزین مشاورهٔ تخصصی نیست.','Content is not a substitute for professional advice.')}</small>
      <div className="foot-base-actions">
        <a className="lang" href={langTarget} hrefLang={en?'fa':'en'} aria-label={en?'Switch to Persian':'Switch to English'}><svg aria-hidden="true" className="i-lang"><use href="/icons.svg#languages"/></svg><span>{en?'فارسی':'English'}</span></a>
      </div>
    </div>
  </footer>;
}
