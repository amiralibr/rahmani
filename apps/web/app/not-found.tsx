import Foot from './Foot';
import SiteHeader from './SiteHeader';

/**
 * Static export: a wrong URL is answered by 404.html, and this page must
 * choose its own language because it is generated once, outside the
 * (fa) and en route groups. The requested path decides: /en/... is English,
 * everything else is Persian.
 */
function requestedLanguage(): 'fa' | 'en' {
  if (typeof window === 'undefined') return 'fa';
  const path = window.location.pathname;
  return /^\/en(\/|$)/.test(path) ? 'en' : 'fa';
}

export default function NotFound() {
  const en = requestedLanguage() === 'en';
  const home = en ? '/en/' : '/';
  const t = (fa: string, eng: string) => (en ? eng : fa);
  return (
    <>
      <SiteHeader en={en} switchHref={en ? '/' : '/en/'} />
      <main id="main" className="wrap article-page" lang={en ? 'en' : 'fa'} dir={en ? 'ltr' : 'rtl'}>
        <p className="eyebrow">{t('۴۰۴ · صفحه پیدا نشد', '404 · Page not found')}</p>
        <h1>{t('این صفحه در دسترس نیست', 'This page is unavailable')}</h1>
        <p className="lead">
          {t('نشانی اشتباه است یا صفحه جابه‌جا شده است.', 'The address may be incorrect or the page may have moved.')}
        </p>
        <p>
          <a className="solid" href={home}>{t('بازگشت به خانه', 'Back to home')}</a>{' '}
          <a className="outline" href={home + 'search/'}>{t('جست‌وجو در سایت', 'Search the site')}</a>
        </p>
        <hr />
        <p className="lead">
          {t(
            'اگر از پیوندی در سایت به این صفحه رسیده‌اید، لطفاً از فرم تماس موضوع را اطلاع دهید.',
            'If a link on this site brought you here, please let us know through the contact form.',
          )}
        </p>
        <p>
          <a className="outline" href={home + 'contact/'}>{t('ارتباط با پذیرش', 'Contact reception')}</a>
        </p>
      </main>
      <Foot en={en} />
    </>
  );
}
