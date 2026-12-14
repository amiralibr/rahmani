import "bootstrap-icons/font/bootstrap-icons.css";
import DigitLocalizer from '../DigitLocalizer';
import Motion3DEngine from "../Motion3DEngine";
import AnalyticsScript from "../AnalyticsScript";
import "../globals.css";
import "../assessment-print.css";
import "../ux-polish.css";
import "../depth-design.css";
import "../audit-fixes.css";
import "../ui-ux-pro-max.css";
const site=(process.env.NEXT_PUBLIC_SITE_URL||'https://saba-aramesh.ir').replace(/\/+$/,'');
const jsonLd={"@context":"https://schema.org","@type":"Organization",name:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",url:site,logo:site+"/brand/abs-logo.png",email:"info@saba-aramesh.ir",telephone:"+989022770662"};
export const metadata={metadataBase:new URL(site),title:{default:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",template:"%s"},description:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا · دکتر ابوالفضل رحمانی · 09022770662 · @psycho_a49",openGraph:{images:[{url:site+"/brand/abs-services-banner.png",width:623,height:427}],type:"website",siteName:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",title:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",description:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا · دکتر ابوالفضل رحمانی · 09022770662 · @psycho_a49",locale:"fa_IR"},robots:{index:true,follow:true}};
export const viewport={themeColor:'#0D3A5C'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><head><link rel="preload" as="image" href="/brand/abs-logo.webp" fetchPriority="high"/><link rel="preload" as="font" href="/assets/Vazirmatn-Regular.woff2" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" as="font" href="/assets/Vazirmatn-Bold.woff2" type="font/woff2" crossOrigin="anonymous"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/><AnalyticsScript/></head><body><a className="skip" href="#main">رفتن به محتوای اصلی</a><Motion3DEngine/>{children}<DigitLocalizer en={false} /></body></html>}
