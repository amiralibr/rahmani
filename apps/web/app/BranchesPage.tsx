'use client';
import './contact.css';
import SiteHeader from './SiteHeader';
import Foot from './Foot';
import SocialIcon from './SocialIcon';
import {BranchDirectory} from './Branches';
import {CLINIC} from './clinic-info';

export default function BranchesPage({en}:{en:boolean}){
  const t=(a:string,b:string)=>en?b:a,home=en?'/en/':'/';
  return <>
    <SiteHeader en={en} active="branches" switchHref={home+'branches/'}/>
    <main id="main" className="branches-page">
      <section className="contact-top branches-hero">
        <div className="wrap branches-hero-inner">
          <div>
            <span>{t('مراجعهٔ حضوری  /  موقعیت مکانی','Visiting in person  /  Locations')}</span>
            <h1>{t('شعب و نشانی کلینیک آرامش بادصبا','Aramesh Badsaba Clinic Locations')}</h1>
            <p>{t('نشانی دقیق، نقشهٔ تعاملی و مسیر دسترسی به کلینیک؛ پیش از مراجعهٔ حضوری، زمان جلسه خود را از تقویم نوبت‌دهی رزرو یا با پذیرش هماهنگ کنید.','Exact address, interactive map, and turn-by-turn directions. Please reserve your slot online or confirm with reception before visiting.')}</p>
          </div>
          <div className="branches-hero-pills">
            <a href={'tel:'+CLINIC.landlineTel} className="branches-hero-pill">
              <SocialIcon name="phone"/>
              <span><small>{t('تلفن ثابت کلینیک','Clinic Landline')}</small><b dir="ltr">{CLINIC.landline}</b></span>
            </a>
            <a href={'tel:'+CLINIC.mobileTel} className="branches-hero-pill">
              <SocialIcon name="phone"/>
              <span><small>{t('همراه و پذیرش','Mobile & Reception')}</small><b dir="ltr">{CLINIC.mobile}</b></span>
            </a>
          </div>
        </div>
      </section>

      <div className="wrap branches-main">
        <BranchDirectory en={en}/>

        <section className="branches-guide-grid" aria-label={t('راهنمای مراجعه','Visiting guide')}>
          <article className="branches-guide-card">
            <h3>{t('پذیرش با نوبت قبلی','Scheduled Appointments')}</h3>
            <p>{t('برای حفظ آرامش و زمان مراجعان، جلسات حضوری با نوبت قبلی برگزار می‌شود. از تقویم آنلاین یا تماس تلفنی زمان خود را قطعی کنید.','In-person sessions run by appointment to ensure a calm, private setting. Book online or coordinate with reception.')}</p>
          </article>
          <article className="branches-guide-card">
            <h3>{t('امکان جایگزین جلسه آنلاین','Online Session Alternative')}</h3>
            <p>{t('اگر امکان مراجعهٔ حضوری ندارید، تمامی خدمات مشاوره در اتاق تصویری امن و اختصاصی آرامش بادصبا نیز قابل برگزاری است.','If visiting in person is inconvenient, counselling sessions are equally available through our private encrypted video room.')}</p>
          </article>
          <article className="branches-guide-card">
            <h3>{t('هماهنگی و پاسخ‌گویی','Reception Coordination')}</h3>
            <p>{t('برای پرسش دربارهٔ مسیر دسترسی، مدارک لازم یا تغییر زمان جلسه با شماره‌های کلینیک یا صفحهٔ تماس با ما در ارتباط باشید.','For directions, arrival details, or rescheduling questions, contact reception by phone or via our contact page.')}</p>
            <div className="branch-actions">
              <a className="outline" href={home+'contact/'}>{t('صفحه تماس با ما','Contact page')}</a>
              <a className="solid" href={home+'profile/#calendar'}>{t('رزرو نوبت','Book now')}</a>
            </div>
          </article>
        </section>
      </div>
    </main>
    <Foot en={en} switchHref={home+'branches/'}/>
  </>;
}
