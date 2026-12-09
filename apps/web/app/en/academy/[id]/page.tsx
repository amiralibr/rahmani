import Academy from "../../../Academy";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
import {courses} from '../../../courses';
import {cmsSitemapEntries} from '../../../cms-sitemap';
// Courses are CMS-owned; static params come from the CMS at build time.
// output:"export" requires at least one route per dynamic segment, so the
// routes the site ships with are always generated; published CMS entries add
// to them at build time. An unpublished id 404s through cmsEntryIsPublic.
export async function generateStaticParams(){
  const entries=await cmsSitemapEntries();
  const ids=new Set<string>(courses.map(c=>c.id));
  for(const e of entries) if(e.kind==='course') ids.add(e.slug);
  return [...ids].map(id=>({id}));
}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;return {title:"Academy course | Aramesh Badsaba Academy",description:"Courses from Aramesh Badsaba Academy, Aramesh Badsaba Institute.",alternates:{canonical:"/en/academy/"+id+"/",languages:{fa:"/academy/"+id+"/",en:"/en/academy/"+id+"/"}}}}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!await cmsEntryIsPublic('course',id))notFound();return <Academy en={true} id={id}/>;}
