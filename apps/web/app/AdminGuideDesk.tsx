'use client';
import { useMemo, useState } from 'react';

type GuideSection = {
  id: string;
  tab: string;
  tabLabel: [string, string];
  title: [string, string];
  summary: [string, string];
  steps: Array<[string, string]>;
  tip?: [string, string];
};

const SECTIONS: GuideSection[] = [
  {
    id: 'assessments',
    tab: 'assessments',
    tabLabel: ['آزمون‌های روان‌شناختی', 'Assessments'],
    title: ['بارگذاری و ویرایش آزمون‌های روان‌شناختی جدید', 'Upload & Edit Psychological Assessments'],
    summary: [
      'ساخت آزمون جدید، ویرایش سؤالات و گزینه‌ها، تنظیم نمره‌دهی و دریافت گزارش‌های فردی و گروهی (PDF / Excel).',
      'Create new tests, edit items & scoring, link courses, and export individual or group reports (PDF/Excel).',
    ],
    steps: [
      [
        'وارد تب «آزمون‌های روان‌شناختی» شوید و بخش «ایجاد آزمون جدید» (یا انتخاب آزمون موجود برای ویرایش) را باز کنید.',
        'Open the Assessments tab and expand Create New Assessment (or select an existing assessment to edit).',
      ],
      [
        'عنوان فارسی، توضیحات، بازهٔ سنی و مبلغ (صفر برای آزمون رایگان) را وارد کنید؛ نسخهٔ انگلیسی به‌صورت خودکار ترجمه و ذخیره می‌شود.',
        'Fill in the Persian title, description, age range, and fee (0 for free); English text is auto-translated.',
      ],
      [
        'از «ویرایشگر گرافیکی سؤالات» برای افزودن سؤال‌ها، گزینه‌ها، وزن امتیاز هر گزینه و سطوح تفسیر (عادی، مرزی، نیازمند پیگیری) استفاده کنید.',
        'Use the visual Question Editor to add items, answer options, scoring weights, and interpretation bands.',
      ],
      [
        'در صورت نیاز، دورهٔ پیشنهادی آکادمی را متصل کنید و وضعیت را روی «منتشرشده» بگذارید تا در صفحهٔ /assessments/ نمایش داده شود.',
        'Optionally link a recommended Academy course and set status to Published so it appears on /assessments/.',
      ],
      [
        'برای دریافت گزارش تجمیعی مدارس یا سازمان‌ها، از بخش «گزارش گروهی» بازهٔ تاریخ شمسی را انتخاب و خروجی PDF یا Excel بگیرید.',
        'For schools or organizations, select a date range in Group Reports and export PDF or Excel.',
      ],
    ],
    tip: [
      'پس از ثبت هر آزمون توسط مراجع، گزارش کامل به‌همراه فایل PDF به‌طور خودکار به ایمیل مراجع و مدیریت ارسال می‌شود.',
      'Completed assessments automatically email the PDF report to both the client and management.',
    ],
  },
  {
    id: 'news-cms',
    tab: 'cms',
    tabLabel: ['محتوا و سایت', 'Content & Site'],
    title: ['انتشار اخبار، مقالات و همگام‌سازی اینستاگرام و تلگرام', 'Publish News, Articles & Social Sync'],
    summary: [
      'انتشار دستی اخبار و مقالات دوزبانه، آپلود پوستر با استخراج هوشمند متن (OCR) و مدیریت اتصال خودکار تلگرام و اینستاگرام.',
      'Publish bilingual news/articles, upload posters with automatic OCR, and monitor Telegram & Instagram auto-sync.',
    ],
    steps: [
      [
        'برای انتشار خبر یا مقالهٔ جدید، وارد تب «محتوا و سایت» شوید و در بخش «مدیریت محتوا (مقالات، خدمات، دوره‌ها)» نوع «مقاله / خبر» را انتخاب کنید.',
        'Open Content & Site, go to CMS entries, and pick Article / News.',
      ],
      [
        'فقط متن فارسی (عنوان، خلاصه و متن کامل) را وارد کرده و وضعیت را «منتشرشده» بگذارید؛ ترجمهٔ انگلیسی و لینک سئو به‌طور خودکار ساخته می‌شود.',
        'Enter Persian fields and set status to Published; English translation and SEO URLs are generated automatically.',
      ],
      [
        'پست‌های جدید کانال تلگرام (@moshaveranirandrrahmani) به‌صورت آنی و پست‌های پیج اینستاگرام (@dr.rahmani.psychologist) هر ۸ ساعت یک‌بار خودکار روی سایت منتشر می‌شوند.',
        'Telegram posts sync instantly and Instagram posts sync automatically every 8 hours.',
      ],
      [
        'برای انتشار فوری یک پوستر اینستاگرامی بدون انتظار، در همین تب بخش «واردکنندهٔ پوستر اینستاگرام» را باز کرده و تصویر پوستر را آپلود کنید تا متن روی عکس خوانده و منتشر شود.',
        'To publish an Instagram poster immediately, upload the image in the Poster Importer tool for automatic OCR.',
      ],
    ],
    tip: [
      'تمام اخبار و مقالات جدید خودکار به نقشهٔ سایت (sitemap.xml) برای ایندکس گوگل اضافه می‌شوند.',
      'All published items are automatically included in sitemap.xml for Google indexing.',
    ],
  },
  {
    id: 'webinars',
    tab: 'webinars',
    tabLabel: ['وبینارها و کارگاه‌ها', 'Webinars'],
    title: ['ایجاد وبینار، تقویم شمسی، ورود میهمان و گواهی حضور', 'Webinars, Persian Calendar, Guest Entry & Certificates'],
    summary: [
      'زمان‌بندی کارگاه‌های آنلاین با تقویم شمسی، فعال‌سازی ورود میهمان اختیاری، کد اختصاصی مدارس و بارگذاری اسلایدها.',
      'Schedule online workshops with Persian dates, toggle optional guest access, set school codes, and upload slides.',
    ],
    steps: [
      [
        'وارد تب «وبینارها و کارگاه‌ها» شوید و «ایجاد وبینار یا کارگاه آنلاین جدید» را باز کنید.',
        'Open the Webinars tab and expand Create new webinar / workshop.',
      ],
      [
        'عنوان، مدرس و تاریخ و ساعت شروع را از طریق تقویم شمسی انتخاب کنید. اگر مایلید افراد بدون ثبت‌نام هم وارد شوند، تیک «اجازهٔ ورود میهمان» را بزنید.',
        'Select start date/time using the Persian calendar and optionally check Allow guest entry.',
      ],
      [
        'در صورت برگزاری برای مدرسه یا سازمان، «کد اختصاصی مدرسه» تعریف کنید تا ثبت‌نام رایگان و سریع انجام شود.',
        'For schools or institutions, define a School Access Code for streamlined registration.',
      ],
      [
        'پس از ساخت وبینار، با کلیک روی عنوان آن می‌توانید اسلایدها (PPTX / PDF / تصویر) را بارگذاری کنید، به سؤالات پاسخ دهید و خروجی اکسل حضوروغیاب بگیرید.',
        'Click the webinar row to upload slides (PPTX/PDF/Image), answer Q&A, and export attendance CSV.',
      ],
      [
        'در زمان شروع، دکمهٔ «ورود مدرس به اتاق» را بزنید تا اتاق امن meet.saba-aramesh.ir باز شود و وضعیت وبینار روی «در حال برگزاری» قرار گیرد.',
        'At start time, click Enter as Host to launch meet.saba-aramesh.ir and mark the webinar Live.',
      ],
    ],
    tip: [
      'در هر لحظه می‌توانید از جدول وبینارها با یک کلیک دکمهٔ «میهمان: فعال / غیرفعال» را تغییر دهید.',
      'You can toggle Guest: ON/OFF directly from the webinars table at any time.',
    ],
  },
  {
    id: 'membership-booking',
    tab: 'operations',
    tabLabel: ['عملیات و نوبت', 'Operations'],
    title: ['عضویت مراجعان، پروفایل متخصصان و باز کردن زمان‌های نوبت‌دهی', 'Membership, Specialists & Opening Appointment Slots'],
    summary: [
      'نحوهٔ ثبت‌نام مراجعان در سایت، تعریف ساعات آزاد حضوری/آنلاین با تقویم شمسی و مدیریت نوبت‌ها.',
      'How clients register, how to open in-person/online booking slots, and how to manage appointments.',
    ],
    steps: [
      [
        'مراجعان از صفحهٔ /account/ (دکمهٔ «ورود / عضویت») می‌توانند با شماره موبایل (کد پیامکی)، ایمیل یا نام کاربری عضو شوند و نوبت، آزمون و وبینارهای خود را ببینند.',
        'Clients register at /account/ via mobile OTP, email, or username to access bookings, tests, and webinars.',
      ],
      [
        'برای باز کردن زمان‌های آزاد نوبت‌دهی، وارد تب «عملیات و نوبت» شوید، تاریخ شمسی، ساعت شروع، نوع جلسه (حضوری یا آنلاین) و تعرفه را ثبت کنید.',
        'To open new booking slots, open Operations and set the Persian date, time, modality (in-person/online), and fee.',
      ],
      [
        'برای ویرایش اطلاعات نمایشی متخصصان (عکس، بیوگرافی، شماره پروانه، نشانی شعبه) و تنظیم ساعات کاری هفتگی از بخش «متخصصان» و «تنظیمات عمومی سایت» استفاده کنید.',
        'Update specialist bios, license numbers, branch details, and weekly hours from Specialists and Site Settings.',
      ],
      [
        'برای مدیریت لیست مراجعان، سوابق نوبت، پرونده و تیکت‌های پشتیبانی وارد تب «مراجعان و پرونده» شوید.',
        'Manage client profiles, histories, and support tickets in the Clients & Cases tab.',
      ],
    ],
  },
  {
    id: 'academy-finance',
    tab: 'academy',
    tabLabel: ['آکادمی و دوره‌ها', 'Academy'],
    title: ['دوره‌های آکادمی، امور مالی و امنیت دسترسی مدیران', 'Academy Courses, Finance & Admin Security'],
    summary: [
      'تعریف دوره‌های آموزشی و گروه‌های کلاسی، پیگیری پرداخت‌ها/اقساط و نکات امنیتی ورود به پنل.',
      'Manage academy cohorts & assignments, track payments/installments, and follow admin security best practices.',
    ],
    steps: [
      [
        'در تب «آکادمی و دوره‌ها» می‌توانید کلاس‌ها (Cohorts)، فهرست فراگیران، حضوروغیاب، تکالیف و گواهی‌های قابل استعلام را مدیریت کنید.',
        'In Academy, manage cohorts, student rosters, attendance, assignments, and verifiable certificates.',
      ],
      [
        'در تب «مالی و تسویه» گزارش درآمدها، پرداخت‌های زرین‌پال، اقساط با سررسید شمسی و درخواست‌های استرداد وجه قابل پیگیری است.',
        'In Finance, track revenue, gateway payments, installment due dates, and refund reviews.',
      ],
      [
        'برای تغییر اطلاعات تماس فوتر، آدرس شعب و لینک شبکه‌های اجتماعی، در تب «محتوا و سایت» بخش «تنظیمات عمومی سایت و شبکه‌های اجتماعی» را ویرایش کنید.',
        'Edit footer contact info, branch addresses, and social links under Site settings in Content & Site.',
      ],
      [
        'ورود به پنل مدیریت با کد دومرحله‌ای (Authenticator) محافظت می‌شود؛ پس از پایان کار روی سیستم‌های عمومی حتماً دکمهٔ «خروج» را بزنید.',
        'Admin login is protected with MFA; always sign out when finished on shared devices.',
      ],
    ],
  },
];

