import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';

const LIKERT_5_AGREE = [
  { value: 0, label: 'کاملاً مخالفم', label_fa: 'کاملاً مخالفم', label_en: 'Strongly disagree' },
  { value: 1, label: 'مخالفم', label_fa: 'مخالفم', label_en: 'Disagree' },
  { value: 2, label: 'نظری ندارم', label_fa: 'نظری ندارم', label_en: 'Neutral' },
  { value: 3, label: 'موافقم', label_fa: 'موافقم', label_en: 'Agree' },
  { value: 4, label: 'کاملاً موافقم', label_fa: 'کاملاً موافقم', label_en: 'Strongly agree' },
];

const LIKERT_5_AGREE_REV = [
  { value: 4, label: 'کاملاً مخالفم', label_fa: 'کاملاً مخالفم', label_en: 'Strongly disagree' },
  { value: 3, label: 'مخالفم', label_fa: 'مخالفم', label_en: 'Disagree' },
  { value: 2, label: 'نظری ندارم', label_fa: 'نظری ندارم', label_en: 'Neutral' },
  { value: 1, label: 'موافقم', label_fa: 'موافقم', label_en: 'Agree' },
  { value: 0, label: 'کاملاً موافقم', label_fa: 'کاملاً موافقم', label_en: 'Strongly agree' },
];

const LIKERT_5_WHO = [
  { value: 0, label: '۰ — هرگز', label_fa: '۰ — هرگز', label_en: '0 — Never' },
  { value: 1, label: '۱ — به‌ندرت', label_fa: '۱ — به‌ندرت', label_en: '1 — Rarely' },
  { value: 2, label: '۲ — کمتر از نیمی از اوقات', label_fa: '۲ — کمتر از نیمی از اوقات', label_en: '2 — Less than half the time' },
  { value: 3, label: '۳ — بیش از نیمی از اوقات', label_fa: '۳ — بیش از نیمی از اوقات', label_en: '3 — More than half the time' },
  { value: 4, label: '۴ — اغلب اوقات', label_fa: '۴ — اغلب اوقات', label_en: '4 — Most of the time' },
  { value: 5, label: '۵ — همیشه', label_fa: '۵ — همیشه', label_en: '5 — All of the time' },
];

const LIKERT_7_UWES = [
  { value: 0, label: '۰ — هرگز', label_fa: '۰ — هرگز', label_en: '0 — Never' },
  { value: 1, label: '۱ — تقریباً هرگز', label_fa: '۱ — تقریباً هرگز', label_en: '1 — Almost never' },
  { value: 2, label: '۲ — به‌ندرت', label_fa: '۲ — به‌ندرت', label_en: '2 — Rarely' },
  { value: 3, label: '۳ — گاهی', label_fa: '۳ — گاهی', label_en: '3 — Sometimes' },
  { value: 4, label: '۴ — اغلب', label_fa: '۴ — اغلب', label_en: '4 — Often' },
  { value: 5, label: '۵ — خیلی زیاد', label_fa: '۵ — خیلی زیاد', label_en: '5 — Very often' },
  { value: 6, label: '۶ — هر روز', label_fa: '۶ — هر روز', label_en: '6 — Always / Every day' },
];

const LIKERT_5_SELF = [
  { value: 0, label: '۱ — خیلی کم', label_fa: '۱ — خیلی کم', label_en: '1 — Very low' },
  { value: 1, label: '۲ — کم', label_fa: '۲ — کم', label_en: '2 — Low' },
  { value: 2, label: '۳ — متوسط', label_fa: '۳ — متوسط', label_en: '3 — Moderate' },
  { value: 3, label: '۴ — زیاد', label_fa: '۴ — زیاد', label_en: '4 — High' },
  { value: 4, label: '۵ — خیلی زیاد', label_fa: '۵ — خیلی زیاد', label_en: '5 — Very high' },
];

const LIKERT_5_COP = [
  { value: 0, label: '۱ — اصلاً / هرگز', label_fa: '۱ — اصلاً / هرگز', label_en: '1 — Not at all / Never' },
  { value: 1, label: '۲ — کم / به‌ندرت', label_fa: '۲ — کم / به‌ندرت', label_en: '2 — Low / Rarely' },
  { value: 2, label: '۳ — متوسط / گاهی', label_fa: '۳ — متوسط / گاهی', label_en: '3 — Moderate / Sometimes' },
  { value: 3, label: '۴ — زیاد / اغلب', label_fa: '۴ — زیاد / اغلب', label_en: '4 — High / Often' },
  { value: 4, label: '۵ — کاملاً / همیشه', label_fa: '۵ — کاملاً / همیشه', label_en: '5 — Completely / Always' },
];

const LIKERT_5_COP_REV = [
  { value: 4, label: '۱ — اصلاً / هرگز', label_fa: '۱ — اصلاً / هرگز', label_en: '1 — Not at all / Never' },
  { value: 3, label: '۲ — کم / به‌ندرت', label_fa: '۲ — کم / به‌ندرت', label_en: '2 — Low / Rarely' },
  { value: 2, label: '۳ — متوسط / گاهی', label_fa: '۳ — متوسط / گاهی', label_en: '3 — Moderate / Sometimes' },
  { value: 1, label: '۴ — زیاد / اغلب', label_fa: '۴ — زیاد / اغلب', label_en: '4 — High / Often' },
  { value: 0, label: '۵ — کاملاً / همیشه', label_fa: '۵ — کاملاً / همیشه', label_en: '5 — Completely / Always' },
];

