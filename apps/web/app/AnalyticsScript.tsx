export default function AnalyticsScript(){
 const url=(process.env.NEXT_PUBLIC_ANALYTICS_URL||'').trim();
 const siteId=(process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID||'').trim();
 if(!url||!/^https:\/\//i.test(url))return null;
 return <script defer src={url} {...(siteId?{'data-domain':siteId,'data-website-id':siteId}:{})} />;
}
