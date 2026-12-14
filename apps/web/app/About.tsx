'use client';
import Bi from './Bi';
import { useState } from 'react';
import SocialIcon from './SocialIcon';
import Foot from './Foot';
import InstituteLogo from './InstituteLogo';
import SiteHeader from './SiteHeader';
import { CLINIC } from './clinic-info';

export default function About({ en }: { en: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const home = en ? '/en/' : '/';
  const [copiedEmail, setCopiedEmail] = useState(false);

  const pillars = [
    {
      num: '۰۱',
      numEn: '01',
      title: t('مشاوره و روان‌درمانی تخصصی', 'Specialist Counselling & Psychotherapy'),
      desc: t(
        'همراهی علمی و محرمانه در مسیر شناخت خود، مدیریت اضطراب و فشارهای روزمره، بهبود روابط و ارتقای سلامت روان به‌صورت حضوری و آنلاین.',
        'Evidence-informed, confidential support for self-understanding, stress and anxiety management, healthier relationships, and mental well-being — in person and online.'
      ),
    },
    {
      num: '۰۲',
      numEn: '02',
      title: t('روان‌شناسی آموزشی و خدمات تحصیلی', 'Educational Psychology & Academic Services'),
      desc: t(
        'ارزیابی مهارت‌های یادگیری، برنامه‌ریزی تحصیلی، هدایت آموزشی و همراهی دانش‌آموزان، دانشجویان و خانواده‌ها برای تصمیم‌گیری آگاهانه.',
        'Learning skills assessment, structured study planning, academic guidance, and ongoing support for students and families.'
      ),
    },
    {
      num: '۰۳',
      numEn: '03',
      title: t('آکادمی و کارگاه‌های کاربردی', 'Academy & Practical Workshops'),
      desc: t(
        'برگزاری دوره‌های آموزشی ساختارمند، کارگاه‌های مهارت‌محور و مسیرهای یادگیری همراه با تمرین و گواهی قابل استعلام.',
        'Structured courses, skill-focused workshops, and guided learning tracks with assignments and verifiable certificates.'
      ),
    },
    {
      num: '۰۴',
      numEn: '04',
      title: t('آزمون‌ها و ارزیابی استاندارد', 'Standardized Assessments'),
      desc: t(
        'اجرای آزمون‌های روان‌شناختی و آموزشی همراه با گزارش تحلیلی خوانا و امکان بررسی تخصصی توسط مشاوران تأییدشده.',
        'Structured psychological and educational assessments paired with clear analytical reports and optional specialist review.'
      ),
    },
  ];

  const values = [
    {
      title: t('محرمانگی و حفظ حریم خصوصی', 'Confidentiality & Privacy'),
      desc: t(
        'اطلاعات مراجعان و سوابق جلسات با استانداردهای سخت‌گیرانهٔ حریم خصوصی و تفکیک کامل دسترسی‌ها نگهداری می‌شود.',
        'Client records and session notes are protected under strict privacy standards with strict role-based separation.'
      ),
    },
    {
      title: t('همدلی بدون قضاوت', 'Empathy Without Judgement'),
      desc: t(
        'هر گفت‌وگو در فضایی آرام، امن و محترمانه شکل می‌گیرد تا مراجع با اطمینان خاطر مسیر تغییر را پیش ببرد.',
        'Every conversation takes place in a calm, respectful, and safe setting where clients can move forward with confidence.'
      ),
    },
    {
      title: t('رویکرد علمی و پژوهش‌محور', 'Scientific & Evidence-Based'),
      desc: t(
        'تمامی خدمات مشاوره، آموزش و ارزیابی بر پایهٔ دانش روز روان‌شناسی و زیر نظر متخصصان دارای صلاحیت ارائه می‌شود.',
        'All counselling, educational programs, and assessments follow evidence-based psychological standards under qualified supervision.'
      ),
    },
    {
      title: t('دسترسی شفاف حضوری و آنلاین', 'Transparent In-Person & Online Access'),
      desc: t(
        'نوبت‌دهی منظم، زمان‌بندی شفاف و امکان برگزاری امن جلسات آنلاین برای مراجعان در هر نقطه.',
        'Clear scheduling, structured booking, and secure online sessions accessible from anywhere.'
      ),
    },
  ];

  return (
    <>
      <SiteHeader en={en} active="about" switchHref={home + 'about/'} />
      <main id="main" className="about-pro">
        <section className="about-hero">
          <div className="wrap about-hero-grid">
            <div className="about-hero-copy">
              <span className="about-kicker">
                {t('دربارهٔ مؤسسه  /  شناخت آرامش بادصبا', 'About the Institute  /  Aramesh Badsaba')}
              </span>
              <h1>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Educational Psychology & Academic Services Institute')}</h1>
              <p className="about-hero-lead">
                {t(
                  'فضایی امن، علمی و حرفه‌ای برای گفت‌وگو، درمان، ارزیابی و یادگیری؛ همراه شما در مسیر آرامش فردی و رشد تحصیلی، به‌صورت حضوری و آنلاین.',
                  'A safe, evidence-based space for counselling, assessment, and learning — supporting personal well-being and academic growth in person and online.'
                )}
              </p>
              <div className="about-hero-actions">
                <a className="solid" href={home + 'profile/#calendar'}>
                  {t('رزرو نوبت مشاوره', 'Book a session')}
                </a>
                <a className="about-ghost-btn" href={home + 'services/'}>
                  {t('مشاهدهٔ خدمات', 'Explore services')}
                </a>
              </div>
            </div>
            <div className="about-emblem-card">
              <InstituteLogo />
              <div className="about-emblem-meta">
                <strong>{t('آرامش بادصبا', 'Aramesh Badsaba')}</strong>
                <span>{t('حضوری و آنلاین · نوبت‌دهی ساختارمند', 'In person & online · Structured care')}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap about-section">
          <div className="about-founder-card">
            <div className="about-founder-main">
              <span className="eyebrow">{t('مدیریت و مسئولیت علمی', 'Leadership & Scientific Direction')}</span>
              <h2>{t('دکتر ابوالفضل رحمانی', 'Dr. Abolfazl Rahmani')}</h2>
              <p className="about-role">{t('بنیان‌گذار و مسئول علمی · روان‌شناس و مدرس دانشگاه', 'Founder & Scientific Director · Psychologist & University Lecturer')}</p>
              <p className="about-body">
                {t(
                  'مأموریت مؤسسه آرامش بادصبا ارائهٔ خدمات روان‌شناسی و مشاورهٔ باکیفیت، آموزش عمومی و تخصصی، و فراهم‌سازی دسترسی محترمانه و محرمانه برای هر فردی است که برای بهبود حال، کیفیت روابط یا پیشرفت تحصیلی خود قدم برمی‌دارد.',
                  'Our mission at Aramesh Badsaba Institute is to deliver high-quality psychological counselling, practical and specialist education, and respectful, confidential access for everyone taking a step toward a calmer life and stronger academic direction.'
                )}
              </p>
            </div>
            <aside className="about-contact-box">
              <h3>{t('ارتباط مستقیم و نشانی کلینیک', 'Direct Contact & Clinic Address')}</h3>
              <p>{t('برای هماهنگی، پرسش‌های پیش از نوبت یا مراجعهٔ حضوری با ما در تماس باشید.', 'Reach out for inquiries, pre-booking questions, or in-person visits.')}</p>
              <div className="saba-phone-pair">
                <a className="saba-contact-row" href={'tel:' + CLINIC.landlineTel}>
                  <SocialIcon name="phone" />
                  <span className="saba-contact-row-meta">
                    <small>{t('تلفن ثابت کلینیک', 'Clinic Landline')}</small>
                    <strong dir="ltr">{CLINIC.landline}</strong>
                  </span>
                </a>
                <a className="saba-contact-row" href={'tel:' + CLINIC.mobileTel}>
                  <SocialIcon name="phone" />
                  <span className="saba-contact-row-meta">
                    <small>{t('تلفن همراه و پذیرش', 'Mobile & Reception')}</small>
                    <strong dir="ltr">{CLINIC.mobile}</strong>
                  </span>
                </a>
              </div>
              <div className="saba-email-card">
                <div className="saba-email-card-main">
                  <SocialIcon name="mail" />
                  <div className="saba-email-meta">
                    <span className="saba-email-label">{t('ایمیل رسمی مؤسسه', 'Official Institute Email')}</span>
                    <a dir="ltr" href={'mailto:' + CLINIC.email} className="saba-email-addr">{CLINIC.email}</a>
                  </div>
                </div>
                <button
                  type="button"
                  className="saba-copy-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(CLINIC.email).catch(() => {});
                    setCopiedEmail(true);
                    setTimeout(() => setCopiedEmail(false), 2200);
                  }}
                >
                  {copiedEmail ? <><Bi name="bi-check2" /> {t('کپی شد', 'Copied')}</> : t('کپی ایمیل', 'Copy')}
                </button>
              </div>
              <div className="saba-address-mini">
                <div className="saba-address-mini-head">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  <div>
                    <strong>{t('شعبه مرکزی تهران (اشرفی اصفهانی)', 'Tehran Main Branch (Ashrafi Esfahani)')}</strong>
                    <p>{en ? CLINIC.addressEn : CLINIC.addressFa}</p>
                    <span className="saba-postal-tag">{t('کدپستی: ', 'Postal Code: ')}{en ? CLINIC.postalEn : CLINIC.postalFa}</span>
                  </div>
                </div>
                <div className="saba-address-mini-actions">
                  <a href={CLINIC.neshanUrl} target="_blank" rel="noopener noreferrer" className="saba-map-chip primary">{t('مسیریابی در نشان ↗', 'Open in Neshan ↗')}</a>
                  <a href={home + 'branches/'} className="saba-map-chip">{t('مشاهده نقشه و شعب', 'Map & Branch')}</a>
                </div>
              </div>
              <div className="about-contact-links">
                <a href="https://instagram.com/psycho_a49" target="_blank" rel="noopener noreferrer" className="about-chip"><SocialIcon name="instagram" /><span>{t('اینستاگرام', 'Instagram')}</span></a>
                <a href="https://t.me/psycho_a49" target="_blank" rel="noopener noreferrer" className="about-chip"><SocialIcon name="telegram" /><span>{t('تلگرام', 'Telegram')}</span></a>
                <a href="https://eitaa.com/psycho_a49" target="_blank" rel="noopener noreferrer" className="about-chip"><SocialIcon name="eitaa" /><span>{t('ایتا', 'Eitaa')}</span></a>
                <a href="https://ble.ir/psycho_a49" target="_blank" rel="noopener noreferrer" className="about-chip"><SocialIcon name="bale" /><span>{t('بله', 'Bale')}</span></a>
              </div>
            </aside>
          </div>
        </section>

        <section className="wrap about-section">
          <div className="about-head">
            <span className="eyebrow">{t('حوزه‌های فعالیت', 'Core Areas')}</span>
            <h2>{t('چهار محور اصلی خدمات مؤسسه', 'Four Core Pillars of the Institute')}</h2>
            <p>{t('ساختار خدمات آرامش بادصبا به گونه‌ای طراحی شده که از ارزیابی و مشاوره تا آموزش مداوم را یکپارچه پوشش دهد.', 'Our services are structured to connect assessment, counselling, and ongoing learning under one roof.')}</p>
          </div>
          <div className="about-pillars-grid">
            {pillars.map((item) => (
              <article key={item.numEn} className="about-pillar-card">
                <span className="about-pillar-num">{en ? item.numEn : item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap about-section">
          <div className="about-head">
            <span className="eyebrow">{t('اصول حرفه‌ای', 'Professional Standards')}</span>
            <h2>{t('ارزش‌ها و تعهدات ما', 'Our Values & Commitments')}</h2>
          </div>
          <div className="about-values-grid">
            {values.map((v) => (
              <article key={v.title} className="about-value-card">
                <span className="about-value-dot" aria-hidden="true" />
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap about-section about-cta-wrap">
          <div className="about-cta-banner">
            <div>
              <h2>{t('آمادهٔ شروع گفت‌وگو هستید؟', 'Ready to begin a conversation?')}</h2>
              <p>{t('می‌توانید همین حالا زمان آزاد مشاوره را ببینید، با متخصصان آشنا شوید یا پرسش خود را از صفحهٔ تماس بفرستید.', 'Explore available appointment times, meet our specialists, or send us your question directly.')}</p>
            </div>
            <div className="about-cta-actions">
              <a className="solid" href={home + 'profile/#calendar'}>{t('مشاهدهٔ تقویم نوبت‌دهی', 'View booking calendar')}</a>
              <a className="outline" href={home + 'specialists/'}>{t('متخصصان مرکز', 'Our specialists')}</a>
              <a className="outline" href={home + 'contact/'}>{t('تماس با ما', 'Contact us')}</a>
            </div>
          </div>
        </section>
      </main>
      <Foot en={en} switchHref={home + 'about/'} />
    </>
  );
}