const NUM_PLACEHOLDER_OPTS = [
  { value: 0, label: '0', label_fa: '۰', label_en: '0' },
  { value: 100, label: '100', label_fa: '۱۰۰', label_en: '100' },
];

function pctLevels4() {
  return [
    { key: 'نیازمند مداخله', label: 'نیازمند مداخله', label_en: 'Needs intervention', max: 39, color: '#d64545' },
    { key: 'متوسط', label: 'متوسط', label_en: 'Moderate', max: 59, color: '#e5a21f' },
    { key: 'خوب', label: 'خوب', label_en: 'Good', max: 79, color: '#3b9a5a' },
    { key: 'عالی', label: 'عالی', label_en: 'Excellent', max: 100, color: '#0b7d6e' },
  ];
}

function pctLevels3() {
  return [
    { key: 'نیازمند توجه', label: 'نیازمند توجه', label_en: 'Needs attention', max: 39, color: '#d64545' },
    { key: 'متوسط', label: 'متوسط', label_en: 'Moderate', max: 69, color: '#e5a21f' },
    { key: 'بالا', label: 'بالا', label_en: 'High', max: 100, color: '#0f766e' },
  ];
}

export function buildKonkurPathwayTest() {
  const domains: Array<{
    key: string;
    short: string;
    name: string;
    name_en: string;
    icon: string;
    rec: string;
    items: Array<[string, boolean]>;
  }> = [
    {
      key: 'self_efficacy',
      short: 'خودکارآمدی',
      name: 'خودکارآمدی تحصیلی (بندورا)',
      name_en: 'Academic Self-Efficacy (Bandura)',
      icon: 'bi-lightning-charge',
      rec: 'با هدف‌های کوچک، موفقیت‌های پی‌درپی و ثبت پیشرفت، باور توانمندی را تقویت کنید.',
      items: [
        ['مطمئنم می‌توانم مباحث دشوار را با تلاش یاد بگیرم.', false],
        ['به رسیدن به تراز هدفم اطمینان دارم.', false],
        ['پس از یک آزمون ضعیف هم می‌توانم برنامه‌ام را ادامه دهم.', false],
        ['در حل مسائل سخت خودم را ناتوان می‌دانم.', true],
      ],
    },
    {
      key: 'motivation_goals',
      short: 'انگیزش و هدف',
      name: 'انگیزش و هدف‌گذاری (دسی و رایان؛ لاک و لاتهام)',
      name_en: 'Motivation & Goal-Setting (Deci & Ryan; Locke & Latham)',
      icon: 'bi-bullseye',
      rec: 'هدف را به نتیجه‌ی هفتگی قابل‌سنجش (SMART) تبدیل و دلیل درونی انتخاب رشته را مکتوب کنید.',
      items: [
        ['هدفم (رشته/دانشگاه) مشخص و برایم ارزشمند است.', false],
        ['بیشتر برای خواسته‌ی خودم درس می‌خوانم تا برای رضایت دیگران.', false],
        ['هدف‌های هفتگی قابل‌اندازه‌گیری دارم.', false],
        ['اغلب انگیزه‌ای برای درس خواندن ندارم.', true],
      ],
    },
    {
      key: 'self_regulation',
      short: 'خودتنظیمی',
      name: 'خودتنظیمی و راهبردهای مطالعه (زیمرمن؛ MSLQ)',
      name_en: 'Self-Regulation & Study Strategies (Zimmerman; MSLQ)',
      icon: 'bi-journal-check',
      rec: 'خودآزمایی و مرور فاصله‌دار (دانلوسکی ۲۰۱۳) و تحلیل خطا را جایگزین بازخوانی مکرر کنید.',
      items: [
        ['پیش از هر جلسه‌ی مطالعه، هدف مشخصی تعیین می‌کنم.', false],
        ['حین مطالعه بررسی می‌کنم مطلب را واقعاً فهمیده‌ام.', false],
        ['برای یادگیری از تست‌زنی و خودآزمایی استفاده می‌کنم.', false],
        ['اشتباهات آزمون‌ها را تحلیل و برطرف می‌کنم.', false],
      ],
    },
    {
      key: 'time_focus',
      short: 'زمان و تمرکز',
      name: 'مدیریت زمان و تمرکز',
      name_en: 'Time Management & Focus',
      icon: 'bi-stopwatch',
      rec: 'بلوک‌های مطالعه‌ی متمرکز، بازبینی هفتگی برنامه و محدودکردن دسترسی به گوشی در ساعت مطالعه.',
      items: [
        ['برنامه‌ی مطالعه‌ام را هر هفته بازبینی می‌کنم.', false],
        ['بیشتر برنامه‌ی روزانه‌ام را اجرا می‌کنم.', false],
        ['کارها را به آخرین لحظه موکول می‌کنم.', true],
        ['فضای مجازی تمرکزم را زیاد به هم می‌زند.', true],
      ],
    },
    {
      key: 'test_anxiety',
      short: 'مدیریت اضطراب',
      name: 'اضطراب امتحان (زایدنر؛ اسپیلبرگر)',
      name_en: 'Test Anxiety Management (Zeidner; Spielberger)',
      icon: 'bi-heart-pulse',
      rec: 'آزمون‌های زمان‌دار تمرینی، تنفس آهسته و بازارزیابی شناختی؛ در شدت بالا، مراجعه به روان‌شناس.',
      items: [
        ['در جلسه‌ی آزمون ذهنم خالی می‌شود.', true],
        ['پیش از آزمون دلشوره‌ی شدید دارم.', true],
        ['نگرانی از نتیجه مانع تمرکز من می‌شود.', true],
        ['برای آرام‌کردن خودم راهکار مؤثری دارم.', false],
      ],
    },
    {
      key: 'health_burnout',
      short: 'سلامت و پیشگیری فرسودگی',
      name: 'سلامت و فرسودگی تحصیلی (شافلی)',
      name_en: 'Well-Being & Burnout Prevention (Schaufeli)',
      icon: 'bi-battery-charging',
      rec: 'خواب کافی، استراحت و فعالیت بدنی؛ در تداوم خستگی و بی‌علاقگی، مشاوره بگیرید.',
      items: [
        ['حتی پس از استراحت خسته‌ام.', true],
        ['به درس خواندن بی‌علاقه شده‌ام.', true],
        ['خواب منظم و کافی (حدود ۷ تا ۹ ساعت) دارم.', false],
        ['استراحت فعال یا فعالیت بدنی منظم دارم.', false],
      ],
    },
    {
      key: 'growth_resilience',
      short: 'ذهنیت رشد',
      name: 'ذهنیت رشد و تاب‌آوری (دوِک؛ کانر–دیویدسون)',
      name_en: 'Growth Mindset & Resilience (Dweck; Connor–Davidson)',
      icon: 'bi-graph-up-arrow',
      rec: 'شکست را بازخورد بدانید و در خودگویی از واژه‌ی «هنوز» استفاده کنید.',
      items: [
        ['باور دارم توانایی‌ام با تلاش و تمرین رشد می‌کند.', false],
        ['از شکست درس می‌گیرم و ادامه می‌دهم.', false],
        ['فشار و استرس را معمولاً مدیریت می‌کنم.', false],
        ['اگر در درسی ضعیف باشم احتمالاً همیشه ضعیف می‌مانم.', true],
      ],
    },
    {
      key: 'support_env',
      short: 'حمایت و محیط',
      name: 'حمایت و محیط مطالعه',
      name_en: 'Support & Study Environment',
      icon: 'bi-house-heart',
      rec: 'گفتگوی شفاف با خانواده درباره‌ی انتظارات و ساماندهی محیط مطالعه.',
      items: [
        ['خانواده‌ام حمایت عاطفی‌ام را دارند.', false],
        ['فشار مقایسه‌ای یا انتظار غیرواقعی خانواده بر من زیاد است.', true],
        ['محل مطالعه‌ی آرام و مناسبی دارم.', false],
        ['دوستان/گروه مطالعه‌ام اثر مثبتی بر من دارند.', false],
      ],
    },
  ];

  const perfQuestions = [
    { id: 'kp_e1', text_fa: 'تراز سه آزمون آزمایشی قبل (قدیمی‌ترین — بازه ۰ تا ۱۰۰۰۰)', text_en: 'Mock exam score 3 exams ago (0–10000)', maxVal: 10000 },
    { id: 'kp_e2', text_fa: 'تراز آزمون آزمایشی میانی (بازه ۰ تا ۱۰۰۰۰)', text_en: 'Middle mock exam score (0–10000)', maxVal: 10000 },
    { id: 'kp_e3', text_fa: 'تراز آخرین آزمون آزمایشی (بازه ۰ تا ۱۰۰۰۰)', text_en: 'Latest mock exam score (0–10000)', maxVal: 10000 },
    { id: 'kp_t', text_fa: 'تراز هدف برای رشته/دانشگاه مدنظر (بالاتر از ۵۰۰۰ تا ۱۰۰۰۰)', text_en: 'Target score for desired major/university (5001–10000)', maxVal: 10000 },
    { id: 'kp_n', text_fa: 'تعداد آزمون‌های آزمایشی باقی‌مانده تا کنکور (۰ تا ۵۰)', text_en: 'Number of mock exams remaining before Konkur (0–50)', maxVal: 50 },
    { id: 'kp_ad', text_fa: 'درصد پایبندی به برنامه مطالعاتی در ماه اخیر (۰ تا ۱۰۰٪)', text_en: 'Study plan adherence % (0–100)', maxVal: 100 },
    { id: 'kp_cv', text_fa: 'درصد پوشش منابع و بودجه‌بندی تا امروز (۰ تا ۱۰۰٪)', text_en: 'Curriculum & resources coverage % to date (0–100)', maxVal: 100 },
    { id: 'kp_hr', text_fa: 'میانگین ساعت مطالعه هفتگی (۰ تا ۱۱۰ ساعت)', text_en: 'Average weekly study hours (0–110)', maxVal: 110 },
  ].map((x) => ({
    id: x.id,
    form: 'self',
    ageGroup: 'all',
    subscale: 'perf_inputs',
    qType: 'number',
    maxVal: x.maxVal,
    text_fa: x.text_fa,
    text_en: x.text_en,
    options: NUM_PLACEHOLDER_OPTS,
  }));

  const psychQuestions: any[] = [];
  let qn = 0;
  for (const d of domains) {
    for (const [txt, rev] of d.items) {
      qn++;
      psychQuestions.push({
        id: `kp_q${qn}`,
        form: 'self',
        ageGroup: 'all',
        subscale: d.key,
        reverse: rev,
        text_fa: txt,
        text_en: txt,
        options: rev ? LIKERT_5_AGREE_REV : LIKERT_5_AGREE,
      });
    }
  }

  const subscales = [
    {
      key: 'perf_inputs',
      name: 'نتایج آزمون‌های آزمایشی و رفتار مطالعه',
      name_en: 'Mock Exam Performance & Study Behaviour',
      icon: 'bi-speedometer2',
      max: 100,
      maxScore: 100,
      direction: 'direct',
      levels: pctLevels4(),
    },
    ...domains.map((d) => ({
      key: d.key,
      short: d.short,
      name: d.name,
      name_en: d.name_en,
      icon: d.icon,
      rec: d.rec,
      max: 100,
      maxScore: 100,
      direction: 'direct',
      levels: pctLevels4(),
    })),
  ];

  return {
    slug: 'konkur-success-pathway-assessment',
    title_fa: 'ارزیابی مسیر موفقیت کنکور و سال دوازدهم',
    title_en: 'Konkur & Grade 12 Success Pathway Assessment',
    description_fa: 'سنجش جامع عملکرد آزمون‌های آزمایشی، رفتار مطالعه و ۸ عامل روان‌شناختی کلیدی با پیش‌بینی تراز و تشخیص «در مسیر هدف بودن» یا «انحراف از هدف» (طراحی دکتر ابوالفضل رحمانی).',
    description_en: 'Comprehensive evaluation of mock exam trends, study adherence, and 8 core psychological factors with score projection and on-track vs. off-track pathway diagnosis.',
    instructions_fa: 'ابتدا اطلاعات عددی ۳ آزمون آزمایشی اخیر، تراز هدف، درصد پایبندی و پوشش منابع خود را دقیق وارد کنید؛ سپس به ۳۲ عبارت روان‌شناختی بر اساس وضعیت یک ماه اخیر خود پاسخ دهید.',
    instructions_en: 'First enter your recent 3 mock exam scores, target score, adherence and coverage percentages; then rate the 32 statements based on your past month.',
    schema_json: {
      scoringMode: 'konkur_pathway',
      category: 'academic',
      ageLabel_fa: 'داوطلبان کنکور و پایه دوازدهم',
      ageLabel_en: 'Konkur candidates & Grade 12',
      durationMin: 12,
      icon: 'bi-mortarboard',
      accent: '#0b4a8f',
      forms: ['self'],
      ageGroups: ['all'],
      subscales,
      questions: [...perfQuestions, ...psychQuestions],
      scientificBasis_fa: 'مبانی علمی: خودکارآمدی (Bandura)، نظریه‌ی خودتعیین‌گری (Ryan & Deci)، هدف‌گذاری (Locke & Latham)، یادگیری خودتنظیم (Zimmerman, Pintrich)، یادگیری مؤثر (Dunlosky 2013)، اضطراب امتحان (Zeidner)، فرسودگی تحصیلی (Schaufeli)، ذهنیت رشد (Dweck)، تاب‌آوری (Connor–Davidson)، اهمال‌کاری (Steel). برای پیگیری انحراف، ارزیابی را هر ۴ تا ۶ هفته تکرار کنید.',
      defaultRecommendations: [
        'همه‌ی مؤلفه‌ها در سطح مطلوب است؛ روند فعلی مطالعه و تحلیل آزمون را حفظ کنید.',
        'برای پیگیری مستمر مسیر و جلوگیری از انحراف، این ارزیابی را هر ۴ تا ۶ هفته یک‌بار تکرار کنید.',
      ],
    },
  };
}

