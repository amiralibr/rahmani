// Full clinical assignment, transfer, append-only log and break-glass checks on disposable PGlite only.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {URI} from 'otpauth';
import pg from 'pg';
const base=process.env.TEST_URL||'http://127.0.0.1:8080/api/v1';
const cli=(...args)=>execFileSync('node',['dist/staff-cli.js',...args],{encoding:'utf8'}).trim();
const suffix=Date.now(),reception='p1-r-'+suffix,aUser='p1-a-'+suffix,bUser='p1-b-'+suffix,root='p1-root-'+suffix;
const accounts=[reception,aUser,bUser,root];const creds={};
for(const [u,r] of [[reception,'reception'],[aUser,'specialist'],[bUser,'specialist'],[root,'super_admin']]){const [password,uri]=cli('create',u,r).split('\n');creds[u]={password,uri}}
const db=new pg.Client({host:process.env.PGHOST,port:Number(process.env.PGPORT),database:process.env.PGDATABASE,user:process.env.PGUSER,password:process.env.PGPASSWORD});await db.connect();
const getId=async u=>(await db.query('SELECT id FROM staff_accounts WHERE username=$1',[u])).rows[0].id;
const client='p1-client-'+suffix,clientId='aaaaaaaa-aaaa-4aaa-8aaa-'+String(suffix).slice(-12).padStart(12,'0'),slot='bbbbbbbb-bbbb-4bbb-8bbb-'+String(suffix).slice(-12).padStart(12,'0'),quote='cccccccc-cccc-4ccc-8ccc-'+String(suffix).slice(-12).padStart(12,'0');
const ids={reception:await getId(reception),a:await getId(aUser),b:await getId(bUser),root:await getId(root)};
await db.query("INSERT INTO client_accounts(id,username,salt,verifier) VALUES($1,$2,'synthetic',decode(repeat('00',64),'hex'))",[clientId,client]);
await db.query("INSERT INTO appointment_slots(id,service,mode,starts_at,ends_at,published_by,fee_irr,specialist_id) VALUES($1,0,'online',now()+interval '7 days',now()+interval '7 days 60 minutes',$2,1000,$3)",[slot,ids.reception,ids.a]);
await db.query('INSERT INTO booking_quotes(id,client_id,slot_id,hold_key,amount_irr,expires_at) VALUES($1,$2,$3,$4,1000,now()+interval \'8 days\')',[quote,clientId,slot,'synthetic-'+suffix]);
await db.query('UPDATE appointment_slots SET confirmed_quote=$1 WHERE id=$2',[quote,slot]);
const login=async u=>{const r=await fetch(base+'/staff/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:creds[u].password,code:URI.parse(creds[u].uri).generate()})});assert.equal(r.status,201);return (await r.json()).token};
const tokens={reception:await login(reception),a:await login(aUser),b:await login(bUser),root:await login(root)};
const call=async(path,token,method='GET',body)=>fetch(base+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
try{
 let r=await call('/assignments','', 'POST');assert.equal(r.status,401);
 r=await call('/assignments',tokens.reception,'POST',{client_id:clientId,specialist_id:ids.a});assert.equal(r.status,201,await r.clone().text());
 r=await call('/clinical/records',tokens.a,'POST',{slot_id:slot,record_type:'session',content:'synthetic initial note'});assert.equal(r.status,201,await r.clone().text());const record=(await r.json()).id;
 r=await call(`/clinical/records/${record}/addenda`,tokens.a,'POST',{content:'synthetic correction addendum'});assert.equal(r.status,201);
 for(const method of ['PUT','PATCH','DELETE'])assert.equal((await call(`/clinical/records/${record}`,tokens.a,method)).status,404);
 r=await call(`/clinical/records?slot_id=${slot}`,tokens.a);assert.equal(r.status,200);
 r=await call('/assignments',tokens.reception,'POST',{client_id:clientId,specialist_id:ids.b});assert.equal(r.status,201);
 assert.equal((await call(`/clinical/records/${record}`,tokens.a)).status,403,'transfer must immediately revoke the previous specialist');
 assert.equal((await call(`/clinical/records/${record}`,tokens.b)).status,200,'new active specialist may read the assigned client record');
 assert.equal((await call(`/clinical/records/${record}?emergency=true&reason=synthetic+urgent+review`,tokens.root)).status,200);
 assert.equal((await call(`/clinical/records/${record}?emergency=true&reason=short`,tokens.root)).status,403);
 assert.equal((await call(`/clinical/records/${record}/addenda?emergency=true&reason=synthetic+urgent+review`,tokens.root,'POST',{content:'must not be allowed'})).status,403,'break-glass must be read-only');
 const logs=(await db.query('SELECT action,reason FROM clinical.access_log WHERE record_id=$1 ORDER BY id',[record])).rows;
 assert.ok(logs.some(x=>x.action==='emergency_read'&&x.reason==='synthetic urgent review'));
 await assert.rejects(db.query('UPDATE clinical.access_log SET reason=\'tamper\' WHERE record_id=$1',[record]));
 await assert.rejects(db.query('DELETE FROM clinical.access_log WHERE record_id=$1',[record]));
 console.log('Phase 1 clinical policy PASS: active assignment, immediate transfer revocation, append-only addenda, role-limited break-glass reason/audit and UPDATE/DELETE trigger.');
}finally{await db.end();for(const u of accounts)try{cli('disable',u)}catch{}}
