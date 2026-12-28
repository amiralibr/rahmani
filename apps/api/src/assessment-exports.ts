import {hasPersian,translateBatch,translateText} from './auto-translate';
import {Controller,Get,Inject,NotFoundException,Param,ParseUUIDPipe,Res,UseGuards} from '@nestjs/common';import {DataSource} from 'typeorm';import type {Response} from 'express';import ExcelJS from 'exceljs';import {chromiumRuntime} from './chromium-loader';import {chromium as playwright} from 'playwright-core';import {readFile} from 'node:fs/promises';import {resolve} from 'node:path';import {ManagerGuard} from './panels';
type GroupBundle={group:any;test:any;rows:any[]};
async function loadGroup(db:DataSource,id:string):Promise<GroupBundle>{const [g]=await db.query('SELECT g.*,t.slug,t.title_fa,t.title_en,t.schema_json FROM psych_test_groups g JOIN psych_tests t ON t.id=g.test_id WHERE g.id=$1',[id]);if(!g)throw new NotFoundException('Assessment group not found');const rows=await db.query('SELECT id,form_type,age_group,respondent_meta,scores_json,recommendations_json,created_at FROM psych_test_submissions WHERE group_id=$1 ORDER BY created_at,id',[id]);return {group:g,test:g,rows};}
function subScoreVal(scores:any,key:string):number{const v=scores?.[key];if(typeof v==='object'&&v!==null&&v.score!==undefined)return Number(v.score)||0;return Number(v)||0;}
function subMaxVal(s:any,scores:any):number{const v=scores?.[s.key];if(typeof v==='object'&&v!==null&&v.max)return Number(v.max);return Number(s?.max||s?.maxScore)||24;}
function totalFor(test:any,scores:any){if(scores?.total?.hp!==undefined)return scores.total;if(scores?.total?.displayValue)return {tc:null,hp:null,level:String(scores.total.level||scores.total.displayValue)};const z=scores||{};if(test.slug==='child-emotional-behavioral-assessment'){const tc=subScoreVal(z,'anx')+subScoreVal(z,'dep')+(24-subScoreVal(z,'soc'))+(24-subScoreVal(z,'com'))+(24-subScoreVal(z,'ctrl')),hp=100-Math.round(tc/120*100);return {tc,hp,level:hp>=75?'وضعیت مطلوب':hp>=55?'نیاز به توجه':hp>=35?'نیاز به مداخله':'نیاز به مداخله فوری'}}const subs=test?.schema_json?.subscales||[];if(subs.length){let sumPct=0,cnt=0;for(const s of subs){const sc=subScoreVal(z,s.key);const mx=subMaxVal(s,z);if(mx>0){sumPct+=Math.min(100,Math.max(0,(sc/mx)*100));cnt++;}}if(cnt>0){const avgPct=Math.round(sumPct/cnt);return {tc:null,hp:avgPct,level:avgPct>=75?'مطلوب':avgPct>=55?'متوسط / قابل توجه':'نیاز به بررسی و مداخله'};}}return {tc:null,hp:null,level:'—'};}
function textCell(v:any){const s=v==null?'':String(v);return /^[=+\-@]/.test(s)?`'${s}`:s;}
function calcStats(vals:number[]){
  if(!vals.length)return {count:0,mean:null as number|null,sd:null as number|null,median:null as number|null,min:null as number|null,max:null as number|null};
  const n=vals.length;
  const mean=vals.reduce((a,b)=>a+b,0)/n;
  const variance=n>1?vals.reduce((a,b)=>a+Math.pow(b-mean,2),0)/(n-1):0;
  const sd=Math.sqrt(variance);
  const sorted=[...vals].sort((a,b)=>a-b);
  const mid=Math.floor(n/2);
  const median=n%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
  return {count:n,mean,sd,median,min:sorted[0],max:sorted[n-1]};
}

