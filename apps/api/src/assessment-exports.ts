import {hasPersian,translateBatch,translateText} from './auto-translate';
import {Controller,Get,Inject,NotFoundException,Param,ParseUUIDPipe,Res,UseGuards} from '@nestjs/common';import {DataSource} from 'typeorm';import type {Response} from 'express';import ExcelJS from 'exceljs';import {chromiumRuntime} from './chromium-loader';import {chromium as playwright} from 'playwright-core';import {readFile} from 'node:fs/promises';import {resolve} from 'node:path';import {ManagerGuard} from './panels';
type GroupBundle={group:any;test:any;rows:any[]};
async function loadGroup(db:DataSource,id:string):Promise<GroupBundle>{const [g]=await db.query('SELECT g.*,t.slug,t.title_fa,t.title_en,t.schema_json FROM psych_test_groups g JOIN psych_tests t ON t.id=g.test_id WHERE g.id=$1',[id]);if(!g)throw new NotFoundException('Assessment group not found');const rows=await db.query('SELECT id,form_type,age_group,respondent_meta,scores_json,recommendations_json,created_at FROM psych_test_submissions WHERE group_id=$1 ORDER BY created_at,id',[id]);return {group:g,test:g,rows};}
function subScoreVal(scores:any,key:string):number{const v=scores?.[key];if(typeof v==='object'&&v!==null&&v.score!==undefined)return Number(v.score)||0;return Number(v)||0;}
function subMaxVal(s:any,scores:any):number{const v=scores?.[s.key];if(typeof v==='object'&&v!==null&&v.max)return Number(v.max);return Number(s?.max||s?.maxScore)||24;}
function totalFor(test:any,scores:any){if(scores?.total?.hp!==undefined)return scores.total;if(scores?.total?.displayValue)return {tc:null,hp:null,level:String(scores.total.level||scores.total.displayValue)};const z=scores||{};if(test.slug==='child-emotional-behavioral-assessment'){const tc=subScoreVal(z,'anx')+subScoreVal(z,'dep')+(24-subScoreVal(z,'soc'))+(24-subScoreVal(z,'com'))+(24-subScoreVal(z,'ctrl')),hp=100-Math.round(tc/120*100);return {tc,hp,level:hp>=75?'وضعیت مطلوب':hp>=55?'نیاز به توجه':hp>=35?'نیاز به مداخله':'نیاز به مداخله فوری'}}const subs=test?.schema_json?.subscales||[];if(subs.length){let sumPct=0,cnt=0;for(const s of subs){const sc=subScoreVal(z,s.key);const mx=subMaxVal(s,z);if(mx>0){sumPct+=Math.min(100,Math.max(0,(sc/mx)*100));cnt++;}}if(cnt>0){const avgPct=Math.round(sumPct/cnt);return {tc:null,hp:avgPct,level:avgPct>=75?'مطلوب':avgPct>=55?'متوسط / قابل توجه':'نیاز به بررسی و مداخله'};}}return {tc:null,hp:null,level:'—'};}
function textCell(v:any){const s=v==null?'':String(v);return /^[=+\-@]/.test(s)?`'${s}`:s;}
export async function buildGroupWorkbook(bundle:GroupBundle){const {group,test,rows}=bundle,schema=test.schema_json,subs=schema.subscales||[],wb=new ExcelJS.Workbook();wb.creator='Aramesh Badsaba';wb.created=new Date();const detail=wb.addWorksheet('Participants');const base=['Name','Age','Gender','Grade','Respondent','Form','Age group','Submitted at'];const scaleHeaders=subs.map((s:any)=>`${s.name||s.key} (${s.key})`);detail.addRow([...base,...scaleHeaders,'Overall health (0-100)','Overall level']);detail.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};detail.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF24533D'}};for(const row of rows){const meta=row.respondent_meta||{},scores=row.scores_json||{},total=totalFor(test,scores);detail.addRow([textCell(meta.child_name||meta.name||meta.participant_name),textCell(meta.age),textCell(meta.gender),textCell(meta.grade),textCell(meta.respondent_name||meta.respondentName),textCell(row.form_type),textCell(row.age_group),new Date(row.created_at),...subs.map((s:any)=>Number(scores[s.key]?.score??scores[s.key]??0)),total.hp,textCell(total.level)]);}detail.views=[{state:'frozen',ySplit:1}];detail.autoFilter={from:{row:1,column:1},to:{row:1,column:detail.columnCount}};detail.columns.forEach((c:any)=>{c.width=Math.min(32,Math.max(14,String(c.header||'').length+3));});detail.getColumn(8).numFmt='yyyy-mm-dd hh:mm';
 const stats=wb.addWorksheet('Group summary');stats.addRow(['Group summary',textCell(group.title)]);stats.addRow(['Participants',rows.length]);stats.addRow(['Metric','Mean','Minimum','Maximum']);const overall=rows.map(r=>totalFor(test,r.scores_json).hp).filter((x:any)=>Number.isFinite(x));stats.addRow(['Overall health (0-100)',overall.length?overall.reduce((a:number,b:number)=>a+b,0)/overall.length:null,overall.length?Math.min(...overall):null,overall.length?Math.max(...overall):null]);stats.addRow(['Subscale','Mean','Minimum','Maximum']);for(const s of subs){const vals=rows.map(r=>Number(r.scores_json?.[s.key]?.score??r.scores_json?.[s.key])).filter(Number.isFinite);stats.addRow([textCell(s.name||s.key),vals.length?vals.reduce((a:number,b:number)=>a+b,0)/vals.length:null,vals.length?Math.min(...vals):null,vals.length?Math.max(...vals):null]);}stats.addRow([]);stats.addRow(['Subscale level frequency','Level','Count']);for(const s of subs){const freq=new Map<string,number>();for(const r of rows){const score=Number(r.scores_json?.[s.key]?.score??r.scores_json?.[s.key]);const level=(s.levels||[]).find((l:any)=>score<=l.max)?.label||'—';freq.set(level,(freq.get(level)||0)+1);}for(const [label,n] of freq)stats.addRow([textCell(s.name||s.key),textCell(label),n]);}stats.addRow([]);stats.addRow(['Needs attention / intervention',rows.filter(r=>{const hp=totalFor(test,r.scores_json).hp;return hp!==null&&hp<75}).length]);stats.columns.forEach((c:any)=>c.width=26);stats.getRow(1).font={bold:true,size:14};return wb.xlsx.writeBuffer();}
