import Foot from './Foot';
import SiteHeader from './SiteHeader';

export default function NotFound(){
  return <><SiteHeader en={false} switchHref="/en/"/><main id="main" className="wrap article-page" lang="fa" dir="rtl">
    <p className="eyebrow">۴۰۴ · صفحه پیدا نشد</p><h1>این صفحه در دسترس نیست</h1>
    <p className="lead">نشانی اشتباه است یا صفحه جابه‌جا شده است.</p>
    <p><a className="solid" href="/">بازگشت به خانه</a> <a className="outline" href="/search/">جست‌وجو در سایت</a></p>
    <hr/><section lang="en" dir="ltr" aria-labelledby="not-found-en"><p className="eyebrow">404 · Page not found</p><h2 id="not-found-en">This page is unavailable</h2><p className="lead">The address may be incorrect or the page may have moved.</p><p><a className="solid" href="/en/">Back to home</a> <a className="outline" href="/en/search/">Search the site</a></p></section>
  </main><Foot en={false}/></>;
}
