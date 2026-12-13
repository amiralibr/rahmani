'use client';
import {useEffect,useMemo,useState} from 'react';
import AssessmentReport from './AssessmentReport';
import SiteHeader from './SiteHeader';
import Foot from './Foot';

type Test={id:string;slug:string;title_fa:string;title_en:string;description_fa:string;description_en:string;version_label?:string;instructions_fa?:string;instructions_en?:string;is_paid:boolean;price_irr:number;schema_json:any};

function toLatinDigits(v:string){
  return v.replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

function flatten(raw:any){
  if(!raw)return null;
  const forms=(raw.forms||[]).map((x:any)=>x.key||x);
  const ages=(raw.ageGroups||[]).map((x:any)=>String(x.key||x));
  const questions:any[]=[];
  if(Array.isArray(raw.questions))questions.push(...raw.questions);
  else for(const [form,groups] of Object.entries(raw.questions||{}) as any)
    for(const [age,items] of Object.entries(groups) as any)
      (items||[]).forEach((q:any,i:number)=>questions.push({id:`${form}-${age}-${i+1}`,form,ageGroup:String(age),subscale:q.s,text_fa:q.t,options:raw.likert}));
  return {...raw,forms,ageGroups:ages,questions,subscales:(raw.subscales||[]).map((s:any)=>({...s,max:s.max||s.maxScore}))};
}

export default function Assessments({en=false}:{en?:boolean}){
  const [tests,setTests]=useState<Test[]>([]);
  const [item,setItem]=useState<Test|null>(null);
  const [code,setCode]=useState('');
  const [group,setGroup]=useState<any>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [form,setForm]=useState('parent');
  const [age,setAge]=useState('1');
  const [result,setResult]=useState<any>(null);
  const [submissionId,setSubmissionId]=useState<string|null>(null);
  const [filter,setFilter]=useState('all');
  const [message,setMessage]=useState('');
  const [meta,setMeta]=useState<any>({});
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);
  const [submitting,setSubmitting]=useState(false);
  const [showMissing,setShowMissing]=useState(false);
  const [consentAccepted,setConsentAccepted]=useState(false);
  const [consentBasis,setConsentBasis]=useState('self_screening');
  const t=(fa:string,eng:string)=>en?eng:fa;

  useEffect(()=>{
    let active=true;setLoading(true);setFailed(false);
    fetch('/api/v1/assessments?lang='+(en?'en':'fa'),{cache:'no-store'})
      .then(r=>{if(!r.ok)throw Error();return r.json()})
      .then(data=>{if(active&&Array.isArray(data))setTests(data);else if(active)throw Error()})
      .catch(()=>{if(active)setFailed(true)})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[en,retry]);

  const open=async(x:Test)=>{
    setMessage('');
    const r=await fetch('/api/v1/assessments/'+x.slug,{cache:'no-store'});
    if(!r.ok){setMessage(t('بارگذاری آزمون ممکن نشد.','Could not load assessment.'));return;}
    const a=await r.json();
    setItem(a);setAnswers({});setResult(null);setSubmissionId(null);setConsentAccepted(false);setShowMissing(false);setMessage('');
  };

  const schema=useMemo(()=>flatten(item?.schema_json),[item]);
  const questions=useMemo(()=>(schema?.questions||[]).filter((q:any)=>q.form===form&&String(q.ageGroup)===age),[schema,form,age]);
  const unanswered=useMemo(()=>questions.filter((q:any)=>answers[q.id]===undefined),[questions,answers]);
  const done=questions.length-unanswered.length;

  function jumpToFirstMissing(){
    const first=unanswered[0];
    if(!first)return;
    setShowMissing(true);
    const el=document.getElementById('q-'+first.id);
    if(el){
      const det=el.closest('details');
      if(det)det.open=true;
      el.scrollIntoView({behavior:'smooth',block:'center'});
    }
  }

  async function submit(e:React.FormEvent){
    e.preventDefault();
    setMessage('');
    if(!String(meta.child_name||'').trim()||!String(meta.respondent_name||'').trim()){
      setMessage(t('لطفاً نام کودک / آزمودنی و نام پاسخ‌دهنده را در بالای فرم وارد کنید.','Please enter the child name and respondent name at the top of the form.'));
      document.getElementById('respondent-fields-box')?.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    if(unanswered.length>0){
      setShowMissing(true);
      setMessage(t(`هنوز ${unanswered.length} سؤال بی‌پاسخ مانده است. روی اولین سؤال بی‌پاسخ هدایت شدید.`, `${unanswered.length} question(s) are still unanswered. Scrolled to the first missing item.`));
      jumpToFirstMissing();
      return;
    }
    if(!consentAccepted){
      setMessage(t('لطفاً تیک «رضایت آگاهانه» را در پایین فرم فعال کنید.','Please check the informed consent box before submitting.'));
      document.getElementById('assessment-consent-box')?.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    setSubmitting(true);
    try{
      const r=await fetch('/api/v1/assessments/'+item?.slug+'/submit',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          formType:form,
          ageGroup:age,
          answers,
          groupCode:group?code:undefined,
          respondentMeta:{...meta,age:meta.age?toLatinDigits(String(meta.age)):undefined,consent_accepted:consentAccepted,consent_basis:consentBasis,test_version:item?.version_label||'1.0'}
        })
      });
      const data=await r.json().catch(()=>({}));
      if(!r.ok){
        setMessage(Array.isArray(data.message)?data.message.join(' · '):data.message||t('ثبت پاسخ‌ها ناموفق بود. لطفاً دوباره تلاش کنید.','Submission failed. Please try again.'));
        return;
      }
      setSubmissionId(data.id||null);
      setResult(data.result);
      setMessage('');
      window.scrollTo({top:0,behavior:'smooth'});
    }catch{
      setMessage(t('خطا در ارتباط با سرور. اتصال اینترنت را بررسی و دوباره تلاش کنید.','Network error. Please check your connection and try again.'));
    }finally{
      setSubmitting(false);
    }
  }

  return <>
    <SiteHeader en={en} active="assessments" switchHref={(en?'/':'/en/')+'assessments/'}/>
    <main id="main" className="wrap assessments-page">
      <h1>{t('آزمون‌های روان‌شناختی','Psychological assessments')}</h1>
      <p>{t('ابزارهای غربالگری؛ جایگزین تشخیص تخصصی نیستند.','Screening tools; not a replacement for professional diagnosis.')}</p>
      {!item ? <>
        <label>{t('نمایش','Show')} <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">{t('همه','All')}</option><option value="free">{t('رایگان','Free')}</option><option value="paid">{t('پولی','Paid')}</option></select></label>
        <section className="desk-item">
          <h2>{t('کد آزمون گروهی','Group access code')}</h2>
          <input value={code} onChange={e=>setCode(e.target.value)} placeholder="Code"/>
          <button onClick={async()=>{
            const r=await fetch('/api/v1/assessments/groups/lookup?code='+encodeURIComponent(code));
            if(r.ok){const data=await r.json();setGroup(data);const found=tests.find(x=>x.id===data.test_id);if(found)open(found)}
            else setMessage(t('کد نامعتبر است','Invalid code'));
          }}>{t('ورود','Enter')}</button>
        </section>
        {message&&<p className="saba-assess-alert" role="alert">{message}</p>}
        {tests.filter(x=>filter==='all'||(filter==='paid')===x.is_paid).map(x=><article className="desk-item" key={x.id}><h2>{en?x.title_en:x.title_fa}</h2><p>{en?x.description_en:x.description_fa}</p><button className="solid" onClick={()=>open(x)}>{t('شروع آزمون','Start assessment')}</button></article>)}
        {!tests.filter(x=>filter==='all'||(filter==='paid')===x.is_paid).length&&<div className="empty-state" role={loading?'status':failed?'alert':'status'}><p>{loading?t('در حال دریافت آزمون‌ها…','Loading assessments…'):failed?t('دریافت آزمون‌ها ممکن نشد.','Assessments could not be loaded.'):t('آزمونی برای این فیلتر منتشر نشده است.','No assessments are published for this filter.')}</p>{failed&&<button className="outline" onClick={()=>setRetry(n=>n+1)}>{t('تلاش دوباره','Retry')}</button>}</div>}
      </> : <>
        <button className="outline assessment-no-print" onClick={()=>{setItem(null);setResult(null);setSubmissionId(null);setGroup(null);setMessage('')}}>{t('بازگشت به فهرست آزمون‌ها','Back to assessments')}</button>
        <h2 className="assessment-no-print">{en?item.title_en:item.title_fa} <small>({t('نسخه','v')}{item.version_label||'1.0'})</small></h2>
        {(en?item.instructions_en||item.instructions_fa:item.instructions_fa||item.instructions_en)&&<div className="desk-item assessment-no-print"><strong>{t('دستورالعمل اجرا','Execution instructions')}</strong><p>{en?item.instructions_en||item.instructions_fa:item.instructions_fa||item.instructions_en}</p></div>}
        {result ? (
          <AssessmentReport schema={schema} result={result} meta={meta} form={form} age={age} en={en} submissionId={submissionId||undefined}/>
        ) : (
          <form className="assessment-form" onSubmit={submit} noValidate>
            <label>{t('فرم پاسخ‌دهنده','Respondent form')}
              <select value={form} onChange={e=>{setForm(e.target.value);setAnswers({});setShowMissing(false);setMessage('')}}>
                {(schema?.forms||[]).map((x:any)=><option key={x} value={x}>{x==='parent'?t('فرم والدین','Parent form'):t('فرم معلم','Teacher form')}</option>)}
              </select>
            </label>
            <label>{t('گروه سنی','Age group')}
              <select value={age} onChange={e=>{setAge(e.target.value);setAnswers({});setShowMissing(false);setMessage('')}}>
                {(schema?.ageGroups||[]).map((x:string)=><option key={x} value={x}>{x==='1'?t('گروه اول | ۶–۹ سال','Group 1 | ages 6–9'):t('گروه دوم | ۱۰–۱۲ سال','Group 2 | ages 10–12')}</option>)}
              </select>
            </label>
            <fieldset className="respondent-fields" id="respondent-fields-box">
              <legend>{t('مشخصات آزمودنی و پاسخ‌دهنده','Child and respondent details')}</legend>
              <label>{t('نام کودک / آزمودنی *','Child / participant name *')}<input value={meta.child_name||''} onChange={e=>setMeta({...meta,child_name:e.target.value})} required/></label>
              <label>{t('سن','Age')}<input type="text" inputMode="numeric" value={meta.age||''} onChange={e=>setMeta({...meta,age:toLatinDigits(e.target.value).replace(/[^\d]/g,'').slice(0,2)})}/></label>
              <label>{t('جنسیت','Gender')}<input value={meta.gender||''} onChange={e=>setMeta({...meta,gender:e.target.value})}/></label>
              <label>{t('پایه','Grade')}<input value={meta.grade||''} onChange={e=>setMeta({...meta,grade:e.target.value})}/></label>
              <label>{form==='parent'?t('نام والد پاسخ‌دهنده *','Parent respondent name *'):t('نام معلم پاسخ‌دهنده *','Teacher respondent name *')}<input value={meta.respondent_name||''} onChange={e=>setMeta({...meta,respondent_name:e.target.value})} required/></label>
            </fieldset>

            <div className="assessment-progress">
              <progress value={done} max={questions.length||1}/>
              <span>{done}/{questions.length}</span>
            </div>

            {(schema?.subscales||[]).map((s:any)=>{
              const subQs=questions.filter((q:any)=>q.subscale===s.key);
              const subDone=subQs.filter((q:any)=>answers[q.id]!==undefined).length;
              return <details className="desk-item" key={s.key} open>
                <summary className="saba-subscale-summary">
                  <span>{s.name}</span>
                  <small className={subDone===subQs.length?'ok':''}>{subDone}/{subQs.length}{subDone===subQs.length?' ✓':''}</small>
                </summary>
                {subQs.map((q:any,i:number)=>{
                  const missing=showMissing&&answers[q.id]===undefined;
                  return <fieldset id={'q-'+q.id} className={'assessment-question'+(missing?' saba-q-missing':'')} key={q.id}>
                    <legend>{i+1}. {q.text_fa||q.id}</legend>
                    <div>{q.options.map((o:any)=><label key={o.value}><input type="radio" name={q.id} value={o.value} checked={answers[q.id]===o.value} onChange={()=>setAnswers({...answers,[q.id]:o.value})}/>{o.label||o.label_fa||o.value}</label>)}</div>
                  </fieldset>;
                })}
              </details>;
            })}

            <fieldset className="desk-item pro-consent-card" id="assessment-consent-box">
              <legend>{t('رضایت آگاهانه و مبنای انجام ارزیابی','Informed consent & basis for assessment')}</legend>
              <label>{t('مبنای انجام آزمون','Purpose / basis')}
                <select value={consentBasis} onChange={e=>setConsentBasis(e.target.value)}>
                  <option value="self_screening">{t('غربالگری اولیه و آگاهی فردی/خانوادگی','Initial screening & personal/family insight')}</option>
                  <option value="specialist_referral">{t('به توصیهٔ متخصص مؤسسه','Recommended by an institute specialist')}</option>
                  <option value="school_group">{t('ارزیابی گروهی / مدرسه با مجوز','Authorized school / group assessment')}</option>
                </select>
              </label>
              <label className="pro-consent-check">
                <input type="checkbox" checked={consentAccepted} onChange={e=>setConsentAccepted(e.target.checked)}/>
                <span>{t('رضایت آگاهانه خود را برای ثبت پاسخ‌ها اعلام می‌کنم و می‌دانم نتیجهٔ خودکار این آزمون جایگزین تشخیص تخصصی روان‌شناس نیست.','I give informed consent to record these responses and understand that automated scoring is not a clinical diagnosis.')}</span>
              </label>
            </fieldset>

            <div className="saba-assess-submit-bar">
              <div className="saba-assess-status-note">
                <span>{t(`پاسخ‌داده‌شده: ${done} از ${questions.length}`,`Answered: ${done} of ${questions.length}`)}</span>
                {unanswered.length>0&&<button type="button" className="saba-jump-missing" onClick={jumpToFirstMissing}>{t(`رفتن به اولین سؤال بی‌پاسخ (${unanswered.length} باقی‌مانده) ↑`,`Jump to first unanswered (${unanswered.length} left) ↑`)}</button>}
              </div>
              {message&&<div className="saba-assess-alert" role="alert">{message}</div>}
              <button type="submit" className="solid" disabled={submitting||!questions.length}>
                {submitting?t('در حال ثبت و محاسبه نتیجه…','Submitting & scoring…'):t('ثبت و مشاهده نتیجه','Submit and view result')}
              </button>
            </div>
          </form>
        )}
      </>}
    </main>
    <Foot en={en}/>
  </>;
}
