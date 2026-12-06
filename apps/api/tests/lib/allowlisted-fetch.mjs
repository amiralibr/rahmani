// Fail-closed fetch wrapper for disposable integration tests.
// Real transport is permitted only to the explicitly configured loopback API.
// External services must be represented by exact, in-process mock routes.
export function createAllowlistedFetch({apiBase, fetchImpl, mockRoutes = {}}) {
  const base = new URL(apiBase);
  const loopback = ['localhost', '127.0.0.1', '[::1]'];
  if (base.protocol !== 'http:' || !loopback.includes(base.hostname) || base.username || base.password || base.search || base.hash) {
    throw new Error('Test API base must be an explicit loopback HTTP URL');
  }
  const apiPath = base.pathname.replace(/\/+$/, '');
  const allowedMethods = new Set(['GET', 'HEAD', 'POST', 'PATCH', 'DELETE']);
  const routeMap = new Map(Object.entries(mockRoutes).map(([url, handler]) => [new URL(url).href, handler]));

  return async function allowlistedFetch(input, init) {
    const raw = typeof input === 'string' || input instanceof URL ? input.toString() : input.url;
    let target;
    try { target = new URL(raw, base); }
    catch { throw new Error('Test network blocked: malformed or unknown URL'); }
    const method = String(init?.method || input?.method || 'GET').toUpperCase();
    if (!allowedMethods.has(method)) throw new Error(`Test network blocked: HTTP method is not allowlisted (${method})`);

    const isApiRequest = target.origin === base.origin &&
      (target.pathname === apiPath || target.pathname.startsWith(apiPath + '/'));
    if (isApiRequest) {
      // Never let fetch automatically follow a redirect outside the API allowlist.
      return fetchImpl(input, {...init, redirect:'manual'});
    }

    const mock = routeMap.get(target.href);
    if (mock) return mock(input, {...init, redirect:'manual'});

    throw new Error(`Test network blocked: URL is not allowlisted (${target.origin}${target.pathname})`);
  };
}