function escapeHtml(v:any){return String(v??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}
export async function buildGroupPdf(bundle:GroupBundle){
  const {group,test,rows}=bundle;
  const subs:any[]=test.schema_json?.subscales||[];
  const overall=rows.map(r=>totalFor(test,r.scores_json).hp).filter((x:any)=>typeof x==='number'&&Number.isFinite(x));
  const avg=overall.length?overall.reduce((a:number,b:number)=>a+b,0)/overall.length:null;
  const barRows=subs.map((s:any)=>{
    const vals=rows.map(r=>{const v=r.scores_json?.[s.key];if(typeof v==='object'&&v!==null&&v.score!==undefined)return Number(v.score);return Number(v);}).filter(Number.isFinite);
    const mean=vals.length?vals.reduce((a:number,b:number)=>a+b,0)/vals.length:null;
    const maxVal=Number(s.max||s.maxScore)||24;
    const pct=mean===null?0:Math.min(100,Math.max(0,Math.round((mean/Math.max(1,maxVal))*100)));
    return {key:s.key,label:s.name||s.key,color:s.color||'#1B5E8A',mean,max:maxVal,pct,min:vals.length?Math.min(...vals):null,maxSeen:vals.length?Math.max(...vals):null};
  });
  const chartSvgBars=barRows.slice(0,12).map((x:any,idx:number)=>{
    const y=14+idx*26;
    const w=Math.max(2,Math.round((x.pct/100)*280));
    return `<g transform="translate(0,${y})"><text x="492" y="14" text-anchor="end" font-size="11" fill="#0D3A5C">${escapeHtml(String(x.label).slice(0,26))}</text><rect x="65" y="3" width="280" height="14" rx="5" fill="#e8eff5"/><rect x="65" y="3" width="${w}" height="14" rx="5" fill="${escapeHtml(x.color)}"/><text x="58" y="14" text-anchor="end" font-size="10.5" font-weight="700" fill="#234157">${x.pct}%</text></g>`;
  }).join('');
  const chartSvg=barRows.length?`<svg viewBox="0 0 500 ${Math.max(80,barRows.slice(0,12).length*26+18)}" style="width:100%;max-width:620px;display:block;margin:8px auto 14px">${chartSvgBars}</svg>`:'';
  const risks=rows.map(r=>({r,total:totalFor(test,r.scores_json)})).filter((x:any)=>typeof x.total.hp==='number'&&x.total.hp<75);
  const font=await readFile(resolve(process.cwd(),'node_modules/@fontsource/vazirmatn/files/vazirmatn-arabic-400-normal.woff2'));
  const font64=font.toString('base64');
  const bars=barRows.map((x:any)=>`<tr><td>${escapeHtml(x.label)}</td><td>${x.mean===null?'—':x.mean.toFixed(1)} / ${x.max}</td><td>${x.pct}%</td><td>${x.min??'—'}</td><td>${x.maxSeen??'—'}</td><td><div class="bar"><i style="width:${x.pct}%;background:${escapeHtml(x.color)}"></i></div></td></tr>`).join('');
  const participantRows=rows.slice(0,80).map((r:any,idx:number)=>{
    const tot=totalFor(test,r.scores_json);
    const m=r.respondent_meta||{};
    return `<tr><td>${idx+1}</td><td>${escapeHtml(m.child_name||m.name||m.participant_name||'—')}</td><td>${escapeHtml(m.age||'—')}</td><td>${escapeHtml(m.respondent_name||m.respondentName||'—')}</td><td>${escapeHtml(r.form_type||'—')}</td><td>${tot.hp!==null&&tot.hp!==undefined?tot.hp+'%':'—'}</td><td>${escapeHtml(tot.level||'—')}</td></tr>`;
  }).join('');
  const riskRows=risks.map(({r,total})=>`<tr><td>${escapeHtml(r.respondent_meta?.child_name||r.respondent_meta?.name||'—')}</td><td>${escapeHtml(r.respondent_meta?.respondent_name||'—')}</td><td>${escapeHtml(r.form_type)}</td><td>${total.hp!==null&&total.hp!==undefined?total.hp+'%':'—'}</td><td>${escapeHtml(total.level)}</td></tr>`).join('');
  const html=`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>@font-face{font-family:Vazirmatn;src:url(data:font/woff2;base64,${font64}) format('woff2');font-weight:400}*{box-sizing:border-box}body{font-family:Vazirmatn,sans-serif;color:#1c2e38;margin:0;padding:22px;font-size:11.5px;line-height:1.65}header{text-align:center;border-bottom:3px solid #C8860A;padding-bottom:12px}header strong{font-size:15px;color:#0D3A5C;display:block}h1{font-size:18px;margin:14px 0 4px;color:#0D3A5C}h2{font-size:14px;margin:18px 0 8px;color:#0D3A5C;border-bottom:1px solid #dce6ed;padding-bottom:3px}.meta{display:flex;flex-wrap:wrap;gap:16px;background:#f4f8fb;border:1px solid #d6e4ee;border-radius:8px;padding:10px 14px;margin:12px 0}.meta b{color:#0D3A5C}table{width:100%;border-collapse:collapse;margin:8px 0 14px}th,td{border:1px solid #d6e2e8;padding:6px 8px;text-align:right;font-size:11px}th{background:#eaf2f7;color:#0D3A5C}.bar{height:10px;background:#e6edf2;border-radius:6px;overflow:hidden}.bar i{height:100%;display:block;border-radius:6px}.chart-box{background:#fafcfd;border:1px solid #dce6ed;border-radius:10px;padding:10px;margin:10px 0 14px}.muted{color:#5a6e7a}@page{size:A4;margin:12mm}</style><header><strong>مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا | دکتر ابوالفضل رحمانی</strong><div class="muted">گزارش تحلیلی و سازمانی گروه آزمون روان‌شناختی</div></header><h1>${escapeHtml(test.title_fa)} — ${escapeHtml(group.title)}</h1><div class="muted">تاریخ صدور گزارش: ${new Date().toLocaleDateString('fa-IR')} · کد گروه: ${escapeHtml(group.access_code||'—')}</div><div class="meta"><span>تعداد شرکت‌کنندگان: <b>${rows.length}</b></span><span>میانگین شاخص گروه: <b>${avg===null?'—':avg.toFixed(1)+'%'}</b></span><span>نیازمند توجه/مداخله: <b>${risks.length}</b></span></div>${chartSvg?`<h2>نمودار مقایسه‌ای میانگین خرده‌مقیاس‌ها</h2><div class="chart-box">${chartSvg}</div>`:''}<h2>جدول آمار توصیفی خرده‌مقیاس‌ها</h2><table><thead><tr><th>خرده‌مقیاس</th><th>میانگین</th><th>درصد</th><th>کمینه</th><th>بیشینه</th><th>نوار شاخص</th></tr></thead><tbody>${bars}</tbody></table><h2>جدول نتایج شرکت‌کنندگان (${rows.length})</h2><table><thead><tr><th>#</th><th>نام آزمودنی</th><th>سن</th><th>پاسخ‌دهنده</th><th>فرم</th><th>شاخص</th><th>وضعیت</th></tr></thead><tbody>${participantRows||'<tr><td colspan="7" class="muted">هنوز پاسخ‌نامه‌ای ثبت نشده است.</td></tr>'}</tbody></table><h2>افراد نیازمند توجه یا مداخله (${risks.length})</h2>${risks.length?`<table><thead><tr><th>نام آزمودنی</th><th>پاسخ‌دهنده</th><th>فرم</th><th>شاخص</th><th>سطح</th></tr></thead><tbody>${riskRows}</tbody></table>`:'<p class="muted">موردی برای این فهرست وجود ندارد.</p>'}<p class="muted">این گزارش سازمانی مبتنی بر ابزار غربالگری و ارزیابی است و جایگزین تشخیص بالینی تخصصی نیست.</p><div class="muted" style="margin-top:14px;padding-top:8px;border-top:1px solid #d6e2e8;text-align:center;font-size:10.5px;">saba-aramesh.ir &nbsp;·&nbsp; info@saba-aramesh.ir &nbsp;·&nbsp; 021-44893005 · 09022770662</div></html>`;let browser:any;try{const runtime=await chromiumRuntime();const executablePath=await runtime.executablePath();if(!executablePath)throw new Error('Chromium executable not available');browser=await playwright.launch({executablePath,args:runtime.args,headless:true});const page=await browser.newPage();await page.setContent(html,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);return await page.pdf({format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});}finally{await browser?.close();}}
@Controller('api/v1/manager/assessments/groups') @UseGuards(ManagerGuard) export class AssessmentExportsController{constructor(@Inject(DataSource) private db:DataSource){}
 @Get(':groupId/export.xlsx') async excel(@Param('groupId',ParseUUIDPipe) groupId:string,@Res() res:Response){const file=await buildGroupWorkbook(await loadGroup(this.db,groupId));res.status(200).set({'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':`attachment; filename="assessment-group-${groupId}.xlsx"`,'Cache-Control':'no-store'}).send(Buffer.from(file as ArrayBuffer));}
 @Get(':groupId/export.pdf') async pdf(@Param('groupId',ParseUUIDPipe) groupId:string,@Res() res:Response){const file=await buildGroupPdf(await loadGroup(this.db,groupId));res.status(200).set({'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="assessment-group-${groupId}.pdf"`,'Cache-Control':'no-store'}).send(Buffer.from(file));}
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
  const formLabel = en
    ? (formObj?.label_en || (row.form_type === 'teacher' ? 'Teacher form' : 'Parent form'))
    : (formObj?.label || (row.form_type === 'teacher' ? 'فرم معلم' : 'فرم والدین'));
  const ageLabel = en
    ? (ageObj?.label_en || (String(row.age_group) === '2' ? 'Age group 2 (10–12)' : 'Age group 1 (6–9)'))
    : (ageObj?.label || (String(row.age_group) === '2' ? 'گروه دوم | ۱۰–۱۲ سال' : 'گروه اول | ۶–۹ سال'));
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
    const lbl = en ? (s.name_en || enSubNames[s.key] || s.name || s.key) : (s.name || s.key);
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
    const executablePath = await runtime.executablePath();
    if (!executablePath) throw new Error('Chromium executable not available');
    browser = await playwright.launch({ executablePath, args: runtime.args, headless: true });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    return Buffer.from(await page.pdf({ format: 'A4', printBackground: true, margin: { top: '8mm', bottom: '8mm', left: '8mm', right: '8mm' } }));
  } finally {
    await browser?.close();
  }
}
