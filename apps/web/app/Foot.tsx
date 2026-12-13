import {toFaDigits,todayJalali} from './jalali';
import SocialIcon from './SocialIcon';
/**
 * Single global footer: 4 responsive columns + bottom bar.
 * Same component for every route and both directions (dir=rtl / dir=ltr).
 */
import InstituteLogo from './InstituteLogo';
import SocialLinks from './SocialLinks';
import {safePath} from './paths';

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
        <div className="foot-contact">
          <a dir="ltr" href="tel:02144893005"><svg aria-hidden="true"><use href="/icons.svg#phone"/></svg>021-44893005</a>
          <a dir="ltr" href="tel:09022770662"><svg aria-hidden="true"><use href="/icons.svg#phone"/></svg>09022770662</a>
        </div>
        <a className="foot-email-btn" dir="ltr" href="mailto:info@saba-aramesh.ir" aria-label={t("ارسال ایمیل به info@saba-aramesh.ir", "Email info@saba-aramesh.ir")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg><span>info@saba-aramesh.ir</span></a>
        <p className="foot-note">{t('تهران، خیابان اشرفی اصفهانی، خیابان ناطق نوری، خیابان امام رضا، کوچه امام حسین، پلاک ۱۵، واحد ۱۶ · کدپستی: ۱۴۷۳۱۷۷۹۳۵','Unit 16, No. 15, Imam Hossein Alley, Imam Reza St., Nategh Nouri St., Ashrafi Esfahani Blvd., Tehran · Postal Code: 1473177935')}</p>
        <SocialLinks en={en} variant="dark"/>
        <div className="foot-trust" style={{marginTop:12}} dangerouslySetInnerHTML={{__html: "<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=9229400&Code=15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=9229400&Code=15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg' alt='' style='cursor:pointer' code='15bcxcE6uLRnFf1y7T33FcYRSwjnHgUg'></a>"}}/>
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
