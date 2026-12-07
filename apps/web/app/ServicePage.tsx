'use client';
import {useEffect,useState} from 'react';
import {fetchCmsItem,legacyService} from './cms-client';
import './journal.css';
import {services} from './services';
import Foot from './Foot';
import SiteHeader from './SiteHeader';
export default function ServicePage({en,slug}:{en:boolean;slug:string}){
 const [s,setS]=useState<any>(()=>services.find(x=>x.slug===slug)||null),[checked,setChecked]=useState(false);const l=en?1:0,t=(a:string,b:string)=>en?b:a,home=en?'/en/':'/';
 useEffect(()=>{let active=true;void fetchCmsItem('service',slug).then(r=>{if(active){setS(r.item?legacyService(r.item):null);setChecked(true)}});return()=>{active=false}},[slug]);
 useEffect(()=>{if(s)document.title=`${s.name[l]} | Rahmani Centre`},[s,l]);if(checked&&!s)return <><main id="main" className="wrap article-page"><h1>{t('این خدمت منتشر نشده یا وجود ندارد.','This service is unavailable or unpublished.')}</h1><a href={home+'#services'}>{t('بازگشت به خدمات','Back to services')}</a></main><Foot en={en}/></>;
 if(!s)return null;const name=s.name[l],faq=(en?s.faqEn:s.faqFa)||[],who=(en?s.whoEn:s.who)||[],how=(en?s.howEn:s.how)||[];
 return <><SiteHeader en={en} active={'services'} switchHref={home+'services/'+s.slug+'/'}/><main id="main" className="wrap"><article className="article-page" itemScope itemType="https://schema.org/MedicalWebPage"><p><a className="jump" href={home+'#services'}>{t('← همهٔ خدمات','← All services')}</a></p><h1 itemProp="name">{name}</h1><p className="lead" itemProp="description">{s.lead[l]}</p><h2>{t('این خدمت چیست؟','What is this service?')}</h2><p>{s.intro[l]}</p><h2>{t('این خدمت برای چه کسانی مفید است؟','Who is it for?')}</h2><ul>{who.map((x,i)=><li key={i}>{x}</li>)}</ul><h2>{t('در جلسات چه اتفاقی می‌افتد؟','What happens in sessions?')}</h2><ol>{how.map((x,i)=><li key={i}>{x}</li>)}</ol><h2>{t('پرسش‌های متداول','FAQ')}</h2><dl>{faq.map(([q,a],i)=><div key={i}><dt>{q}</dt><dd>{a}</dd></div>)}</dl><p className="education-note">{t('این صفحه برای آموزش عمومی است و جایگزین ارزیابی اختصاصی توسط متخصص نیست.','Educational only. It is not a substitute for an individual assessment by a professional.')}</p><a className="solid" href={home+'profile/?service='+s.service+'#calendar'}>{t('رزرو وقت مشاوره','Book a session')}</a></article></main><Foot en={en}/></>;
}
