'use client';
/** Branches (/branches/ and /en/branches/): real records only, clean empty state. */
import SiteHeader from './SiteHeader';
import Foot from './Foot';
import {BranchDirectory} from './Branches';

export default function BranchesPage({en}:{en:boolean}){
  const t=(a:string,b:string)=>en?b:a,home=en?'/en/':'/';
  return <>
    <SiteHeader en={en} active="branches" switchHref={home+'branches/'}/>
    <main id="main">
      <section className="contact-top">
        <div className="wrap">
          <span>{t('مراجعهٔ حضوری  /  شعب','Visiting in person  /  Locations')}</span>
          <h1>{t('شعب مرکز','Centre locations')}</h1>
          <p>{t('نشانی شعب منتشرشده توسط پذیرش در این صفحه نمایش داده می‌شود. پیش از مراجعه، هماهنگی با پذیرش توصیه می‌شود.','Addresses published by reception appear here. Contact reception to confirm before visiting.')}</p>
        </div>
      </section>
      <div className="wrap desk">
        <section className="desk-panel">
          <BranchDirectory en={en}/>
          <div className="branch-actions">
            <a className="outline" href={home+'contact/'}>{t('درخواست تماس','Contact request')}</a>
            <a className="solid" href={home+'profile/#calendar'}>{t('رزرو نوبت حضوری','Book an in-person session')}</a>
          </div>
          <p className="desk-note">{t('نشانی دقیق و ساعات کار هر شعبه پس از تأیید مرکز منتشر می‌شود؛ تا آن زمان با شمارهٔ ۰۹۰۲۲۷۷۰۶۶۲ هماهنگ کنید.','Exact addresses and opening hours are published after centre approval; until then, call 09022770662.')}</p>
        </section>
      </div>
    </main>
    <Foot en={en} switchHref={home+'branches/'}/>
  </>;
}
