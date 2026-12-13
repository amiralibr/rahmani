'use client';
import React, { useState } from 'react';
type Props={schema:any;result:any;meta?:any;form:string;age:string;en?:boolean;createdAt?:string;submissionId?:string};
export function RadarChart({schema,scores,en=false}:{schema:any;scores:any;en?:boolean}){const subs=schema?.subscales||[],n=Math.max(subs.length,3),cx=210,cy=190,r=112,point=(i:number,scale:number)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r*scale,cy+Math.sin(a)*r*scale]};const polygon=(scale:number)=>subs.map((_:any,i:number)=>point(i,scale).join(',')).join(' ');const points=subs.map((s:any,i:number)=>{const score=Number(scores?.[s.key]?.score)||0,max=Number(s.max||s.maxScore)||24;return {s,i,score,max,p:point(i,Math.min(1,Math.max(0,score/max)))}});const labels={anx:en?'Anxiety':'اضطراب',dep:en?'Depression':'افسردگی',soc:en?'Social adaptation':'سازگاری اجتماعی',com:en?'Communication':'مهارت‌های ارتباطی',ctrl:en?'Self-control':'خودکنترلی'} as Record<string,string>;return <svg className="assessment-radar" data-testid="radar-chart" role="img" aria-label={en?'Five-subscale radar chart':'نمودار رادار پنج خرده‌مقیاس'} viewBox="0 0 420 390"><title>{en?'Assessment subscale scores':'نمره خرده‌مقیاس‌های آزمون'}</title>{[.25,.5,.75,1].map((scale,i)=><polygon key={scale} points={polygon(scale)} fill="none" stroke="#cbd5d1" strokeWidth="1" aria-label={`${(i+1)*25}%`}/>)}{subs.map((s:any,i:number)=>{const [x,y]=point(i,1);return <line key={s.key} x1={cx} y1={cy} x2={x} y2={y} stroke="#9aa9a3" strokeWidth="1"/>})}<polygon points={points.map(x=>x.p.join(',')).join(' ')} fill="rgba(39,169,108,.22)" stroke="#26765b" strokeWidth="2.5"/>{points.map(({s,p,score,max})=><g key={s.key}><circle cx={p[0]} cy={p[1]} r="5" fill={s.color||'#26765b'} stroke="white" strokeWidth="2"><title>{`${labels[s.key]||s.name||s.key}: ${score}/${max}`}</title></circle></g>)}{subs.map((s:any,i:number)=>{const [x,y]=point(i,1.22);return <text key={s.key} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="600" fill="#24352e">{labels[s.key]||s.name||s.key}</text>})}</svg>}

