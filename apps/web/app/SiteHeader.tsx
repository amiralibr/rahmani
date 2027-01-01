'use client';
/**
 * Single source of truth for the global header on every route, in both directions.
 * Keeping one component guarantees: identical nav order, identical FA/EN switch target,
 * identical phone/portal/CTA, and one place to fix a11y or responsive behaviour.
 */
import {useEffect} from 'react';
import InstituteLogo from './InstituteLogo';
import {safePath} from './paths';

export type NavKey='home'|'services'|'specialists'|'academy'|'journal'|'about'|'contact'|'faq'|'branches'|'assessments'|'tracking'|'webinars'|'search'|'account'|'verify';


export function navItems(en:boolean){
  const base=en?'/en/':'/';
  return [
    {key:'home' as NavKey,href:base,label:en?'Home':'صفحه اصلی'},
    {key:'services' as NavKey,href:base+'services/',label:en?'Services':'خدمات'},
    {key:'specialists' as NavKey,href:base+'specialists/',label:en?'Team':'متخصصان'},
    {key:'academy' as NavKey,href:base+'academy/',label:en?'Academy':'آکادمی آموزش'},
    {key:'webinars' as NavKey,href:base+'webinars/',label:en?'Webinars':'وبینارها'},
    {key:'journal' as NavKey,href:base+'journal/',label:en?'Journal':'مجله'},
    {key:'assessments' as NavKey,href:base+'assessments/',label:en?'Tests':'آزمون‌ها'},
    {key:'tracking' as NavKey,href:base+'academic-tracking/',label:en?'Tracking':'رصد تحصیلی'},
    {key:'about' as NavKey,href:base+'about/',label:en?'About':'درباره ما'},
    {key:'contact' as NavKey,href:base+'contact/',label:en?'Contact':'تماس'}
  ];
}

function Icon({id}:{id:string}){return <svg aria-hidden="true" className="i-inline"><use href={'/icons.svg#'+id}/></svg>}

export default function SiteHeader({en,active,switchHref,minimal=false}:{en:boolean;active?:NavKey;switchHref?:string;minimal?:boolean}){
  const base=en?'/en/':'/',t=(fa:string,eng:string)=>en?eng:fa;
  const items=navItems(en);
  const rawTarget=safePath(switchHref||base,base);
  const langTarget=en?(rawTarget.startsWith("/en/")?rawTarget.slice(3):rawTarget==="/en"?"/":rawTarget):(rawTarget.startsWith("/en/")||rawTarget==="/en"?rawTarget:"/en"+(rawTarget.startsWith("/")?rawTarget:"/"+rawTarget));
  useEffect(()=>{
    const header=document.querySelector('header');
    const onScroll=()=>header?.classList.toggle('scrolled',scrollY>24);
    onScroll();addEventListener('scroll',onScroll,{passive:true});
    return ()=>removeEventListener('scroll',onScroll);
  },[]);
  const nav=(cls:string)=>(
    <nav className={cls} aria-label={t('ناوبری اصلی','Main navigation')}>
      {items.map(i=><a key={i.key} href={i.href} className={active===i.key?'active':undefined} aria-current={active===i.key?'page':undefined}>{i.label}</a>)}
    </nav>
  );
  return <header>
    <div className="wrap bar">
      <a className="brand" href={base} aria-label={t('مؤسسه آرامش بادصبا — صفحه اصلی','Aramesh Badsaba Institute — home')}>
        <InstituteLogo compact/>
        <span>{t('آرامش بادصبا','Aramesh Badsaba')}<small>{t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی','Educational Psychology & Academic Services Institute')}</small></span>
      </a>
      {!minimal&&nav('nav-desktop')}
      <div className="bar-actions">
        <a className="phone-link" dir="ltr" href="tel:09022770662" aria-label={t('تماس با مرکز: ۰۹۰۲۲۷۷۰۶۶۲','Call the centre: 09022770662')}>
          <Icon id="phone"/><span className="phone-number">{en?'09022770662':'۰۹۰۲۲۷۷۰۶۶۲'}</span><span className="phone-label">{t('تماس','Call')}</span>
        </a>
        <a className="lang" href={langTarget} hrefLang={en?'fa':'en'} aria-label={en?'Switch to Persian':'Switch to English'} title={en?'Switch to Persian':'Switch to English'}>
          <svg aria-hidden="true" className="i-lang"><use href="/icons.svg#languages"/></svg><span>{en?'فارسی':'English'}</span>
        </a>
        {!minimal&&<a className="portal-link" href={base+'account/'} aria-label={t('ورود به پنل مراجع','Client portal sign in')}><Icon id="user-round"/><span>{t('پنل مراجع','Client area')}</span></a>}
        {!minimal&&<a className="solid small" href={base+'profile/#calendar'}><Icon id="calendar-days"/>{t('رزرو نوبت','Book now')}</a>}
        {!minimal&&<details className="nav-drawer">
          <summary aria-label={t('نمایش منو','Open menu')}><svg aria-hidden="true"><use href="/icons.svg#menu"/></svg><span>{t('منو','Menu')}</span></summary>
          {nav('drawer-nav')}
        </details>}
      </div>
    </div>
    <span className="scroll-progress" aria-hidden="true"><i/></span>
  </header>;
}
