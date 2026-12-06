import Journal from "../../../Journal";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
import {articles} from "../../../articles";
export function generateStaticParams(){return articles.map(({slug})=>({slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const article=articles.find(item=>item.slug===slug);return {title:(article?.title[0]||"مجلهٔ روان‌شناسی")+" | مؤسسه آرامش بادصبا",description:article?.lead[0],alternates:{canonical:"/journal/"+slug+"/",languages:{fa:"/journal/"+slug+"/",en:"/en/journal/"+slug+"/"}}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!await cmsEntryIsPublic('article',slug))notFound();return <Journal en={false} slug={slug}/>;}
