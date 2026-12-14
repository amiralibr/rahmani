'use client';
import Bi from './Bi';
import {JalaliDateInput} from './JalaliCalendar';
import {useEffect,useState} from 'react';
import {fetchCmsList,type CmsEntry} from './cms-client';
type ExamQ={id:string;type:'mcq'|'essay';prompt_fa:string;prompt_en:string;points:number;options_fa?:string[];options_en?:string[];correct_index?:number};
type ClientExam={id:string;course_slug:string;title_fa:string;title_en:string;pass_score:number;questions_json:ExamQ[];attempt_id:string|null;auto_score:number|null;manual_score:number|null;total_score:number|null;passed:boolean|null;feedback:string|null;graded_at:string|null;submitted_at:string|null};
type SurveyRow={cohort_id:string;course_rating:number;instructor_rating:number;comment:string|null;submitted_at:string};

export function AcademyEnhancedClient({en,cohortId,courseSlug,classLink,scheduleFa,scheduleEn}:{en:boolean;cohortId:string;courseSlug:string;classLink?:string|null;scheduleFa?:string|null;scheduleEn?:string|null}){
 const t=(fa:string,eng:string)=>en?eng:fa;
 const [exams,setExams]=useState<ClientExam[]>([]),[survey,setSurvey]=useState<SurveyRow|null>(null),[answers,setAnswers]=useState<Record<string,Record<string,string|number>>>({}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 async function load(){try{const [exR,svR]=await Promise.all([fetch('/api/v1/client/academy/enhanced/dynamic-exams',{cache:'no-store'}),fetch('/api/v1/client/academy/enhanced/surveys',{cache:'no-store'})]);if(exR.ok){const all:ClientExam[]=await exR.json();setExams(all.filter(x=>x.course_slug===courseSlug));}if(svR.ok){const svs:SurveyRow[]=await svR.json();setSurvey(svs.find(x=>x.cohort_id===cohortId)||null);}}catch{}}
 useEffect(()=>{void load();},[cohortId,courseSlug]);
 async function submitExam(e:React.FormEvent,examId:string){e.preventDefault();setBusy(true);setMsg('');try{const r=await fetch(`/api/v1/client/academy/enhanced/dynamic-exams/${examId}/submit`,{method:'POST',headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},body:JSON.stringify({answers:answers[examId]||{}})});const d=await r.json().catch(()=>({}));if(!r.ok)setMsg(typeof d?.message==='string'?d.message:t('ارسال آزمون انجام نشد.','Exam submission failed.'));else{setMsg(d.awaiting_essay_grading?t('پاسخ‌ها ثبت شد؛ بخش تشریحی در انتظار تصحیح مدرس است.','Submitted; essay answers are pending instructor review.'):t('آزمون ثبت و نمره‌دهی شد.','Exam submitted and graded.'));await load();}}catch{setMsg(t('خطای ارتباط با سرور.','Connection failed.'));}finally{setBusy(false);}}
 async function submitSurvey(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMsg('');const fd=new FormData(e.currentTarget);try{const r=await fetch('/api/v1/client/academy/enhanced/surveys',{method:'POST',headers:{'Content-Type':'application/json','X-Rahmani-Client':'1'},body:JSON.stringify({cohort_id:cohortId,course_rating:Number(fd.get('course_rating')),instructor_rating:Number(fd.get('instructor_rating')),comment:String(fd.get('comment')||'')})});if(!r.ok)setMsg(t('ثبت نظرسنجی انجام نشد.','Could not submit survey.'));else{setMsg(t('نظرسنجی ارزیابی دوره و مدرس ثبت شد.','Course and instructor survey saved.'));await load();}}catch{setMsg(t('خطای ارتباط با سرور.','Connection failed.'));}finally{setBusy(false);}}
 const schedule=en?(scheduleEn||scheduleFa):(scheduleFa||scheduleEn);
 return <div className="desk-item">
  {(classLink||schedule)&&<div className="pro-live-banner"><strong>{t('کلاس آنلاین و برنامهٔ زمانی','Online class & schedule')}</strong>{schedule&&<p>{schedule}</p>}{classLink&&/^https?:\/\//i.test(classLink)&&<a className="outline" href={classLink} target="_blank" rel="noreferrer">{t('ورود به کلاس آنلاین دوره','Open live online class')}</a>}</div>}
  {exams.length>0&&<div><h4>{t('آزمون‌های دوره (تستی و تشریحی)','Course exams (MCQ & essay)')}</h4>{exams.map(ex=><article key={ex.id} className="desk-item"><strong>{en?ex.title_en:ex.title_fa}</strong> · <small>{t('حد نصاب قبولی: ','Pass score: ')}{ex.pass_score}%</small>{ex.attempt_id?<div><p>{ex.graded_at?`${t('نمره نهایی: ','Final score: ')}${ex.total_score??0}% · ${ex.passed?t('قبول','Passed'):t('نیاز به تلاش مجدد','Not passed')}`:t('ثبت شده — در انتظار تصحیح پرسش‌های تشریحی توسط مدرس','Submitted — awaiting instructor grading for essay questions')}</p>{ex.feedback&&<p dir="auto">{t('بازخورد مدرس: ','Instructor feedback: ')}{ex.feedback}</p>}</div>:<form onSubmit={e=>void submitExam(e,ex.id)}>{ex.questions_json.map((q,qi)=><fieldset key={q.id} className="pro-exam-q"><legend>{qi+1}. {en?q.prompt_en:q.prompt_fa} ({q.points} {t('امتیاز','pts')})</legend>{q.type==='mcq'?(en?q.options_en||q.options_fa||[]:q.options_fa||[]).map((opt,oi)=><label key={oi} className="pro-mcq-option"><input type="radio" name={`${ex.id}_${q.id}`} required checked={answers[ex.id]?.[q.id]===oi} onChange={()=>setAnswers(a=>({...a,[ex.id]:{...(a[ex.id]||{}),[q.id]:oi}}))}/>{' '}{opt}</label>):<textarea rows={3} maxLength={4000} required value={String(answers[ex.id]?.[q.id]||'')} onChange={e=>setAnswers(a=>({...a,[ex.id]:{...(a[ex.id]||{}),[q.id]:e.target.value}}))} placeholder={t('پاسخ تشریحی خود را بنویسید…','Write your essay answer…')}/>}</fieldset>)}<button className="outline" disabled={busy}>{t('ارسال پاسخ‌های آزمون','Submit exam answers')}</button></form>}</article>)}</div>}
  <details className="desk-item pro-survey-box"><summary>{survey?t('نظرسنجی ارزیابی دوره و مدرس (ثبت‌شده)','Course & instructor survey (submitted)'):t('ثبت نظرسنجی ارزیابی دوره و مدرس','Rate this course & instructor')}</summary><form onSubmit={e=>void submitSurvey(e)}><label>{t('امتیاز به محتوای دوره (۱ تا ۵)','Course rating (1–5)')}<select name="course_rating" defaultValue={String(survey?.course_rating||5)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label>{t('امتیاز به مدرس (۱ تا ۵)','Instructor rating (1–5)')}<select name="instructor_rating" defaultValue={String(survey?.instructor_rating||5)}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label>{t('دیدگاه و پیشنهاد شما (اختیاری)','Comments & suggestions (optional)')}<textarea name="comment" rows={2} maxLength={1500} defaultValue={survey?.comment||''}/></label><button className="outline" disabled={busy}>{t('ثبت ارزیابی','Save evaluation')}</button></form></details>
  {msg&&<p role="status">{msg}</p>}
 </div>;
}

export function AcademyEnhancedStaff({en,busy,run,request}:{en:boolean;busy:boolean;run:(f:()=>Promise<void>)=>Promise<void>;request:(path:string,opts?:RequestInit)=>Promise<any>}){
 const t=(fa:string,eng:string)=>en?eng:fa;
 const defaultQuestions=():ExamQ[]=>[
  {id:'q1',type:'mcq',prompt_fa:'',prompt_en:'',points:50,options_fa:['','','',''],options_en:['','','',''],correct_index:0},
  {id:'q2',type:'essay',prompt_fa:'',prompt_en:'',points:50},
 ];
 const [courses,setCourses]=useState<CmsEntry[]>([]),[exams,setExams]=useState<any[]>([]),[selectedExam,setSelectedExam]=useState<any>(null),[cohorts,setCohorts]=useState<any[]>([]),[cohortId,setCohortId]=useState(''),[attDate,setAttDate]=useState(()=>new Date().toISOString().slice(0,10)),[roster,setRoster]=useState<any>(null),[surveys,setSurveys]=useState<any[]>([]),[questions,setQuestions]=useState<ExamQ[]>(defaultQuestions),[msg,setMsg]=useState('');

 async function loadAll(){
  const [crs,ex,coh,sv]=await Promise.all([
   fetchCmsList('course'),
   request('/api/v1/staff/academy/enhanced/dynamic-exams'),
   request('/api/v1/staff/academy/enhanced/cohorts'),
   request('/api/v1/staff/academy/enhanced/surveys/summary'),
  ]);
  setCourses(crs.items);
  setExams(Array.isArray(ex)?ex:[]);
  setCohorts(Array.isArray(coh)?coh:[]);
  setSurveys(Array.isArray(sv)?sv:[]);
 }
 async function loadRoster(cid=cohortId,dt=attDate){if(!cid)return;setRoster(await request(`/api/v1/staff/academy/enhanced/cohorts/${cid}/roster?date=${encodeURIComponent(dt)}`));}

 const fallbackSlugs=['mindfulness','dialogue','parenting'].filter(s=>!courses.some(c=>c.slug===s));
 const courseLabel=(slug:string)=>{const c=courses.find(x=>x.slug===slug);return c?(en?c.title_en:c.title_fa):slug};
 const attStatusLabel=(st:string|null)=>st==='present'?t('حاضر','Present'):st==='absent'?t('غایب','Absent'):st==='excused'?t('غیبت موجه','Excused'):t('ثبت نشده','Not marked');

 return <details className="desk-item" onToggle={e=>{if(e.currentTarget.open)void run(loadAll)}}>
  <summary>{t('آزمون‌ساز پویا (تستی/تشریحی)، حضور و غیاب کلاس‌ها و نظرسنجی دوره','Dynamic exams (MCQ/essay), class attendance & course surveys')}</summary>
  <h4>{t('۱. ایجاد آزمون تستی و تشریحی','1. Create MCQ & essay exam')}</h4>
  <form onSubmit={e=>{
   e.preventDefault();const f=e.currentTarget,fd=new FormData(f);
   const cleanQuestions=questions.map((q,i)=>({
    ...q,
    id:`q${i+1}`,
    prompt_en:q.prompt_en.trim()||q.prompt_fa.trim(),
    ...(q.type==='mcq'?{options_en:(q.options_fa||[]).map((o,j)=>q.options_en?.[j]?.trim()||o)}:{}),
   }));
   void run(async()=>{
    await request('/api/v1/staff/academy/enhanced/dynamic-exams',{method:'POST',body:JSON.stringify({course_slug:String(fd.get('course_slug')||''),title_fa:String(fd.get('title_fa')||''),title_en:String(fd.get('title_en')||fd.get('title_fa')||''),pass_score:Number(fd.get('pass_score')||70),questions:cleanQuestions})});
    f.reset();setQuestions(defaultQuestions());setMsg(t('آزمون جدید منتشر شد.','Dynamic exam published.'));await loadAll();
   });
  }}>
   <div className="mgr-grid-2">
    <label>{t('انتخاب دوره','Course')}<select name="course_slug" required>
     <option value="">{t('— دوره را انتخاب کنید —','— Select course —')}</option>
     {courses.map(c=><option key={c.slug} value={c.slug}>{en?c.title_en:c.title_fa} ({c.slug})</option>)}
     {fallbackSlugs.map(s=><option key={s} value={s}>{s}</option>)}
    </select></label>
    <label>{t('حد نصاب قبولی (%)','Pass score (%)')}<input name="pass_score" type="number" min={0} max={100} defaultValue={70} dir="ltr"/></label>
    <label>{t('عنوان آزمون (فارسی)','Exam title (FA)')}<input name="title_fa" required maxLength={200}/></label>
    <label>{t('عنوان آزمون (انگلیسی — اختیاری)','Exam title (EN — optional)')}<input name="title_en" dir="ltr" maxLength={200}/></label>
   </div>
   {questions.map((q,i)=><div key={q.id+'_'+i} className="desk-item">
    <div className="actions">
     <strong>{t(`سؤال ${i+1}`,`Question ${i+1}`)}</strong>
     {questions.length>1&&<button type="button" className="outline" onClick={()=>setQuestions(qs=>qs.filter((_,k)=>k!==i))}>{t('حذف سؤال','Remove question')}</button>}
    </div>
    <div className="mgr-grid-2">
     <label>{t('نوع سؤال','Type')}
      <select value={q.type} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?(e.target.value==='essay'?{id:x.id,type:'essay',prompt_fa:x.prompt_fa,prompt_en:x.prompt_en,points:x.points}:{id:x.id,type:'mcq',prompt_fa:x.prompt_fa,prompt_en:x.prompt_en,points:x.points,options_fa:['','','',''],options_en:['','','',''],correct_index:0}):x))}>
       <option value="mcq">{t('چهارگزینه‌ای (تصحیح خودکار)','Multiple choice (auto-graded)')}</option>
       <option value="essay">{t('تشریحی (تصحیح مدرس)','Essay (instructor-graded)')}</option>
      </select>
     </label>
     <label>{t('امتیاز این سؤال','Points')}<input type="number" min={1} max={100} dir="ltr" value={q.points} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,points:Number(e.target.value)||10}:x))}/></label>
     <label>{t('متن سؤال (فارسی)','Prompt (FA)')}<input required value={q.prompt_fa} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,prompt_fa:e.target.value}:x))}/></label>
     <label>{t('متن سؤال (انگلیسی — اختیاری)','Prompt (EN — optional)')}<input dir="ltr" value={q.prompt_en} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,prompt_en:e.target.value}:x))}/></label>
    </div>
    {q.type==='mcq'&&<div className="mgr-subblock">
     {(q.options_fa||[]).map((opt,oi)=><div key={oi} className="mgr-inline-row">
      <label>{t(`گزینه ${oi+1}`,`Option ${oi+1}`)}<input required value={opt} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,options_fa:(x.options_fa||[]).map((o,j)=>j===oi?e.target.value:o),options_en:(x.options_fa||[]).map((o,j)=>j===oi?e.target.value:o)}:x))}/></label>
      {(q.options_fa||[]).length>2&&<button type="button" className="outline" onClick={()=>setQuestions(qs=>qs.map((x,k)=>{if(k!==i)return x;const nextOpts=(x.options_fa||[]).filter((_,j)=>j!==oi);return {...x,options_fa:nextOpts,options_en:nextOpts,correct_index:Math.min(x.correct_index??0,nextOpts.length-1)}}))}>{t('حذف','Remove')}</button>}
     </div>)}
     <div className="actions">
      {(q.options_fa||[]).length<6&&<button type="button" className="outline" onClick={()=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,options_fa:[...(x.options_fa||[]),''],options_en:[...(x.options_en||[]),'']}:x))}>{t('+ افزودن گزینه','+ Add option')}</button>}
      <label>{t('پاسخ صحیح','Correct answer')}
       <select value={q.correct_index??0} onChange={e=>setQuestions(qs=>qs.map((x,k)=>k===i?{...x,correct_index:Number(e.target.value)}:x))}>
        {(q.options_fa||[]).map((opt,oi)=><option key={oi} value={oi}>{t(`گزینه ${oi+1}`,`Option ${oi+1}`)}{opt.trim()?` — ${opt.slice(0,30)}`:''}</option>)}
       </select>
      </label>
     </div>
    </div>}
   </div>)}
   <div className="desk-tabs">
    <button type="button" className="outline" onClick={()=>setQuestions(qs=>[...qs,{id:`q${qs.length+1}`,type:'mcq',prompt_fa:'',prompt_en:'',points:20,options_fa:['','','',''],options_en:['','','',''],correct_index:0}])}>{t('+ افزودن سؤال تستی','+ Add MCQ')}</button>
    <button type="button" className="outline" onClick={()=>setQuestions(qs=>[...qs,{id:`q${qs.length+1}`,type:'essay',prompt_fa:'',prompt_en:'',points:20}])}>{t('+ افزودن سؤال تشریحی','+ Add essay')}</button>
    <button className="solid" disabled={busy}>{t('انتشار آزمون','Publish exam')}</button>
   </div>
  </form>

  {exams.map(ex=><article key={ex.id} className="desk-item">
   <strong>{en?ex.title_en:ex.title_fa}</strong> · <small>{courseLabel(ex.course_slug)} · {t('پاسخ‌ها: ','Attempts: ')}{ex.attempts} · {t('در انتظار تصحیح: ','Pending: ')}{ex.pending_grading}</small>
   <button type="button" className="outline" disabled={busy} onClick={()=>void run(async()=>{setSelectedExam(await request(`/api/v1/staff/academy/enhanced/dynamic-exams/${ex.id}/attempts`))})}>{t('مشاهده و تصحیح پاسخ‌ها','View & grade attempts')}</button>
  </article>)}

  {selectedExam&&<section className="desk-item">
   <h4>{t('پاسخ‌نامه‌های آزمون: ','Exam attempts: ')}{en?selectedExam.exam.title_en:selectedExam.exam.title_fa}</h4>
   {!selectedExam.attempts.length&&<p>{t('هنوز پاسخ‌نامه‌ای ثبت نشده است.','No attempts submitted yet.')}</p>}
   {selectedExam.attempts.map((a:any)=>{
    const examQs:ExamQ[]=Array.isArray(selectedExam.exam?.questions_json)?selectedExam.exam.questions_json:[];
    const ansObj=a.answers_json||{};
    return <article key={a.id} className="desk-item">
     <strong><bdi>{a.username||a.client_id}</bdi></strong> · <small>{t('امتیاز خودکار تستی: ','Auto MCQ pts: ')}{a.auto_score}{a.graded_at?` · ${t('نمره نهایی: ','Final: ')}${a.total_score}%`:''}</small>
     <div className="mgr-subblock">
      {examQs.length>0?examQs.map((q,qi)=>{
       const rawAns=ansObj[q.id];
       const opts=en?(q.options_en||q.options_fa||[]):(q.options_fa||[]);
       const isCorrect=q.type==='mcq'&&Number(rawAns)===Number(q.correct_index);
       return <div key={q.id} className="desk-item">
        <strong>{qi+1}. {en?(q.prompt_en||q.prompt_fa):q.prompt_fa}</strong> <small>({q.points} {t('امتیاز','pts')})</small>
        {q.type==='mcq'?<p className={isCorrect?'mgr-status-ok':'mgr-status-warn'}>
         {t('پاسخ هنرجو: ','Student answer: ')}{opts[Number(rawAns)]??String(rawAns??'—')} {isCorrect?<><Bi name="bi-check-lg" /> {t('صحیح','Correct')}</>:<><Bi name="bi-x-lg" /> {t(`نادرست (پاسخ صحیح: ${opts[Number(q.correct_index??0)]||''})`,`Wrong (Correct: ${opts[Number(q.correct_index??0)]||''})`)}</>}
        </p>:<p dir="auto">{t('پاسخ تشریحی: ','Essay answer: ')}{String(rawAns||'—')}</p>}
       </div>;
      }):<pre dir="auto" className="pro-code-preview">{JSON.stringify(ansObj,null,2)}</pre>}
     </div>
     <form onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);void run(async()=>{await request(`/api/v1/staff/academy/enhanced/dynamic-exams/${selectedExam.exam.id}/attempts/${a.id}/grade`,{method:'PATCH',body:JSON.stringify({manual_score:Number(fd.get('manual_score')||0),feedback:String(fd.get('feedback')||'')})});setMsg(t('نمره تشریحی ثبت شد.','Grade saved.'));setSelectedExam(await request(`/api/v1/staff/academy/enhanced/dynamic-exams/${selectedExam.exam.id}/attempts`));await loadAll();})}}>
      <div className="mgr-grid-2">
       <label>{t('امتیاز بخش تشریحی','Manual essay points')}<input name="manual_score" type="number" min={0} max={1000} dir="ltr" defaultValue={a.manual_score??0}/></label>
       <label>{t('بازخورد مدرس','Feedback')}<textarea name="feedback" rows={2} maxLength={2000} defaultValue={a.feedback||''}/></label>
      </div>
      <button className="outline" disabled={busy}>{t('ثبت نمره نهایی','Save final grade')}</button>
     </form>
    </article>;
   })}
  </section>}

  <h4 className="pro-subhead">{t('۲. حضور و غیاب کلاس‌های آکادمی','2. Academy class attendance')}</h4>
  <div className="desk-tabs">
   <select value={cohortId} onChange={e=>{setCohortId(e.target.value);void run(()=>loadRoster(e.target.value,attDate))}}>
    <option value="">{t('— انتخاب نوبت/گروه دوره —','— Select cohort —')}</option>
    {cohorts.map(c=><option key={c.id} value={c.id}>{courseLabel(c.course)} · {c.instructor} ({c.enrolled} {t('دانشجو','students')})</option>)}
   </select>
   <JalaliDateInput en={en} mode="date" value={attDate} onChange={v=>{setAttDate(v);if(cohortId)void run(()=>loadRoster(cohortId,v))}}/>
  </div>
  {roster&&<div className="pro-roster-list">
   {!roster.students.length&&<p>{t('دانشجویی در این گروه ثبت‌نام نکرده است.','No students enrolled in this cohort.')}</p>}
   {roster.students.map((st:any)=><article key={st.client_id} className="desk-item">
    <strong><bdi>{st.username}</bdi></strong> · <small>{attStatusLabel(st.status)}</small>
    <div className="desk-tabs">{(['present','absent','excused'] as const).map(stVal=><button key={stVal} type="button" className="outline" aria-pressed={st.status===stVal} disabled={busy} onClick={()=>void run(async()=>{await request(`/api/v1/staff/academy/enhanced/cohorts/${cohortId}/attendance`,{method:'POST',body:JSON.stringify({session_date:attDate,client_id:st.client_id,status:stVal})});setMsg(t('حضور و غیاب ثبت شد.','Attendance saved.'));await loadRoster()})}>{attStatusLabel(stVal)}</button>)}</div>
   </article>)}
  </div>}

  <h4 className="pro-subhead">{t('۳. خلاصهٔ نظرسنجی ارزیابی دوره‌ها و مدرسان','3. Course & instructor survey summary')}</h4>
  {!surveys.length&&<p>{t('هنوز نظرسنجی‌ای ثبت نشده است.','No surveys submitted yet.')}</p>}
  {surveys.map(s=><article key={s.cohort_id} className="desk-item">
   <strong>{courseLabel(s.course)} · {s.instructor}</strong>
   <p>{t('تعداد پاسخ: ','Responses: ')}{s.responses} · {t('میانگین دوره: ','Course avg: ')}{s.avg_course_rating??'—'}/5 · {t('میانگین مدرس: ','Instructor avg: ')}{s.avg_instructor_rating??'—'}/5</p>
  </article>)}
  {msg&&<p role="status" className="mgr-status-ok">{msg}</p>}
 </details>;
}
