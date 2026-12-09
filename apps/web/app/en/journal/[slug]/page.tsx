import Journal from "../../../Journal";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
import {articles} from '../../../articles';
import {cmsSitemapEntries} from '../../../cms-sitemap';
// The article body is CMS-owned; static params come from the CMS at build time.
// output:"export" requires at least one route per dynamic segment, so the
// routes the site ships with are always generated; published CMS entries add
// to them at build time. An unpublished slug 404s through cmsEntryIsPublic.
export async function generateStaticParams(){
  const entries=await cmsSitemapEntries();
  const slugs=new Set<string>(articles.map(a=>a.slug));
  for(const e of entries) if(e.kind==='article') slugs.add(e.slug);
  return [...slugs].map(slug=>({slug}));
}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:"Journal article | Aramesh Badsaba Institute",description:"An educational article from the Aramesh Badsaba Institute journal.",alternates:{canonical:"/en/journal/"+slug+"/",languages:{fa:"/journal/"+slug+"/",en:"/en/journal/"+slug+"/"}}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!await cmsEntryIsPublic('article',slug))notFound();return <Journal en={true} slug={slug}/>;}
