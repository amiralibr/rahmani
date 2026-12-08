'use client';
import {useId} from 'react';
import './cms-visual.css';
import type {CmsEntry} from './cms-client';
/** CMS media is same-origin only; missing media receives a topic-specific brand illustration. */
export default function CmsVisual({entry,en=false}:{entry:CmsEntry;en?:boolean}){
 const uid=useId().replace(/:/g,'');
 const meta=entry.metadata_json&&typeof entry.metadata_json==='object'?entry.metadata_json:{};
 const candidate=String((en?meta.image_en:meta.image_fa)||meta.image||'').trim();
 const safe=candidate.startsWith('/')&&!candidate.startsWith('//')&&!/[<>"'`\\]/.test(candidate)&&!/(undefined|null)/i.test(candidate);
 const alt=String((en?meta.image_alt_en:meta.image_alt_fa)|| (en?entry.title_en:entry.title_fa)|| (en?'Illustration':'تصویر')).trim();
 if(safe)return <figure className="cms-visual"><img src={candidate} alt={alt} loading="lazy" decoding="async"/></figure>;
 const isCourse=entry.kind==='course',isArticle=entry.kind==='article';
 const child=entry.slug.includes('child'),couple=entry.slug.includes('couple'),family=entry.slug.includes('family');
 const label=en?(isCourse?'Course illustration':isArticle?'Article illustration':'Counselling illustration'):(isCourse?'تصویر دوره':isArticle?'تصویر مقاله':'تصویر مشاوره');
 return <figure className={'cms-visual '+(isCourse?'cms-visual-course':isArticle?'cms-visual-article':'cms-visual-service')} role="img" aria-label={`${label} · ${alt}`}><svg viewBox="0 0 480 280" aria-hidden="true" focusable="false"><defs><linearGradient id={`cms-surface-${uid}`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#e9f2f5"/><stop offset="1" stopColor="#d7e7e8"/></linearGradient></defs><rect width="480" height="280" rx="24" fill={`url(#cms-surface-${uid})`}/><circle cx="395" cy="48" r="76" fill="#27A96C" opacity=".16"/><circle cx="78" cy="232" r="74" fill="#C8860A" opacity=".15"/>
 {isCourse?<><path d="M95 75q72-23 145 5v133q-73-28-145-4zM240 80q73-28 145-5v134q-72-24-145 4z" fill="#fff" stroke="#1B5E8A" strokeWidth="6" strokeLinejoin="round"/><path d="M240 80v133M123 108q45-10 86 3m-86 24q45-10 86 3m-86 25q45-10 86 3m79-32q45-13 86-3m-86 29q45-13 86-3m-86 29q45-13 86-3" fill="none" stroke="#27A96C" strokeWidth="6" strokeLinecap="round"/><path d="m210 57 30-21 30 21" fill="none" stroke="#C8860A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/></>:isArticle?<><rect x="147" y="40" width="184" height="205" rx="15" fill="#fff" stroke="#1B5E8A" strokeWidth="6"/><path d="M180 91h118m-118 28h118m-118 28h83m-83 28h118" stroke="#1B5E8A" strokeWidth="7" strokeLinecap="round" opacity=".55"/><path d="m180 206 20-20 19 13 31-37 36 44" fill="none" stroke="#27A96C" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="297" cy="68" r="9" fill="#C8860A"/></>:<><path d="M81 208c13-48 43-73 79-73s66 25 79 73" fill="#1B5E8A" opacity=".95"/><circle cx="160" cy="101" r="37" fill="#1B5E8A"/><path d="M241 207c12-39 37-59 66-59s54 20 66 59" fill="#27A96C"/><circle cx="307" cy="119" r="31" fill="#27A96C"/><path d="M177 43c20-19 48-17 63 0m-8 20q16-8 30 0" fill="none" stroke="#C8860A" strokeWidth="7" strokeLinecap="round"/>{(child||couple||family)?<><path d="M142 226q98 24 196 0" fill="none" stroke="#0D3A5C" strokeWidth="5" strokeLinecap="round"/><circle cx="240" cy="70" r="9" fill="#C8860A"/></>:null}{family&&<circle cx="240" cy="137" r="21" fill="#C8860A"/>}</>}
 </svg></figure>;
}
