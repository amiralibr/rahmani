import Academy from "../../../Academy";
import {notFound} from 'next/navigation';import {cmsEntryIsPublic} from '../../../cms-server';
import {courses} from "../../../courses";
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;const c=courses.find(x=>x.id===id);return {title:(c?.title?.[1]||"Academy course")+" | Rahmani Academy",description:c?.intro?.[1],alternates:{canonical:"/en/academy/"+id+"/",languages:{fa:"/academy/"+id+"/",en:"/en/academy/"+id+"/"}}}}
export function generateStaticParams(){return courses.map(({id})=>({id}))}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!await cmsEntryIsPublic('course',id))notFound();return <Academy en={true} id={id}/>;}
