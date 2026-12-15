import AiAssistantWidget from '../AiAssistantWidget';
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
const jsonLd=[
  {
    "@context":"https://schema.org",
    "@type":["EducationalOrganization","MedicalBusiness"],
    "@id":site+"/#organization",
    name:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",
    alternateName:"آرامش بادصبا",
    url:site,
    logo:site+"/brand/abs-logo.png",
    image:site+"/brand/abs-services-banner.png",
    email:"info@saba-aramesh.ir",
    telephone:"+98-21-44893005",
    sameAs:["https://t.me/moshaveranirandrrahmani","https://instagram.com/dr.rahmani.psychologist"],
    address:{
      "@type":"PostalAddress",
      streetAddress:"خیابان اشرفی اصفهانی، خیابان ناطق نوری، خیابان امام رضا، کوچه امام حسین، پلاک ۱۵، واحد ۱۶",
      addressLocality:"تهران",
      postalCode:"1473177935",
      addressCountry:"IR"
    },
    founder:{"@type":"Person",name:"دکتر ابوالفضل رحمانی بادی",jobTitle:"روان‌شناس آموزشی و مؤسس"}
  },
  {
    "@context":"https://schema.org",
    "@type":"WebSite",
    "@id":site+"/#website",
    url:site,
    name:"مؤسسه آرامش بادصبا",
    inLanguage:"fa-IR",
    potentialAction:{"@type":"SearchAction",target:site+"/search/?q={search_term_string}","query-input":"required name=search_term_string"}
  }
];
export const metadata={metadataBase:new URL(site),title:{default:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",template:"%s"},description:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا · دکتر ابوالفضل رحمانی · 09022770662 · @moshaveranirandrrahmani",openGraph:{images:[{url:site+"/brand/abs-services-banner.png",width:623,height:427}],type:"website",siteName:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",title:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا",description:"مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا · دکتر ابوالفضل رحمانی · 09022770662 · @moshaveranirandrrahmani",locale:"fa_IR"},robots:{index:true,follow:true}};
export const viewport={themeColor:'#0D3A5C'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><head><link rel="preload" as="image" href="/brand/abs-logo.webp" fetchPriority="high"/><link rel="preload" as="font" href="/assets/Vazirmatn-Regular.woff2" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" as="font" href="/assets/Vazirmatn-Bold.woff2" type="font/woff2" crossOrigin="anonymous"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/><AnalyticsScript/></head><body><a className="skip" href="#main">رفتن به محتوای اصلی</a><Motion3DEngine/>{children}<AiAssistantWidget en={false} /><DigitLocalizer en={false} /></body></html>}
