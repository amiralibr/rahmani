import ServicePage from "../../../ServicePage";
import {services} from "../../../services";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
export function generateStaticParams(){return services.map(s=>({slug:s.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=services.find(x=>x.slug===slug)!;return {title:s.name[0]+" | مؤسسه آرامش بادصبا",description:s.lead[0],alternates:{canonical:"/services/"+slug+"/",languages:{fa:"/services/"+slug+"/",en:"/en/services/"+slug+"/"}}}}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!await cmsEntryIsPublic('service',slug))notFound();return <ServicePage en={false} slug={slug}/>}
