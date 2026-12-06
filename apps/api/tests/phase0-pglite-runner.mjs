// Disposable Phase 0 fallback runner for sandboxes without Docker.
// PGlite is PostgreSQL-compatible WASM, not a native PostgreSQL server; see docs/phase0-readiness-fa.md.
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {spawn} from 'node:child_process';
import {readFile,readlink} from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import pg from 'pg';

const allowed=new Set(['availability.mjs','branches.mjs','client-holds.mjs','client-recovery.mjs','cohorts.mjs','payments.mjs','reception-report.mjs','staff-mfa.mjs','academy-library.mjs','refund-browser.mjs','clinical-access-deny-api.mjs','phase1-clinical-policy.mjs','phase1-client-otp.mjs','phase1-refund-policy.mjs','assessment-admin.mjs','assessment-exports.mjs','cms.mjs','cms-browser.mjs','specialist-onboarding.mjs','specialist-onboarding-browser.mjs','client-consent.mjs','finance-advanced.mjs','phase0-network-guard.mjs','support-academy-cert.mjs','phase1-worker-runtime.mjs']);
const test=process.argv[2];
if(!allowed.has(test)){console.error('Refusing non-allowlisted suite:',test||'(missing)');process.exit(64)}

// The caller must place this process in a user+network namespace with loopback only.
const routes=(await readFile('/proc/net/route','utf8')).trim().split('\n').slice(1).filter(Boolean);
if(routes.some(line=>line.trim().split(/\s+/)[1]==='00000000'))throw Error('Isolation check failed: default network route exists');
const interfaces=Object.keys(os.networkInterfaces()).filter(name=>name!=='lo');
if(interfaces.length)throw Error('Isolation check failed: non-loopback interfaces exist: '+interfaces.join(','));
const runnerNetns=await readlink('/proc/self/ns/net');
const proxyEnv=Object.fromEntries(Object.entries(process.env).filter(([key])=>/^(http|https|all|no)_proxy$/i.test(key)));
console.log('Network isolation PASS: loopback only; no default route.',JSON.stringify({runnerNetns,proxyEnv}));

const pgPort=65432,apiPort=8080;
const apiEnv={...process.env,PGHOST:'127.0.0.1',PGPORT:String(pgPort),PGDATABASE:'postgres',PGUSER:'postgres',PGPASSWORD:'phase0-test-only',PORT:String(apiPort),NODE_ENV:'test',STAFF_MFA_KEY:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',CLINICAL_KEY:Buffer.from('a'.repeat(32)).toString('base64'),RAHMANI_TEST_MODE:'1',PRIVATE_UPLOAD_DIR:'/tmp/rahmani-private-uploads',ZARINPAL_MERCHANT_ID:'',PUBLIC_ORIGIN:'',ACADEMY_CHECKOUT:'disabled'};
const runnerEnv={...apiEnv,TEST_URL:`http://127.0.0.1:${apiPort}/api/v1`};
if(test==='refund-browser.mjs')runnerEnv.REFUND_E2E='1';
delete runnerEnv.RAHMANI_TEST_MODE;

const db=await PGlite.create(); // memory-only: no data directory/path is configured
const socket=new PGLiteSocketServer({db,host:'127.0.0.1',port:pgPort,maxConnections:12});
let api,runner,client,exitCode=1;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function waitPort(port){for(let i=0;i<100;i++){try{await new Promise((resolve,reject)=>{const s=net.connect(port,'127.0.0.1',()=>{s.destroy();resolve()});s.once('error',reject)});return}catch{await sleep(100)}}throw Error(`Database socket did not become ready on ${port}`)}
async function waitApi(){for(let i=0;i<160;i++){try{const r=await fetch(`${runnerEnv.TEST_URL}/availability`);if(r.status===200)return}catch{}await sleep(200)}throw Error('API/migrations healthcheck timed out')}
try{
  const [{version}]= (await db.query('SELECT version() AS version')).rows;
  await socket.start();
  console.log(`PGlite PostgreSQL-compatible engine: ${version} listening on loopback:${pgPort}`);
  await waitPort(pgPort);
  api=spawn(process.execPath,['dist/main.js'],{cwd:process.cwd(),env:apiEnv,stdio:'inherit'});
  if(await readlink(`/proc/${api.pid}/ns/net`)!==runnerNetns)throw Error('API process is not in the runner network namespace');
  await waitApi();
  console.log('API migrations/health PASS.');

  client=new pg.Client({host:'127.0.0.1',port:pgPort,database:'postgres',user:'postgres',password:'phase0-test-only'});
  await client.connect();
  const identity=(await client.query('SELECT current_database() AS db,current_user AS usr')).rows[0];
  const tables=(await client.query("SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename<>'migrations' ORDER BY tablename")).rows;
  const counts=[];
  for(const {tablename} of tables){const [{n}]=(await client.query(`SELECT count(*)::int AS n FROM "${tablename.replaceAll('"','""')}"`)).rows;counts.push({table:tablename,rows:n});const expected=tablename==='psych_tests'?1:tablename==='cms_entries'?10:0;if(n!==expected)throw Error(`Fresh database expected ${expected} rows in ${tablename}, found ${n}`)}
  console.log('Fresh synthetic DB PASS:',JSON.stringify({identity,emptyBusinessTables:counts.length}));
  await client.end();client=undefined;

  runner=spawn(process.execPath,[`tests/${test}`],{cwd:process.cwd(),env:runnerEnv,stdio:'inherit'});
  if(await readlink(`/proc/${runner.pid}/ns/net`)!==runnerNetns)throw Error('Test process is not in the runner network namespace');
  exitCode=await new Promise((resolve,reject)=>{runner.once('error',reject);runner.once('exit',(code,signal)=>resolve(code??(signal?128:1)))});
  console.log(`SUITE ${test}: ${exitCode===0?'PASS':'FAIL'} (exit ${exitCode})`);
} catch(error){console.error('PHASE0_RUNNER_ERROR',error);exitCode=1}
finally{
  if(runner?.exitCode===null)runner.kill('SIGTERM');
  if(client){try{await client.end()}catch{}}
  if(api){api.kill('SIGTERM');await new Promise(resolve=>api.once('exit',resolve))}
  await socket.stop();
  await db.close();
  console.log('Disposable in-memory DB/socket closed.');
}
process.exitCode=exitCode;