function buildGroupAnalytics(bundle:GroupBundle){
  const {group,test,rows}=bundle;
  const subs:any[]=test.schema_json?.subscales||[];
  const overallVals=rows.map(r=>totalFor(test,r.scores_json).hp).filter((x:any)=>typeof x==='number'&&Number.isFinite(x)) as number[];
  const overallStats=calcStats(overallVals);

  const subStats=subs.map((s:any)=>{
    const vals=rows.map(r=>{
      const v=r.scores_json?.[s.key];
      if(typeof v==='object'&&v!==null&&v.score!==undefined)return Number(v.score);
      return Number(v);
    }).filter(Number.isFinite) as number[];
    const st=calcStats(vals);
    const maxVal=Number(s.max||s.maxScore)||24;
    const pct=st.mean===null?0:Math.min(100,Math.max(0,Math.round((st.mean/Math.max(1,maxVal))*100)));
    const freq=new Map<string,number>();
    for(const r of rows){
      const v=r.scores_json?.[s.key];
      const sc=typeof v==='object'&&v!==null&&v.score!==undefined?Number(v.score):Number(v);
      const level=(typeof v==='object'&&v!==null&&v.level)?String(v.level):((s.levels||[]).find((l:any)=>sc<=l.max)?.label||'—');
      freq.set(level,(freq.get(level)||0)+1);
    }
    const statusLabel=pct>=75?'بالا / قوی':pct>=55?'متوسط / قابل توجه':'پایین / نیازمند بررسی';
    return {
      key:s.key,
      label:s.name||s.title_fa||s.key,
      color:s.color||'#1B5E8A',
      scaleMax:maxVal,
      pct,
      statusLabel,
      freq,
      count:st.count,
      mean:st.mean,
      sd:st.sd,
      median:st.median,
      min:st.min,
      maxSeen:st.max,
    };
  });

  const optimal=rows.filter(r=>{const hp=totalFor(test,r.scores_json).hp;return typeof hp==='number'&&hp>=75;});
  const attention=rows.filter(r=>{const hp=totalFor(test,r.scores_json).hp;return typeof hp==='number'&&hp>=55&&hp<75;});
  const intervention=rows.filter(r=>{const hp=totalFor(test,r.scores_json).hp;return typeof hp==='number'&&hp<55;});
  const risks=rows.map(r=>({r,total:totalFor(test,r.scores_json)})).filter(x=>typeof x.total.hp==='number'&&x.total.hp<75).sort((a,b)=>Number(a.total.hp)-Number(b.total.hp));

  const sortedSubs=[...subStats].filter(x=>x.mean!==null).sort((a,b)=>b.pct-a.pct);
  const topSubs=sortedSubs.slice(0,2);
  const lowSubs=[...sortedSubs].reverse().slice(0,2);

  const n=rows.length;
  const pctOf=(c:number)=>n?Math.round((c/n)*100):0;
  const narrative:string[]=[];
  if(!n){
    narrative.push('هنوز هیچ پاسخ‌نامه‌ای برای این گروه ثبت نشده است. پس از تکمیل آزمون توسط اعضا، تحلیل آماری و توصیه‌های تخصصی به‌صورت خودکار تولید می‌شود.');
  } else {
    const avgTxt=overallStats.mean!==null?`${overallStats.mean.toFixed(1)} از ۱۰۰ (انحراف معیار: ${overallStats.sd?.toFixed(1)??'0'})`:'ثبت‌شده بر اساس پروفایل خرده‌مقیاس‌ها';
    narrative.push(`در این ارزیابی گروهی («${group.title}»)، مجموعاً ${n} نفر در آزمون «${test.title_fa}» شرکت کرده‌اند. میانگین شاخص کلی گروه ${avgTxt} است.`);
    if(overallVals.length){
      narrative.push(`از نظر توزیع سطوح، ${optimal.length} نفر (${pctOf(optimal.length)}٪) در محدودهٔ مطلوب، ${attention.length} نفر (${pctOf(attention.length)}٪) در محدودهٔ نیازمند توجه، و ${intervention.length} نفر (${pctOf(intervention.length)}٪) در محدودهٔ نیازمند بررسی یا مداخلهٔ تخصصی قرار دارند.`);
      if(overallStats.sd!==null){
        narrative.push(overallStats.sd>=16
          ?'پراکندگی نمرات در گروه نسبتاً بالاست (گروه ناهمگن است)؛ بنابراین علاوه بر آموزش عمومی، تفکیک مداخلات برای زیرگروه‌های با نیاز متفاوت توصیه می‌شود.'
          :'پراکندگی نمرات در گروه متعادل و همگن است؛ بنابراین اجرای برنامه‌های آموزشی و کارگاهی یکپارچه برای کل گروه اثربخشی بالایی خواهد داشت.');
      }
    }
    if(topSubs.length){
      narrative.push(`بالاترین میانگین نسبی گروه در خرده‌مقیاس‌های «${topSubs.map(x=>`${x.label} (${x.pct}٪)`).join('» و «')}» مشاهده شده است.`);
    }
    if(lowSubs.length && sortedSubs.length>2){
      narrative.push(`پایین‌ترین میانگین نسبی گروه مربوط به «${lowSubs.map(x=>`${x.label} (${x.pct}٪)`).join('» و «')}» بوده است که محور پیشنهادی برای تمرکز کارگاه‌ها و مداخلات گروهی است.`);
    }
  }

  const recommendations:string[]=[
    risks.length>0
      ?`برگزاری جلسهٔ مصاحبهٔ بالینی یا مشاورهٔ فردی برای ${risks.length} نفرِ فهرست «نیازمند توجه/مداخله» با اولویت پایین‌ترین شاخص‌ها.`
      :'وضعیت کلی اعضای گروه در محدودهٔ قابل قبول قرار دارد؛ تداوم پایش دوره‌ای و کارگاه‌های مهارت‌افزایی پیشگیرانه پیشنهاد می‌شود.',
    lowSubs.length
      ?`طراحی کارگاه آموزشی یا بستهٔ مداخلهٔ گروهی با محوریت «${lowSubs.map(x=>x.label).join(' و ')}» ویژهٔ این گروه/مدرسه.`
      :'برگزاری نشست بازخورد گروهی با مدیریت/مشاوران سازمان برای مرور یافته‌های آزمون.',
    'اجرای مجدد پس‌آزمون پس از ۳ تا ۶ ماه به‌منظور سنجش اثربخشی مداخلات و پایش پیشرفت گروه.',
  ];

  return {overallStats,subStats,optimal,attention,intervention,risks,narrative,recommendations};
}

