// Synthetic unit checks for auth boundaries, append-only DDL and test-mode payment kill switch.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ClinicalGuard} from '../dist/clinical.js';
import {ReceptionGuard} from '../dist/reception.js';
import {paymentEnabled,gateway} from '../dist/payments.js';
const token='a'.repeat(64),context=request=>({switchToHttp:()=>({getRequest:()=>request})});
const fail=async(promise,status)=>assert.rejects(promise,e=>e?.getStatus?.()===status);
const noStaffDb={query:async()=>[]};
await fail(new ReceptionGuard(noStaffDb).canActivate(context({method:'GET',headers:{}})),401);
await fail(new ClinicalGuard(noStaffDb).canActivate(context({method:'GET',headers:{}})),403);
const viewerDb={query:async()=>[{id:'synthetic',role:'viewer'}]};
assert.equal(await new ReceptionGuard(viewerDb).canActivate(context({method:'GET',headers:{authorization:`Bearer ${token}`}})),true);
await fail(new ReceptionGuard(viewerDb).canActivate(context({method:'PATCH',headers:{authorization:`Bearer ${token}`}})),403);
// A syntactically valid but unrecognised session cannot obtain clinical access.
await fail(new ClinicalGuard(noStaffDb).canActivate(context({method:'GET',headers:{authorization:`Bearer ${token}`}})),403);
const phase1=await readFile(new URL('../src/phase1.ts',import.meta.url),'utf8');
assert.match(phase1,/CREATE TRIGGER clinical_access_log_no_update_delete BEFORE UPDATE OR DELETE/);
assert.match(phase1,/CREATE TABLE clinical\.addenda/);
const clinical=await readFile(new URL('../src/clinical.ts',import.meta.url),'utf8');
assert.doesNotMatch(clinical,/@(Put|Patch|Delete)\('records/);
const before={...process.env};
try{process.env.RAHMANI_TEST_MODE='1';process.env.ZARINPAL_MERCHANT_ID='synthetic';process.env.PUBLIC_ORIGIN='https://test.invalid';assert.equal(paymentEnabled(),false);await fail(gateway('request',{amount:100}),503)}finally{for(const key of ['RAHMANI_TEST_MODE','ZARINPAL_MERCHANT_ID','PUBLIC_ORIGIN'])before[key]===undefined?delete process.env[key]:process.env[key]=before[key]}
console.log('Phase controls pass: unauthenticated clinical denial, staff role guard, append-only trigger definition, immutable-record API surface and payment test kill switch.');
