import ServicePage from "../../../ServicePage";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
import {services} from "../../../services";
export function generateStaticParams(){return services.map(s=>({slug:s.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=services.find(x=>x.slug===slug)!;return {title:s.name[1]+" | Aramesh Badsaba Institute",description:s.lead[1],alternates:{canonical:"/en/services/"+slug+"/",languages:{fa:"/services/"+slug+"/",en:"/en/services/"+slug+"/"}}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!await cmsEntryIsPublic('service',slug))notFound();return <ServicePage en={true} slug={slug}/>}