export default function AssessmentReport({schema,result,meta={},form,age,en=false,createdAt,submissionId}:Props){
  const t=(fa:string,eng:string)=>en?eng:fa;
  const [pdfBusy,setPdfBusy]=useState(false);
  const [pdfErr,setPdfErr]=useState('');
  const subs=schema?.subscales||[],scores=result?.subscales||{};
  const formName=en?(form==='parent'?'Parent form':'Teacher form'):(schema?.forms?.find((x:any)=>(x.key||x)===form)?.label||(form==='teacher'?'فرم معلم':'فرم والدین'));
  const ageName=en?(String(age)==='1'?'Age group 1 · 6–9 years':'Age group 2 · 10–12 years'):(schema?.ageGroups?.find((x:any)=>String(x.key||x)===String(age))?.label||(String(age)==='2'?'گروه دوم | ۱۰–۱۲ سال':'گروه اول | ۶–۹ سال'));
  const rawLevel=result?.total?.level||'',hp=Number(result?.total?.hp)||0,level=en?(hp>=75?'Optimal':hp>=55?'Attention needed':hp>=35?'Intervention needed':'Urgent intervention needed'):rawLevel;
  const levelColor=(rawLevel.includes('مطلوب')||rawLevel.toLowerCase().includes('optimal'))?'#23875a':rawLevel.includes('توجه')||rawLevel.toLowerCase().includes('attention')?'#bd8509':rawLevel.includes('فوری')||rawLevel.toLowerCase().includes('urgent')?'#b42318':'#d96b3a';
  const when=createdAt?new Date(createdAt):new Date();
  const descriptions:Record<string,string>={anx:'Excessive worry, fear, restlessness, and physical signs associated with anxiety.',dep:'Low mood, loss of interest, low self-worth, and mood-related signs.',soc:'Ability to connect with peers, cooperate, and participate in groups.',com:'Expressing feelings, active listening, and verbal and non-verbal communication.',ctrl:'Impulse management, emotional regulation, and delaying gratification.'};
  const levelLabels:Record<string,string>={طبیعی:'Typical',خفیف:'Mild',متوسط:'Moderate',شدید:'Severe',ضعیف:'Low',خوب:'Good',عالی:'Excellent'};
  const interpretationText=(l:any)=>en?(levelLabels[l?.label]||l?.label||''):l?.text||'';
  const recommendationText=(x:string)=>en?({ 'آموزش تکنیک‌های آرام‌سازی (تنفس دیافراگمی، آرام‌سازی عضلانی) برای مدیریت اضطراب.':'Teach relaxation techniques such as diaphragmatic breathing and muscle relaxation.','بررسی عوامل محیطی تنش‌زا در خانه یا مدرسه و کاهش آنها.':'Identify and reduce stressors at home or school.','افزایش فعالیت‌های لذت‌بخش و تقویت احساس موفقیت در کودک.':'Increase enjoyable activities and reinforce the child’s sense of achievement.','در صورت تداوم، ارجاع به متخصص روانپزشکی کودک توصیه می‌شود.':'If symptoms persist, referral to a child mental health specialist is recommended.','شرکت در گروه‌های آموزش مهارت‌های اجتماعی.':'Consider a social-skills learning group.','تشویق به فعالیت‌های گروهی منظم مثل ورزش تیمی یا کلاس‌های هنری.':'Encourage regular group activities such as team sports or arts.','تمرین بیان احساسات از طریق بازی‌های نقش‌آفرینی و قصه‌گویی.':'Practise expressing feelings through role-play and storytelling.','آموزش گوش دادن فعال و ارتباط غیرکلامی.':'Practise active listening and non-verbal communication.','آموزش تنظیم هیجان با روش‌های شناختی-رفتاری مناسب سن.':'Teach age-appropriate cognitive behavioural emotion-regulation skills.','استفاده از تکنیک توقف-تفکر-عمل برای مدیریت تکانه.':'Use a stop-think-act strategy to manage impulses.','وضعیت کلی مطلوب است. ادامه حمایت مثبت والدین و معلمان توصیه می‌شود.':'Overall status is positive. Continued supportive parenting and teaching are recommended.','ارزیابی دوره‌ای هر ۶ ماه برای پایش رشد هیجانی کودک.':'Repeat screening every six months to monitor emotional development.'}[x]||x):x;

  async function downloadPdf(){
    if(!submissionId){window.print();return;}
    setPdfBusy(true);setPdfErr('');
    try{
      const r=await fetch(`/api/v1/assessments/submissions/${encodeURIComponent(submissionId)}/pdf?lang=${en?'en':'fa'}`,{credentials:'include'});
      if(!r.ok)throw new Error('PDF failed');
      const blob=await r.blob();
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download=`aramesh-badsaba-report-${submissionId.slice(0,8)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),4000);
    }catch{
      setPdfErr(t('تولید فایل PDF با خطا روبه‌رو شد. می‌توانید از دکمهٔ «چاپ / ذخیره PDF» استفاده کنید.','Direct PDF export failed. You can use the Print / Save PDF button instead.'));
    }finally{setPdfBusy(false);}
  }

  const actionsBar = (
    <div className="saba-report-actions assessment-no-print">
      <button type="button" className="solid" disabled={pdfBusy} onClick={downloadPdf}>
        {pdfBusy ? t('در حال ساخت فایل PDF…','Generating PDF…') : t('دانلود فایل PDF گزارش','Download PDF Report')}
      </button>
      <button type="button" className="outline" onClick={()=>window.print()}>
        {t('چاپ صفحه','Print page')}
      </button>
      {pdfErr && <p className="saba-assess-alert" role="alert">{pdfErr}</p>}
    </div>
  );

  return <section className="assessment-report" dir={en?'ltr':'rtl'}>
    {actionsBar}
    <div className="assessment-letterhead">
      <img className="assessment-institute-logo" src="/brand/abs-logo.png" alt="Aramesh Badsaba Institute"/>
      <strong>مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا</strong>
      <div>دکتر ابوالفضل رحمانی | روان‌شناس و مدرس دانشگاه</div>
      {en&&<div>Aramesh Badsaba Educational Psychology Institute · Dr. Abolfazl Rahmani</div>}
      <small dir="auto">۰۲۱-۴۴۸۹۳۰۰۵ · ۰۹۰۲۲۷۷۰۶۶۲ · info@saba-aramesh.ir · @psycho_a49</small>
    </div>
    <header className="assessment-report-head">
      <div><h1>{t('گزارش ارزیابی هیجانی و رفتاری کودکان','Child Emotional & Behavioral Assessment')}</h1><p>{formName} · {ageName} · {when.toLocaleDateString(en?'en-GB':'fa-IR-u-ca-persian-nu-arabext')}</p></div>
      <div className="assessment-total" style={{borderColor:levelColor}}><small>{t('سلامت هیجانی-رفتاری','Emotional-behavioural wellbeing')}</small><strong>{result?.total?.hp??'—'}<span>/100</span></strong><b style={{color:levelColor}}>{level}</b></div>
    </header>
    <dl className="assessment-meta">{[[t('نام آزمودنی','Child name'),meta.child_name||meta.name],[t('سن','Age'),meta.age],[t('جنسیت','Gender'),meta.gender],[t('پایه','Grade'),meta.grade],[t('پاسخ‌دهنده','Respondent'),meta.respondent_name||meta.respondentName]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'—'}</dd></div>)}</dl>
    <div className="assessment-chart-wrap"><h2>{t('نمای کلی خرده‌مقیاس‌ها','Subscale overview')}</h2><RadarChart schema={schema} scores={scores} en={en}/></div>
    <div className="assessment-score-cards">{subs.map((s:any)=>{const score=Number(scores[s.key]?.score)||0,max=Number(s.max||s.maxScore)||24,interpretation=s.levels?.find((l:any)=>score<=l.max);return <article className="assessment-score-card" key={s.key} style={{'--scale-color':s.color||'#52685e','--level-bg':interpretation?.bg||'#f2f5f3'} as React.CSSProperties}><header><h3>{en?({anx:'Anxiety',dep:'Depression',soc:'Social adaptation',com:'Communication skills',ctrl:'Self-control'} as Record<string,string>)[s.key]||s.name:s.name}</h3><b>{Math.round(score/max*100)}%</b></header><p>{en?descriptions[s.key]||s.desc:s.desc}</p><div className="assessment-bar"><i style={{width:`${Math.min(100,score/max*100)}%`}}/></div><div className="assessment-score-line"><strong>{score} / {max}</strong><b>{en?levelLabels[interpretation?.label]||interpretation?.label||'—':interpretation?.label||'—'}</b></div><p className="assessment-interpretation">{interpretationText(interpretation)}</p></article>})}</div>
    <section className="assessment-recommendations"><h2>{t('توصیه‌های مداخلاتی','Intervention recommendations')}</h2>{(result?.recommendations||[]).map((r:any,i:number)=>typeof r==='string'?<p key={i}>• {r}</p>:<article key={r.subscale||i}><h3><i style={{background:r.color||'#26765b'}}/>{en?({anx:'Anxiety',dep:'Depression',soc:'Social adaptation',com:'Communication skills',ctrl:'Self-control'} as Record<string,string>)[r.subscale]||r.subscale:subs.find((s:any)=>s.key===r.subscale)?.name||r.subscale}</h3><ul>{(r.items||[]).map((x:string,j:number)=><li key={j}>{recommendationText(x)}</li>)}</ul></article>)}</section>
    <aside className="assessment-disclaimer"><strong>{t('یادآوری مهم','Important note')}</strong><p>{en?'This is a screening tool only and is not a substitute for a psychologist’s professional assessment.':(schema?.institute?.disclaimer||'این ابزار صرفاً غربالگری است و جایگزین ارزیابی تخصصی روان‌شناس نیست.')}</p></aside>
    {actionsBar}
  </section>;
}