export function buildEmployeeCompetencyTest() {
  const N: Record<string, string> = {
    E: 'برون‌گرایی',
    A: 'سازگاری',
    C: 'وجدان‌گرایی',
    S: 'ثبات هیجانی',
    O: 'گشودگی',
  };

  const BIG_RAW: Array<[string, string, number]> = [
    ['E', 'در جمع‌ها اجتماعی و پرانرژی هستم', 0],
    ['A', 'به احساسات و نیاز دیگران توجه می‌کنم', 0],
    ['C', 'کارهایم را برنامه‌ریزی‌شده انجام می‌دهم', 0],
    ['S', 'زیر فشار آرام می‌مانم', 0],
    ['O', 'نسبت به ایده‌های تازه کنجکاو هستم', 0],
    ['E', 'در جمع‌های جدید کم‌حرف می‌شوم', 1],
    ['A', 'با دیگران تند برخورد می‌کنم', 1],
    ['C', 'کارها را به آخرین لحظه موکول می‌کنم', 1],
    ['S', 'به‌سرعت مضطرب می‌شوم', 1],
    ['O', 'از تغییر روال کار پرهیز می‌کنم', 1],
    ['E', 'به‌راحتی با افراد تازه ارتباط می‌گیرم', 0],
    ['A', 'به همکارانم اعتماد می‌کنم', 0],
    ['C', 'در جزئیات کار دقت دارم', 0],
    ['S', 'خلق‌وخویم ثابت است', 0],
    ['O', 'یادگیری مهارت‌های جدید برایم جذاب است', 0],
    ['E', 'ترجیح می‌دهم تنها کار کنم', 1],
    ['A', 'از مشکلات دیگران زود کلافه می‌شوم', 1],
    ['C', 'وسایل و محیط کارم نامرتب است', 1],
    ['S', 'نگرانی‌ها ذهنم را درگیر می‌کنند', 1],
    ['O', 'روال آشنا را به راه‌حل نو ترجیح می‌دهم', 1],
    ['E', 'گفت‌وگوها را پیش می‌برم', 0],
    ['A', 'در اختلاف‌ها دنبال تفاهم هستم', 0],
    ['C', 'کارها را تا پایان پیگیری می‌کنم', 0],
    ['S', 'پس از شکست زود به حالت عادی برمی‌گردم', 0],
    ['O', 'تفکر خلاق دارم', 0],
    ['E', 'محیط شلوغ مرا خسته می‌کند', 1],
    ['A', 'در مذاکره حاضر به کوتاه‌آمدن نیستم', 1],
    ['C', 'به قول‌هایم پایبندم', 0],
    ['S', 'با کوچک‌ترین مشکل ناراحت می‌شوم', 1],
    ['O', 'به مسائل انتزاعی علاقه‌ای ندارم', 1],
  ];

  const WHO_RAW = [
    'در دو هفته گذشته احساس شادی و روحیه خوب داشته‌ام',
    'در دو هفته گذشته احساس آرامش و آسودگی داشته‌ام',
    'در دو هفته گذشته احساس فعال و پرانرژی بودن داشته‌ام',
    'در دو هفته گذشته با احساس طراوت و استراحت از خواب بیدار شده‌ام',
    'در دو هفته گذشته زندگی روزمره‌ام پر از چیزهای مورد علاقه‌ام بوده است',
  ];

  const UW_RAW: Array<[string, string]> = [
    ['نیرومندی', 'در محل کار سرشار از انرژی هستم'],
    ['فداکاری', 'به شغلم علاقه‌مند و مشتاق هستم'],
    ['جذب‌شدن', 'وقتی با تمرکز کار می‌کنم احساس خوشی دارم'],
    ['نیرومندی', 'در کارم قوی و پرنشاط هستم'],
    ['فداکاری', 'کارم الهام‌بخش من است'],
    ['جذب‌شدن', 'غرق کارم می‌شوم'],
    ['نیرومندی', 'صبح‌ها با میل برای رفتن سر کار بیدار می‌شوم'],
    ['فداکاری', 'به کارم افتخار می‌کنم'],
    ['جذب‌شدن', 'کار مرا با خود می‌برد'],
  ];

  const SJ_RAW: Array<[string, string[], number[]]> = [
    ['ارباب‌رجوعی خشمگین بدون مدارک کامل آمده است.', ['بدون توضیح درخواستش را رد می‌کنم', 'آرام گوش می‌دهم و مدارک لازم و مسیر تکمیل را توضیح می‌دهم', 'برای خلاص‌شدن، کار را خارج از ضوابط انجام می‌دهم', 'او را به سرپرست ارجاع می‌دهم'], [0, 3, 0, 1]],
    ['همکارم مرتب کارش را دیر تحویل می‌دهد و پروژه تیمی عقب می‌افتد.', ['بی‌سروصدا کار او را خودم انجام می‌دهم', 'ابتدا با او گفت‌وگو می‌کنم و علت را می‌پرسم', 'مستقیم به مدیر گزارش می‌دهم', 'از او فاصله می‌گیرم'], [1, 3, 2, 0]],
    ['مدیر دستوری شفاهی می‌دهد که با مقررات هم‌خوان نیست.', ['اجرا می‌کنم چون مدیر مسئول است', 'محترمانه مغایرت را یادآوری می‌کنم و دستور کتبی یا اصلاح می‌خواهم', 'اجرا نمی‌کنم و چیزی نمی‌گویم', 'پشت سر مدیر انتقاد می‌کنم'], [0, 3, 1, 0]],
    ['روشی جدید ابلاغ شده که به نظرتان ناکارآمد است.', ['طبق روش قبلی کار می‌کنم', 'روش جدید را اجرا و مشکلات را مستند و پیشنهاد اصلاحی ارائه می‌کنم', 'فقط نزد همکاران نقد می‌کنم', 'اجرا نمی‌کنم تا لغو شود'], [0, 3, 1, 0]],
    ['چند کار فوری هم‌زمان دارید.', ['به‌دلخواه یکی را انجام می‌دهم', 'اولویت‌ها را بر پایه اهمیت و مهلت تعیین و در صورت نیاز هماهنگ می‌کنم', 'همه را شروع و نیمه‌کاره رها می‌کنم', 'بدون هماهنگی کارها را به همکاران می‌سپارم'], [1, 3, 0, 0]],
    ['پس از ارسال گزارش متوجه اشتباه در آن می‌شوید.', ['امیدوارم کسی متوجه نشود', 'بلافاصله اطلاع می‌دهم و نسخه اصلاح‌شده می‌فرستم', 'منتظر می‌مانم تا مطرح شود', 'مقصر را جای دیگری می‌دانم'], [0, 3, 1, 0]],
    ['ارباب‌رجوعی برای تسریع پرونده‌اش هدیه‌ای ارزشمند پیشنهاد می‌دهد.', ['می‌پذیرم و پرونده را به‌نوبت بررسی می‌کنم', 'مؤدبانه نمی‌پذیرم و طبق نوبت و ضوابط عمل می‌کنم', 'می‌پذیرم و پرونده را تسریع می‌کنم', 'نمی‌پذیرم ولی از همکاران می‌خواهم او را رد کنند'], [0, 3, 0, 1]],
    ['ارباب‌رجوع درخواستی خارج از وظایف شما دارد.', ['می‌گویم به من ربطی ندارد', 'واحد مسئول را معرفی و در صورت امکان هماهنگ می‌کنم', 'هر طور شده خودم انجام می‌دهم', 'بی‌پاسخ رهایش می‌کنم'], [0, 3, 1, 0]],
    ['دو همکار تیم اختلاف شدید دارند.', ['دخالت نمی‌کنم', 'جداگانه گوش می‌دهم و جلسه حل مسئله تنظیم می‌کنم', 'طرف یکی را می‌گیرم', 'به مدیر می‌سپارم و کنار می‌کشم'], [1, 3, 0, 1]],
    ['فرصت آموزشی هست ولی حجم کارتان زیاد است.', ['رد می‌کنم', 'برنامه‌ریزی می‌کنم تا هم کار پیش برود هم شرکت کنم', 'کار را رها می‌کنم و شرکت می‌کنم', 'موضوع را فراموش می‌کنم'], [1, 3, 1, 0]],
    ['همکاری اطلاعات محرمانه را بیرون از سازمان بازگو می‌کند.', ['نادیده می‌گیرم', 'ابتدا تذکر می‌دهم و در صورت تکرار طبق مقررات گزارش می‌کنم', 'برای دیگران بازگو می‌کنم', 'بدون تذکر شایعه‌اش می‌کنم'], [1, 3, 0, 0]],
    ['ساختار سازمان تغییر کرده و نقش شما مبهم شده است.', ['منتظر می‌مانم تا روشن شود', 'با مدیر شرح وظایف را روشن و کارهای اولویت‌دار را ادامه می‌دهم', 'فقط کارهای قبلی را انجام می‌دهم', 'اعتراض می‌کنم و کار نمی‌کنم'], [1, 3, 1, 0]],
    ['ایده‌ای دارید که از طرح مدیر بهتر است.', ['سکوت می‌کنم', 'ایده را با داده و استدلال در زمان مناسب ارائه می‌کنم', 'بدون اطلاع مدیر اجرا می‌کنم', 'در جلسه عمومی طرح مدیر را رد می‌کنم'], [1, 3, 0, 0]],
    ['همکار جدید برای یادگیری کار از شما کمک می‌خواهد.', ['می‌گویم وقت ندارم', 'زمانی مشخص تعیین و روش کار را آموزش می‌دهم', 'کار را خودم انجام می‌دهم', 'می‌گویم خودت بفهم'], [0, 3, 1, 0]],
    ['سرپرست درباره عملکردتان بازخورد منفی داده است.', ['دفاع می‌کنم و انتقاد را رد می‌کنم', 'با دقت گوش می‌دهم، مثال می‌خواهم و برنامه بهبود می‌نویسم', 'ناراحت می‌شوم و کم‌کار می‌کنم', 'از او شکایت می‌کنم'], [1, 3, 0, 0]],
  ];

  const SELF_GROUPS: Array<[string, string[]]> = [
    ['ارتباط مؤثر', ['نظرم را روشن و مؤثر بیان می‌کنم', 'فعالانه گوش می‌دهم', 'پیام را متناسب با مخاطب تنظیم می‌کنم']],
    ['کار تیمی', ['در رسیدن به هدف تیم مشارکت می‌کنم', 'اختلاف‌ها را سازنده حل می‌کنم', 'از همکاران حمایت می‌کنم']],
    ['مسئولیت‌پذیری', ['پیامد کارم را می‌پذیرم', 'به مهلت‌ها پایبندم', 'بدون نظارت کار را پیش می‌برم']],
    ['حل مسئله', ['ریشه مسئله را تحلیل می‌کنم', 'گزینه‌های متعدد را می‌سنجم', 'بر پایه داده تصمیم می‌گیرم']],
    ['انطباق‌پذیری', ['با تغییر سریع سازگار می‌شوم', 'در شرایط مبهم کار می‌کنم', 'به بازخورد پاسخ‌گو هستم']],
    ['خدمت‌گرایی', ['نیاز ارباب‌رجوع را درک می‌کنم', 'پاسخ‌گویی سریع دارم', 'محترمانه و بی‌طرف رفتار می‌کنم']],
    ['درستکاری', ['به قوانین پایبندم', 'درباره تعارض منافع شفاف هستم', 'اطلاعات محرمانه را حفظ می‌کنم']],
    ['یادگیری', ['مهارت‌هایم را مداوم ارتقا می‌دهم', 'از اشتباهاتم درس می‌گیرم', 'دانشم را به دیگران منتقل می‌کنم']],
  ];

  const COP_GROUPS: Array<[string, Array<[string, boolean]>]> = [
    ['تعادل بار کاری', [['حجم کارم بیش از زمان در دسترس است', true], ['ناچارم کارها را عجولانه انجام دهم', true]]],
    ['نفوذ در کار', [['در نحوه انجام کارم اختیار دارم', false], ['در تصمیم‌های مربوط به کارم نظرم پرسیده می‌شود', false]]],
    ['فرصت رشد', [['کارم فرصت یادگیری چیز تازه می‌دهد', false], ['کارم از مهارت‌هایم استفاده می‌کند', false]]],
    ['شفافیت نقش', [['می‌دانم از من چه انتظاری دارند', false], ['اهداف کارم روشن است', false]]],
    ['کیفیت رهبری', [['مدیرم از کارکنان حمایت می‌کند', false], ['مدیرم کار را خوب برنامه‌ریزی می‌کند', false]]],
    ['حمایت همکاران', [['همکارانم در صورت نیاز کمک می‌کنند', false], ['همکارانم به من گوش می‌دهند', false]]],
    ['رضایت شغلی', [['از شغلم رضایت دارم', false], ['از شرایط کاری‌ام خشنودم', false]]],
    ['عدالت و احترام', [['با کارکنان عادلانه رفتار می‌شود', false], ['با من محترمانه رفتار می‌شود', false]]],
  ];

  const questions: any[] = [];
  let idx = 0;

  // 1. Big 5 (30)
  for (const [code, txt, rev] of BIG_RAW) {
    idx++;
    questions.push({
      id: `emp_big_${idx}`,
      form: 'self',
      ageGroup: 'all',
      subscale: 'big5',
      trait: N[code],
      reverse: rev === 1,
      text_fa: txt,
      text_en: txt,
      options: rev === 1 ? LIKERT_5_AGREE_REV : LIKERT_5_AGREE,
    });
  }

  // 2. WHO-5 (5)
  for (let i = 0; i < WHO_RAW.length; i++) {
    questions.push({
      id: `emp_who_${i + 1}`,
      form: 'self',
      ageGroup: 'all',
      subscale: 'who5',
      trait: 'بهزیستی روانی',
      text_fa: WHO_RAW[i],
      text_en: WHO_RAW[i],
      options: LIKERT_5_WHO,
    });
  }

  // 3. UWES-9 (9)
  for (let i = 0; i < UW_RAW.length; i++) {
    const [tr, txt] = UW_RAW[i];
    questions.push({
      id: `emp_uwes_${i + 1}`,
      form: 'self',
      ageGroup: 'all',
      subscale: 'uwes',
      trait: tr,
      text_fa: txt,
      text_en: txt,
      options: LIKERT_7_UWES,
    });
  }

  // 4. SJT (15) — unique option values 0..3 with exact scoring key in `score`
  for (let i = 0; i < SJ_RAW.length; i++) {
    const [prompt, opts, keys] = SJ_RAW[i];
    questions.push({
      id: `emp_sjt_${i + 1}`,
      form: 'self',
      ageGroup: 'all',
      subscale: 'sjt',
      trait: 'قضاوت موقعیتی',
      optionLayout: 'stack',
      text_fa: prompt,
      text_en: prompt,
      options: opts.map((lbl, oi) => ({
        value: oi,
        score: keys[oi],
        label: lbl,
        label_fa: lbl,
        label_en: lbl,
      })),
    });
  }

  // 5. Self-competency (24)
  let sIdx = 0;
  for (const [tr, list] of SELF_GROUPS) {
    for (const txt of list) {
      sIdx++;
      questions.push({
        id: `emp_self_${sIdx}`,
        form: 'self',
        ageGroup: 'all',
        subscale: 'self_comp',
        trait: tr,
        text_fa: txt,
        text_en: txt,
        options: LIKERT_5_SELF,
      });
    }
  }

  // 6. COPSOQ (16)
  let cIdx = 0;
  for (const [tr, list] of COP_GROUPS) {
    for (const [txt, rev] of list) {
      cIdx++;
      questions.push({
        id: `emp_cop_${cIdx}`,
        form: 'self',
        ageGroup: 'all',
        subscale: 'copsoq',
        trait: tr,
        reverse: rev,
        text_fa: txt,
        text_en: txt,
        options: rev ? LIKERT_5_COP_REV : LIKERT_5_COP,
      });
    }
  }

  const subscales = [
    { key: 'big5', name: '۱. ویژگی‌های شخصیتی (پنج عامل بزرگ)', name_en: '1. Big Five Personality Traits', icon: 'bi-person-badge', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
    { key: 'who5', name: '۲. بهزیستی روانی (WHO-5)', name_en: '2. Psychological Well-Being (WHO-5)', icon: 'bi-emoji-smile', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
    { key: 'uwes', name: '۳. تعامل و انگیزش شغلی (UWES-9)', name_en: '3. Work Engagement (UWES-9)', icon: 'bi-fire', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
    { key: 'sjt', name: '۴. موقعیت‌های شغلی و قضاوت رفتاری (SJT)', name_en: '4. Situational Judgment Test (SJT)', icon: 'bi-diagram-3', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
    { key: 'self_comp', name: '۵. خودارزیابی شایستگی‌ها', name_en: '5. Competency Self-Assessment', icon: 'bi-award', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
    { key: 'copsoq', name: '۶. محیط کار (COPSOQ)', name_en: '6. Workplace Environment (COPSOQ)', icon: 'bi-building-check', max: 100, maxScore: 100, direction: 'direct', levels: pctLevels3() },
  ];

  return {
    slug: 'employee-behavioral-competency-battery',
    title_fa: 'سامانه سنجش و توسعه شایستگی‌های رفتاری کارکنان (۹۹ پرسش)',
    title_en: 'Employee Behavioral Competency & Organizational Health Battery (99 items)',
    description_fa: 'ارزیابی جامع سازمانی در ۶ بخش (پنج عامل بزرگ شخصیت، بهزیستی روانی WHO-5، تعامل شغلی UWES-9، قضاوت موقعیتی SJT، خودارزیابی شایستگی‌ها و محیط کار COPSOQ) به تفکیک لایه شایستگی/صفت و لایه سلامت سازمانی (طراحی دکتر ابوالفضل رحمانی).',
    description_en: 'Comprehensive 99-item organizational assessment across 6 sections: Big Five, WHO-5, UWES-9, Situational Judgment (SJT), 8 core competencies, and COPSOQ workplace climate.',
    instructions_fa: 'این آزمون ۹۹ پرسش در ۶ بخش دارد (حدود ۲۵ تا ۳۰ دقیقه). به هر پرسش صادقانه پاسخ دهید؛ پاسخ درست یا غلط مطلق وجود ندارد. در بخش موقعیت‌های شغلی (SJT)، رفتاری را انتخاب کنید که واقعاً در محیط کار انجام می‌دهید.',
    instructions_en: 'This 99-item battery spans 6 sections (approx. 25–30 minutes). Answer honestly; for Situational Judgment items, select what you would actually do at work.',
    schema_json: {
      scoringMode: 'employee_competency',
      category: 'personality',
      ageLabel_fa: 'کارکنان، مدیران و سازمان‌ها',
      ageLabel_en: 'Employees, managers & organizations',
      durationMin: 28,
      icon: 'bi-briefcase',
      accent: '#0f766e',
      forms: ['self'],
      ageGroups: ['all'],
      subscales,
      questions,
      defaultRecommendations: [
        'این گزارش بر پایه خودگزارشی است و به‌تنهایی مبنای تصمیم استخدام یا ارتقا نیست.',
        'شخصیت «خوب یا بد» ندارد و سطح بالا یعنی تمایل بیشتر به آن صفت.',
        'کلید نمره‌دهی قضاوت موقعیتی (SJT) آزمایشی است و می‌تواند متناسب با فرهنگ سازمانی با نظر خبرگان شغلی اعتباریابی شود.',
      ],
    },
  };
}

export async function ensureRahmaniCustomAssessments(db: DataSource) {
  const items = [buildKonkurPathwayTest(), buildEmployeeCompetencyTest()];
  for (const it of items) {
    await db.query(
      `INSERT INTO psych_tests(
        id, slug, title_fa, title_en, description_fa, description_en,
        version_label, instructions_fa, instructions_en,
        is_paid, price_irr, status, schema_json
      ) VALUES ($1,$2,$3,$4,$5,$6,'1.0',$7,$8,false,0,'published',$9::jsonb)
      ON CONFLICT (slug) DO UPDATE SET
        title_fa = EXCLUDED.title_fa,
        title_en = EXCLUDED.title_en,
        description_fa = EXCLUDED.description_fa,
        description_en = EXCLUDED.description_en,
        instructions_fa = EXCLUDED.instructions_fa,
        instructions_en = EXCLUDED.instructions_en,
        schema_json = EXCLUDED.schema_json,
        status = 'published',
        updated_at = now()`,
      [
        randomUUID(),
        it.slug,
        it.title_fa,
        it.title_en,
        it.description_fa,
        it.description_en,
        it.instructions_fa,
        it.instructions_en,
        JSON.stringify(it.schema_json),
      ],
    );
  }
}
