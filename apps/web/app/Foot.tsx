/**
 * Single global footer: 4 responsive columns + bottom bar.
 * Same component for every route and both directions (dir=rtl / dir=ltr).
 */
import InstituteLogo from './InstituteLogo';
import {safePath} from './paths';

export default function Foot({en,switchHref}:{en:boolean;switchHref?:string}){
  const t=(a:string,b:string)=>en?b:a,home=en?'/en/':'/';
  const langTarget=safePath(switchHref||home,home);
  const year=new Date().getFullYear();
  return <footer className="foot">
    <div className="wrap foot-grid">
      <div className="foot-col foot-brand-col">
        <div className="foot-brand">
          <span className="foot-logo-plate"><InstituteLogo/></span>
          <div>
            <strong>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا','Aramesh Badsaba Educational Psychology & Academic Services Institute')}</strong>
            <small>{t('دکتر ابوالفضل رحمانی · روان‌شناس و مدرس دانشگاه','Dr. Abolfazl Rahmani · Psychologist & University Lecturer')}</small>
          </div>
        </div>
        <p className="foot-note">{t('فضایی امن و حرفه‌ای برای گفت‌وگو، درمان و یادگیری؛ حضوری و آنلاین.','A safe, professional space for conversation, care and learning — in person and online.')}</p>
        <div className="foot-contact">
          <a dir="ltr" href="tel:09022770662"><svg aria-hidden="true"><use href="/icons.svg#phone"/></svg>09022770662</a>
          <a href="https://instagram.com/psycho_a49" target="_blank" rel="noopener noreferrer">Instagram @psycho_a49</a>
          <a href="https://eitaa.com/psycho_a49" target="_blank" rel="noopener noreferrer">{t('ایتا','Eitaa')} @psycho_a49</a>
          <a href="https://ble.ir/psycho_a49" target="_blank" rel="noopener noreferrer">{t('بله','Bale')} @psycho_a49</a>
          <a href="https://t.me/psycho_a49" target="_blank" rel="noopener noreferrer">{t('تلگرام','Telegram')} @psycho_a49</a>
        </div>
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
        <a href={home+'contact/#branches'}>{t('شعب مرکز','Our locations')}</a>
        <a href={home+'contact/'}>{t('تماس با ما','Contact')}</a>
      </nav>
      <nav className="foot-col" aria-label={t('قوانین و راهنما','Policies and help')}>
        <strong>{t('قوانین و راهنما','Policies')}</strong>
        <a href={home+'terms/'}>{t('قوانین خدمات','Service terms')}</a>
        <a href={home+'privacy/'}>{t('اطلاعیهٔ محرمانگی','Privacy notice')}</a>
        <a href={home+'faq/'}>{t('پرسش‌های متداول','FAQ')}</a>
        <a href={home+'search/'}>{t('جست‌وجو','Search')}</a>
        <a href={home+'reception/'}>{t('ورود کارکنان','Staff sign in')}</a>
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
