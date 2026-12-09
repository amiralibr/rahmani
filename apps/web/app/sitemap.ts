import {serviceSlugs} from './services';
import {cmsSitemapEntries} from './cms-sitemap';
export const dynamic='force-static';
const site=(process.env.NEXT_PUBLIC_SITE_URL||'https://saba-aramesh.ir').replace(/\/+$/,'');
export default async function sitemap(){
 const fa=(p:string)=>({url:site+'/'+p,lastModified:new Date(),alternates:{languages:{fa:site+'/'+p,en:site+'/en/'+p}}});
 const paths=['','about/','contact/','faq/','specialists/','services/','academy/','journal/','academy/verify/','search/','profile/'];
 const servicePaths=serviceSlugs.map(s=>'services/'+s+'/');
 // Articles and courses are CMS-owned: only the entries the API publishes are listed.
 const entries=await cmsSitemapEntries();
 const articlePaths=entries.filter(e=>e.kind==='article').map(e=>'journal/'+e.slug+'/');
 const coursePaths=entries.filter(e=>e.kind==='course').map(e=>'academy/'+e.slug+'/');
 return [...paths,...servicePaths,...articlePaths,...coursePaths].map(fa);
}
