// Pure unit test for cohorts.mjs' fail-closed fetch wrapper. No sockets or external requests are used.
import assert from 'node:assert/strict';
import {createAllowlistedFetch} from './lib/allowlisted-fetch.mjs';

let transportCalls = 0, transportOptions;
const transport = async (input, init) => {
  transportCalls++;
  transportOptions = init;
  if (String(input).endsWith('/redirect')) return new Response(null, {status:302, headers:{Location:'https://external.invalid/target'}});
  return new Response(`local:${String(input)}`, {status: 200});
};
let mockCalls = 0;
const safeFetch = createAllowlistedFetch({
  apiBase: 'http://127.0.0.1:8080/api/v1',
  fetchImpl: transport,
  mockRoutes: {
    'https://payment.zarinpal.com/pg/v4/payment/request.json': async () => {
      mockCalls++;
      return Response.json({data:{code:100,authority:'synthetic'}});
    }
  }
});

// Positive: explicit loopback API reaches only the injected fake transport.
const local = await safeFetch('http://127.0.0.1:8080/api/v1/academy/cohorts');
assert.equal(local.status, 200);
assert.equal(transportCalls, 1);
const localPost = await safeFetch('http://127.0.0.1:8080/api/v1/academy/cohorts', {method:'POST'});
assert.equal(localPost.status, 200);
assert.equal(transportCalls, 2);

// A redirect response is returned manually; the wrapper overrides fetch's follow behavior.
const redirect = await safeFetch('http://127.0.0.1:8080/api/v1/redirect', {redirect:'follow'});
assert.equal(redirect.status, 302);
assert.equal(transportOptions.redirect, 'manual');
assert.equal(transportCalls, 3, 'redirect target must not trigger another transport request');

// Positive: exact external gateway URL is handled by an in-process mock, not real transport.
const mocked = await safeFetch('https://payment.zarinpal.com/pg/v4/payment/request.json', {method:'POST'});
assert.equal(mocked.status, 200);
assert.equal(mockCalls, 1);
assert.equal(transportCalls, 3);

// Negative: external host, unknown host and same-origin path outside the API allowlist fail closed.
for (const url of [
  'https://example.com/api/v1/anything',
  'https://payment.zarinpal.com/pg/v4/payment/verify.json',
  'http://api:8080/api/v1/academy/cohorts',
  'http://127.0.0.1:8080/admin',
  'http://127.0.0.1:8081/api/v1/academy/cohorts',
  'http://localhost:8080/api/v1/academy/cohorts',
  'https://127.0.0.1:8080/api/v1/academy/cohorts',
  'https://user:password@127.0.0.1:8080/api/v1/x'
]) {
  await assert.rejects(safeFetch(url), /Test network blocked/);
}
for (const method of ['TRACE', 'CONNECT', 'OPTIONS']) {
  await assert.rejects(safeFetch('http://127.0.0.1:8080/api/v1/academy/cohorts', {method}), /HTTP method is not allowlisted/);
}
assert.equal(transportCalls, 3, 'blocked URLs/methods and redirect target must never reach the real-fetch transport');
assert.equal(mockCalls, 1, 'unmocked gateway endpoint must not reach a mock or transport');
console.log('cohorts fetch allowlist: 3 positive cases, 8 URL negatives and 3 method negatives passed; no network request was made.');
