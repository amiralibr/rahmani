import "../globals.css";
import "../assessment-print.css";
import "../ux-polish.css";
import "../depth-design.css";
import "../audit-fixes.css";
const site=(process.env.NEXT_PUBLIC_SITE_URL||'https://saba-aramesh.ir').replace(/\/+$/,'');
const jsonLd={"@context":"https://schema.org","@type":"Organization",name:"Aramesh Badsaba Educational Psychology & Academic Services Institute",url:site,logo:site+"/assets/aramesh-badsaba-logo.svg"};
export const metadata={metadataBase:new URL(site),title:{default:"Aramesh Badsaba Educational Psychology & Academic Services Institute",template:"%s"},description:"Aramesh Badsaba Educational Psychology & Academic Services Institute · Dr. Abolfazl Rahmani · 09022770662 · @psycho_a49",openGraph:{type:"website",siteName:"Aramesh Badsaba Institute",title:"Aramesh Badsaba Institute",description:"Aramesh Badsaba Educational Psychology & Academic Services Institute · Dr. Abolfazl Rahmani · 09022770662 · @psycho_a49",images:["/assets/aramesh-badsaba-logo.svg"],locale:"en_GB"},robots:{index:true,follow:true}};
export const viewport={themeColor:'#0D3A5C'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" dir="ltr"><head><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/></head><body><a className="skip" href="#main">Skip to main content</a>{children}</body></html>}
