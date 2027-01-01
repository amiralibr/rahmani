import 'reflect-metadata';
import { Inject, MiddlewareConsumer, Module, NestModule, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import {json} from 'express';
import { rateLimit } from 'express-rate-limit';
import {existsSync,readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import { ContactModule } from './contact';
import { securityHeaders } from './security';
import { AuditTrailMiddleware } from './audit-log';
@Module({imports:[ContactModule]}) class AppModule implements NestModule{
  constructor(@Inject(AuditTrailMiddleware) private readonly audit: AuditTrailMiddleware) {}
  configure(consumer:MiddlewareConsumer){consumer.apply(AuditTrailMiddleware).forRoutes('*')}
  /** The trail must exist before the first staff write, otherwise that write cannot be audited. */
  async initAudit(){await this.audit.ensureTable()}
}
async function main(){
  const app=await NestFactory.create<NestExpressApplication>(AppModule,{logger:['error','warn']});
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.set('trust proxy',1);
  app.use(securityHeaders);
  // Defense-in-depth CSRF guard for cookie-authenticated browser mutations (Fetch Metadata + Origin)
  app.use((req:any,res:any,next:any)=>{
    if(['GET','HEAD','OPTIONS'].includes(req.method))return next();
    if(!req.path.startsWith('/api/v1/'))return next();
    const fetchSite=String(req.headers['sec-fetch-site']||'').toLowerCase();
    if(fetchSite==='cross-site')return res.status(403).json({message:'Cross-site request rejected'});
    const origin=req.headers.origin;
    if(typeof origin==='string'&&origin){
      const allowed=new Set<string>();
      const pub=(process.env.PUBLIC_ORIGIN||'').replace(/\/+$/,'');
      if(pub)allowed.add(pub);
      const host=req.headers.host;
      if(host){allowed.add('https://'+host);allowed.add('http://'+host);}
      if(allowed.size&&!allowed.has(origin.replace(/\/+$/,'')))return res.status(403).json({message:'Origin not allowed'});
    }
    return next();
  });
  app.use('/api/v1/reception/sessions/finance/statement',json({limit:'24kb'}));
  app.use('/api/v1/journal/submissions',json({limit:'64kb'}));
  app.use('/api/v1/manager/cms',json({limit:'512kb'}));
  app.use('/api/v1/manager/featured-articles',json({limit:'4mb'}));
  app.use('/api/v1/manager/assessments/tests',json({limit:'6mb'}));
  app.use('/api/v1/manager/assessments/tests/import',json({limit:'6mb'}));
 app.use('/api/v1/manager/assessments/tests/parse-html',json({limit:'6mb'}));
  app.use('/api/v1/assessments',json({limit:'64kb'}));
  app.use('/api/v1/clinical/records',json({limit:'64kb'}));
  app.use('/api/v1/staff/academy',json({limit:'64kb'}));
  app.use('/api/v1/client/academy',json({limit:'64kb'}));
  app.use('/api/v1/manager/academy',json({limit:'64kb'}));
  app.use('/api/v1/academy-hub',json({limit:'64kb'}));
  app.use('/api/v1/manager/academy-hub',json({limit:'256kb'}));
  app.use('/api/v1/support/threads',json({limit:'32kb'}));
  app.use('/api/v1/staff/support/threads',json({limit:'32kb'}));
  app.use('/api/v1/feedback',json({limit:'16kb'}));
  app.use('/api/v1/reception',json({limit:'32kb'}));
  app.use('/api/v1/branches',json({limit:'16kb'}));
  app.use('/api/v1/manager/specialist-applications',json({limit:'32kb'}));
  app.use('/api/v1/specialist/profile',json({limit:'32kb'}));
  app.use('/api/v1/specialist/assessments',json({limit:'32kb'}));
  app.use('/api/v1/clinical-assessments',json({limit:'32kb'}));
  app.use('/api/v1/crm',json({limit:'16kb'}));
  app.use('/api/v1/meeting-sessions',json({limit:'8kb'}));
  app.use('/api/v1/webinars',json({limit:'64kb'}));
  app.use('/api/v1/manager/webinars/official-stamp-json',json({limit:'6mb'}));
  app.use('/api/v1/manager/webinars',json({limit:'64kb'}));
  app.use('/api/v1/social/webhook',json({limit:'12mb'}));
  app.use('/api/v1/manager/social-sync',json({limit:'64kb'}));
  app.use('/api/v1/academic-tracking',json({limit:'64kb'}));
  app.use('/api/v1/specialist/academic-tracking',json({limit:'64kb'}));
  app.use('/api/v1/manager/academic-tracking',json({limit:'64kb'}));
  app.use('/api/v1/ai',json({limit:'32kb'}));
  app.use('/api/v1/ai',rateLimit({windowMs:15*60*1000,limit:45,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use('/api/v1/specialists/applications',rateLimit({windowMs:60*60*1000,limit:5,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use(['/api/v1/academic-tracking/register','/api/v1/academic-tracking/login'],rateLimit({windowMs:15*60*1000,limit:25,standardHeaders:'draft-7',legacyHeaders:false}));
  app.useBodyParser('json',{limit:'4kb'});
  app.use(['/api/v1/client/register','/api/v1/client/register/otp','/api/v1/client/email/otp','/api/v1/client/email/verify','/api/v1/client/email/login/request','/api/v1/client/email/login/verify','/api/v1/client/email/recovery/request','/api/v1/client/email/recovery/reset','/api/v1/client/login','/api/v1/client/recovery','/api/v1/client/otp/request','/api/v1/client/login/otp','/api/v1/client/recovery/otp'],rateLimit({windowMs:15*60*1000,limit:25,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use('/api/v1/holds',rateLimit({windowMs:60*1000,limit:5,skip:req=>req.method!=='POST',standardHeaders:'draft-7',legacyHeaders:false}));
  app.use(['/api/v1/contact-requests','/api/v1/journal/submissions','/api/v1/feedback','/api/v1/reception/cash','/api/v1/clinical'],rateLimit({windowMs:15*60*1000,limit:15,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use('/api/v1/staff/login',rateLimit({windowMs:15*60*1000,limit:10,legacyHeaders:false,standardHeaders:'draft-7'}));
  app.use('/api/v1/reception',rateLimit({windowMs:15*60*1000,limit:12,skipSuccessfulRequests:true,legacyHeaders:false,standardHeaders:'draft-7'}));
  app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,validationError:{target:false,value:false}}));
  const webRoot=resolve(process.env.WEB_ROOT||'../web/out');
  const notFoundPage=join(webRoot,'404.html');
  const notFoundHtml=existsSync(notFoundPage)?readFileSync(notFoundPage):null;
  const sendNotFound=(res:any)=>notFoundHtml?res.status(404).type('html').send(notFoundHtml):res.status(404).end();
  const db:any=app.get('RAHMANI_DATA_SOURCE');
  const cmsKindBySection:Record<string,string>={services:'service',journal:'article',academy:'course'};
  app.use(async(req:any,res:any,next:any)=>{if(req.path!==`/api/v1/health`)return next();if(req.method!==`GET`){if(req.method!==`HEAD`)return next();}try{if(db)await db.query(`SELECT 1`);res.setHeader(`Cache-Control`,`no-store`);return req.method===`HEAD`?res.status(200).end():res.status(200).json({ok:true,db:`ok`});}catch{return res.status(503).json({ok:false,db:`error`});}});
  let smCache={at:0,xml:''};
  app.use(async(req:any,res:any,next:any)=>{
    if((req.method!=='GET'&&req.method!=='HEAD')||req.path!=='/sitemap.xml')return next();
    const origin=(process.env.PUBLIC_ORIGIN||'https://www.saba-aramesh.ir').replace(/\/+$/,'');
    if(smCache.xml&&Date.now()-smCache.at<60_000){
      res.setHeader('Content-Type','application/xml; charset=utf-8');
      res.setHeader('Cache-Control','public, max-age=300');
      return req.method==='HEAD'?res.status(200).end():res.status(200).send(smCache.xml);
    }
    try{
      const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      const staticPaths=['/','/about/','/services/','/specialists/','/branches/','/academy/','/academy/verify/','/assessments/','/academic-tracking/','/webinars/','/journal/','/faq/','/contact/','/profile/','/privacy/','/terms/','/search/'];
      const entries:{fa:string;en:string;lastmod?:string}[]=staticPaths.map(p=>({fa:p,en:'/en'+(p==='/'?'/':p)}));
      const seen=new Set(staticPaths);
      if(db){
        const rows=await db.query("SELECT kind,slug,updated_at FROM cms_entries WHERE status='published' ORDER BY kind,slug");
        const secMap:Record<string,string>={service:'services',article:'journal',course:'academy'};
        for(const r of rows){
          const sec=secMap[r.kind];
          if(!sec||!r.slug)continue;
          const fa=`/${sec}/${encodeURIComponent(r.slug)}/`;
          if(seen.has(fa))continue;
          seen.add(fa);
          entries.push({fa,en:`/en${fa}`,lastmod:r.updated_at?new Date(r.updated_at).toISOString():undefined});
        }
      }
      const urls:string[]=[];
      for(const e of entries){
        for(const loc of [e.fa,e.en]){
          const lm=e.lastmod?`<lastmod>${esc(e.lastmod)}</lastmod>`:'';
          urls.push(`<url><loc>${esc(origin+loc)}</loc>${lm}<xhtml:link rel="alternate" hreflang="fa" href="${esc(origin+e.fa)}"/><xhtml:link rel="alternate" hreflang="en" href="${esc(origin+e.en)}"/></url>`);
        }
      }
      const xml=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
      smCache={at:Date.now(),xml};
      res.setHeader('Content-Type','application/xml; charset=utf-8');
      res.setHeader('Cache-Control','public, max-age=300');
      return req.method==='HEAD'?res.status(200).end():res.status(200).send(xml);
    }catch{return next();}
  });
  app.useStaticAssets(webRoot,{index:'index.html'});
  app.use(async(req:any,res:any,next:any)=>{
    if(req.method!=='GET'&&req.method!=='HEAD')return next();
    if(req.path.startsWith('/api/'))return next();
    const m=req.path.match(/^(\/en)?\/(services|journal|academy)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/);
    if(m&&db){
      const [,enPrefix='',section,slug]=m;
      const kind=cmsKindBySection[section];
      try{
        const rows=await db.query(`SELECT 1 FROM cms_entries WHERE kind=$1 AND slug=$2 AND status='published' LIMIT 1`,[kind,slug]);
        if(Array.isArray(rows)&&rows.length)return res.redirect(302,`${enPrefix}/${section}/?slug=${encodeURIComponent(slug)}`);
      }catch{}
    }
    if(notFoundHtml)return sendNotFound(res);
    return next();
  });
  await app.get(AppModule).initAudit();
  await app.listen(Number(process.env.PORT||8080),'0.0.0.0');
}
void main();
