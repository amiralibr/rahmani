'use client';
import { useEffect, useState } from 'react';
import {Cohorts} from './Cohorts';
import SaveCourse from './SaveCourse';
import { courses as fallbackCourses } from './courses';
import {fetchCmsList,fetchCmsItem,legacyCourse} from './cms-client';
import './academy.css';
import Foot from './Foot';
import SiteHeader from './SiteHeader';
type Props = {en:boolean; id?:string};
function Cover({index}:{index:number}){return <div className={'course-cover cover-'+index} aria-hidden="true"><span className="cover-code">RAHMANI &nbsp; / &nbsp; STUDIES</span><div className="sculpture"><i/><i/><i/></div><span className="cover-num">0{index+1}</span></div>}
export default function Academy({en,id}:Props){
 const l=en?1:0, t=(fa:string,english:string)=>en?english:fa;
 const base=en?'/en/':'/', root=base+'academy/';
 const [dynamicCourses,setDynamicCourses]=useState<any[]>(fallbackCourses),[filter,setFilter]=useState('all');
 useEffect(()=>{let active=true;void fetchCmsList('course').then(r=>{if(active)setDynamicCourses(r.items.map(legacyCourse))});return()=>{active=false}},[]);
 const [course,setCourse]=useState<any>(id?fallbackCourses.find(c=>c.id===id)||null:null),[checked,setChecked]=useState(!id);
 useEffect(()=>{if(!id){setCourse(null);setChecked(true);return}let active=true;void fetchCmsItem('course',id).then(r=>{if(active){setCourse(r.item?legacyCourse(r.item):null);setChecked(true)}});return()=>{active=false}},[id]);
 const list=dynamicCourses.filter(c=>filter==='all'||c.online===(filter==='online'));
 const mode=(online:boolean)=>online?t('آنلاین','Online'):t('حضوری','In person');
 const number=(n:number)=>n.toLocaleString(en?'en':'fa');
 useEffect(()=>{
   if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting,boundingClientRect})=>{if(isIntersecting||boundingClientRect.top<0){target.classList.remove('waiting');observer.unobserve(target)}}));
   document.querySelectorAll('[data-ac-reveal]').forEach(el=>{if(!el.classList.contains('reveal'))el.classList.add('waiting','reveal');if(el.classList.contains('waiting'))observer.observe(el)});
   const pass=()=>document.querySelectorAll('.reveal.waiting').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*0.98)el.classList.remove('waiting')});addEventListener('scroll',pass,{passive:true});pass();
   return ()=>{observer.disconnect();removeEventListener('scroll',pass)};
 },[filter]);
 return <><SiteHeader en={en} active={'academy'} switchHref={root}/>
 <main id="main" className="academy"><section className="study-hero"><div className="wrap study-grid"><div data-ac-reveal><a className="study-label" href={root}>{t('آکادمی رحمانی','Rahmani Academy')} &nbsp; / &nbsp; {t('مجموعهٔ یادگیری','Learning collection')}</a><h1>{course?course.title[l]:t('یادگیری برای زندگی','Learning for life')}</h1><p>{course?course.intro[l]:t('کارگاه‌های روان‌شناسی برای شناخت خود، گفت‌وگوی بهتر و همراهی با خانواده.','Psychology workshops for self-awareness, communication and family life.')}</p><a className="jump" href={course?'#outline':'#catalogue'}>{course?t('مشاهده سرفصل‌ها','Explore the syllabus'):t('مشاهده دوره‌ها','Browse courses')}</a></div><Cover index={course?dynamicCourses.indexOf(course):0}/></div></section>
 {!course?<section id="catalogue" className="wrap catalogue"><div data-ac-reveal><span className="eyebrow">{t('کتابخانهٔ آموزش','Learning library')}</span><h2>{t('دوره‌ها و کارگاه‌ها','Courses & workshops')}</h2><p>{t('برای زمان و شرایط ثبت‌نام، صفحهٔ دوره را ببینید.','Open a course for dates and enrolment.')}</p></div><div className="filter-row" aria-label={t('شیوه برگزاری','Format')} role="group">{['all','online','person'].map((f,i)=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{[t('همه دوره‌ها','All courses'),mode(true),mode(false)][i]}</button>)}<small role="status">{number(list.length)} {t('دوره','courses')}</small></div><div className="course-list">{list.map(c=><a data-ac-reveal key={c.id} className="course-tile" href={root+c.id+'/'}><Cover index={dynamicCourses.indexOf(c)}/><div className="course-copy"><small>{mode(c.online)} · {number(c.sessions)} {t('جلسه','sessions')}</small><h3>{c.title[l]}</h3><p>{c.intro[l]}</p><strong>{t('مشاهده دوره ←','Explore course →')}</strong></div></a>)}</div></section>:<div className="wrap course-detail" id="outline"><section data-ac-reveal><span className="eyebrow">{t('برنامه یادگیری','Learning plan')}</span><h2>{t('دربارهٔ دوره','About the course')}</h2><p>{course.goal[l]}</p><h3>{t('سرفصل‌ها','Syllabus')}</h3><ol>{course.lessons.map(lesson=><li key={lesson[0]}>{lesson[l]}</li>)}</ol></section><aside data-ac-reveal><h2>{t('شناسنامه دوره','Course information')}</h2><dl>{[[t('مخاطبان','Audience'),course.audience[l]],[t('پیش‌نیاز','Prerequisites'),t('بدون پیش‌نیاز','None')],[t('برگزاری','Format'),mode(course.online)],[t('مدت پیشنهادی','Proposed duration'),`${number(course.sessions)} × ${number(60)} ${t('دقیقه','minutes')}`],[t('مدرس و شهریه','Instructor & fee'),t('پس از تأیید مرکز اعلام می‌شود','Pending centre approval')],[t('گواهی','Certificate'),t('پس از قبولی در آزمون داخلی نوبت ثبت‌نام‌شده','Issued after passing the enrolled cohort’s internal quiz')]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><details><summary>{t('چگونه ثبت‌نام کنم؟','How do I enrol?')}</summary><p>{t('برای نوبت‌های رایگان منتشرشده با حساب خود ثبت‌نام کنید.','Sign in to enrol in a published free cohort.')}</p></details><Cohorts course={course.id} en={en}/><SaveCourse key={course.id} id={course.id} en={en}/><a className="back" href={root}>{t('بازگشت به مجموعه دوره‌ها','Return to the collection')}</a></aside></div>}</main><Foot en={en}/></>;
}
