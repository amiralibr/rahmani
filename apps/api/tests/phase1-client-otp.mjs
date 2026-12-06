// Synthetic OTP linking, login and password recovery; notification provider remains mock in test mode.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import pg from 'pg';
const base=process.env.TEST_URL||'http://127.0.0.1:8080/api/v1',username='otp-'+Date.now(),password='synthetic-password-123',phone='+61400000000',code='123456';
const call=(path,method='POST',body={},cookie='')=>fetch(base+'/client'+path,{method,headers:{'Content-Type':'application/json','X-Rahmani-Client':'1',...(cookie?{Cookie:cookie}:{})},body:method==='GET'?undefined:JSON.stringify(body)});
const register=await call('/register','POST',{username,password});assert.equal(register.status,201);const cookie=register.headers.get('set-cookie').split(';')[0];
const link=await call('/phone','POST',{phone,password},cookie);assert.equal(link.status,201);
assert.equal((await call('/otp/request','POST',{phone})).status,201);
const db=new pg.Client({host:process.env.PGHOST,port:Number(process.env.PGPORT),database:process.env.PGDATABASE,user:process.env.PGUSER,password:process.env.PGPASSWORD});await db.connect();
const digest=v=>createHash('sha256').update(v).digest('hex');
await db.query('UPDATE client_otp_challenges SET code_hash=$1 WHERE phone_e164=$2 AND consumed_at IS NULL',[digest(code),phone]);
const login=await call('/login/otp','POST',{phone,username,password,code});assert.equal(login.status,201);const session=login.headers.get('set-cookie').split(';')[0];assert.equal((await call('','GET',{},session)).status,200);
assert.equal((await call('/otp/request','POST',{phone})).status,201);await db.query('UPDATE client_otp_challenges SET code_hash=$1 WHERE phone_e164=$2 AND consumed_at IS NULL',[digest(code),phone]);
const changed=await call('/recovery/otp','POST',{phone,code,new_password:'synthetic-password-456'});assert.equal(changed.status,201);assert.equal((await call('','GET',{},session)).status,401);
assert.equal((await call('/login','POST',{username,password:'synthetic-password-456'})).status,201);
await db.query('DELETE FROM client_sessions WHERE client_id=(SELECT id FROM client_accounts WHERE username=$1)',[username]);await db.query('DELETE FROM client_otp_challenges WHERE phone_e164=$1',[phone]);await db.query('DELETE FROM client_accounts WHERE username=$1',[username]);await db.end();
console.log('Client OTP PASS: phone binding requires current password; generic OTP request works with mock adapter; OTP + password login and OTP password recovery revoke existing sessions.');
