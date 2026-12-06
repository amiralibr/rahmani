// Negative clinical authorization checks: no valid staff session means deny.
import assert from 'node:assert/strict';
import {ClinicalGuard} from '../dist/clinical.js';
const guard=new ClinicalGuard({query:async()=>[]});
const context=headers=>({switchToHttp:()=>({getRequest:()=>({method:'GET',headers})})});
for(const headers of [{},{authorization:'Bearer '+'a'.repeat(64)},{authorization:'Bearer '+'b'.repeat(64),'x-staff-role':'specialist'},{authorization:'Bearer '+'c'.repeat(64),'x-record-owner':'true'}]){
 await assert.rejects(guard.canActivate(context(headers)),e=>e?.getStatus?.()===403);
}
console.log('Clinical unauthenticated/invalid-session requests remain denied; client role/ownership headers do not grant access.');
