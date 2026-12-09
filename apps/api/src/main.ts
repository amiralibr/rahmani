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
  app.use(securityHeaders);
  app.use('/api/v1/reception/sessions/finance/statement',json({limit:'24kb'}));
  app.use('/api/v1/journal/submissions',json({limit:'64kb'}));
  app.use('/api/v1/specialists/applications',rateLimit({windowMs:60*60*1000,limit:5,standardHeaders:'draft-7',legacyHeaders:false}));
  app.useBodyParser('json',{limit:'4kb'});
  app.use(['/api/v1/client/register','/api/v1/client/login','/api/v1/client/recovery','/api/v1/client/otp/request','/api/v1/client/login/otp','/api/v1/client/recovery/otp'],rateLimit({windowMs:15*60*1000,limit:12,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use('/api/v1/holds',rateLimit({windowMs:60*1000,limit:5,skip:req=>req.method!=='POST',standardHeaders:'draft-7',legacyHeaders:false}));
  app.use(['/api/v1/contact-requests','/api/v1/journal/submissions','/api/v1/feedback','/api/v1/reception/cash','/api/v1/clinical'],rateLimit({windowMs:15*60*1000,limit:15,standardHeaders:'draft-7',legacyHeaders:false}));
  app.use('/api/v1/staff/login',rateLimit({windowMs:15*60*1000,limit:10,legacyHeaders:false,standardHeaders:'draft-7'}));
  app.use('/api/v1/reception',rateLimit({windowMs:15*60*1000,limit:12,skipSuccessfulRequests:true,legacyHeaders:false,standardHeaders:'draft-7'}));
  app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,validationError:{target:false,value:false}}));
  const webRoot=resolve(process.env.WEB_ROOT||'../web/out');
  const notFoundPage=join(webRoot,'404.html');
  const notFoundHtml=existsSync(notFoundPage)?readFileSync(notFoundPage):null;
  const sendNotFound=(res:any)=>notFoundHtml?res.status(404).type('html').send(notFoundHtml):res.status(404).end();
  app.useStaticAssets(webRoot,{index:'index.html'});
  // The web app is a static export (trailingSlash), so a page is a directory
  // with index.html and an unknown URL is answered by 404.html — not by
  // Express' JSON "Cannot GET /x". API routes keep their own JSON 404.
  if(notFoundHtml)app.use((req:any,res:any,next:any)=>{
    if(req.method!=='GET'&&req.method!=='HEAD')return next();
    if(req.path.startsWith('/api/'))return next();
    sendNotFound(res);
  });
  await app.get(AppModule).initAudit();
  await app.listen(Number(process.env.PORT||8080),'0.0.0.0');
}
void main();