export default function AdminGuideDesk({
  en,
  onNavigate,
}: {
  en: boolean;
  onNavigate?: (tab: string) => void;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter((s) => {
      const hay = [
        s.title[0],
        s.title[1],
        s.summary[0],
        s.summary[1],
        s.tabLabel[0],
        s.tabLabel[1],
        ...s.steps.flat(),
        ...(s.tip || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  return (
    <section className="sp-card">
      <div className="sp-card-head">
        <div>
          <h3>{t('راهنمای جامع کار با پنل مدیریت آرامش بادصبا', 'Admin Panel Operations Guide')}</h3>
          <p>
            {t(
              'آموزش گام‌به‌گام بارگذاری آزمون‌های جدید، انتشار اخبار و اینستاگرام، مدیریت وبینارها، عضویت مراجعان و نوبت‌دهی.',
              'Step-by-step instructions for assessments, news & social sync, webinars, client membership, and booking slots.',
            )}
          </p>
        </div>
      </div>

      <div style={{ margin: '12px 0 16px' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('جست‌وجو در راهنما (مثلاً: آزمون، وبینار، میهمان، خبر، نوبت، عضویت)...', 'Search guide (e.g. assessment, webinar, guest, news, slot)...')}
          style={{ width: '100%', maxWidth: 460 }}
        />
      </div>

      {filtered.length === 0 ? (
        <p>{t('موردی مطابق جست‌وجوی شما یافت نشد.', 'No matching guide sections found.')}</p>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map((s, idx) => (
            <details className="desk-item" key={s.id} open={idx === 0 || query.trim().length > 0}>
              <summary style={{ fontWeight: 700 }}>
                {idx + 1}. {s.title[+en]}
              </summary>
              <div style={{ paddingTop: 10, display: 'grid', gap: 10 }}>
                <p style={{ margin: 0, color: '#466173' }}>{s.summary[+en]}</p>
                <ol style={{ margin: 0, paddingInlineStart: 22, display: 'grid', gap: 7, lineHeight: 1.8 }}>
                  {s.steps.map((st, i) => (
                    <li key={i}>{st[+en]}</li>
                  ))}
                </ol>
                {s.tip && (
                  <p
                    style={{
                      margin: 0,
                      padding: '8px 12px',
                      borderRadius: 10,
                      background: '#eef6fb',
                      border: '1px solid #c9dfee',
                      color: '#0d3a5c',
                      fontSize: 13.5,
                    }}
                  >
                    <strong>{t('نکته: ', 'Tip: ')}</strong>
                    {s.tip[+en]}
                  </p>
                )}
                {onNavigate && (
                  <div>
                    <button type="button" className="outline" onClick={() => onNavigate(s.tab)}>
                      {t(`رفتن به بخش «${s.tabLabel[0]}»`, `Open ${s.tabLabel[1]}`)}
                    </button>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
