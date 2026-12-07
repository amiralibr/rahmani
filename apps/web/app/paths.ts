/** Shared, framework-agnostic path helpers (safe to call from server and client). */
export function safePath(path:string,fallback='/'){
  const clean=String(path||'');
  if(!clean.startsWith('/'))return fallback;
  if(/(^|\/)(undefined|null|NaN)(\/|$|\?|#)/.test(clean))return fallback;
  return clean;
}
