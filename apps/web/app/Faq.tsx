'use client';
/**
 * FAQ (/faq/ and /en/faq/) — responsive to the PRD's "پرسش‌های متداول" wireframe items
 * and the service-page FAQ blocks. Content is descriptive only; no clinical claims.
 */
import {useMemo,useState} from 'react';
import SiteHeader from './SiteHeader';
import Foot from './Foot';
import {services} from './services';

type Group={title_fa:string;title_en:string;items:[string,string][]};

const groups:Group[]=[
  {title_fa:'شروع و رزرو',title_en:'Getting started & booking',items:[
    ['چگونه نوبت بگیرم؟','از صفحهٔ «معرفی مشاور» حوزه و شیوهٔ جلسه را انتخاب کنید، یک زمان آزاد را نگه دارید و پس از ورود به حساب، وقت را قطعی و پرداخت کنید.'],
    ['How do I book?','Open the counsellor page, choose a service and format, hold an available time, then sign in to confirm and pay.'],
    ['رزرو من چه زمانی قطعی می‌شود؟','نگه‌داشتن موقت وقت به معنی تأیید نوبت نیست؛ نوبت پس از تأیید پرداخت سمت سرور قطعی می‌شود.'],
    ['When is my booking confirmed?','A temporary hold is not a confirmed appointment; it becomes confirmed only after server-side payment verification.'],
    ['آیا جلسهٔ آنلاین هم دارید؟','بله؛ جلسات حضوری و آنلاین هر دو ارائه می‌شوند و شیوهٔ هر زمان در تقویم مشخص است.'],
    ['Are online sessions available?','Yes — both in-person and online sessions are offered; each slot in the calendar states its format.'],
  ]},
  {title_fa:'لغو، جابه‌جایی و بازپرداخت',title_en:'Cancellation, rescheduling & refunds',items:[
    ['چگونه نوبت را لغو یا جابه‌جا کنم؟','از پنل مراجع برای جلسهٔ قطعی درخواست بررسی لغو ثبت می‌شود؛ پذیرش درخواست را بررسی می‌کند. جابه‌جایی با هماهنگی پذیرش انجام می‌شود.'],
    ['How do I cancel or reschedule?','From the client area you can request a cancellation review for a confirmed session; reception reviews it. Rescheduling is arranged with reception.'],
    ['درخواست لغو به معنی بازپرداخت است؟','نه؛ تأیید لغو به‌تنهایی به معنی بازپرداخت نیست. هر بازپرداخت از مسیر بررسی مالی و با تأیید مستقل انجام می‌شود.'],
    ['Does a cancellation mean a refund?','No. Approving a cancellation does not itself mean a refund; refunds follow the financial review and independent approval process.'],
  ]},
  {title_fa:'محرمانگی و حریم خصوصی',title_en:'Confidentiality & privacy',items:[
    ['آیا جلسات محرمانه است؟','محرمانگی اصل کار است. حدود آن (مثلاً خطر جدی برای خود یا دیگران) پیش از شروع توضیح داده می‌شود.'],
    ['Are sessions confidential?','Confidentiality is a core principle; its limits (for example, serious risk of harm) are explained before you begin.'],
    ['چه اطلاعاتی در سایت ذخیره می‌شود؟','فرم تماس فقط ایمیل، موضوع، زبان و زمان را با رضایت شما نگه می‌دارد. اطلاعات بالینی جدا از اطلاعات عمومی رزرو نگه داشته می‌شود.'],
    ['What data is stored?','The contact form stores only email, topic, language and time with your consent. Clinical information is kept separate from general booking data.'],
  ]},
  {title_fa:'آکادمی و گواهی',title_en:'Academy & certificates',items:[
    ['ثبت‌نام در دوره چگونه است؟','از صفحهٔ دوره، نوبت منتشرشده را انتخاب و با حساب خود ثبت‌نام کنید. شهریه و شرایط پس از تأیید مرکز اعلام می‌شود.'],
    ['How do I enrol in a course?','On the course page choose a published cohort and enrol with your account. Fees and terms are announced after centre approval.'],
    ['گواهی آکادمی چه اعتباری دارد؟','گواهی قبولی در آزمون داخلی همان نوبت است و مدرک حرفه‌ای یا تأیید هویت نیست؛ از صفحهٔ استعلام قابل بررسی است.'],
    ['What does an academy certificate mean?','It certifies passing the enrolled cohort’s internal quiz; it is not professional accreditation or identity verification, and can be checked on the verification page.'],
  ]},
];

export default function Faq({en}:{en:boolean}){
  const t=(a:string,b:string)=>en?b:a,l=en?1:0,home=en?'/en/':'/';
  const [query,setQuery]=useState('');
  const norm=(s:string)=>s.normalize('NFKC').replace(/[\u200c\s]+/g,' ').trim().toLowerCase();
  const filtered=useMemo(()=>groups.map(g=>({...g,items:g.items.filter(([q,a])=>!query||norm(q+' '+a).includes(norm(query)))}))
    .filter(g=>g.items.length||!query),[query]);
  const extra=services.map(s=>({title:s.name[l],href:home+'services/'+s.slug+'/'}));
  return <>
    <SiteHeader en={en} active="faq" switchHref={home+'faq/'}/>
    <main id="main">
      <section className="contact-top">
        <div className="wrap">
          <span>{t('راهنما  /  پرسش‌های متداول','Help  /  FAQ')}</span>
          <h1>{t('پرسش‌های متداول','Frequently asked questions')}</h1>
          <p>{t('پاسخ کوتاه به پرسش‌های رایج دربارهٔ رزرو، پرداخت، محرمانگی و آکادمی.','Short answers to common questions about booking, payment, privacy and the academy.')}</p>
        </div>
      </section>
      <section className="wrap faq" aria-labelledby="faq-title">
        <div className="faq-head">
          <div>
            <span className="eyebrow">{t('پاسخ‌ها','Answers')}</span>
            <h2 id="faq-title">{t('چه می‌خواهید بدانید؟','What would you like to know?')}</h2>
          </div>
          <label className="services-search">
            <span>{t('جست‌وجو در پرسش‌ها','Search questions')}</span>
            <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('مثلاً: لغو، بازپرداخت، محرمانگی…','e.g. cancel, refund, privacy…')}/>
          </label>
        </div>
        {filtered.map((g,i)=><section key={i} className="faq-group" aria-labelledby={'faq-g'+i}>
          <h3 id={'faq-g'+i}>{en?g.title_en:g.title_fa}</h3>
          <dl>{g.items.map(([q,a],k)=><div key={k}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
        </section>)}
        {!filtered.length&&<div className="empty-state"><svg aria-hidden="true"><use href="/icons.svg#messages-square"/></svg><p>{t('پرسشی با این عبارت پیدا نشد.','No question matches this search.')} <button className="clear" onClick={()=>setQuery('')}>{t('پاک کردن جست‌وجو','Clear search')}</button></p></div>}
        <div className="faq-more">
          <h3>{t('پرسش‌های هر خدمت','Per-service questions')}</h3>
          <ul>{extra.map(x=><li key={x.href}><a href={x.href}>{x.title}</a></li>)}</ul>
          <div className="services-guide-actions">
            <a className="outline" href={home+'contact/'}>{t('درخواست تماس','Contact request')}</a>
            <a className="solid" href={home+'profile/#calendar'}>{t('رزرو نوبت','Book a session')}</a>
          </div>
        </div>
      </section>
    </main>
    <Foot en={en} switchHref={home+'faq/'}/>
  </>;
}
