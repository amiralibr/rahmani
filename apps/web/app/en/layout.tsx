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
    "@id":site+"/en/#organization",
    name:"Aramesh Badsaba Educational Psychology & Academic Services Institute",
    url:site+"/en/",
    logo:site+"/brand/abs-logo.png",
    image:site+"/brand/abs-services-banner.png",
    email:"info@saba-aramesh.ir",
    telephone:"+98-21-44893005",
    sameAs:["https://t.me/moshaveranirandrrahmani","https://instagram.com/dr.rahmani.psychologist"],
    address:{
      "@type":"PostalAddress",
      streetAddress:"Unit 16, No. 15, Imam Hossein Alley, Imam Reza St., Nategh Nouri St., Ashrafi Esfahani Blvd.",
      addressLocality:"Tehran",
      postalCode:"1461646639",
      addressCountry:"IR"
    },
    founder:{"@type":"Person",name:"Dr. Abolfazl Rahmani Badi",jobTitle:"Educational Psychologist & Founder"}
  },
  {
    "@context":"https://schema.org",
    "@type":"WebSite",
    "@id":site+"/en/#website",
    url:site+"/en/",
    name:"Aramesh Badsaba Institute",
    inLanguage:"en",
    potentialAction:{"@type":"SearchAction",target:site+"/en/search/?q={search_term_string}","query-input":"required name=search_term_string"}
  }
];
export const metadata={metadataBase:new URL(site),title:{default:"Aramesh Badsaba Educational Psychology & Academic Services Institute",template:"%s"},description:"Aramesh Badsaba Educational Psychology & Academic Services Institute · Dr. Abolfazl Rahmani · 09022770662 · @moshaveranirandrrahmani",openGraph:{images:[{url:site+"/brand/abs-services-banner.png",width:623,height:427}],type:"website",siteName:"Aramesh Badsaba Institute",title:"Aramesh Badsaba Institute",description:"Aramesh Badsaba Educational Psychology & Academic Services Institute · Dr. Abolfazl Rahmani · 09022770662 · @moshaveranirandrrahmani",locale:"en_GB"},robots:{index:true,follow:true}};
export const viewport={themeColor:'#0D3A5C'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" dir="ltr"><head><link rel="preload" as="image" href="/brand/abs-logo.webp" fetchPriority="high"/><link rel="preload" as="font" href="/assets/Vazirmatn-Regular.woff2" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" as="font" href="/assets/Vazirmatn-Bold.woff2" type="font/woff2" crossOrigin="anonymous"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/><AnalyticsScript/></head><body><a className="skip" href="#main">Skip to main content</a><Motion3DEngine/>{children}<AiAssistantWidget en={true} /><DigitLocalizer en={true} /></body></html>}
