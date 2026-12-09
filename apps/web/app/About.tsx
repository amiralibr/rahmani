'use client';
import Foot from './Foot';
import InstituteLogo from './InstituteLogo';
import SiteHeader from './SiteHeader';

export default function About({en}:{en:boolean}){
 const t=(a:string,b:string)=>en?b:a, home=en?'/en/':'/';
 const values=[
  {n:'01',title:t('محرمانگی و حفظ حریم خصوصی','Confidentiality & privacy'),desc:t('تفکیک کامل پروندهٔ بالینی با رمزنگاری اختصاصی و دسترسی صرفاً برای متخصص مسئول.','Strict separation of clinical records with dedicated encryption restricted to your specialist.')},
  {n:'02',title:t('همدلی بدون قضاوت','Empathy without judgement'),desc:t('فضایی آرام، محترمانه و امن برای گفت‌وگو و رشد فردی، تحصیلی و خانوادگی.','A calm, respectful and safe space for personal, academic and family growth.')},
  {n:'03',title:t('شواهد علمی و اخلاق حرفه‌ای','Evidence & professional ethics'),desc:t('ارائهٔ خدمات مبتنی بر روان‌شناسی علمی و استانداردهای حرفه‌ای روز.','Services grounded in scientific psychology and modern professional standards.')},
  {n:'04',title:t('شفافیت در هزینه و فرایند','Transparent fees & process'),desc:t('تعرفهٔ مشخص پیش از رزرو، سیاست شفاف لغو و رسید رسمی برای هر جلسه و دوره.','Clear fees before booking, transparent cancellation terms and formal receipts.')},
 ];
 return <>
  <SiteHeader en={en} active={'about'} switchHref={home+'about/'}/>
  <main id="main">
   <section className="contact-top about-hero">
    <div className="wrap about-hero-grid">
     <div>
      <span>{t('درباره ما  /  هویت و مأموریت','About us  /  Identity & mission')}</span>
      <h1>{t('دربارهٔ مؤسسه آرامش بادصبا','About Aramesh Badsaba Institute')}</h1>
      <p>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا — بنیان‌گذار و مسئول علمی: دکتر ابوالفضل رحمانی (روان‌شناس و مدرس دانشگاه). فضایی امن و حرفه‌ای برای گفت‌وگو، درمان و یادگیری؛ حضوری و آنلاین.','Aramesh Badsaba Educational Psychology & Academic Services Institute — Founder & scientific director: Dr. Abolfazl Rahmani (Psychologist & University Lecturer). A safe, professional space for conversation, care and learning — in person and online.')}</p>
      <div className="actions">
       <a className="solid" href={home+'profile/#calendar'}>{t('رزرو وقت مشاوره','Book a session')}</a>
       <a className="outline" href={home+'contact/'}>{t('درخواست تماس','Request a call')}</a>
      </div>
      <p className="about-contact-line"><a dir="ltr" href="tel:09022770662">09022770662</a> · <a href="https://instagram.com/psycho_a49" target="_blank" rel="noopener noreferrer">@psycho_a49</a></p>
     </div>
     <div className="about-emblem-card"><InstituteLogo/></div>
    </div>
   </section>

   <section className="wrap pro-section-band" aria-labelledby="about-mission-title">
    <span className="eyebrow">{t('مأموریت و ارزش‌ها','Mission & values')}</span>
    <h2 id="about-mission-title">{t('مأموریت ما','Our mission')}</h2>
    <p className="lead">{t('ارائهٔ خدمات روان‌شناسی و مشاورهٔ باکیفیت، آموزش عمومی و تخصصی، و دسترسی محترمانه و محرمانه برای هر کسی که برای بهبود حالش قدم برمی‌دارد.','To offer quality psychological counselling, general and specialist education, and respectful, confidential access for anyone who takes a step toward feeling better.')}</p>
    <div className="about-grid">
     {values.map(v=><article key={v.n} className="about-pillar">
      <span className="pillar-num">{v.n}</span>
      <h3>{v.title}</h3>
      <p>{v.desc}</p>
     </article>)}
    </div>
   </section>

   <section className="wrap pro-section-band-bottom">
    <div className="about-two-col">
     <article className="desk-item">
      <span className="eyebrow">{t('ساختار سازمانی','Organisation')}</span>
      <h2>{t('ساختار مرکز','How the centre is organised')}</h2>
      <p>{t('این مرکز شامل بخش مشاوره و روان‌شناسی حضوری و آنلاین، آکادمی آرامش بادصبا برای آموزش عمومی و تخصصی، و واحد پشتیبانی مراجعان است. پذیرش مسئول نوبت‌دهی و پیگیری درخواست‌هاست؛ امور مالی و استرداد با تفکیک نقش انجام می‌شود؛ و مدیریت مرکز مسئول هماهنگی همهٔ بخش‌ها و پاسخگویی است.','The centre includes in-person and online counselling, Aramesh Badsaba Academy for general and specialist education, and a client support desk. Reception manages bookings and follow-ups; financial and refund matters are separated by role; and centre management coordinates all departments and answers to clients.')}</p>
     </article>
     <article className="desk-item">
      <span className="eyebrow">{t('اعتبار و شفافیت','Trust & credentials')}</span>
      <h2>{t('مجوزها و تأییدیه‌ها','Credentials and approvals')}</h2>
      <p>{t('شماره‌های مجوز فعالیت و پروانه‌های حرفه‌ای پس از تأیید رسمی در این بخش درج می‌شوند. لطفاً پیش از هر قرارداد، نسخهٔ تأییدشده را از مرکز دریافت کنید.','Licence numbers and professional credentials are published here after formal verification. Please obtain the verified version from the centre before relying on any claim.')}</p>
      <div className="actions">
       <a className="solid" href={home+'contact/'}>{t('درخواست تماس','Request a call')}</a>
       <a className="outline" href={home+'services/'}>{t('مشاهدهٔ خدمات','View services')}</a>
      </div>
     </article>
    </div>
   </section>
  </main>
  <Foot en={en} switchHref={home+'about/'}/>
 </>;
}
