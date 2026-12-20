import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProtocolStaffGuard } from './therapy-protocols';
import { clientFromCookie } from './word-complete';

type NavLink = { label: string; href: string; tag?: string };

const STOP_WORDS = new Set([
  'سلام', 'درود', 'خوبی', 'خوبید', 'خسته', 'نباشید', 'صبح', 'عصر', 'شب', 'بخیر',
  'ممنون', 'مرسی', 'تشکر', 'سپاس', 'ببخشید', 'لطفا', 'لطفاً', 'میخوام', 'میخواهم',
  'میخواستم', 'چطور', 'چگونه', 'کجا', 'هست', 'هستند', 'دارید', 'دارین', 'برای', 'این',
  'اون', 'است', 'باشه', 'بله', 'خیر', 'فقط', 'همه', 'بخش', 'سایت', 'لینک', 'صفحه',
  'hello', 'hi', 'hey', 'good', 'morning', 'evening', 'thanks', 'thank', 'please',
  'want', 'need', 'how', 'where', 'what', 'can', 'you', 'the', 'for', 'and', 'with',
]);

function normalizeText(s: unknown): string {
  return String(s ?? '')
    .normalize('NFKC')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scrubPii(s: string): string {
  return s
    .replace(/(\+?98|0)?9\d{9}/g, '[PHONE]')
    .replace(/0\d{2,3}-?\d{7,8}/g, '[TEL]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]')
    .replace(/\b\d{10}\b/g, '[ID]');
}

function isSafePublicHref(href: string): boolean {
  if (!href || typeof href !== 'string') return false;
  if (!href.startsWith('/') || href.startsWith('//')) return false;
  const low = href.toLowerCase();
  if (
    low.includes('/reception') ||
    low.includes('/manager') ||
    low.includes('/staff') ||
    low.includes('/admin') ||
    low.includes('/clinical') ||
    low.includes('/audit')
  ) {
    return false;
  }
  return true;
}

function normalizeHref(rawHref: string, en: boolean): string | null {
  let h = String(rawHref || '').trim();
  if (!h) return null;
  h = h.replace(/^https?:\/\/(www\.)?saba-aramesh\.ir/i, '');
  if (!h.startsWith('/')) return null;
  h = h.replace('/assessments/?test=', '/assessments/?slug=');
  h = h.replace('/en/assessments/?test=', '/en/assessments/?slug=');
  if (!isSafePublicHref(h)) return null;
  if (en && !h.startsWith('/en/') && h !== '/en') {
    h = '/en' + h;
  }
  return h;
}

function dedupeLinks(links: NavLink[], limit = 6): NavLink[] {
  const seen = new Set<string>();
  const out: NavLink[] = [];
  for (const l of links) {
    if (!l || !isSafePublicHref(l.href) || seen.has(l.href)) continue;
    seen.add(l.href);
    out.push({ label: l.label.slice(0, 90), href: l.href, tag: l.tag });
    if (out.length >= limit) break;
  }
  return out;
}

function tokenizeQuery(low: string): string[] {
  return low
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function hasWholeToken(haystack: string, token: string): boolean {
  const words = haystack.replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/);
  return words.some((w) => w === token || (token.length >= 4 && w.startsWith(token)));
}

function sanitizeAiReply(
  text: string,
  en: boolean,
  validStatic: Set<string>,
  validTestSlugs: Set<string>,
  validServiceSlugs: Set<string>,
  validArticleSlugs: Set<string>,
  validWebinarSlugs: Set<string>,
): string {
  const base = en ? '/en' : '';
  const validateHref = (rawUrl: string): string | null => {
    const h = normalizeHref(rawUrl, en);
    if (!h) return null;
    const [pathOnly, queryAndHash = ''] = h.split('?');
    const [cleanPath, hashPart = ''] = pathOnly.split('#');
    const normalizedPath = cleanPath.endsWith('/') ? cleanPath : cleanPath + '/';
    const stripped = normalizedPath.replace(/^\/en\//, '/');

    if (stripped === '/assessments/' && queryAndHash) {
      const m = queryAndHash.match(/(?:^|&)slug=([^&#]+)/);
      if (m) {
        const slug = decodeURIComponent(m[1]);
        return validTestSlugs.has(slug) ? `${base}/assessments/?slug=${encodeURIComponent(slug)}` : `${base}/assessments/`;
      }
      return `${base}/assessments/`;
    }
    if (stripped === '/webinars/' && queryAndHash) {
      const m = queryAndHash.match(/(?:^|&)slug=([^&#]+)/);
      if (m) {
        const slug = decodeURIComponent(m[1]);
        return validWebinarSlugs.has(slug) ? `${base}/webinars/?slug=${encodeURIComponent(slug)}` : `${base}/webinars/`;
      }
      return `${base}/webinars/`;
    }
    if (stripped.startsWith('/services/') && stripped !== '/services/') {
      const slug = stripped.replace(/^\/services\/|\/$/g, '');
      return validServiceSlugs.has(slug) ? `${base}/services/${slug}/` : `${base}/services/`;
    }
    if (stripped.startsWith('/journal/') && stripped !== '/journal/') {
      const slug = stripped.replace(/^\/journal\/|\/$/g, '');
      return validArticleSlugs.has(slug) ? `${base}/journal/${slug}/` : `${base}/journal/`;
    }
    if (stripped === '/profile/' && hashPart === 'calendar') {
      return `${base}/profile/#calendar`;
    }
    if (validStatic.has(stripped)) {
      return `${base}${stripped}`;
    }
    return null;
  };

  // Convert markdown links [label](url) -> keep only verified relative hrefs
  let out = text.replace(/\[([^\]]{1,120})\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
    const valid = validateHref(url);
    return valid ? `[${label.trim()}](${valid})` : label.trim();
  });

  // Convert any bare site URLs into clean markdown links
  out = out.replace(/https?:\/\/(?:www\.)?saba-aramesh\.ir(\/[^\s)،.؟!]*)/gi, (_m, pathPart: string) => {
    const valid = validateHref(pathPart);
    if (!valid) return '';
    return `[${en ? 'Open page' : 'مشاهده صفحه'}](${valid})`;
  });

  return out.replace(/\n{3,}/g, '\n\n').trim();
}

async function callAiProxy(
  systemPrompt: string,
  userPrompt: string,
  expectJson = false,
): Promise<string | null> {
  const localUrl = (process.env.LOCAL_AI_URL || 'http://ollama:11434').trim().replace(/\/+$/, '');
  const localModel = (process.env.LOCAL_AI_MODEL || 'qwen2.5:1.5b').trim();
  const keepAlive = (process.env.OLLAMA_KEEP_ALIVE || '2m').trim();

  if (localUrl && localModel) {
    try {
      const r = await fetch(`${localUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: localModel,
          stream: false,
          keep_alive: keepAlive,
          ...(expectJson ? { format: 'json' } : {}),
          options: {
            temperature: expectJson ? 0.1 : 0.35,
            num_ctx: 2048,
            num_predict: expectJson ? 500 : 240,
          },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(50000),
      });
      if (r.ok) {
        const d: any = await r.json().catch(() => null);
        const text = typeof d?.message?.content === 'string' ? d.message.content.trim() : '';
        if (text) return text;
      }
    } catch (err: any) {
      console.warn('[ai-local] ollama request failed:', err?.message || err);
    }
  }

  const proxyUrl = (process.env.AI_PROXY_URL || '').trim();
  const secret = (process.env.SOCIAL_SYNC_SECRET || '').trim();
  if (!proxyUrl || !secret) return null;

  try {
    const r = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-social-sync-secret': secret,
      },
      body: JSON.stringify({
        system: systemPrompt,
        prompt: userPrompt,
        expect_json: expectJson,
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok) return null;
    const d: any = await r.json().catch(() => null);
    const text = typeof d?.text === 'string' ? d.text.trim() : '';
    return text || null;
  } catch {
    return null;
  }
}

const PROTOCOL_GUIDES: Record<
  string,
  {
    fa: { focus: string; homework: string[]; next: string[]; caution: string };
    en: { focus: string; homework: string[]; next: string[]; caution: string };
  }
> = {
  CBT: {
    fa: {
      focus: 'بازسازی شناختی، شناسایی افکار خودآیند و آزمایش رفتاری',
      homework: [
        'تکمیل فرم ثبت افکار (موقعیت، فکر خودآیند، هیجان ۰ تا ۱۰۰، شواهد موافق و مخالف، فکر جایگزین)',
        'اجرای یک فعالیت برنامه‌ریزی‌شده (Behavioral Activation) و ثبت خلق قبل و بعد از آن',
        'یادداشت‌برداری از ۲ خطای شناختی پرتکرار در طول هفته',
      ],
      next: [
        'مرور تکلیف هفته گذشته و ارزیابی میزان کاهش شدت هیجان',
        'بررسی باورهای میانی یا آزمایش رفتاری مرحله بعد',
        'به‌روزرسانی مقیاس سنجش هفتگی اضطراب/افسردگی و جمع‌بندی بازخورد مراجع',
      ],
      caution: 'در صورت مشاهده علائم افکار آسیب به خود یا افت شدید عملکرد، پروتکل ارزیابی ایمنی در اولویت قرار گیرد.',
    },
    en: {
      focus: 'Cognitive restructuring, automatic thought identification, and behavioral experiments',
      homework: [
        'Complete a 7-column Thought Record (situation, automatic thought, emotion 0–100, evidence, balanced alternative)',
        'Schedule one Behavioral Activation task and rate mood before and after',
        'Track two recurring cognitive distortions during the week',
      ],
      next: [
        'Review prior homework and evaluate shift in belief/emotion ratings',
        'Design the next behavioral experiment or examine intermediate beliefs',
        'Re-check brief symptom ratings and elicit session feedback',
      ],
      caution: 'Prioritize structured safety planning if self-harm ideation or acute functional decline emerges.',
    },
  },
  EMDR: {
    fa: {
      focus: 'پردازش مجدد خاطرات آسیب‌زا با تحریک دوطرفه و تثبیت باور مثبت',
      homework: [
        'تمرین روزانه «مکان امن / آرامش» (Safe Place) به مدت ۵ دقیقه',
        'ثبت محرک‌ها، تصاویر یا خواب‌های مرتبط در دفترچه TICES بدون غرق شدن در جزئیات',
        'استفاده از تکنیک ظرف امن (Container Exercise) در صورت بروز یادآوری مزاحم',
      ],
      next: [
        'ارزیابی مجدد هدف قبلی (SUD و VOC) در ابتدای جلسه',
        'ادامه پردازش دوشاخه‌ای یا حرکت به سمت الگوی آینده (Future Template)',
        'اختصاص ۱۰ دقیقه پایانی به بستن جلسه و تثبیت آرام‌سازی بدنی',
      ],
      caution: 'پیش از شروع فاز ۴ (حساسیت‌زدایی)، کفایت منابع تثبیت و پنجره تحمل مراجع مجدداً بررسی شود.',
    },
    en: {
      focus: 'Adaptive information processing with bilateral stimulation and positive cognition installation',
      homework: [
        'Practice the Safe/Calm Place exercise for 5 minutes daily',
        'Log triggers or intrusive memories briefly in a TICES journal',
        'Use the Container exercise between sessions if distress rises',
      ],
      next: [
        'Re-evaluate prior target memory (SUD and VOC scores) at session start',
        'Continue reprocessing or advance to Future Template installation',
        'Reserve 10 minutes for structured closure and somatic grounding',
      ],
      caution: 'Confirm stabilization resources and Window of Tolerance before continuing Phase 4 desensitization.',
    },
  },
  ACT: {
    fa: {
      focus: 'انعطاف‌پذیری روان‌شناختی، گسلش شناختی، پذیرش و اقدام متعهدانه مبتنی بر ارزش‌ها',
      homework: [
        'تمرین گسلش شناختی («من دارم این فکر را تجربه می‌کنم که…») در موقعیت‌های تنش‌زا',
        'انتخاب یک ارزش کلیدی و اجرای یک گام کوچکِ عملی (Committed Action) در هفته',
        'تمرین روزانه ۳ دقیقه‌ای ذهن‌آگاهی تنفس یا مشاهده افکار مثل برگ‌های روی رودخانه',
      ],
      next: [
        'مرور اقدام متعهدانه هفته قبل و موانع اجتناب تجربه‌ای',
        'عمیق‌تر کردن کار روی پذیرش هیجان یا «خود به عنوان زمینه»',
        'تعریف گام رفتاری بعدی هماهنگ با قطب‌نمای ارزش‌های مراجع',
      ],
      caution: 'تأکید بر پذیرش به معنای تسلیم نیست؛ همواره ارتباط پذیرش با حرکت ارزش‌محور روشن نگه داشته شود.',
    },
    en: {
      focus: 'Psychological flexibility, cognitive defusion, acceptance, and values-based committed action',
      homework: [
        'Practice cognitive defusion ("I notice I am having the thought that...") during stressful moments',
        'Pick one core value and complete one small Committed Action step this week',
        'Practice 3 minutes of daily mindfulness (Leaves on a Stream or breath anchoring)',
      ],
      next: [
        'Review committed action outcomes and any experiential avoidance barriers',
        'Deepen willingness/acceptance work or Self-as-Context exercises',
        'Set the next values-aligned behavioral commitment',
      ],
      caution: 'Clarify that acceptance is active willingness in service of values, not passive resignation.',
    },
  },
  DBT: {
    fa: {
      focus: 'تنظیم هیجان، تحمل پریشانی، ذهن‌آگاهی و کارآمدی بین‌فردی',
      homework: [
        'تکمیل روزانه کارت یادداشت DBT (Diary Card) برای پایش هیجان و مهارت‌های استفاده‌شده',
        'تمرین یک مهارت تحمل پریشانی (TIPP یا ACCEPTS) هنگام اوج برانگیختگی',
        'تمرین ساختار DEAR MAN در یک گفت‌وگوی واقعی روزمره',
      ],
      next: [
        'مرور Diary Card بر اساس سلسله‌مراتب اهداف DBT',
        'تحلیل زنجیره‌ای رفتاری (Chain Analysis) برای یک موقعیت چالش‌برانگیز هفته',
        'آموزش و تمرین نقش‌آفرینی مهارت بعدی در ماژول جاری',
      ],
      caution: 'رعایت دقیق سلسله‌مراتب DBT (رفتارهای تهدیدکننده زندگی، مخل درمان، مخل کیفیت زندگی) حفظ شود.',
    },
    en: {
      focus: 'Emotion regulation, distress tolerance, mindfulness, and interpersonal effectiveness',
      homework: [
        'Complete the daily DBT Diary Card tracking urges, emotions, and skills used',
        'Apply one Distress Tolerance skill (TIPP or ACCEPTS) during high arousal',
        'Rehearse DEAR MAN in one real interpersonal interaction',
      ],
      next: [
        'Review the Diary Card following the DBT target hierarchy',
        'Run a brief Behavioral Chain Analysis on a key weekly trigger',
        'Teach and role-play the next skill in the active module',
      ],
      caution: 'Strictly adhere to the DBT target hierarchy (life-threatening, therapy-interfering, quality-of-life behaviors).',
    },
  },
  PTSD: {
    fa: {
      focus: 'آموزش روانی تروما، مواجهه تدریجی/ایمن و بازسازی معنای رویداد آسیب‌زا',
      homework: [
        'تمرین تکنیک‌های زمین‌گیری ۵-۴-۳-۲-۱ هنگام بروز فلش‌بک یا برانگیختگی',
        'انجام تکلیف مواجهه تدریجی توافق‌شده با ثبت نمره ناراحتی (SUDS) قبل، حین و پس از تمرین',
        'رعایت برنامه منظم بهداشت خواب و کاهش محرک‌های پیش از خواب',
      ],
      next: [
        'بررسی سطح برانگیختگی و ایمنی مراجع پس از تکلیف مواجهه',
        'پردازش باورهای گیرکرده (Stuck Points) مرتبط با ایمنی، اعتماد یا سرزنش خود',
        'تنظیم گام بعدی سلسله‌مراتب مواجهه و تثبیت آرام‌سازی',
      ],
      caution: 'سرعت مواجهه متناسب با ظرفیت تحمل مراجع تنظیم شود و علائم گسستگی در طول جلسه پایش گردد.',
    },
    en: {
      focus: 'Trauma psychoeducation, graduated exposure, and cognitive processing of stuck points',
      homework: [
        'Practice 5-4-3-2-1 sensory grounding during flashbacks or hyperarousal',
        'Complete the agreed in-vivo exposure step and log pre/peak/post SUDS ratings',
        'Maintain structured sleep hygiene and wind-down routine',
      ],
      next: [
        'Review safety, arousal level, and habituation from exposure homework',
        'Process stuck points around safety, trust, power, or self-blame',
        'Calibrate the next step on the exposure hierarchy',
      ],
      caution: 'Pace exposure within the client’s Window of Tolerance and monitor for dissociation.',
    },
  },
};

@Controller('api/v1/ai')
export class AiAssistantController {
  constructor(@Inject(DataSource) private readonly db: DataSource) {}

  private async loadPublicCatalog() {
    const safeQuery = async (sql: string, params: unknown[] = []): Promise<any[]> => {
      try {
        return await this.db.query(sql, params);
      } catch {
        return [];
      }
    };

    const [cms, webinars, tests, settings, branches] = await Promise.all([
      safeQuery(
        `SELECT kind, slug, category, title_fa, title_en, summary_fa, summary_en
         FROM cms_entries WHERE status = 'published' ORDER BY sort_order, created_at DESC LIMIT 60`,
      ),
      safeQuery(
        `SELECT slug, title_fa, title_en, speaker_fa, speaker_en, organization_name, starts_at, fee_irr, status
         FROM webinars WHERE status IN ('live','scheduled') ORDER BY starts_at ASC LIMIT 15`,
      ),
      safeQuery(`SELECT * FROM psych_tests LIMIT 30`),
      safeQuery(`SELECT key, value FROM site_settings`),
      safeQuery(`SELECT * FROM branches LIMIT 10`),
    ]);

    const settingsMap: Record<string, string> = {};
    for (const r of settings) settingsMap[r.key] = r.value;

    const activeTests = tests.filter((t: any) => !t.status || t.status === 'published');
    return { cms, webinars, tests: activeTests, settings: settingsMap, branches };
  }

  private async loadOwnAccountSummary(cookie: string | undefined) {
    const clientId = await clientFromCookie(this.db, cookie);
    if (!clientId) return null;

    const safeQuery = async (sql: string, params: unknown[] = []): Promise<any[]> => {
      try {
        return await this.db.query(sql, params);
      } catch {
        return [];
      }
    };

    const [accRows, confirmed, holds, past, packages, threads, saved, tuition, submissions] = await Promise.all([
      safeQuery(
        `SELECT id, username, full_name, phone_e164, email_verified_at FROM client_accounts WHERE id = $1`,
        [clientId],
      ),
      safeQuery(
        `SELECT s.id, s.service, s.mode, s.starts_at, s.ends_at, q.id AS quote_id, q.amount_irr
         FROM appointment_slots s
         JOIN booking_quotes q ON q.id = s.confirmed_quote
         WHERE q.client_id = $1 AND s.ends_at > now()
         ORDER BY s.starts_at ASC LIMIT 8`,
        [clientId],
      ),
      safeQuery(
        `SELECT id, service, mode, starts_at, hold_until
         FROM appointment_slots
         WHERE held_by = $1 AND NOT withdrawn AND hold_until > now()
         ORDER BY starts_at ASC LIMIT 5`,
        [clientId],
      ),
      safeQuery(
        `SELECT s.id, s.service, s.starts_at, s.mode
         FROM appointment_slots s
         JOIN booking_quotes q ON q.id = s.confirmed_quote
         WHERE q.client_id = $1 AND s.ends_at <= now()
         ORDER BY s.starts_at DESC LIMIT 5`,
        [clientId],
      ),
      safeQuery(
        `SELECT cp.remaining_sessions, cp.status, cp.expires_at, sp.title_fa, sp.title_en
         FROM client_packages cp
         JOIN session_packages sp ON sp.id = cp.package_id
         WHERE cp.client_id = $1 AND cp.status = 'active'
         ORDER BY cp.created_at DESC LIMIT 5`,
        [clientId],
      ),
      safeQuery(
        `SELECT id, subject, status, last_message_at
         FROM support_threads
         WHERE client_id = $1
         ORDER BY last_message_at DESC LIMIT 5`,
        [clientId],
      ),
      safeQuery(
        `SELECT course FROM saved_courses WHERE client_id = $1 ORDER BY saved_at DESC LIMIT 10`,
        [clientId],
      ),
      safeQuery(
        `SELECT c.course, t.state, t.amount_irr
         FROM tuition_payments t
         JOIN academy_cohorts c ON c.id = t.cohort
         WHERE t.client_id = $1
         ORDER BY t.created_at DESC LIMIT 5`,
        [clientId],
      ),
      safeQuery(
        `SELECT s.id, t.slug, t.title_fa, t.title_en, s.created_at
         FROM psych_test_submissions s
         JOIN psych_tests t ON t.id = s.test_id
         WHERE s.client_id = $1
         ORDER BY s.created_at DESC LIMIT 8`,
        [clientId],
      ),
    ]);

    const acc = accRows[0];
    if (!acc) return null;

    let webinars: any[] = [];
    const phoneRaw = String(acc.phone_e164 || '');
    const localPhone = /^\+989\d{9}$/.test(phoneRaw) ? '0' + phoneRaw.slice(3) : phoneRaw;
    if (localPhone) {
      webinars = await safeQuery(
        `SELECT w.slug, w.title_fa, w.title_en, w.starts_at, w.status, r.join_code, r.payment_status, r.attended
         FROM webinar_registrations r
         JOIN webinars w ON w.id = r.webinar_id
         WHERE r.phone = $1
         ORDER BY w.starts_at DESC LIMIT 5`,
        [localPhone],
      );
    }

    return {
      display_name: acc.full_name || acc.username || '',
      confirmed,
      holds,
      past_count: past.length,
      packages,
      threads,
      saved_courses: saved.map((x: any) => x.course),
      tuition,
      submissions,
      webinars,
    };
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  async me(@Req() req: { headers: { cookie?: string } }) {
    const own = await this.loadOwnAccountSummary(req?.headers?.cookie);
    if (!own) return { signed_in: false };
    return {
      signed_in: true,
      display_name: own.display_name,
      upcoming_count: own.confirmed.length,
      holds_count: own.holds.length,
      submissions_count: own.submissions.length,
      open_tickets_count: own.threads.filter((x: any) => x.status !== 'closed').length,
      active_packages_count: own.packages.length,
      webinars_count: own.webinars.length,
    };
  }

  @Post('chat')
  @Header('Cache-Control', 'no-store')
  async chat(@Body() b: Record<string, any>, @Req() req: { headers: { cookie?: string } }) {
    const rawMsg = normalizeText(b?.message).slice(0, 1000);
    if (!rawMsg) throw new BadRequestException('پیام نمی‌تواند خالی باشد');
    const en = b?.lang === 'en';
    const base = en ? '/en' : '';
    const low = rawMsg.toLowerCase();

    // Strict Admin / Private Data Guard
    const adminBlocked =
      /(پنل مدیر|مدیریت|پذیرش داخلی|پسورد|رمز عبور|دیتابیس|پرونده مراجع|سوابق بالینی|حساب کارمندان|لیست کاربران|\/reception|admin panel|staff login|password|database|clinical record|client list|sql)/i;
    if (adminBlocked.test(rawMsg)) {
      return {
        reply: en
          ? 'I only have access to public sections of Aramesh Badsaba Institute (and your own Client Portal once signed in). For privacy and security, I cannot access administrative panels, staff accounts, or clinical notes.'
          : 'من فقط به بخش‌های عمومی سایت مؤسسه آرامش بادصبا (و پس از ورود، اطلاعات حساب کاربری خودتان) دسترسی دارم و به‌دلیل حفظ محرمانگی و امنیت، هیچ دسترسی به پنل مدیریت، حساب کارمندان یا یادداشت‌های بالینی ندارم.',
        links: dedupeLinks([
          { label: en ? 'Book an Appointment' : 'رزرو نوبت مشاوره', href: `${base}/profile/#calendar`, tag: en ? 'Booking' : 'نوبت‌دهی' },
          { label: en ? 'Psychological Assessments' : 'آزمون‌های روان‌شناختی', href: `${base}/assessments/`, tag: en ? 'Tests' : 'آزمون‌ها' },
          { label: en ? 'Contact Us' : 'تماس با مرکز', href: `${base}/contact/`, tag: en ? 'Contact' : 'تماس' },
        ]),
        ai_powered: false,
        signed_in: false,
      };
    }

    const cat = await this.loadPublicCatalog();
    const own = await this.loadOwnAccountSummary(req?.headers?.cookie);
    const services = cat.cms.filter((x: any) => x.kind === 'service');
    const courses = cat.cms.filter((x: any) => x.kind === 'course');
    const articles = cat.cms.filter((x: any) => x.kind === 'article');

    const validStatic = new Set<string>([
      '/',
      '/services/',
      '/specialists/',
      '/academy/',
      '/academy/verify/',
      '/webinars/',
      '/assessments/',
      '/journal/',
      '/about/',
      '/branches/',
      '/faq/',
      '/contact/',
      '/profile/',
      '/account/',
      '/terms/',
      '/privacy/',
    ]);
    const validTestSlugs = new Set<string>(cat.tests.map((t: any) => String(t.slug)));
    const validServiceSlugs = new Set<string>(services.map((s: any) => String(s.slug)));
    const validArticleSlugs = new Set<string>(articles.map((a: any) => String(a.slug)));
    const validWebinarSlugs = new Set<string>(cat.webinars.map((w: any) => String(w.slug)));

    const matchedLinks: NavLink[] = [];
    const replyParts: string[] = [];

    const tokens = tokenizeQuery(low);
    const isPureGreeting =
      tokens.length === 0 &&
      /(سلام|درود|خوبی|خوبید|صبح بخیر|عصر بخیر|شب بخیر|ممنون|مرسی|hello|hi|hey|thanks)/i.test(rawMsg);

    const wantsBooking = /(نوبت|رزرو|وقت|مشاوره|ویزیت|هزینه جلسه|تعرفه|آنلاین|حضوری|book|appointment|schedule|session|consult|fee)/i.test(rawMsg);
    const wantsTests = /(آزمون|تست|غربالگری|هوش|کودک|شخصیت|ازدواج|اضطراب|افسردگی|تحصیلی|شغلی|استعداد|زوج|بیش.?فعالی|test|assess|screen|iq|cognitive|personality|marriage|anxiety|career)/i.test(rawMsg);
    const wantsWebinars = /(وبینار|کارگاه|مدرسه|مدارس|سمینار|همایش|پاورپوینت|لایو|webinar|workshop|school|seminar|live)/i.test(rawMsg);
    const wantsAcademy = /(آکادمی|دوره|آموزش|گواهی|استعلام|کلاس|academy|course|cert|verify)/i.test(rawMsg);
    const wantsJournal = /(خبر|اخبار|رویداد|مقاله|مجله|پوستر|تلگرام|اینستا|news|event|article|journal|blog)/i.test(rawMsg);
    const wantsTeam = /(متخصص|دکتر|رحمانی|روان.?شناس|تیم|همکاری|استخدام|specialist|doctor|rahmani|team|psychologist)/i.test(rawMsg);
    const wantsContact = /(آدرس|نشانی|تلفن|شماره|تماس|ساعت کار|شعبه|کجاست|تهران|اشرفی|address|phone|contact|branch|location|hours|email)/i.test(rawMsg);
    const wantsAccount = /(پنل مراجع|حساب کاربری|ورود|ثبت.?نام|پروفایل|نتایج من|account|portal|login|sign in|my result)/i.test(rawMsg);
    const wantsFaq = /(سوال|سؤال|راهنما|لغو|کنسل|قوانین|حریم خصوصی|faq|policy|cancel|privacy|terms)/i.test(rawMsg);
    const wantsMyStuff =
      /(نوبت.?های من|جلسه.?های من|جلسه بعدی|رزرو من|آزمون.?های من|نتیجه من|نتایج من|گزارش من|تیکت|پشتیبانی من|دوره.?های من|بسته.?های من|وبینار.?های من|حساب من|پنل من|پروفایل من|my session|my booking|my appointment|next session|my test|my result|my ticket|my support|my course|my package|my webinar|my account)/i.test(
        rawMsg,
      );

    if (own && (wantsMyStuff || wantsAccount || wantsBooking || wantsTests || wantsAcademy || wantsWebinars)) {
      const fmtDt = (iso: string) => {
        try {
          return new Date(iso).toLocaleString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext', {
            timeZone: 'Asia/Tehran',
            dateStyle: 'medium',
            timeStyle: 'short',
          });
        } catch {
          return iso;
        }
      };

      if (wantsMyStuff || wantsAccount || wantsBooking) {
        if (own.confirmed.length > 0) {
          const nxt = own.confirmed[0];
          const modeTxt = nxt.mode === 'online' ? (en ? 'Online' : 'آنلاین') : (en ? 'In-person' : 'حضوری');
          replyParts.unshift(
            en
              ? `You have ${own.confirmed.length} confirmed upcoming session(s). Next session: ${fmtDt(nxt.starts_at)} (${modeTxt}).`
              : `شما ${own.confirmed.length} نوبت قطعی پیش‌رو دارید. نزدیک‌ترین جلسه: ${fmtDt(nxt.starts_at)} (${modeTxt}).`,
          );
          matchedLinks.unshift({
            label: en ? 'Open My Upcoming Sessions' : 'مشاهده نوبت‌های من و ورود به جلسه',
            href: `${base}/account/`,
            tag: en ? 'My Account' : 'حساب من',
          });
        } else if (own.holds.length > 0) {
          replyParts.unshift(
            en
              ? `You have ${own.holds.length} temporary slot hold(s) waiting for confirmation in your Client Portal.`
              : `شما ${own.holds.length} نوبت رزرو موقت در انتظار نهایی‌سازی در پنل مراجع دارید.`,
          );
          matchedLinks.unshift({
            label: en ? 'Complete My Reserved Slot' : 'تکمیل رزرو موقت در پنل مراجع',
            href: `${base}/account/`,
            tag: en ? 'My Account' : 'حساب من',
          });
        } else if (wantsMyStuff) {
          replyParts.unshift(
            en
              ? 'You currently have no upcoming confirmed sessions. You can book a new online or in-person slot anytime.'
              : 'در حال حاضر نوبت قطعی پیش‌رو در حساب شما ثبت نشده است. هر زمان مایل بودید می‌توانید نوبت جدید رزرو کنید.',
          );
        }
      }

      if ((wantsMyStuff || wantsTests) && own.submissions.length > 0) {
        const latest = own.submissions[0];
        replyParts.push(
          en
            ? `Your account has ${own.submissions.length} completed assessment(s) (latest: ${latest.title_en || latest.title_fa}).`
            : `در حساب شما ${own.submissions.length} آزمون تکمیل‌شده ثبت است (آخرین مورد: ${latest.title_fa}).`,
        );
        matchedLinks.push({
          label: en ? 'View My Account & History' : 'مشاهده سوابق در پنل مراجع',
          href: `${base}/account/`,
          tag: en ? 'My Account' : 'حساب من',
        });
      }

      if ((wantsMyStuff || wantsAccount) && own.packages.length > 0) {
        const pkg = own.packages[0];
        replyParts.push(
          en
            ? `Active session package: "${pkg.title_en || pkg.title_fa}" with ${pkg.remaining_sessions} session(s) remaining.`
            : `بسته جلسات فعال شما: «${pkg.title_fa}» با ${pkg.remaining_sessions} جلسه باقیمانده.`,
        );
      }

      if ((wantsMyStuff || wantsAccount) && own.threads.length > 0) {
        const openCount = own.threads.filter((x: any) => x.status !== 'closed').length;
        replyParts.push(
          en
            ? `Support threads: ${own.threads.length} total (${openCount} open/answered).`
            : `تیکت‌های پشتیبانی شما: ${own.threads.length} مورد (${openCount} مورد فعال/پاسخ‌داده‌شده).`,
        );
      }

      if ((wantsMyStuff || wantsWebinars) && own.webinars.length > 0) {
        const w = own.webinars[0];
        replyParts.push(
          en
            ? `You are registered in ${own.webinars.length} webinar(s), including "${w.title_en || w.title_fa}".`
            : `شما در ${own.webinars.length} وبینار ثبت‌نام کرده‌اید؛ از جمله «${w.title_fa}».`,
        );
        matchedLinks.push({
          label: en ? `My Webinar: ${w.title_en || w.title_fa}` : `وبینار من: ${w.title_fa}`,
          href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`,
          tag: en ? 'Webinar' : 'وبینار',
        });
      }

      if ((wantsMyStuff || wantsAcademy) && (own.saved_courses.length > 0 || own.tuition.length > 0)) {
        replyParts.push(
          en
            ? `Academy activity: ${own.saved_courses.length} saved course(s) and ${own.tuition.length} tuition record(s).`
            : `فعالیت آکادمی شما: ${own.saved_courses.length} دوره ذخیره‌شده و ${own.tuition.length} رکورد ثبت‌نام/شهریه.`,
        );
      }
    } else if (!own && wantsMyStuff) {
      replyParts.unshift(
        en
          ? 'To view your personal sessions, assessment history, packages, or support tickets, please sign in to your Client Portal first.'
          : 'برای مشاهده نوبت‌های شخصی، سوابق آزمون‌ها، بسته‌های جلسات و تیکت‌های خودتان، لطفاً ابتدا وارد پنل مراجع شوید.',
      );
      matchedLinks.unshift({
        label: en ? 'Sign In to Client Portal' : 'ورود به پنل مراجع',
        href: `${base}/account/`,
        tag: en ? 'Sign In' : 'ورود',
      });
    }

    // Match specific tests ONLY on meaningful non-stopword tokens
    const matchedTests =
      !isPureGreeting && tokens.length > 0
        ? cat.tests.filter((t: any) => {
            const hay = normalizeText(
              `${t.title_fa || ''} ${t.title_en || ''} ${t.slug || ''} ${t.summary_fa || ''} ${t.description_fa || ''}`,
            ).toLowerCase();
            return tokens.some((tok) => hasWholeToken(hay, tok));
          })
        : [];

    if (!isPureGreeting && (wantsTests || matchedTests.length > 0)) {
      for (const t of matchedTests.slice(0, 3)) {
        matchedLinks.push({
          label: en ? t.title_en || t.title_fa : t.title_fa,
          href: `${base}/assessments/?slug=${encodeURIComponent(t.slug)}`,
          tag: en ? 'Assessment' : 'آزمون',
        });
      }
      matchedLinks.push({
        label: en ? `All Psychological Assessments (${cat.tests.length})` : `همه آزمون‌های روان‌شناختی (${cat.tests.length} آزمون)`,
        href: `${base}/assessments/`,
        tag: en ? 'Tests' : 'آزمون‌ها',
      });
      replyParts.push(
        en
          ? `We offer ${cat.tests.length} standardized online psychological assessments with instant radar charts and downloadable PDF reports.`
          : `در بخش آزمون‌های روان‌شناختی سایت، ${cat.tests.length} آزمون استاندارد (از جمله غربالگری شناختی کودکان، شخصیت، آمادگی ازدواج، استعدادیابی تحصیلی/شغلی و سلامت هیجانی) همراه با نمودار رادار و گزارش PDF آنی در دسترس است.`,
      );
    }

    if (!isPureGreeting && wantsBooking) {
      matchedLinks.push({
        label: en ? 'Book Online or In-Person Session' : 'تقویم رزرو نوبت (حضوری و آنلاین)',
        href: `${base}/profile/#calendar`,
        tag: en ? 'Booking' : 'نوبت‌دهی',
      });
      for (const s of services.slice(0, 2)) {
        matchedLinks.push({
          label: en ? s.title_en || s.title_fa : s.title_fa,
          href: `${base}/services/${s.slug}/`,
          tag: en ? 'Service' : 'خدمت',
        });
      }
      matchedLinks.push({
        label: en ? 'View All Services' : 'همه خدمات مشاوره',
        href: `${base}/services/`,
        tag: en ? 'Services' : 'خدمات',
      });
      replyParts.push(
        en
          ? 'You can book both in-person (Tehran) and secure online video sessions directly from our booking calendar.'
          : 'برای رزرو نوبت مشاوره (حضوری در تهران یا آنلاین تصویری امن در سایت) می‌توانید مستقیماً وارد تقویم رزرو نوبت شوید یا جزئیات خدمات را ببینید.',
      );
    }

    if (!isPureGreeting && wantsWebinars) {
      for (const w of cat.webinars.slice(0, 2)) {
        matchedLinks.push({
          label: en ? w.title_en || w.title_fa : w.title_fa,
          href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`,
          tag: en ? 'Webinar' : 'وبینار',
        });
      }
      matchedLinks.push({
        label: en ? 'Live Webinars & School Workshops' : 'وبینارها و کارگاه‌های آنلاین',
        href: `${base}/webinars/`,
        tag: en ? 'Live' : 'وبینارها',
      });
      replyParts.push(
        en
          ? `Live workshops and dedicated school webinars run directly on our platform with HD audio/video, live Q&A, PowerPoint/PDF handouts, and certificates.`
          : `کارگاه‌ها و وبینارهای مؤسسه و مدارس همکار مستقیم روی سامانهٔ اختصاصی سایت با صدا و تصویر زنده، پرسش‌وپاسخ، فایل‌های پاورپوینت/PDF و گواهی حضور برگزار می‌شوند.`,
      );
    }

    if (!isPureGreeting && wantsAcademy) {
      matchedLinks.push({
        label: en ? 'Academy & Training Courses' : 'آکادمی و دوره‌های آموزشی',
        href: `${base}/academy/`,
        tag: en ? 'Academy' : 'آکادمی',
      });
      matchedLinks.push({
        label: en ? 'Verify Certificate' : 'استعلام اصالت گواهی‌نامه',
        href: `${base}/academy/verify/`,
        tag: en ? 'Verify' : 'استعلام',
      });
      replyParts.push(
        en
          ? 'Explore structured psychology courses and verify issued certificates in our Academy section.'
          : 'در بخش آکادمی می‌توانید دوره‌های آموزشی، تکالیف، آزمون‌های پایان دوره و استعلام اصالت گواهی‌نامه‌ها را مشاهده کنید.',
      );
    }

    if (!isPureGreeting && wantsJournal) {
      for (const a of articles.slice(0, 2)) {
        matchedLinks.push({
          label: en ? a.title_en || a.title_fa : a.title_fa,
          href: `${base}/journal/${a.slug}/`,
          tag: en ? 'News/Article' : 'خبر/مقاله',
        });
      }
      matchedLinks.push({
        label: en ? 'Journal, News & Events' : 'مجله، اخبار و رویدادها',
        href: `${base}/journal/`,
        tag: en ? 'Journal' : 'مجله',
      });
      replyParts.push(
        en
          ? 'Latest institute news, event posters, and educational articles are published in the Journal & News section.'
          : 'تازه‌ترین اخبار، پوستر همایش‌ها (همگام‌سازی‌شده با تلگرام و اینستاگرام) و یادداشت‌های آموزشی در بخش مجله، اخبار و رویدادها منتشر می‌شوند.',
      );
    }

    if (!isPureGreeting && wantsTeam) {
      matchedLinks.push({
        label: en ? 'Specialists & Dr. Abolfazl Rahmani' : 'معرفی متخصصان و دکتر ابوالفضل رحمانی',
        href: `${base}/specialists/`,
        tag: en ? 'Team' : 'متخصصان',
      });
      matchedLinks.push({
        label: en ? 'About the Institute' : 'درباره مؤسسه آرامش بادصبا',
        href: `${base}/about/`,
        tag: en ? 'About' : 'درباره ما',
      });
      replyParts.push(
        en
          ? 'Meet Dr. Abolfazl Rahmani Badi (Founder, License #5797) and our specialist team on the Specialists page.'
          : 'اطلاعات تخصصی دکتر ابوالفضل رحمانی بادی (مؤسس، شماره پروانه ۵۷۹۷) و تیم متخصصان در صفحهٔ متخصصان در دسترس است.',
      );
    }

    if (!isPureGreeting && wantsContact) {
      const phone = cat.settings.phone || '021-44893005';
      const email = cat.settings.email || 'info@saba-aramesh.ir';
      const addr = en ? cat.settings.address_en || '' : cat.settings.address_fa || '';
      matchedLinks.push({
        label: en ? 'Contact & Map' : 'صفحه تماس با مرکز',
        href: `${base}/contact/`,
        tag: en ? 'Contact' : 'تماس',
      });
      matchedLinks.push({
        label: en ? 'Branches & Locations' : 'شعب و نشانی مرکز',
        href: `${base}/branches/`,
        tag: en ? 'Branches' : 'شعب',
      });
      replyParts.push(
        en
          ? `Phone: ${phone} | Mobile: 09022770662 | Email: ${email}${addr ? ` | Address: ${addr}` : ''}`
          : `تلفن ثابت: ${phone} | همراه و پذیرش: ۰۹۰۲۲۷۷۰۶۶۲ | ایمیل رسمی: ${email}${addr ? `\nنشانی: ${addr}` : ''}`,
      );
    }

    if (!isPureGreeting && wantsAccount) {
      matchedLinks.push({
        label: en ? 'Client Portal (Sign In / Sessions)' : 'پنل مراجع (جلسات و نتایج)',
        href: `${base}/account/`,
        tag: en ? 'Portal' : 'پنل مراجع',
      });
      if (!own) {
        replyParts.push(
          en
            ? 'Use the Client Portal to view your confirmed sessions, join online meetings, check assessment results, and message support.'
            : 'در پنل مراجع می‌توانید جلسات رزروشده، ورود به جلسهٔ آنلاین، تاریخچهٔ آزمون‌ها و تیکت‌های پشتیبانی خود را مدیریت کنید.',
        );
      }
    }

    if (!isPureGreeting && wantsFaq) {
      matchedLinks.push({
        label: en ? 'Frequently Asked Questions' : 'پرسش‌های متداول',
        href: `${base}/faq/`,
        tag: 'FAQ',
      });
      matchedLinks.push({
        label: en ? 'Terms & Cancellation Policy' : 'قوانین و مقررات',
        href: `${base}/terms/`,
        tag: en ? 'Terms' : 'قوانین',
      });
      matchedLinks.push({
        label: en ? 'Privacy & Confidentiality' : 'حریم خصوصی',
        href: `${base}/privacy/`,
        tag: en ? 'Privacy' : 'محرمانگی',
      });
    }

    if (!isPureGreeting && tokens.length > 0) {
      for (const item of cat.cms) {
        const hay = normalizeText(`${item.title_fa} ${item.title_en} ${item.summary_fa} ${item.summary_en}`).toLowerCase();
        if (tokens.some((w) => hasWholeToken(hay, w))) {
          const sec = item.kind === 'service' ? 'services' : item.kind === 'course' ? 'academy' : 'journal';
          const href = item.kind === 'course' ? `${base}/academy/` : `${base}/${sec}/${item.slug}/`;
          const tag = item.kind === 'service' ? (en ? 'Service' : 'خدمت') : item.kind === 'course' ? (en ? 'Course' : 'دوره') : (en ? 'Article' : 'مقاله');
          matchedLinks.push({
            label: en ? item.title_en || item.title_fa : item.title_fa,
            href,
            tag,
          });
        }
      }
    }

    if (matchedLinks.length === 0 || isPureGreeting) {
      matchedLinks.push(
        { label: en ? 'Book an Appointment' : 'رزرو نوبت مشاوره', href: `${base}/profile/#calendar`, tag: en ? 'Booking' : 'نوبت‌دهی' },
        { label: en ? 'Psychological Assessments' : 'آزمون‌های روان‌شناختی', href: `${base}/assessments/`, tag: en ? 'Tests' : 'آزمون‌ها' },
        { label: en ? 'Webinars & Workshops' : 'وبینارها و کارگاه‌ها', href: `${base}/webinars/`, tag: en ? 'Live' : 'وبینارها' },
        { label: en ? 'Counseling Services' : 'خدمات مشاوره', href: `${base}/services/`, tag: en ? 'Services' : 'خدمات' },
        { label: en ? 'Contact & Address' : 'تماس و نشانی مرکز', href: `${base}/contact/`, tag: en ? 'Contact' : 'تماس' },
      );
    }

    const finalLinks = dedupeLinks(matchedLinks, 5);

    const compactCatalog = {
      contact: {
        phone: cat.settings.phone || '021-44893005',
        mobile: '09022770662',
        email: cat.settings.email || 'info@saba-aramesh.ir',
        address: en ? cat.settings.address_en : cat.settings.address_fa,
      },
      services: services.slice(0, 8).map((s: any) => ({ title: en ? s.title_en : s.title_fa, href: `${base}/services/${s.slug}/` })),
      assessments: cat.tests.slice(0, 12).map((t: any) => ({ title: en ? t.title_en || t.title_fa : t.title_fa, href: `${base}/assessments/?slug=${encodeURIComponent(t.slug)}` })),
      webinars: cat.webinars.slice(0, 6).map((w: any) => ({ title: en ? w.title_en || w.title_fa : w.title_fa, href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`, status: w.status })),
      suggested_buttons_shown_below: finalLinks,
      signed_in_account_anonymized: own
        ? {
            upcoming_sessions: own.confirmed.map((x: any) => ({ mode: x.mode, starts_at: x.starts_at })),
            temporary_holds_count: own.holds.length,
            past_sessions_count: own.past_count,
            active_packages: own.packages.map((p: any) => ({ title: en ? p.title_en || p.title_fa : p.title_fa, remaining: p.remaining_sessions })),
            support_threads_count: own.threads.length,
            completed_assessments_count: own.submissions.length,
            saved_courses_count: own.saved_courses.length,
            registered_webinars: own.webinars.map((w: any) => ({ slug: w.slug, title: en ? w.title_en || w.title_fa : w.title_fa, status: w.status })),
          }
        : null,
    };

    const sysPrompt = en
      ? 'You are the warm, concise AI guide of Aramesh Badsaba Educational Psychology Institute (founder Dr. Abolfazl Rahmani Badi). Answer in 2-4 clear sentences in English. Clickable buttons for suggested_buttons_shown_below are displayed automatically right beneath your reply, so DO NOT write raw URLs (like https://...) or redundant markdown links; if you include a link, ONLY use exact relative paths from the catalog as [Title](/exact-path/). Never diagnose medically (emergencies: 115/123). Never discuss admin panels.'
      : 'تو دستیار هوشمند رسمی، گرم و حرفه‌ای مؤسسه روان‌شناسی آموزشی آرامش بادصبا (به مدیریت دکتر ابوالفضل رحمانی بادی) هستی. در ۲ تا ۴ جملهٔ روان و شفاف به فارسی پاسخ بده. دکمه‌های کلیک‌پذیر بخش‌های مرتبط به‌صورت خودکار زیر پیام تو نمایش داده می‌شوند، بنابراین هرگز آدرس خام اینترنتی (مثل https://...) ننویس و اگر لینکی داخل متن می‌آوری فقط از مسیر نسبی دقیق کاتالوگ به شکل [عنوان](/path/) استفاده کن. برای سلام ساده، خوشامد کوتاه بگو و بپرس در کدام بخش (نوبت‌دهی، آزمون‌ها، وبینارها یا خدمات) کمک می‌خواهند. هرگز تشخیص پزشکی نده و درباره پنل مدیریت صحبت نکن.';

    const rawAiReply = await callAiProxy(
      sysPrompt,
      `Live public catalog:\n${JSON.stringify(compactCatalog)}\n\nVisitor question:\n${scrubPii(rawMsg)}`,
      false,
    );

    const aiReply = rawAiReply
      ? sanitizeAiReply(
          rawAiReply,
          en,
          validStatic,
          validTestSlugs,
          validServiceSlugs,
          validArticleSlugs,
          validWebinarSlugs,
        )
      : null;

    const fallbackReply =
      replyParts.length > 0
        ? replyParts.join('\n\n')
        : en
          ? 'Welcome to Aramesh Badsaba Educational Psychology Institute. I can guide you to counseling sessions, standardized psychological assessments, live webinars, academy courses, specialists, or contact info. Choose a button below or tell me how I can help!'
          : 'سلام و خوش آمدید به مؤسسه روان‌شناسی آموزشی آرامش بادصبا. در هر یک از بخش‌های رزرو نوبت مشاوره، آزمون‌های روان‌شناختی، وبینارها، آکادمی یا اطلاعات تماس در کنارتان هستم. می‌توانید از دکمه‌های زیر انتخاب کنید یا سؤالتان را بنویسید.';

    return {
      reply: aiReply || fallbackReply,
      links: finalLinks,
      ai_powered: Boolean(aiReply),
      signed_in: Boolean(own),
    };
  }

  @Post('assessment-insight')
  @Header('Cache-Control', 'no-store')
  async assessmentInsight(@Body() b: Record<string, any>) {
    const en = b?.lang === 'en';
    const base = en ? '/en' : '';
    const testTitle = normalizeText(b?.test_title).slice(0, 160) || (en ? 'Psychological Assessment' : 'آزمون روان‌شناختی');
    const overallLabel = normalizeText(b?.overall_label).slice(0, 120);
    const subscalesRaw = Array.isArray(b?.subscales) ? b.subscales.slice(0, 20) : [];

    const parsed = subscalesRaw
      .map((s: any) => {
        const score = Number(s?.score ?? 0);
        const max = Math.max(1, Number(s?.max ?? 100));
        const pct = Math.round(Math.min(100, Math.max(0, (score / max) * 100)));
        return {
          name: normalizeText(s?.name).slice(0, 100),
          score,
          max,
          pct,
          level: normalizeText(s?.level).slice(0, 60),
        };
      })
      .filter((x: any) => x.name);

    const sortedHigh = [...parsed].sort((a, b2) => b2.pct - a.pct);
    const sortedLow = [...parsed].sort((a, b2) => a.pct - b2.pct);
    const topHigh = sortedHigh.slice(0, 2);
    const topLow = sortedLow.slice(0, 2);

    const cat = await this.loadPublicCatalog();
    const links: NavLink[] = [
      { label: en ? 'Book a Specialist Review Session' : 'رزرو جلسه تحلیل تخصصی گزارش با روان‌شناس', href: `${base}/profile/#calendar`, tag: en ? 'Booking' : 'نوبت‌دهی' },
      { label: en ? 'Explore Related Academy Courses' : 'مشاهده دوره‌های آموزشی آکادمی', href: `${base}/academy/`, tag: en ? 'Academy' : 'آکادمی' },
    ];
    if (cat.webinars.length) {
      const w = cat.webinars[0];
      links.push({
        label: en ? `Upcoming Webinar: ${w.title_en || w.title_fa}` : `وبینار پیش‌رو: ${w.title_fa}`,
        href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`,
        tag: en ? 'Webinar' : 'وبینار',
      });
    }

    const aiPrompt = `Assessment: ${testTitle}\nOverall: ${overallLabel || 'N/A'}\nSubscales (NO PII): ${JSON.stringify(parsed)}\nReturn ONLY JSON: {"summary":"","priorities":["",""],"strengths":["",""],"next_steps":["",""]}. Language: ${en ? 'English' : 'Persian'}. Educational screening guidance only; not a clinical diagnosis.`;
    const aiRaw = await callAiProxy(
      'You are an educational psychology screening synthesizer for Aramesh Badsaba Institute. Output strictly valid JSON without markdown fences. Never diagnose.',
      aiPrompt,
      true,
    );

    if (aiRaw) {
      try {
        const cleaned = aiRaw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const obj = JSON.parse(cleaned);
        if (obj && typeof obj.summary === 'string') {
          return {
            summary: obj.summary,
            priorities: Array.isArray(obj.priorities) ? obj.priorities.slice(0, 4) : [],
            strengths: Array.isArray(obj.strengths) ? obj.strengths.slice(0, 4) : [],
            next_steps: Array.isArray(obj.next_steps) ? obj.next_steps.slice(0, 4) : [],
            links: dedupeLinks(links, 4),
            ai_powered: true,
          };
        }
      } catch {}
    }

    const highNames = topHigh.map((x) => `${x.name} (${x.pct}%)`).join(en ? ', ' : '، ');
    const lowNames = topLow.map((x) => `${x.name} (${x.pct}%)`).join(en ? ', ' : '، ');

    return {
      summary: en
        ? `Multivariate profile for "${testTitle}"${overallLabel ? ` (overall indicator: ${overallLabel})` : ''}: the highest relative elevations appear in ${highNames || 'key subscales'}, while the lowest scores appear in ${lowNames || 'baseline areas'}. Reviewing this pattern together with a specialist provides accurate context.`
        : `تحلیل هم‌زمان نیمرخ «${testTitle}»${overallLabel ? ` (شاخص کلی: ${overallLabel})` : ''}: بیشترین برجستگی نسبی در خرده‌مقیاس‌های ${highNames || 'اصلی'} و کمترین نمره در ${lowNames || 'بخش‌های پایه'} مشاهده می‌شود. بررسی یکپارچهٔ این الگو در کنار مصاحبهٔ تخصصی دقیق‌ترین مسیر مداخله را مشخص می‌کند.`,
      priorities: topHigh.map((x) =>
        en
          ? `Review "${x.name}" (${x.score}/${x.max} — ${x.level || `${x.pct}%`}) with targeted practical strategies.`
          : `بررسی تخصصی خرده‌مقیاس «${x.name}» (${x.score} از ${x.max} — ${x.level || `${x.pct}٪`}) و اولویت‌دهی در برنامه پیگیری.`,
      ),
      strengths: topLow.map((x) =>
        en
          ? `Compare baseline area "${x.name}" (${x.score}/${x.max}) as a reference point across follow-up assessments.`
          : `در نظر گرفتن وضعیت «${x.name}» (${x.score} از ${x.max}) به‌عنوان نقطه مرجع در ارزیابی‌های دوره‌ای بعدی.`,
      ),
      next_steps: en
        ? [
            'Download or print the PDF report to share in a consultation session.',
            'Book an online or in-person specialist review session if elevated domains affect daily functioning.',
            'Re-assess after 6–8 weeks of guided intervention to track measurable progress.',
          ]
        : [
            'نسخه PDF گزارش را ذخیره یا چاپ کنید تا در جلسه مشاوره در اختیار متخصص قرار گیرد.',
            'در صورت تأثیر ابعاد برجسته بر تحصیل، کار یا روابط روزمره، یک جلسه تفسیر تخصصی رزرو کنید.',
            'پس از ۶ تا ۸ هفته مداخله یا تمرین هدفمند، آزمون را برای سنجش پیشرفت مجدداً تکرار کنید.',
          ],
      links: dedupeLinks(links, 4),
      ai_powered: false,
    };
  }

  @Post('protocol-assist')
  @UseGuards(ProtocolStaffGuard)
  @Header('Cache-Control', 'no-store')
  async protocolAssist(@Body() b: Record<string, any>) {
    const en = b?.lang === 'en';
    const protoKey = String(b?.protocol_key || 'CBT').toUpperCase();
    const guide = (PROTOCOL_GUIDES[protoKey] || PROTOCOL_GUIDES.CBT)[en ? 'en' : 'fa'];
    const sessionNum = Math.max(1, Math.min(60, Number(b?.session_number || 1) || 1));
    const status = normalizeText(b?.status || 'completed').slice(0, 40);
    const safeNotes = scrubPii(normalizeText(b?.notes).slice(0, 1500));
    const safeHw = scrubPii(normalizeText(b?.homework_status).slice(0, 400));

    const aiRaw = await callAiProxy(
      'You are a clinical supervision assistant for licensed psychologists. Output strictly valid JSON without fences: {"session_summary":"","homework_ideas":["","",""],"next_session_checklist":["","",""],"clinical_cautions":""}. Never include identifying info.',
      `Protocol: ${protoKey}\nSession #${sessionNum} (${status})\nHomework status: ${safeHw || 'N/A'}\nDe-identified session notes: ${safeNotes || 'N/A'}\nLanguage: ${en ? 'English' : 'Persian'}`,
      true,
    );

    if (aiRaw) {
      try {
        const cleaned = aiRaw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const obj = JSON.parse(cleaned);
        if (obj && typeof obj.session_summary === 'string') {
          return {
            session_summary: obj.session_summary,
            homework_ideas: Array.isArray(obj.homework_ideas) ? obj.homework_ideas.slice(0, 4) : guide.homework,
            next_session_checklist: Array.isArray(obj.next_session_checklist)
              ? obj.next_session_checklist.slice(0, 4)
              : guide.next,
            clinical_cautions: obj.clinical_cautions || guide.caution,
            ai_powered: true,
          };
        }
      } catch {}
    }

    return {
      session_summary: en
        ? `${protoKey} — Session #${sessionNum} (${status}). Core focus: ${guide.focus}.${safeHw ? ` Homework status noted: ${safeHw}.` : ''}`
        : `پروتکل ${protoKey} — جلسه ${sessionNum} (${status}). محور تخصصی: ${guide.focus}.${safeHw ? ` وضعیت تکلیف ثبت‌شده: ${safeHw}.` : ''}`,
      homework_ideas: guide.homework,
      next_session_checklist: guide.next,
      clinical_cautions: guide.caution,
      ai_powered: false,
    };
  }
}
