// Integration negative checks against the disposable API only; no clinical rows or real credentials.
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:8080/api/v1';
const auth={Authorization:'Bearer '+'a'.repeat(64),'Content-Type':'application/json'};
const slot='11111111-1111-4111-8111-111111111111',record='22222222-2222-4222-8222-222222222222';
for(const [name,url,init] of [
  ['list','/clinical/records?slot_id='+slot,{headers:auth}],
  ['read','/clinical/records/'+record,{headers:auth}],
  ['create','/clinical/records',{method:'POST',headers:auth,body:JSON.stringify({slot_id:slot,record_type:'note',content:'synthetic deny test'})}],
]){
  const response=await fetch(base+url,init);
  assert.equal(response.status,403,`${name} must be denied by clinical guard`);
}
for(const [method,path] of [['PUT','/clinical/records/'+record],['PATCH','/clinical/records/'+record],['DELETE','/clinical/records/'+record]]){
  const response=await fetch(base+path,{method,headers:auth});
  assert.equal(response.status,404,`${method} ${path} is not implemented; no alternate mutation route may appear`);
}
console.log('Clinical API deny-by-default PASS: specialist-shaped token denied for list/read/create; edit/delete endpoints absent (404).');
