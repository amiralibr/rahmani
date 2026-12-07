'use client';
/**
 * Services index (/services/ and /en/services/).
 * Requirement WEB-03 + wireframe 3.2: title, categories, search/filter, per-service
 * summary, related specialists entry point, FAQ link and a booking CTA.
 */
import {useMemo,useState} from 'react';
import SiteHeader from './SiteHeader';
import Foot from './Foot';
import {services} from './services';
import {courses} from './courses';

const icons=['brain','heart-handshake','users','baby'];
function Icon({id}:{id:string}){return <svg aria-hidden="true"><use href={'/icons.svg#'+id}/></svg>}

export default function ServicesIndex({en}:{en:boolean}){
  const t=(a:string,b:string)=>en?b:a,l=en?1:0,home=en?'/en/':'/';
  const [query,setQuery]=useState('');
  const norm=(s:string)=>s.normalize('NFKC').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim().toLowerCase();
  const rows=useMemo(()=>services.filter(s=>!query||norm(s.name[l]+' '+s.lead[l]+' '+s.intro[l]).includes(norm(query))),[query,l]);
  const online=courses.filter(c=>c.online).length;
  return <>
    <SiteHeader en={en} active="services" switchHref={home+'services/'}/>
    <main id="main">
      <section className="contact-top">
        <div className="wrap">
          <span>{t('خدمات  /  مسیرهای همراهی','Services  /  Ways we help')}</span>
          <h1>{t('خدمات مشاوره و روان‌شناسی','Counselling and psychology services')}</h1>
          <p>{t('حوزهٔ متناسب با نیاز خود را انتخاب کنید؛ هر خدمت صفحهٔ اختصاصی، پرسش‌های متداول و امکان رزرو دارد.','Choose the area that fits your needs. Every service has its own page, FAQ and booking entry point.')}</p>
        </div>
      </section>
      <section className="wrap services-index" aria-labelledby="catalogue-title">
        <div className="services-index-head">
          <div>
            <span className="eyebrow">{t('کاتالوگ خدمات','Service catalogue')}</span>
            <h2 id="catalogue-title">{t('چه کمکی از ما برمی‌آید؟','How can we help?')}</h2>
          </div>
          <label className="services-search">
            <span>{t('جست‌وجو در خدمات','Search services')}</span>
            <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('مثلاً: زوج، خانواده، کودک…','e.g. couples, family, child…')}/>
          </label>
        </div>
        <small role="status">{rows.length.toLocaleString(en?'en':'fa')} {t('خدمت','services')}</small>
        <div className="cards">
          {rows.map((s,i)=><a key={s.slug} className="card" href={home+'services/'+s.slug+'/'}>
            <b><Icon id={icons[s.service%icons.length]}/></b>
            <strong>{s.name[l]}<span className="go"><Icon id="chevron-left"/></span></strong>
            <small>{s.lead[l]}</small>
            <span className="card-modes">{s.modes.includes('office')&&t('حضوری','In person')}{s.modes.includes('office')&&s.modes.includes('online')?' · ':''}{s.modes.includes('online')&&t('آنلاین','Online')}</span>
          </a>)}
        </div>
        {!rows.length&&<div className="empty-state"><Icon id="messages-square"/><p>{t('خدمتی با این عبارت پیدا نشد.','No service matches this search.')} <button className="clear" onClick={()=>setQuery('')}>{t('پاک کردن جست‌وجو','Clear search')}</button></p></div>}
      </section>
      <section className="wrap services-guide" aria-labelledby="guide-title">
        <div>
          <span className="eyebrow">{t('راهنمای انتخاب','How to choose')}</span>
          <h2 id="guide-title">{t('نمی‌دانید از کجا شروع کنید؟','Not sure where to begin?')}</h2>
          <p>{t('اگر مطمئن نیستید کدام خدمت مناسب است، درخواست تماس بگذارید؛ پذیرش مسیر مناسب را پیشنهاد می‌دهد.','If you are unsure which service fits, leave a contact request. Reception will suggest the right path.')}</p>
        </div>
        <div className="services-guide-actions">
          <a className="outline" href={home+'contact/'}>{t('درخواست تماس با پذیرش','Ask reception to call')}</a>
          <a className="solid" href={home+'profile/#calendar'}><Icon id="calendar-days"/>{t('رزرو نوبت مشاوره','Book a session')}</a>
        </div>
        <dl className="services-facts">
          <div><dt>{t('متخصصان','Specialists')}</dt><dd><a href={home+'specialists/'}>{t('فهرست متخصصان تأییدشده','Approved specialists')}</a></dd></div>
          <div><dt>{t('پرسش‌های متداول','FAQ')}</dt><dd><a href={home+'faq/'}>{t('پرسش‌های متداول خدمات','Service FAQs')}</a></dd></div>
          <div><dt>{t('دوره‌های آنلاین','Online courses')}</dt><dd>{online.toLocaleString(en?'en':'fa')} {t('دورهٔ آنلاین در آکادمی','online courses in the academy')} · <a href={home+'academy/'}>{t('مشاهده','View')}</a></dd></div>
        </dl>
      </section>
    </main>
    <Foot en={en} switchHref={home+'services/'}/>
  </>;
}