export async function buildGroupWorkbook(bundle:GroupBundle){
  const {group,test,rows}=bundle;
  const subs:any[]=test.schema_json?.subscales||[];
  const an=buildGroupAnalytics(bundle);
  const wb=new ExcelJS.Workbook();
  wb.creator='Aramesh Badsaba Institute';
  wb.created=new Date();

  const headerStyle=(row:any,bg='FF0D3A5C')=>{
    row.font={bold:true,color:{argb:'FFFFFFFF'},size:11};
    row.fill={type:'pattern',pattern:'solid',fgColor:{argb:bg}};
    row.alignment={vertical:'middle',horizontal:'center',wrapText:true};
    row.height=24;
  };

  // Sheet 1: Participants (نتایج شرکت‌کنندگان)
  const detail=wb.addWorksheet('نتایج شرکت‌کنندگان',{views:[{rightToLeft:true,state:'frozen',ySplit:1}]});
  const baseHeaders=['ردیف','نام آزمودنی','سن','جنسیت','پایه / مقطع','پاسخ‌دهنده','فرم','گروه سنی','تاریخ ثبت'];
  const subHeaders=subs.flatMap((s:any)=>[`${s.name||s.key} (نمره)`,`${s.name||s.key} (٪)`]);
  headerStyle(detail.addRow([...baseHeaders,...subHeaders,'شاخص کلی (۰-۱۰۰)','سطح / نتیجه کلی','وضعیت پیگیری']));
  rows.forEach((row:any,idx:number)=>{
    const meta=row.respondent_meta||{},scores=row.scores_json||{},total=totalFor(test,scores);
    const subCols=subs.flatMap((s:any)=>{
      const sc=subScoreVal(scores,s.key);
      const mx=subMaxVal(s,scores);
      const pct=mx>0?Math.round((sc/mx)*100):0;
      return [sc,pct];
    });
    const follow=typeof total.hp==='number'?(total.hp<55?'اولویت مداخله':total.hp<75?'نیازمند توجه':'مطلوب'):'بررسی پروفایل';
    const dtFa=new Date(row.created_at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran'});
    const rObj=detail.addRow([
      idx+1,
      textCell(meta.child_name||meta.name||meta.participant_name||'—'),
      textCell(meta.age||'—'),
      textCell(meta.gender||'—'),
      textCell(meta.grade||'—'),
      textCell(meta.respondent_name||meta.respondentName||'—'),
      textCell(row.form_type||'—'),
      textCell(row.age_group||'—'),
      dtFa,
      ...subCols,
      total.hp??'—',
      textCell(total.level||'—'),
      follow,
    ]);
    if(idx%2===1)rObj.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF4F8FB'}};
    if(typeof total.hp==='number'&&total.hp<55)rObj.getCell(rObj.cellCount).font={bold:true,color:{argb:'FFB91C1C'}};
    else if(typeof total.hp==='number'&&total.hp<75)rObj.getCell(rObj.cellCount).font={bold:true,color:{argb:'FFB45309'}};
  });
  detail.autoFilter={from:{row:1,column:1},to:{row:1,column:detail.columnCount}};
  detail.columns.forEach((c:any,i:number)=>{c.width=i===0?8:Math.min(30,Math.max(14,String(c.header||'').length+4));});

  // Sheet 2: Group Statistical Analysis (تحلیل آماری گروه)
  const stats=wb.addWorksheet('تحلیل آماری گروه',{views:[{rightToLeft:true}]});
  headerStyle(stats.addRow(['گزارش تحلیل آماری و تجمیعی گروه — مؤسسه آرامش بادصبا','','','','','','']),'FF0D3A5C');
  stats.mergeCells('A1:G1');
  stats.addRow(['عنوان آزمون',textCell(test.title_fa),'نام گروه / مدرسه',textCell(group.title),'رمز یکسان گروه',textCell(group.access_code||'—'),'']);
  stats.addRow(['تعداد کل شرکت‌کنندگان',rows.length,'وضعیت مطلوب (≥۷۵٪)',an.optimal.length,'نیازمند توجه (۵۵-۷۴٪)',an.attention.length,`نیازمند مداخله (<۵۵٪): ${an.intervention.length}`]);
  stats.addRow([]);
  headerStyle(stats.addRow(['شاخص / خرده‌مقیاس','میانگین','درصد میانگین','انحراف معیار','میانه','کمینه','بیشینه']),'FF1B5E8A');
  stats.addRow([
    'شاخص کلی گروه (۰ تا ۱۰۰)',
    an.overallStats.mean!==null?Number(an.overallStats.mean.toFixed(2)):'—',
    an.overallStats.mean!==null?`${an.overallStats.mean.toFixed(1)}%`:'—',
    an.overallStats.sd!==null?Number(an.overallStats.sd.toFixed(2)):'—',
    an.overallStats.median!==null?Number(an.overallStats.median.toFixed(2)):'—',
    an.overallStats.min??'—',
    an.overallStats.max??'—',
  ]);
  for(const s of an.subStats){
    stats.addRow([
      textCell(s.label),
      s.mean!==null?Number(s.mean.toFixed(2)):'—',
      `${s.pct}%`,
      s.sd!==null?Number(s.sd.toFixed(2)):'—',
      s.median!==null?Number(s.median.toFixed(2)):'—',
      s.min??'—',
      s.maxSeen??'—',
    ]);
  }
  stats.addRow([]);
  headerStyle(stats.addRow(['فراوانی سطوح هر خرده‌مقیاس','سطح','تعداد','درصد از گروه','','','']),'FF27A96C');
  for(const s of an.subStats){
    for(const [label,cnt] of s.freq.entries()){
      stats.addRow([textCell(s.label),textCell(label),cnt,rows.length?`${Math.round((cnt/rows.length)*100)}%`:'0%']);
    }
  }
  stats.columns.forEach((c:any,i:number)=>{c.width=i===0?34:18;});

  // Sheet 3: Risk List & Organizational Recommendations (نیازمند توجه و توصیه‌ها)
  const recSheet=wb.addWorksheet('نیازمند توجه و توصیه‌ها',{views:[{rightToLeft:true}]});
  headerStyle(recSheet.addRow(['جمع‌بندی تحلیلی و توصیه‌های تخصصی سازمانی / مدرسه‌ای','','','','']),'FF0D3A5C');
  recSheet.mergeCells('A1:E1');
  for(const line of an.narrative){const r=recSheet.addRow([line]);recSheet.mergeCells(`A${r.number}:E${r.number}`);r.alignment={wrapText:true};r.height=28;}
  recSheet.addRow([]);
  headerStyle(recSheet.addRow(['توصیه‌های اجرایی پیشنهادی','','','','']),'FF27A96C');
  recSheet.mergeCells(`A${recSheet.rowCount}:E${recSheet.rowCount}`);
  an.recommendations.forEach((rec,i)=>{const r=recSheet.addRow([`${i+1}. ${rec}`]);recSheet.mergeCells(`A${r.number}:E${r.number}`);r.alignment={wrapText:true};r.height=24;});
  recSheet.addRow([]);
  headerStyle(recSheet.addRow(['نام آزمودنی','پاسخ‌دهنده','فرم','شاخص کلی (٪)','سطح / اولویت']),'FFB45309');
  if(!an.risks.length){
    recSheet.addRow(['موردی در محدودهٔ نیازمند توجه یا مداخله ثبت نشده است.']);
  } else {
    for(const {r,total} of an.risks){
      recSheet.addRow([
        textCell(r.respondent_meta?.child_name||r.respondent_meta?.name||r.respondent_meta?.participant_name||'—'),
        textCell(r.respondent_meta?.respondent_name||r.respondent_meta?.respondentName||'—'),
        textCell(r.form_type||'—'),
        total.hp!==null&&total.hp!==undefined?`${total.hp}%`:'—',
        textCell(total.level||'—'),
      ]);
    }
  }
  recSheet.columns.forEach((c:any,i:number)=>{c.width=i===0?28:22;});

  return wb.xlsx.writeBuffer();
}

function escapeHtml(v:any){return String(v??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}

export async function buildGroupPdf(bundle:GroupBundle){
  const {group,test,rows}=bundle;
  const an=buildGroupAnalytics(bundle);
  const n=rows.length;
  const pctOf=(c:number)=>n?Math.round((c/n)*100):0;

  const chartSvgBars=an.subStats.slice(0,14).map((x:any,idx:number)=>{
    const y=14+idx*26;
    const w=Math.max(2,Math.round((x.pct/100)*280));
    return `<g transform="translate(0,${y})"><text x="492" y="14" text-anchor="end" font-size="11" fill="#0D3A5C">${escapeHtml(String(x.label).slice(0,28))}</text><rect x="65" y="3" width="280" height="14" rx="5" fill="#e8eff5"/><rect x="65" y="3" width="${w}" height="14" rx="5" fill="${escapeHtml(x.color)}"/><text x="58" y="14" text-anchor="end" font-size="10.5" font-weight="700" fill="#234157">${x.pct}%</text></g>`;
  }).join('');
  const chartSvg=an.subStats.length?`<svg viewBox="0 0 500 ${Math.max(80,an.subStats.slice(0,14).length*26+18)}" style="width:100%;max-width:640px;display:block;margin:8px auto 12px">${chartSvgBars}</svg>`:'';

  const font=await readFile(resolve(process.cwd(),'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2'));
  const font64=font.toString('base64');

  const bars=an.subStats.map((x:any)=>`<tr><td>${escapeHtml(x.label)}</td><td>${x.mean===null?'—':x.mean.toFixed(1)} / ${x.scaleMax}</td><td>${x.sd===null?'—':x.sd.toFixed(1)}</td><td>${x.median===null?'—':x.median.toFixed(1)}</td><td>${x.min??'—'} تا ${x.maxSeen??'—'}</td><td><strong>${x.pct}%</strong><div class="bar"><i style="width:${x.pct}%;background:${escapeHtml(x.color)}"></i></div></td></tr>`).join('');

  const participantRows=rows.slice(0,100).map((r:any,idx:number)=>{
    const tot=totalFor(test,r.scores_json);
    const m=r.respondent_meta||{};
    return `<tr><td>${idx+1}</td><td>${escapeHtml(m.child_name||m.name||m.participant_name||'—')}</td><td>${escapeHtml(m.age||'—')}</td><td>${escapeHtml(m.respondent_name||m.respondentName||'—')}</td><td>${escapeHtml(r.form_type||'—')}</td><td>${tot.hp!==null&&tot.hp!==undefined?tot.hp+'%':'—'}</td><td>${escapeHtml(tot.level||'—')}</td></tr>`;
  }).join('');

  const riskRows=an.risks.map(({r,total})=>`<tr><td>${escapeHtml(r.respondent_meta?.child_name||r.respondent_meta?.name||r.respondent_meta?.participant_name||'—')}</td><td>${escapeHtml(r.respondent_meta?.respondent_name||r.respondent_meta?.respondentName||'—')}</td><td>${escapeHtml(r.form_type||'—')}</td><td><b>${total.hp!==null&&total.hp!==undefined?total.hp+'%':'—'}</b></td><td>${escapeHtml(total.level||'—')}</td></tr>`).join('');

  const narrativeHtml=an.narrative.map(p=>`<p style="margin:0 0 6px">${escapeHtml(p)}</p>`).join('');
  const recsHtml=an.recommendations.map(rec=>`<li style="margin-bottom:4px">${escapeHtml(rec)}</li>`).join('');

  const optPct=pctOf(an.optimal.length), attPct=pctOf(an.attention.length), intPct=pctOf(an.intervention.length);
  const distBar=n?`<div class="dist-wrap"><div class="dist-bar">${optPct?`<span style="width:${optPct}%;background:#27a96c" title="مطلوب"></span>`:''}${attPct?`<span style="width:${attPct}%;background:#d97706" title="نیازمند توجه"></span>`:''}${intPct?`<span style="width:${intPct}%;background:#dc2626" title="نیازمند مداخله"></span>`:''}</div><div class="dist-legend"><span><i style="background:#27a96c"></i> مطلوب: <b>${an.optimal.length}</b> (${optPct}٪)</span><span><i style="background:#d97706"></i> نیازمند توجه: <b>${an.attention.length}</b> (${attPct}٪)</span><span><i style="background:#dc2626"></i> نیازمند مداخله: <b>${an.intervention.length}</b> (${intPct}٪)</span></div></div>`:'';

  const html=`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>@font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,${font64}) format('woff2');font-weight:400}*{box-sizing:border-box}body{font-family:Vazirmatn,sans-serif;color:#1c2e38;margin:0;padding:20px;font-size:11px;line-height:1.7}header{text-align:center;border-bottom:3px solid #C8860A;padding-bottom:10px}header strong{font-size:15px;color:#0D3A5C;display:block}h1{font-size:17px;margin:12px 0 4px;color:#0D3A5C}h2{font-size:13.5px;margin:16px 0 7px;color:#0D3A5C;border-bottom:1px solid #dce6ed;padding-bottom:3px}.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.kpi{background:#f4f8fb;border:1px solid #d6e4ee;border-radius:8px;padding:8px 10px;text-align:center}.kpi small{display:block;color:#5a6e7a;font-size:10px}.kpi b{font-size:15px;color:#0D3A5C}.analysis-box{background:#f8fbfd;border:1px solid #cfe0ec;border-right:4px solid #1B5E8A;border-radius:8px;padding:10px 14px;margin:10px 0}.rec-box{background:#f3faf6;border:1px solid #c3e6d3;border-right:4px solid #27a96c;border-radius:8px;padding:10px 14px;margin:10px 0}.dist-wrap{margin:10px 0 12px}.dist-bar{height:14px;border-radius:8px;overflow:hidden;display:flex;background:#e6edf2}.dist-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:10.5px}.dist-legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-left:4px;vertical-align:middle}table{width:100%;border-collapse:collapse;margin:6px 0 12px}th,td{border:1px solid #d6e2e8;padding:5px 7px;text-align:right;font-size:10.5px}th{background:#eaf2f7;color:#0D3A5C}.bar{height:8px;background:#e6edf2;border-radius:5px;overflow:hidden;margin-top:3px}.bar i{height:100%;display:block;border-radius:5px}.chart-box{background:#fafcfd;border:1px solid #dce6ed;border-radius:10px;padding:8px;margin:8px 0 12px}.muted{color:#5a6e7a}@page{size:A4;margin:12mm}</style><header><strong>مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا | دکتر ابوالفضل رحمانی</strong><div class="muted">گزارش تحلیلی، آماری و سازمانی آزمون گروهی</div></header><h1>${escapeHtml(test.title_fa)} — ${escapeHtml(group.title)}</h1><div class="muted">تاریخ صدور گزارش: ${new Date().toLocaleDateString('fa-IR')} · رمز گروه: <b>${escapeHtml(group.access_code||'—')}</b></div><div class="kpi-grid"><div class="kpi"><small>تعداد شرکت‌کنندگان</small><b>${n} نفر</b></div><div class="kpi"><small>میانگین شاخص گروه</small><b>${an.overallStats.mean===null?'—':an.overallStats.mean.toFixed(1)+'%'}</b></div><div class="kpi"><small>انحراف معیار / میانه</small><b>${an.overallStats.sd===null?'—':an.overallStats.sd.toFixed(1)} / ${an.overallStats.median===null?'—':an.overallStats.median.toFixed(0)}</b></div><div class="kpi"><small>نیازمند توجه / مداخله</small><b style="color:${an.risks.length?'#b45309':'#1f8f5b'}">${an.risks.length} نفر (${pctOf(an.risks.length)}٪)</b></div></div>${distBar}<h2>تحلیل جامع و جمع‌بندی تخصصی گروه</h2><div class="analysis-box">${narrativeHtml}</div><div class="rec-box"><strong style="color:#14532d;display:block;margin-bottom:4px">توصیه‌های اجرایی برای مدرسه / سازمان:</strong><ul style="margin:0;padding-right:18px">${recsHtml}</ul></div>${chartSvg?`<h2>نمودار مقایسه‌ای میانگین خرده‌مقیاس‌ها</h2><div class="chart-box">${chartSvg}</div>`:''}<h2>جدول آمار توصیفی خرده‌مقیاس‌ها</h2><table><thead><tr><th>خرده‌مقیاس</th><th>میانگین</th><th>انحراف معیار</th><th>میانه</th><th>بازه (کمینه–بیشینه)</th><th>درصد و نمودار</th></tr></thead><tbody>${bars||'<tr><td colspan="6" class="muted">خرده‌مقیاسی ثبت نشده است.</td></tr>'}</tbody></table><h2>فهرست افراد نیازمند توجه یا مداخله (${an.risks.length} نفر)</h2>${an.risks.length?`<table><thead><tr><th>نام آزمودنی</th><th>پاسخ‌دهنده</th><th>فرم</th><th>شاخص کلی</th><th>سطح / اولویت</th></tr></thead><tbody>${riskRows}</tbody></table>`:'<p class="muted">موردی در محدودهٔ نیازمند توجه یا مداخله ثبت نشده است.</p>'}<h2>جدول کامل نتایج شرکت‌کنندگان (${n} نفر)</h2><table><thead><tr><th>#</th><th>نام آزمودنی</th><th>سن</th><th>پاسخ‌دهنده</th><th>فرم</th><th>شاخص</th><th>وضعیت</th></tr></thead><tbody>${participantRows||'<tr><td colspan="7" class="muted">هنوز پاسخ‌نامه‌ای ثبت نشده است.</td></tr>'}</tbody></table><p class="muted">این گزارش تحلیلی سازمانی مبتنی بر ابزار غربالگری است و جایگزین تشخیص بالینی فردی نیست.</p><div class="muted" style="margin-top:12px;padding-top:8px;border-top:1px solid #d6e2e8;text-align:center;font-size:10px;">saba-aramesh.ir &nbsp;·&nbsp; info@saba-aramesh.ir &nbsp;·&nbsp; 021-44893005 · 09022770662</div></html>`;

  let browser:any;
  try{
    const runtime=await chromiumRuntime();
    const executablePath=await getSafeChromiumPath(runtime);
    if(!executablePath)throw new Error('Chromium executable not available');
    browser=await playwright.launch({executablePath,args:runtime.args,headless:true});
    const page=await browser.newPage();
    await page.setContent(html,{waitUntil:'networkidle'});
    await page.evaluate(()=>document.fonts.ready);
    return await page.pdf({format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
  }finally{
    await browser?.close();
  }
}
@Controller('api/v1/manager/assessments/groups') @UseGuards(ManagerGuard) export class AssessmentExportsController{constructor(@Inject(DataSource) private db:DataSource){}
 @Get(':groupId/export.xlsx') async excel(@Param('groupId',ParseUUIDPipe) groupId:string,@Res() res:Response){const file=await buildGroupWorkbook(await loadGroup(this.db,groupId));res.status(200).set({'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':`attachment; filename="assessment-group-${groupId}.xlsx"`,'Cache-Control':'no-store'}).send(Buffer.from(file as ArrayBuffer));}
 @Get(':groupId/export.pdf') async pdf(@Param('groupId',ParseUUIDPipe) groupId:string,@Res() res:Response){const file=await buildGroupPdf(await loadGroup(this.db,groupId));res.status(200).set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="assessment-group-${groupId}.pdf"`,'Cache-Control':'no-store'}).send(Buffer.from(file));}
}


let cachedChromiumExecPath: Promise<string> | null = null;
async function getSafeChromiumPath(runtime: any): Promise<string> {
  if (!cachedChromiumExecPath) {
    cachedChromiumExecPath = Promise.resolve()
      .then(() => runtime.executablePath())
      .then((p: string) => {
        if (!p) throw new Error('Chromium executable not available');
        return p;
      })
      .catch((e: any) => {
        cachedChromiumExecPath = null;
        throw e;
      });
  }
  return cachedChromiumExecPath;
}

export async function buildIndividualPdf(row: any, lang: 'fa' | 'en' = 'fa'): Promise<Buffer> {
  const en = lang === 'en';
  const schema = row.schema_json || {};
  const subs: any[] = schema.subscales || [];
  const scores: Record<string, any> = row.scores_json || {};
  const extras: any = scores?.extras || {};
  const radarItems: any[] = Array.isArray(extras?.domainRadar) && extras.domainRadar.length >= 3 ? extras.domainRadar : subs.slice(0, 11);
  const meta: Record<string, any> = row.respondent_meta || {};
  const total = totalFor({ slug: row.slug }, scores);
  const hp = Number(total?.hp ?? 0);
  const rawLevel = String(total?.level || '—');
  const level = en
    ? (hp >= 75 ? 'Optimal' : hp >= 55 ? 'Attention needed' : hp >= 35 ? 'Intervention needed' : 'Urgent intervention needed')
    : rawLevel;
  const levelColor = hp >= 75 ? '#23875a' : hp >= 55 ? '#bd8509' : hp >= 35 ? '#d96b3a' : '#b42318';

  const enSubNames: Record<string, string> = {
    anx: 'Anxiety', dep: 'Depression', soc: 'Social adaptation', com: 'Communication skills', ctrl: 'Self-control'
  };
  const enLevels: Record<string, string> = {
    'طبیعی': 'Typical', 'خفیف': 'Mild', 'متوسط': 'Moderate', 'شدید': 'Severe', 'ضعیف': 'Low', 'خوب': 'Good', 'عالی': 'Excellent'
  };

  const formObj = schema.forms?.find((f: any) => (f.key || f) === row.form_type);
  const ageObj = schema.ageGroups?.find((a: any) => String(a.key || a) === String(row.age_group));
  const formMapFa: Record<string, string> = {
    self: 'فرم خودارزیابی',
    parent: 'فرم والدین',
    teacher: 'فرم معلم',
    couple: 'فرم زوجین',
    partner: 'فرم زوجین',
    student: 'فرم دانش‌آموزی',
  };
  const formMapEn: Record<string, string> = {
    self: 'Self-assessment form',
    parent: 'Parent form',
    teacher: 'Teacher form',
    couple: 'Couples form',
    partner: 'Couples form',
    student: 'Student form',
  };
  const formKey = String(row.form_type || 'self');
  const ageKey = String(row.age_group || 'all');
  const formLabel = en
    ? (formObj?.label_en || formMapEn[formKey] || formKey)
    : (formObj?.label || formMapFa[formKey] || formKey);
  const ageLabel = en
    ? (ageObj?.label_en || (ageKey === '1' ? 'Age group 1 (6–9)' : ageKey === '2' ? 'Age group 2 (10–12)' : (schema.ageLabel_en || 'General')))
    : (ageObj?.label || (ageKey === '1' ? 'گروه اول | ۶–۹ سال' : ageKey === '2' ? 'گروه دوم | ۱۰–۱۲ سال' : (schema.ageLabel_fa || 'عمومی')));
  const when = row.created_at ? new Date(row.created_at) : new Date();
  const dateStr = when.toLocaleDateString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext');

  // Build SVG radar chart
  const n = Math.max(radarItems.length, 3), cx = 210, cy = 180, rad = 105;
  const pt = (i: number, sc: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * rad * sc, cy + Math.sin(a) * rad * sc];
  };
  const rings = [0.25, 0.5, 0.75, 1].map((sc) =>
    `<polygon points="${radarItems.map((_: any, i: number) => pt(i, sc).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#cbd5d1" stroke-width="1"/>`
  ).join('');
  const axes = radarItems.map((_: any, i: number) => {
    const [x, y] = pt(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#9aa9a3" stroke-width="1"/>`;
  }).join('');
  const dataPts = radarItems.map((s: any, i: number) => {
    const sc = Number(s.score ?? scores[s.key]?.score ?? scores[s.key] ?? 0);
    const mx = Number(s.max || s.maxScore) || 24;
    return { s, p: pt(i, Math.min(1, Math.max(0, sc / mx))) };
  });
  const dataPoly = `<polygon points="${dataPts.map((x) => x.p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="rgba(39,169,108,0.22)" stroke="#1B5E8A" stroke-width="2.5"/>`;
  const dots = dataPts.map(({ s, p }) =>
    `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${escapeHtml(s.color || '#1B5E8A')}" stroke="#fff" stroke-width="2"/>`
  ).join('');
  const labels = radarItems.map((s: any, i: number) => {
    const [x, y] = pt(i, 1.24);
    const rawLbl = en ? (s.name_en || enSubNames[s.key] || s.name || s.key) : (s.short || s.name || s.key);
    const lbl = String(rawLbl).length > 26 ? String(rawLbl).slice(0, 24) + '…' : String(rawLbl);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="#0D3A5C">${escapeHtml(lbl)}</text>`;
  }).join('');
  const radarSvg = `<svg viewBox="0 0 420 360" width="320" height="275" style="display:block;margin:0 auto">${rings}${axes}${dataPoly}${dots}${labels}</svg>`;

  const subCards = subs.map((s: any) => {
    const sc = Number(scores[s.key]?.score ?? scores[s.key] ?? 0);
    const mx = Number(s.max || s.maxScore) || 24;
    const pct = Math.min(100, Math.round((sc / mx) * 100));
    const interp = (s.levels || []).find((l: any) => sc <= l.max);
    const title = en ? (s.name_en || enSubNames[s.key] || s.name || s.key) : (s.name || s.key);
    const lvl = en ? (interp?.label_en || enLevels[interp?.label] || interp?.label || '—') : (interp?.label || '—');
    const txt = en ? (interp?.text_en || '') : (interp?.text || '');
    return `<div class="card" style="border-top:3px solid ${escapeHtml(s.color || '#1B5E8A')}">
      <div class="card-h"><b>${escapeHtml(title)}</b><span>${sc} / ${mx} (${pct}%) — <b style="color:${escapeHtml(s.color || '#1B5E8A')}">${escapeHtml(lvl)}</b></span></div>
      <div class="bar"><i style="width:${pct}%;background:${escapeHtml(s.color || '#1B5E8A')}"></i></div>
      ${txt ? `<p class="interp">${escapeHtml(txt)}</p>` : ''}
    </div>`;
  }).join('');

  const rawRecs: any[] = Array.isArray(row.recommendations_json) ? row.recommendations_json : [];
  const recs: any[] = JSON.parse(JSON.stringify(rawRecs));
  if (en && recs.length) {
    const toTr: { text: string; set: (v: string) => void }[] = [];
    recs.forEach((r: any, idx: number) => {
      if (typeof r === 'string' && hasPersian(r)) toTr.push({ text: r, set: (v) => { recs[idx] = v; } });
      else if (r && Array.isArray(r.items)) r.items.forEach((it: string, j: number) => { if (hasPersian(it)) toTr.push({ text: it, set: (v) => { r.items[j] = v; } }); });
    });
    if (toTr.length) {
      const doneTr = await translateBatch(toTr.map((x) => x.text), 'fa', 'en');
      toTr.forEach((x, i) => x.set(doneTr[i]));
    }
  }
  const recHtml = recs.length ? recs.map((r: any) => {
    if (typeof r === 'string') return `<p class="rec-line">• ${escapeHtml(r)}</p>`;
    const subObj = subs.find((s: any) => s.key === r.subscale);
    const subTitle = en
      ? (subObj?.name_en || enSubNames[r.subscale] || subObj?.name || r.subscale || '')
      : (subObj?.name || r.subscale || '');
    const items = (r.items || []).map((it: string) => `<li>${escapeHtml(it)}</li>`).join('');
    return `<div class="rec-box"><b style="color:${escapeHtml(r.color || '#1B5E8A')}">${escapeHtml(subTitle)}</b><ul>${items}</ul></div>`;
  }).join('') : `<p class="muted">${en ? 'Overall status is optimal. Periodic follow-up every 6 months is recommended.' : 'وضعیت کلی مطلوب است. ارزیابی دوره‌ای هر ۶ ماه توصیه می‌شود.'}</p>`;

  const font = await readFile(resolve(process.cwd(), 'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2'));
  const font64 = font.toString('base64');

  const html = `<!doctype html><html lang="${en ? 'en' : 'fa'}" dir="${en ? 'ltr' : 'rtl'}"><meta charset="utf-8"><style>
    @font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,${font64}) format('woff2');font-weight:400}
    *{box-sizing:border-box}
    body{font-family:Vazirmatn,Tahoma,sans-serif;color:#1c2e38;margin:0;padding:18px 22px;font-size:11.5px;line-height:1.7}
    header{text-align:center;border-bottom:3px solid #C8860A;padding-bottom:10px;margin-bottom:14px}
    header strong{font-size:14.5px;color:#0D3A5C;display:block}
    header small{color:#506470;font-size:10.5px}
    .top{display:flex;justify-content:space-between;align-items:center;gap:14px;background:#f4f8fb;border:1px solid #d6e3ec;border-radius:10px;padding:12px 14px;margin-bottom:12px}
    .top h1{font-size:15.5px;margin:0 0 4px;color:#0D3A5C}
    .score-box{text-align:center;padding:8px 16px;border:2px solid ${levelColor};border-radius:10px;background:#fff;min-width:130px}
    .score-box .num{font-size:22px;font-weight:700;color:#0D3A5C;line-height:1.2}
    .score-box .lvl{font-size:11.5px;font-weight:700;color:${levelColor}}
    .meta{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px}
    .meta div{background:#f9fbfc;border:1px solid #dde6ec;border-radius:8px;padding:6px 8px}
    .meta small{display:block;color:#627580;font-size:9.5px}
    .meta b{color:#0D3A5C;font-size:11px}
    h2{font-size:13px;color:#0D3A5C;margin:12px 0 6px;border-bottom:1px solid #e2eaf0;padding-bottom:3px}
    .cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .card{border:1px solid #dce6ec;border-radius:8px;padding:8px 10px;background:#fff;break-inside:avoid}
    .card-h{display:flex;justify-content:space-between;gap:8px;font-size:11px;margin-bottom:5px}
    .bar{height:7px;background:#e8eff4;border-radius:6px;overflow:hidden;margin-bottom:5px}
    .bar i{display:block;height:100%;border-radius:6px}
    .interp{margin:0;color:#4a5d68;font-size:10px;line-height:1.6}
    .rec-box{margin:6px 0;padding:7px 10px;background:#f7fafc;border:1px solid #dce6ec;border-radius:8px;break-inside:avoid}
    .rec-box ul{margin:4px 0 0;padding-inline-start:18px}
    .rec-line{margin:4px 0}
    .note{margin-top:12px;padding:8px 12px;background:#fffaf0;border:1px solid #ebd9b0;border-radius:8px;color:#684f18;font-size:10px}
    .foot{margin-top:12px;padding-top:8px;border-top:1px solid #dce6ec;text-align:center;color:#5a6e7a;font-size:10px}
    @page{size:A4;margin:10mm}
  </style>
  <header>
    <strong>${en ? 'Aramesh Badsaba Educational Psychology & Academic Services Institute' : 'مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا'}</strong>
    <small>${en ? 'Dr. Abolfazl Rahmani · Psychologist & University Lecturer · 021-44893005 · 09022770662' : 'دکتر ابوالفضل رحمانی | روان‌شناس و مدرس دانشگاه · ۰۲۱-۴۴۸۹۳۰۰۵ · ۰۹۰۲۲۷۷۰۶۶۲'}</small>
  </header>
  <div class="top">
    <div>
      <h1>${escapeHtml(en ? (row.title_en || row.title_fa) : row.title_fa)}</h1>
      <div style="color:#506470">${escapeHtml(formLabel)} · ${escapeHtml(ageLabel)} · ${escapeHtml(dateStr)}</div>
    </div>
    <div class="score-box">
      <div style="font-size:9.5px;color:#60727d">${escapeHtml(en ? 'Overall Result' : (total?.label_fa || 'نتیجه کلی'))}</div>
      <div class="num">${escapeHtml(total?.displayValue ?? (total?.hp != null ? `${total.hp}/100` : '—'))}</div>
      <div class="lvl">${escapeHtml(level)}</div>
    </div>
  </div>
  ${extras?.crisisAlert ? `<div style="background:#fdeaea;border:2px solid #b42318;border-radius:8px;padding:8px 12px;margin-bottom:10px;color:#7a0000;font-weight:700">${escapeHtml(extras.crisisAlert)}</div>` : ''}
  ${extras?.specialAlert ? `<div style="background:#eaf0f6;border-right:4px solid #1A2D4F;border-radius:8px;padding:8px 12px;margin-bottom:10px;color:#1A2D4F">${escapeHtml(extras.specialAlert)}</div>` : ''}
  <div class="meta">
    <div><small>${en ? 'Child name' : 'نام آزمودنی'}</small><b>${escapeHtml(meta.child_name || meta.name || '—')}</b></div>
    <div><small>${en ? 'Age' : 'سن'}</small><b>${escapeHtml(meta.age || '—')}</b></div>
    <div><small>${en ? 'Gender' : 'جنسیت'}</small><b>${escapeHtml(meta.gender || '—')}</b></div>
    <div><small>${en ? 'Grade' : 'پایه'}</small><b>${escapeHtml(meta.grade || '—')}</b></div>
    <div><small>${en ? 'Respondent' : 'پاسخ‌دهنده'}</small><b>${escapeHtml(meta.respondent_name || meta.respondentName || '—')}</b></div>
  </div>
  <h2>${en ? 'Subscale Radar Overview' : 'نمودار رادار خرده‌مقیاس‌ها'}</h2>
  ${radarSvg}
  <h2>${en ? 'Subscale Breakdown' : 'تفسیر خرده‌مقیاس‌ها'}</h2>
  <div class="cards">${subCards}</div>
  <h2>${en ? 'Intervention Recommendations' : 'توصیه‌های مداخلاتی'}</h2>
  ${recHtml}
  <div class="note"><b>${en ? 'Important note:' : 'یادآوری مهم:'}</b> ${en ? 'This is a screening tool only and is not a substitute for professional psychological diagnosis.' : 'این ابزار صرفاً غربالگری است و جایگزین ارزیابی و تشخیص تخصصی روان‌شناس نیست.'}</div>
  <div class="foot">saba-aramesh.ir &nbsp;·&nbsp; info@saba-aramesh.ir &nbsp;·&nbsp; 021-44893005 &nbsp;·&nbsp; 09022770662</div>
  </html>`;

  let browser: any;
  try {
    const runtime = await chromiumRuntime();
    const executablePath = await getSafeChromiumPath(runtime);
    if (!executablePath) throw new Error('Chromium executable not available');
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        browser = await playwright.launch({ executablePath, args: runtime.args, headless: true });
        break;
      } catch (err: any) {
        const msg = String(err?.message || err);
        if ((err?.code === 'ETXTBSY' || msg.includes('ETXTBSY')) && attempt < 3) {
          await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
          continue;
        }
        throw err;
      }
    }
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    return Buffer.from(await page.pdf({ format: 'A4', printBackground: true, margin: { top: '8mm', bottom: '8mm', left: '8mm', right: '8mm' } }));
  } finally {
    await browser?.close();
  }
}
