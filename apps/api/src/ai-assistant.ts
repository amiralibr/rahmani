import {
  BadRequestException,
  Body,
  Controller,
  Header,
  Inject,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ProtocolStaffGuard } from './therapy-protocols';

type NavLink = { label: string; href: string; tag?: string };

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

async function callAiProxy(
  systemPrompt: string,
  userPrompt: string,
  expectJson = false,
): Promise<string | null> {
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
      signal: AbortSignal.timeout(13000),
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

  @Post('chat')
  @Header('Cache-Control', 'no-store')
  async chat(@Body() b: Record<string, any>) {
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
          ? 'I only have access to public sections of Aramesh Badsaba Institute (services, assessments, webinars, academy, specialists, articles, and booking). For privacy and security, I cannot access administrative panels, staff accounts, or private client/clinical records.'
          : 'من فقط به بخش‌های عمومی سایت مؤسسه آرامش بادصبا (خدمات، آزمون‌ها، وبینارها، آکادمی، متخصصان، اخبار و نوبت‌دهی) دسترسی دارم و به‌دلیل حفظ محرمانگی و امنیت، هیچ دسترسی به پنل مدیریت، حساب کارمندان یا پرونده‌های مراجعان ندارم. اگر دنبال نوبت‌دهی، آزمون یا اطلاعات تماس هستید در خدمتم.',
        links: dedupeLinks([
          { label: en ? 'Book an Appointment' : 'رزرو نوبت مشاوره', href: `${base}/profile/#calendar` },
          { label: en ? 'Psychological Assessments' : 'آزمون‌های روان‌شناختی', href: `${base}/assessments/` },
          { label: en ? 'Contact Us' : 'تماس با مرکز', href: `${base}/contact/` },
        ]),
        ai_powered: false,
      };
    }

    const cat = await this.loadPublicCatalog();
    const services = cat.cms.filter((x: any) => x.kind === 'service');
    const courses = cat.cms.filter((x: any) => x.kind === 'course');
    const articles = cat.cms.filter((x: any) => x.kind === 'article');

    const matchedLinks: NavLink[] = [];
    const replyParts: string[] = [];

    const wantsBooking = /(نوبت|رزرو|وقت|مشاوره|ویزیت|هزینه جلسه|تعرفه|آنلاین|حضوری|book|appointment|schedule|session|consult|fee)/i.test(rawMsg);
    const wantsTests = /(آزمون|تست|غربالگری|هوش|کودک|شخصیت|ازدواج|اضطراب|افسردگی|تحصیلی|شغلی|استعداد|زوج|بیش.?فعالی|test|assess|screen|iq|cognitive|personality|marriage|anxiety|career)/i.test(rawMsg);
    const wantsWebinars = /(وبینار|کارگاه|مدرسه|مدارس|سمینار|همایش|پاورپوینت|لایو|webinar|workshop|school|seminar|live)/i.test(rawMsg);
    const wantsAcademy = /(آکادمی|دوره|آموزش|گواهی|استعلام|کلاس|academy|course|cert|verify)/i.test(rawMsg);
    const wantsJournal = /(خبر|اخبار|رویداد|مقاله|مجله|پوستر|تلگرام|اینستا|news|event|article|journal|blog)/i.test(rawMsg);
    const wantsTeam = /(متخصص|دکتر|رحمانی|روان.?شناس|تیم|همکاری|استخدام|specialist|doctor|rahmani|team|psychologist)/i.test(rawMsg);
    const wantsContact = /(آدرس|نشانی|تلفن|شماره|تماس|ساعت کار|شعبه|کجاست|تهران|اشرفی|address|phone|contact|branch|location|hours|email)/i.test(rawMsg);
    const wantsAccount = /(پنل مراجع|حساب کاربری|ورود|ثبت.?نام|پروفایل|نتایج من|account|portal|login|sign in|my result)/i.test(rawMsg);
    const wantsFaq = /(سوال|سؤال|راهنما|لغو|کنسل|قوانین|حریم خصوصی|faq|policy|cancel|privacy|terms)/i.test(rawMsg);

    // Match specific tests by keyword
    const matchedTests = cat.tests.filter((t: any) => {
      const hay = normalizeText(`${t.title_fa || ''} ${t.title_en || ''} ${t.slug || ''} ${t.summary_fa || ''} ${t.description_fa || ''}`).toLowerCase();
      const tokens = low.split(/\s+/).filter((w) => w.length >= 3);
      return tokens.some((tok) => hay.includes(tok));
    });

    if (wantsTests || matchedTests.length > 0) {
      for (const t of matchedTests.slice(0, 3)) {
        matchedLinks.push({
          label: en ? t.title_en || t.title_fa : t.title_fa,
          href: `${base}/assessments/?test=${encodeURIComponent(t.slug)}`,
          tag: en ? 'Assessment' : 'آزمون',
        });
      }
      matchedLinks.push({
        label: en ? `All Psychological Assessments (${cat.tests.length})` : `مشاهده همه آزمون‌های روان‌شناختی (${cat.tests.length} آزمون)`,
        href: `${base}/assessments/`,
        tag: en ? 'Tests' : 'آزمون‌ها',
      });
      replyParts.push(
        en
          ? `We offer ${cat.tests.length} standardized online psychological assessments (including child cognitive screening, personality, academic/career, marriage readiness, and emotional wellbeing) with instant radar charts and downloadable PDF reports.`
          : `در بخش آزمون‌های روان‌شناختی سایت، ${cat.tests.length} آزمون استاندارد (از جمله غربالگری شناختی کودکان، شخصیت، آمادگی ازدواج، استعدادیابی تحصیلی/شغلی و سلامت هیجانی) همراه با نمودار رادار و گزارش PDF آنی در دسترس است.`,
      );
    }

    if (wantsBooking) {
      for (const s of services.slice(0, 2)) {
        matchedLinks.push({
          label: en ? s.title_en || s.title_fa : s.title_fa,
          href: `${base}/services/${s.slug}/`,
          tag: en ? 'Service' : 'خدمت',
        });
      }
      matchedLinks.push({
        label: en ? 'Book Online or In-Person Session' : 'تقویم رزرو نوبت (حضوری و آنلاین)',
        href: `${base}/profile/#calendar`,
        tag: en ? 'Booking' : 'نوبت‌دهی',
      });
      matchedLinks.push({
        label: en ? 'View All Services' : 'همه خدمات مشاوره',
        href: `${base}/services/`,
      });
      replyParts.push(
        en
          ? 'You can book both in-person (Tehran) and secure online video sessions directly from our booking calendar.'
          : 'برای رزرو نوبت مشاوره (حضوری در تهران یا آنلاین تصویری امن در سایت) می‌توانید مستقیماً وارد تقویم رزرو نوبت شوید یا جزئیات خدمات را ببینید.',
      );
    }

    if (wantsWebinars) {
      for (const w of cat.webinars.slice(0, 2)) {
        matchedLinks.push({
          label: en ? w.title_en || w.title_fa : w.title_fa,
          href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`,
          tag: en ? 'Webinar' : 'وبینار',
        });
      }
      matchedLinks.push({
        label: en ? 'Live Webinars & School Workshops' : 'صفحه وبینارها و کارگاه‌های آنلاین',
        href: `${base}/webinars/`,
        tag: en ? 'Live' : 'وبینارها',
      });
      replyParts.push(
        en
          ? `Live workshops and dedicated school webinars run directly on our platform with HD audio/video, live chat, PowerPoint/PDF handouts, attendance export, and certificates.${cat.webinars.length ? ` Currently ${cat.webinars.length} upcoming/live webinar(s) are open.` : ''}`
          : `کارگاه‌ها و وبینارهای مؤسسه و مدارس همکار مستقیم روی سامانهٔ اختصاصی سایت با صدا و تصویر زنده، چت، فایل‌های پاورپوینت و PDF، حضوروغیاب و گواهی حضور برگزار می‌شوند.${cat.webinars.length ? ` هم‌اکنون ${cat.webinars.length} وبینار فعال در فهرست قرار دارد.` : ''}`,
      );
    }

    if (wantsAcademy) {
      for (const c of courses.slice(0, 2)) {
        matchedLinks.push({
          label: en ? c.title_en || c.title_fa : c.title_fa,
          href: `${base}/academy/`,
          tag: en ? 'Course' : 'دوره',
        });
      }
      matchedLinks.push({
        label: en ? 'Academy & Training Courses' : 'آکادمی و دوره‌های آموزشی',
        href: `${base}/academy/`,
      });
      matchedLinks.push({
        label: en ? 'Verify Certificate' : 'استعلام اصالت گواهی‌نامه',
        href: `${base}/academy/verify/`,
      });
      replyParts.push(
        en
          ? 'Explore structured psychology courses and verify issued certificates in our Academy section.'
          : 'در بخش آکادمی می‌توانید دوره‌های آموزشی، تکالیف، آزمون‌های پایان دوره و استعلام اصالت گواهی‌نامه‌ها را مشاهده کنید.',
      );
    }

    if (wantsJournal) {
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
      });
      replyParts.push(
        en
          ? 'Latest institute news, event posters, and educational articles are published in the Journal & News section.'
          : 'تازه‌ترین اخبار، پوستر همایش‌ها (همگام‌سازی‌شده با تلگرام و اینستاگرام) و یادداشت‌های آموزشی در بخش مجله، اخبار و رویدادها منتشر می‌شوند.',
      );
    }

    if (wantsTeam) {
      matchedLinks.push({
        label: en ? 'Specialists & Dr. Abolfazl Rahmani' : 'معرفی متخصصان و دکتر ابوالفضل رحمانی',
        href: `${base}/specialists/`,
      });
      matchedLinks.push({
        label: en ? 'About the Institute' : 'درباره مؤسسه آرامش بادصبا',
        href: `${base}/about/`,
      });
      replyParts.push(
        en
          ? 'Meet Dr. Abolfazl Rahmani Badi (Founder, License #5797) and our specialist team on the Specialists page.'
          : 'اطلاعات تخصصی دکتر ابوالفضل رحمانی بادی (مؤسس، شماره پروانه ۵۷۹۷) و تیم متخصصان و همچنین فرم درخواست همکاری متخصصان در صفحهٔ متخصصان در دسترس است.',
      );
    }

    if (wantsContact) {
      const phone = cat.settings.phone || '021-44893005';
      const email = cat.settings.email || 'info@saba-aramesh.ir';
      const addr = en ? cat.settings.address_en || '' : cat.settings.address_fa || '';
      matchedLinks.push({
        label: en ? 'Contact & Map' : 'صفحه تماس با مرکز',
        href: `${base}/contact/`,
      });
      matchedLinks.push({
        label: en ? 'Branches & Locations' : 'شعب و نشانی مرکز',
        href: `${base}/branches/`,
      });
      replyParts.push(
        en
          ? `Phone: ${phone} | Mobile: 09022770662 | Email: ${email}${addr ? ` | Address: ${addr}` : ''}`
          : `تلفن ثابت: ${phone} | همراه و پذیرش: ۰۹۰۲۲۷۷۰۶۶۲ | ایمیل رسمی: ${email}${addr ? `\nنشانی: ${addr}` : ''}`,
      );
    }

    if (wantsAccount) {
      matchedLinks.push({
        label: en ? 'Client Portal (Sign In / Sessions)' : 'ورود به پنل مراجع (جلسات و نتایج)',
        href: `${base}/account/`,
      });
      replyParts.push(
        en
          ? 'Use the Client Portal to view your confirmed sessions, join online meetings, check assessment results, and message support.'
          : 'در پنل مراجع می‌توانید جلسات رزروشده، ورود به جلسهٔ آنلاین، تاریخچهٔ آزمون‌ها و تیکت‌های پشتیبانی خود را مدیریت کنید.',
      );
    }

    if (wantsFaq) {
      matchedLinks.push({
        label: en ? 'Frequently Asked Questions' : 'پرسش‌های متداول (FAQ)',
        href: `${base}/faq/`,
      });
      matchedLinks.push({
        label: en ? 'Terms & Cancellation Policy' : 'قوانین و مقررات',
        href: `${base}/terms/`,
      });
      matchedLinks.push({
        label: en ? 'Privacy & Confidentiality' : 'حریم خصوصی و محرمانگی',
        href: `${base}/privacy/`,
      });
    }

    // Also match general CMS entries by query keywords
    const queryWords = low.split(/\s+/).filter((w) => w.length >= 3);
    if (queryWords.length) {
      for (const item of cat.cms) {
        const hay = normalizeText(`${item.title_fa} ${item.title_en} ${item.summary_fa} ${item.summary_en}`).toLowerCase();
        if (queryWords.some((w) => hay.includes(w))) {
          const sec = item.kind === 'service' ? 'services' : item.kind === 'course' ? 'academy' : 'journal';
          const href = item.kind === 'course' ? `${base}/academy/` : `${base}/${sec}/${item.slug}/`;
          matchedLinks.push({
            label: en ? item.title_en || item.title_fa : item.title_fa,
            href,
          });
        }
      }
    }

    if (matchedLinks.length === 0) {
      matchedLinks.push(
        { label: en ? 'Book an Appointment' : 'رزرو نوبت مشاوره', href: `${base}/profile/#calendar` },
        { label: en ? 'Psychological Assessments' : 'آزمون‌های روان‌شناختی', href: `${base}/assessments/` },
        { label: en ? 'Webinars & Workshops' : 'وبینارها و کارگاه‌ها', href: `${base}/webinars/` },
        { label: en ? 'Services' : 'خدمات مؤسسه', href: `${base}/services/` },
        { label: en ? 'Journal & News' : 'مجله و اخبار', href: `${base}/journal/` },
        { label: en ? 'Contact Us' : 'تماس با مرکز', href: `${base}/contact/` },
      );
    }

    const finalLinks = dedupeLinks(matchedLinks, 6);

    // Optional Gemini enhancement via Cloudflare Worker proxy (strictly public catalog, zero PII)
    const compactCatalog = {
      contact: {
        phone: cat.settings.phone || '021-44893005',
        mobile: '09022770662',
        email: cat.settings.email || 'info@saba-aramesh.ir',
        address: en ? cat.settings.address_en : cat.settings.address_fa,
        telegram: 'https://t.me/moshaveraniran1',
        instagram: 'https://instagram.com/dr.rahmani.psychologist',
      },
      routes: [
        `${base}/services/`,
        `${base}/specialists/`,
        `${base}/academy/`,
        `${base}/webinars/`,
        `${base}/assessments/`,
        `${base}/journal/`,
        `${base}/branches/`,
        `${base}/faq/`,
        `${base}/contact/`,
        `${base}/profile/#calendar`,
        `${base}/account/`,
      ],
      services: services.slice(0, 8).map((s: any) => ({ slug: s.slug, title: en ? s.title_en : s.title_fa })),
      assessments: cat.tests.slice(0, 12).map((t: any) => ({ slug: t.slug, title: en ? t.title_en || t.title_fa : t.title_fa })),
      webinars: cat.webinars.slice(0, 6).map((w: any) => ({ slug: w.slug, title: en ? w.title_en || w.title_fa : w.title_fa, status: w.status })),
      suggested_links: finalLinks,
    };

    const sysPrompt = en
      ? 'You are the polite, helpful public AI guide of Aramesh Badsaba Educational Psychology Institute (saba-aramesh.ir, founder Dr. Abolfazl Rahmani Badi). Guide the visitor to the right public page using the provided live catalog. NEVER provide medical diagnosis or emergency crisis treatment (refer emergencies to 115/123). NEVER reveal or link to admin/reception panels. Keep answers concise (3-5 sentences), warm, and practical in English.'
      : 'تو دستیار هوشمند رسمی و خوش‌برخورد مؤسسه روان‌شناسی آموزشی آرامش بادصبا (saba-aramesh.ir، مؤسس دکتر ابوالفضل رحمانی بادی) هستی. فقط بر اساس کاتالوگ زندهٔ زیر مراجع را دقیق راهنمایی کن و بگو روی کدام لینک پیشنهادی کلیک کند. هرگز تشخیص قطعی پزشکی/بالینی نده (در بحران فوری اورژانس ۱۱۵ یا خط ۱۲۳ را معرفی کن). هرگز دربارهٔ پنل مدیریت یا داده‌های محرمانه صحبت نکن. پاسخ کوتاه، شفاف و ۳ تا ۵ جمله‌ای به فارسی روان بده.';

    const aiReply = await callAiProxy(
      sysPrompt,
      `Live public catalog:\n${JSON.stringify(compactCatalog)}\n\nVisitor question:\n${scrubPii(rawMsg)}`,
      false,
    );

    const fallbackReply =
      replyParts.length > 0
        ? replyParts.join('\n\n')
        : en
          ? 'Welcome to Aramesh Badsaba Educational Psychology Institute. I can guide you to counseling services, standardized psychological tests, live webinars, academy courses, specialist profiles, news, or online booking. Pick one of the links below or tell me what you need!'
          : 'خوش آمدید به مؤسسه روان‌شناسی آموزشی آرامش بادصبا. می‌توانم در انتخاب آزمون روان‌شناختی مناسب، رزرو نوبت مشاوره حضوری/آنلاین، ثبت‌نام در وبینارها و کارگاه‌ها، دوره‌های آکادمی، معرفی متخصصان یا اطلاعات تماس راهنمایی‌تان کنم. از لینک‌های زیر انتخاب کنید یا نیازتان را بنویسید.';

    return {
      reply: aiReply || fallbackReply,
      links: finalLinks,
      ai_powered: Boolean(aiReply),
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
      { label: en ? 'Book a Specialist Review Session' : 'رزرو جلسه تحلیل تخصصی گزارش با روان‌شناس', href: `${base}/profile/#calendar` },
      { label: en ? 'Explore Related Academy Courses' : 'مشاهده دوره‌های آموزشی آکادمی', href: `${base}/academy/` },
    ];
    if (cat.webinars.length) {
      const w = cat.webinars[0];
      links.push({
        label: en ? `Upcoming Webinar: ${w.title_en || w.title_fa}` : `وبینار پیش‌رو: ${w.title_fa}`,
        href: `${base}/webinars/?slug=${encodeURIComponent(w.slug)}`,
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
    // Explicitly ignore any client_id / client_ref and scrub PII from notes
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
