/**
 * Build-time CMS reader for the static sitemap.
 *
 * The public pages list their articles and courses from the CMS API
 * (/api/v1/cms/...). The sitemap must do the same, otherwise it advertises
 * URLs that do not exist (or misses the published ones). The API is queried at
 * build time; if it is unreachable the sitemap falls back to the paths that are
 * always generated (the service pages) and says so in the build log instead of
 * inventing entries from the local seed data.
 */
export type SitemapEntry = { kind: 'article' | 'course'; slug: string };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function apiBase(): string {
  const raw = (process.env.CMS_API_ORIGIN || process.env.NEXT_PUBLIC_CMS_API_ORIGIN || '').trim();
  return raw.replace(/\/+$/, '');
}

export async function cmsSitemapEntries(): Promise<SitemapEntry[]> {
  const base = apiBase();
  if (!base) {
    console.warn('[sitemap] CMS_API_ORIGIN is not set; only service pages are listed. Set it at build time to include published articles and courses.');
    return [];
  }
  const kinds: Array<'article' | 'course'> = ['article', 'course'];
  const results = await Promise.all(
    kinds.map(async (kind) => {
      try {
        const response = await fetch(`${base}/api/v1/cms/${kind}`, { cache: 'no-store' });
        if (!response.ok) {
          console.warn(`[sitemap] CMS returned ${response.status} for ${kind}; skipping those entries.`);
          return [] as SitemapEntry[];
        }
        const rows: any = await response.json();
        if (!Array.isArray(rows)) return [] as SitemapEntry[];
        return rows
          .filter((row: any) => row && row.kind === kind && typeof row.slug === 'string' && slugPattern.test(row.slug))
          .map((row: any) => ({ kind, slug: row.slug as string }));
      } catch (error) {
        console.warn(`[sitemap] CMS unreachable for ${kind}; skipping those entries:`, error instanceof Error ? error.message : String(error));
        return [] as SitemapEntry[];
      }
    }),
  );
  return results.flat();
}
