// ESM-safe loader for @sparticuz/chromium.
//
// @sparticuz/chromium v138+ is published as a pure ES module ("type": "module").
// The API is compiled to CommonJS (tsconfig module: "commonjs"), so a static
// `import chromium from '@sparticuz/chromium'` is emitted as `require(...)` and
// throws ERR_REQUIRE_ESM at boot on every Node version. A real dynamic
// `import()` is preserved by the TypeScript CommonJS emit, so the module is
// loaded lazily, only when a PDF is actually rendered.
//
// If the package cannot be loaded (not installed, or an older CommonJS build),
// the loader falls back to a local Chromium executable so PDF export keeps
// working instead of crashing the process.

type ChromiumModule = {
  args?: string[];
  executablePath?: (input?: string) => Promise<string>;
  headless?: boolean | 'shell';
};

export type ChromiumRuntime = {
  /** Launch arguments for playwright-core, or [] when unavailable. */
  args: string[];
  /** Resolves an executable path for playwright-core, or null when unavailable. */
  executablePath: () => Promise<string | null>;
};

const LOCAL_CANDIDATES = [
  process.env.CHROMIUM_EXECUTABLE_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter((value): value is string => typeof value === 'string' && value.length > 0);

let cached: Promise<ChromiumRuntime> | null = null;

// A plain CommonJS `import()` is left alone by tsc; `import(x)` written in the
// source is down-levelled to a require() for ESM-only packages.
// eslint-disable-next-line no-new-func
const dynamicImport: (specifier: string) => Promise<any> = new Function('s', 'return import(s);') as any;

async function resolveRuntime(): Promise<ChromiumRuntime> {
  try {
    const mod: any = await dynamicImport('@sparticuz/chromium');
    const chromium: ChromiumModule = (mod?.default ?? mod) as ChromiumModule;
    if (chromium && typeof chromium.executablePath === 'function') {
      return {
        args: Array.isArray(chromium.args) ? chromium.args : [],
        executablePath: async () => {
          try {
            return await chromium.executablePath!();
          } catch {
            return null;
          }
        },
      };
    }
  } catch (error) {
    console.warn(
      'Chromium loader: @sparticuz/chromium unavailable, falling back to a local executable:',
      error instanceof Error ? error.message : String(error),
    );
  }
  return {
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    executablePath: async () => {
      const { existsSync } = await dynamicImport('node:fs');
      for (const candidate of LOCAL_CANDIDATES) {
        try {
          if (existsSync(candidate)) return candidate;
        } catch {
          // ignore unreadable candidates
        }
      }
      return null;
    },
  };
}

/** Resolve the Chromium runtime once per process (lazy, ESM-safe). */
export function chromiumRuntime(): Promise<ChromiumRuntime> {
  if (!cached) cached = resolveRuntime();
  return cached;
}
