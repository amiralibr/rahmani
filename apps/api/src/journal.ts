import {fireEmail,ADMIN_EMAIL,PUB_ORIGIN} from './notifications';
import {BadRequestException,ConflictException,Body,Controller,Delete,Get,Header,Inject,NotFoundException,Param,ParseUUIDPipe,Patch,Post,Query,Req,UseGuards} from '@nestjs/common';
import {assertAuditable} from './audit-log';
import {IsIn,IsEmail,Length,Matches} from 'class-validator';
import {randomUUID} from 'node:crypto';
import {DataSource,MigrationInterface,QueryRunner} from 'typeorm';
import {ManagerGuard} from './panels';
export class Journal1795046400029 implements MigrationInterface {
 async up(q:QueryRunner){await q.query(`CREATE TABLE journal_submissions(id uuid PRIMARY KEY,title text NOT NULL CHECK(char_length(title) BETWEEN 3 AND 200),author text NOT NULL CHECK(char_length(author) BETWEEN 2 AND 80),email text NOT NULL CHECK(email ~* '^[^@\\s]{1,64}@[^@\\s]{1,255}\\.[^@\\s]{2,}$'),abstract text NOT NULL CHECK(char_length(abstract) BETWEEN 10 AND 500),body text NOT NULL CHECK(char_length(body) BETWEEN 100 AND 20000),locale text NOT NULL CHECK(locale IN ('fa','en')),status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected')),submitted_at timestamptz NOT NULL DEFAULT now(),decided_by uuid REFERENCES staff_accounts(id),decided_at timestamptz)`);await q.query('CREATE INDEX journal_status ON journal_submissions(status,submitted_at)')}
 async down(q:QueryRunner){await q.query('DROP TABLE journal_submissions')}
}
class Submission { @Length(3,200) @Matches(/\S/) title!:string; @Length(2,80) @Matches(/\S/) author!:string; @IsEmail() email!:string; @Length(10,500) @Matches(/\S/) abstract!:string; @Length(100,20000) @Matches(/\S/) body!:string; @IsIn(['fa','en']) locale!:'fa'|'en' }
class Decision { @IsIn(['accepted','rejected']) status!:'accepted'|'rejected' }
@Controller('api/v1/journal') export class JournalController{constructor(@Inject(DataSource) private db:DataSource){}
 // Public submission; always accepted as 'pending'. No status is disclosed.
 @Post('submissions') async submit(@Body() b:Submission){
  const email=b.email.trim().toLowerCase(), title=b.title.trim(), author=b.author.trim(), en=b.locale==='en';
  await this.db.query('INSERT INTO journal_submissions(id,title,author,email,abstract,body,locale) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',[randomUUID(),title,author,email,b.abstract.trim(),b.body.trim(),b.locale]);
  fireEmail(email,'journal_submitted',{
   locale:en?'en':'fa',
   subject:en?'Article submission received — Aramesh Badsaba Journal':'دریافت مقاله برای مجله — مؤسسه آرامش بادصبا',
   title:en?'Your article has been submitted':'مقاله شما با موفقیت دریافت شد',
   intro:en?`Dear ${author}, thank you for submitting your article. It is now pending editorial review.`:`${author} گرامی، با سپاس از ارسال مقاله شما؛ متن شما در صف داوری و بررسی سردبیر قرار گرفت و نتیجه از طریق ایمیل اطلاع‌رسانی خواهد شد.`,
   rows:en?[['Title',title],['Author',author]]:[['عنوان مقاله',title],['نویسنده',author]]
  });
  fireEmail(ADMIN_EMAIL(),'journal_submitted_admin',{
   subject:`ارسال مقاله جدید به مجله (${author})`,
   title:'مقاله جدید در انتظار بررسی سردبیر',
   intro:b.abstract.trim(),
   rows:[['عنوان',title],['نویسنده',author],['ایمیل نویسنده',email]],
   ctaUrl:PUB_ORIGIN()+'/reception/',
   ctaLabel:'بررسی مقاله در پنل مدیریت'
  });
  return {ok:true};
 }
 // Public reading room: accepted pieces only; email and decisions are never exposed.
 @Get('published') @Header('Cache-Control','public, max-age=60') published(@Query('locale') locale?:string){if(locale&&!['fa','en'].includes(locale))throw new BadRequestException();return this.db.query(`SELECT id,title,author,abstract,body,locale,decided_at AS published_at FROM journal_submissions WHERE status='accepted' ${locale?'AND locale=$1':''} ORDER BY decided_at DESC LIMIT 20`,locale?[locale]:[])}
 // Editorial review; manager role only.
 @Get('submissions') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') list(@Query('status') status='pending',@Query('page') page='0'){if(!['pending','accepted','rejected'].includes(status)||!/^\d{1,6}$/.test(page))throw new BadRequestException();return this.db.query('SELECT id,title,author,email,abstract,locale,status,submitted_at FROM journal_submissions WHERE status=$1 ORDER BY submitted_at DESC LIMIT 21 OFFSET $2',[status,Number(page)*20]).then(rows=>({items:rows.slice(0,20),more:rows.length>20}))}
 @Get('submissions/:id') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') async one(@Param('id') id:string){const [row]=await this.db.query('SELECT id,title,author,email,abstract,body,locale,status,submitted_at,decided_at FROM journal_submissions WHERE id=$1',[id]);if(!row)throw new NotFoundException();return row}
 @Patch('submissions/:id') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') async decide(@Param('id') id:string,@Body() b:Decision,@Req() req:{staff:{id:string}}){
  const r=await this.db.query("WITH u AS (UPDATE journal_submissions SET status=$2,decided_by=$3,decided_at=now() WHERE id=$1 AND status='pending' RETURNING id,title,author,email,locale) SELECT * FROM u",[id,b.status,req.staff.id]);
  if(!r.length)throw new ConflictException();
  const row=r[0], en=row.locale==='en', ok=b.status==='accepted';
  fireEmail(row.email,'journal_decision',{
   locale:en?'en':'fa',
   subject:ok?(en?'Your article has been published — Aramesh Badsaba':'مقاله شما منتشر شد — مجله آرامش بادصبا'):(en?'Editorial decision — Aramesh Badsaba Journal':'نتیجه بررسی مقاله — مجله آرامش بادصبا'),
   title:ok?(en?'Your article is now published':'مقاله شما تأیید و منتشر شد'):(en?'Article not selected for publication':'مقاله شما در این نوبت برای انتشار انتخاب نشد'),
   intro:ok?(en?`Dear ${row.author}, your article "${row.title}" has been approved and published in our journal.`:`${row.author} گرامی، مقاله «${row.title}» پس از بررسی سردبیر تأیید و در مجله مؤسسه آرامش بادصبا منتشر شد.`):(en?`Dear ${row.author}, thank you for submitting "${row.title}". Unfortunately it was not accepted for publication at this time.`:`${row.author} گرامی، با سپاس از ارسال مقاله «${row.title}»، متأسفانه در این نوبت امکان انتشار آن در مجله فراهم نشد.`),
   ctaUrl:PUB_ORIGIN()+(en?'/en/journal/':'/journal/'),
   ctaLabel:en?'Open Journal':'مشاهده مجله'
  });
  return {ok:true};
 }

 @Patch('submissions/:id/edit') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') async edit(@Param('id',ParseUUIDPipe) id:string,@Body() b:any,@Req() req:{staff:{id:string}}){
  await assertAuditable(this.db,'journal.submission.edit');
  if(!b||typeof b!=='object'||Array.isArray(b))throw new BadRequestException('Invalid payload');
  const clean=(v:any,min:number,max:number,label:string)=>{
   if(typeof v!=='string')throw new BadRequestException(`${label} must be text`);
   const s=v.trim();
   if(s.length<min||s.length>max)throw new BadRequestException(`${label} length must be ${min}-${max}`);
   if(/<\s*\/?\s*[a-z!][^>]*>|javascript\s*:/i.test(s))throw new BadRequestException(`${label} contains forbidden markup`);
   return s;
  };
  const sets:string[]=[]; const vals:any[]=[id];
  const push=(col:string,val:any)=>{vals.push(val);sets.push(`${col}=$${vals.length}`);};
  if(b.title!==undefined)push('title',clean(b.title,3,200,'title'));
  if(b.author!==undefined)push('author',clean(b.author,2,80,'author'));
  if(b.abstract!==undefined)push('abstract',clean(b.abstract,10,500,'abstract'));
  if(b.body!==undefined)push('body',clean(b.body,100,20000,'body'));
  if(b.locale!==undefined){if(!['fa','en'].includes(b.locale))throw new BadRequestException('Invalid locale');push('locale',b.locale);}
  if(b.status!==undefined){
   if(!['pending','accepted','rejected'].includes(b.status))throw new BadRequestException('Invalid status');
   push('status',b.status);
   push('decided_by',req.staff.id);
   sets.push(`decided_at=${b.status==='pending'?'NULL':'now()'}`);
  }
  if(!sets.length)throw new BadRequestException('No fields to update');
  const rows=await this.db.query(`UPDATE journal_submissions SET ${sets.join(',')} WHERE id=$1 RETURNING id,title,author,email,abstract,body,locale,status,submitted_at,decided_at`,vals);
  if(!rows.length)throw new NotFoundException();
  return rows[0];
 }
 @Delete('submissions/:id') @UseGuards(ManagerGuard) @Header('Cache-Control','no-store') async remove(@Param('id',ParseUUIDPipe) id:string){
  await assertAuditable(this.db,'journal.submission.delete');
  const rows=await this.db.query('DELETE FROM journal_submissions WHERE id=$1 RETURNING id',[id]);
  if(!rows.length)throw new NotFoundException();
  return {deleted:true,id:rows[0].id};
 }
}
