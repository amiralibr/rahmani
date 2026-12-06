// Network boundary checks run as a child of the disposable API runner inside the same net namespace.
// Only local API health is expected to succeed; all external destinations are non-production probes.
import assert from 'node:assert/strict';
import dns from 'node:dns/promises';
import net from 'node:net';
import dgram from 'node:dgram';
import {readlink,readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';

const base=process.env.TEST_URL||'http://127.0.0.1:8080/api/v1';
const ownNs=await readlink('/proc/self/ns/net');
assert.match(ownNs,/^net:\[/);
for(const key of Object.keys(process.env))assert.doesNotMatch(key,/^(http|https|all|ftp)_proxy$/i,`proxy env ${key} must be scrubbed`);
const routes=(await readFile('/proc/net/route','utf8')).trim().split('\n').slice(1).filter(Boolean);
const ipv6Routes=(await readFile('/proc/net/ipv6_route','utf8')).trim().split('\n').filter(Boolean);
assert.equal(routes.length,0,'network namespace must not expose IPv4 routes');
assert.ok(ipv6Routes.every(line=>line.trim().split(/\s+/).at(-1)==='lo'),'IPv6 routes must be loopback-only');
const interfaces=(await import('node:os')).networkInterfaces();
assert.deepEqual(Object.keys(interfaces).filter(name=>name!=='lo'),[],'only loopback interface allowed');

const health=await fetch(base+'/availability');
assert.equal(health.status,200,'loopback API request should succeed');
console.log('Loopback API PASS; network namespace',ownNs,'has only lo and no IPv4 routes; proxy variables absent.');

let dnsResult;
try{dnsResult=await dns.resolve4('example.com');}catch(error){console.log('DNS probe blocked:',error.code);}
assert.equal(dnsResult,undefined,'external DNS unexpectedly resolved');

const tcp=await new Promise(resolve=>{
  const s=net.connect({host:'198.51.100.1',port:443,timeout:1800});
  s.once('connect',()=>{s.destroy();resolve({connected:true})});
  s.once('error',error=>resolve({error:error.code}));
  s.once('timeout',()=>{s.destroy();resolve({error:'TIMEOUT'})});
});
assert.notEqual(tcp.connected,true,'external TCP unexpectedly connected');
console.log('External TCP probe:',tcp.error);

const udp=await new Promise(resolve=>{
  const s=dgram.createSocket('udp4');
  s.once('error',error=>{try{s.close()}catch{};resolve({error:error.code})});
  s.send(Buffer.from('phase0 isolated UDP probe'),53,'8.8.8.8',error=>{
    if(error){try{s.close()}catch{};resolve({error:error.code});return}
    // A successful send callback is local queue acceptance only; require no reply and report that limit.
    s.once('message',()=>{s.close();resolve({reply:true})});
    setTimeout(()=>{s.close();resolve({queued:true,noReply:true})},1000).unref();
  });
});
assert.notEqual(udp.reply,true,'external UDP response unexpectedly received');
console.log('External UDP probe:',JSON.stringify(udp));

const proxy=spawnSync('curl',['--silent','--show-error','--connect-timeout','2','--max-time','3','--noproxy','','--proxy','http://198.51.100.1:3128','http://example.com/','-o','/dev/null'],{encoding:'utf8'});
assert.notEqual(proxy.error?.code,'ENOENT','curl is required for the explicit proxy-path check');
assert.notEqual(proxy.status,0,'request through external proxy unexpectedly succeeded');
assert.match(proxy.stderr,/Failed to connect|Couldn't connect|Network is unreachable/i);
console.log('Explicit proxy attempt failed before proxy connection:',JSON.stringify({curl:proxy.status,stderr:proxy.stderr.trim()}));
console.log('No egress claim: probes are evidence for this namespace only, not proof against all side channels.');
