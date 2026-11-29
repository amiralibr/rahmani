<div dir="rtl" align="right">

# بستهٔ شواهد پذیرش فنی مشروط — Migration حفاظت از تاریخچه

**وضعیت:** `READY WITH CONDITIONS` برای تصمیم و بازبینی انسانی؛ این گزارش مجوز استقرار نیست.
**دامنه:** تطبیق شواهد اجرای PostgreSQL native انجام‌شده با تست اختصاصی، مرور ایستای اثر `RESTRICT` و وضعیت Git. این گزارش Migration، schema یا DB را تغییر نمی‌دهد و تست اجرایی تازه‌ای در تهیهٔ آن اجرا نشده است.

## ۱. شواهد اجرای PostgreSQL native

### محیط و روش اجرا

- **سیستم:** Debian GNU/Linux 12 (bookworm)، Linux x86_64.
- **PostgreSQL:** سرور native نسخهٔ **18.6**؛ باینری‌های از قبل موجود در `/tmp/rahmani-preview/node_modules/@embedded-postgres/linux-x64/native/bin/` استفاده شدند. نصب یا دانلود انجام نشد.
- **جداسازی:** cluster موقت جدید در مسیر `/tmp/rahmani-history-native-<pid>/` با `initdb -U user --auth-local=trust --auth-host=trust` ساخته شد؛ فقط روی `127.0.0.1:55434` و socket موقت همان پوشه گوش می‌داد. از دیتادایرکتوری و listener موجود روی پورت 55432 استفاده نشد.
- **داده و هویت:** تمام fixtureها مصنوعی؛ سه database با نام‌های موقت دارای suffix پردازه/زمان (`history_full_*`, `history_orphan_*`, `history_rollback_*`). هیچ credential یا دادهٔ واقعی وارد نشد.
- **فرمان اجرا:** از `apps/api` ابتدا `npm run build` و سپس:

  ```sh
  PGHOST=127.0.0.1 PGPORT=55434 PGUSER=user PGPASSWORD=isolated-test-only \
    node tests/history-protection-native.mjs
  ```

- تست از `NestFactory.createApplicationContext(ContactModule)` استفاده کرد. این همان `ContactModule` و `DataSource` برنامه با فهرست Migrationهای ثبت‌شده و `migrationsRun: true` را بالا آورد؛ HTTP listener راه‌اندازی نشد. برای fixtureهای ثانویه، تست از TypeORM `DataSource.runMigrations({ transaction: 'all' })` و `undoLastMigration()` استفاده کرد.

### نتایج

| آزمون | نتیجه و شاهد |
|---|---|
| زنجیرهٔ Migrationهای واقعی پروژه روی database خالی | **PASS** — startup ماژول Nest/TypeORM اجرا شد؛ ردیف `HistoryProtection1795046400035` در جدول `migrations` یافت شد. |
| action و ثبت Migration | **PASS** — هر هشت constraint جدید در PostgreSQL با `confdeltype = 'r'` دیده شدند؛ Migration در فهرست production module قرار داشت. |
| اجرای مجدد Runner | **PASS** — فراخوانی دوم `runMigrations({ transaction: 'all' })` هیچ Migrationی اجرا نکرد (`[]`)، چون Migration ثبت شده بود. این، رفتار Runner است؛ متد `up()` به‌تنهایی idempotent طراحی نشده است. |
| `down()` / undo | **PASS به‌عنوان کنترل امتناع** — `undoLastMigration()` با خطای forward-only رد شد و ردیف Migration در جدول `migrations` باقی ماند؛ هیچ رفتار cascade مخرب بازگردانده نشد. |
| orphan و preflight | **PASS** — fixture مصنوعی دارای orphan باعث شکست Runner با پیام `orphan rows exist` شد؛ constraintهای قدیمی بررسی‌شده دست‌نخورده ماندند و Migration در جدول history ثبت نشد. |
| شکست پس از DDL / تراکنش | **PASS** — probe مصنوعی پس از اجرای تمام DDL عمداً خطا داد؛ در `transaction: 'all'` هر هشت FK به action اولیه برگشتند و ردیف Migration ثبت نشد. این، rollback تراکنش Runner را در همین نسخه/محیط نشان می‌دهد. |
| رفتار حذف روی fixture سالم | **PASS** — هر هشت رابطه روی schema synthetic با Migration واقعی اجرا شدند؛ حذف parent با FK violation رد شد، child باقی ماند؛ حذف childها به‌ترتیب وابستگی موفق بود. درج `NULL` برای `clinical.access_log.record_id` نیز مجاز ماند. |
| cleanup | **PASS** — سه database آزمایشی حذف شدند؛ cluster موقت متوقف و پوشهٔ موقت پاک شد. پس از تست، پردازه/پوشه‌ای با نام cluster آزمایش باقی نماند. PostgreSQL ازپیش‌موجود پورت 55432 عمداً لمس/متوقف نشد. |

در خروجی، پیام‌های شکست مربوط به orphan و probe تراکنش، شکست‌های عمدی و assertشدهٔ تست بودند؛ اجرای نهایی با `result: PASS` پایان یافت. این شواهد مربوط به PostgreSQL native 18.6 موقت است، نه محیط مستقر.

## ۲. اثر عملیاتی هشت `RESTRICT`

| والد → فرزند | قبل → بعد | حذف بالقوهٔ متأثر | جایگزین در مسیر برنامهٔ مرورشده | مالک تصمیم | تأیید |
|---|---|---|---|---|---|
| `clinical.records` → `clinical.access_log.record_id` | `CASCADE` → `RESTRICT` | حذف مستقیم پرونده وقتی log وابسته وجود دارد | endpoint حذف/آرشیو پرونده در مسیر مرورشده پیدا نشد؛ `ClinicalGuard` همچنان deny-by-default است | Clinical + DBA؛ Security و Privacy/Legal مشارکت دارند | `OPEN` |
| `contact_requests` → `contact_status_events.request_id` | `CASCADE` → `RESTRICT` | حذف درخواست تماس دارای تاریخچهٔ وضعیت | endpoint حذف/آرشیو درخواست در مسیر مرورشده پیدا نشد | مالک تماس/Product + DBA + Security؛ Privacy/Legal برای حذف قانونی | `OPEN` |
| `cancellation_requests` → `cancellation_reviews.quote_id` | FK بدون action صریح (رفتار پیش‌فرض PostgreSQL) → `RESTRICT` صریح | حذف درخواست لغو دارای review | حذف درخواست/آرشیو در مسیر مرورشده پیدا نشد؛ endpointهای review/تصمیم، سابقه را نگه می‌دارند | مالک مالی + DBA؛ Security و Privacy/Legal | `OPEN` |
| `cancellation_reviews` → `refund_receipts.quote_id` | `CASCADE` → `RESTRICT` | حذف review دارای رسید بازپرداخت | endpoint حذف review/رسید پیدا نشد | مالک مالی + DBA + Security + Privacy/Legal | `OPEN` |
| `refund_receipts` → `refund_inquiries.quote_id` | `CASCADE` → `RESTRICT` | حذف رسید دارای inquiry | endpoint حذف/آرشیو پیدا نشد | مالک مالی + DBA + Security + Privacy/Legal | `OPEN` |
| `refund_inquiries` → `inquiry_replies.quote_id` | `CASCADE` → `RESTRICT` | حذف inquiry دارای reply | endpoint حذف inquiry/reply پیدا نشد | مالک مالی + DBA + Security + Privacy/Legal | `OPEN` |
| `client_accounts` → `academy_enrolments.client_id` | `CASCADE` → `RESTRICT` | حذف حساب client دارای ثبت‌نام آموزشی | حذف حساب client در مسیر مرورشده پیدا نشد؛ `client_id` در DDL ستون nullable است، اما عضویت در کلید اصلی composite آن را در schema واقعی NOT NULL می‌کند | مالک آموزش/Product + DBA؛ Privacy/Legal برای حذف حساب | `OPEN` |
| `academy_enrolments(cohort, client_id)` → `academy_results(cohort, client_id)` | `CASCADE` → `RESTRICT` | حذف ثبت‌نام دارای نتیجه/امتحان | حذف ثبت‌نام یا آرشیو آن در مسیر مرورشده پیدا نشد | مالک آموزش/Product + DBA + Security؛ Privacy/Legal حسب سیاست نگهداری | `OPEN` |

این جدول دربارهٔ حذف مستقیم DB یا عملیات مدیریتی خارج از مسیرهای مرورشده هشدار می‌دهد؛ هیچ حذف واقعی در برنامه/DB اجرا نشد. در کدهای مرورشده endpoint مستقیم حذف پرونده، درخواست تماس، درخواست لغو، receipt، inquiry، ثبت‌نام یا حساب مراجع دیده نشد. برخی عملیات نام‌گذاری‌شدهٔ DELETE در API در واقع soft action هستند: `branches.ts` شعبه را `active=false` می‌کند و `availability.ts` slot را `withdrawn=true` می‌کند؛ این‌ها جایگزین آرشیو برای هشت رکورد بالا نیستند. غیرفعال‌سازی staff و حذف sessionهای منقضی نیز معادل حذف سوابق یا پوشش روابط این Migration نیست.

## ۳. تصمیم پروژه، ارزیابی کمکی و بازبینی مستقل

کاربر در دستور انتشار اعلام کرده اختیار تصمیم‌گیری پروژه دربارهٔ نتایج این چهار حوزه را بر عهده می‌گیرد. این اعلام اختیار پروژه از بازبینی تخصصی مستقل جداست؛ هویت و سمت کاربر مستقلاً راستی‌آزمایی نشده و نام/امضا/تأییدیهٔ سازمانی ثبت نمی‌شود. نتایج زیر ارزیابی کمکی ChatGPT بر مبنای شواهد فنی و شروط همین سند هستند، نه امضای DBA، Security، Clinical یا وکیل. تاریخ واقعی این ارزیابی/ثبت `2026-11-19` است. تاریخ `2026-11-29` که در نسخهٔ پیشین درخواست شده بود، نسبت به تاریخ محیط آینده بود و به‌عنوان تاریخ انجام‌شده استفاده نمی‌شود.

| حوزه | ارزیابی کمکی ChatGPT | تصمیم در چارچوب اختیار پروژهٔ اعلام‌شده توسط کاربر | بازبینی تخصصی مستقل |
|---|---|---|---|
| DBA / Platform | `APPROVED WITH CONDITIONS` | پذیرش مشروطِ نتیجه اعلام‌شده؛ بدون مجوز اجرای Migration | `OPEN — NOT PROVIDED` |
| Security | `APPROVED WITH CONDITIONS` | پذیرش مشروطِ نتیجه اعلام‌شده؛ بدون ادعای immutability یا مجوز استقرار | `OPEN — NOT PROVIDED` |
| Clinical | `APPROVED WITH CONDITIONS`؛ فقط اثر فنی محدود Migration | پذیرش مشروطِ همین محدوده؛ نه تأیید چرخهٔ کامل بالینی یا دسترسی مثبت | `OPEN — NOT PROVIDED` |
| Privacy / Legal | `NOT APPROVED`؛ شواهد برای تأیید کافی نیست | عدم تأیید در چارچوب تصمیم پروژه؛ این حکمِ غیرقانونی‌بودن نیست | `OPEN — NOT PROVIDED` |

پذیرش تصمیم پروژه، بازبینی تخصصی مستقل را انجام‌شده نمی‌کند. نام/سمت/امضا/تأییدیهٔ سازمانی متخصصان برای هر چهار حوزه ارائه نشده است. `RESTRICT` به‌تنهایی سیاست نگهداری مصوب یا مجوز استقرار محسوب نمی‌شود.

## ۴. مرز شواهد و وضعیت پذیرش

- **با تست اثبات‌شده:** اجرای migrationهای پروژه و Migration جدید از طریق PostgreSQL native 18.6 موقت و Runner پروژه؛ ثبت/عدم اجرای دوباره؛ رد `down()`؛ رد orphan پیش از DDL؛ rollback تراکنشی در خطای مصنوعی پس از DDL؛ رفتار `RESTRICT` و حفظ childها در fixture مصنوعی؛ cleanup محیط.
- **بررسی ایستا:** ثبت Migration در `apps/api/src/contact.ts` پس از `Clinical1795046400034`؛ نام‌های constraint و DDL منبع؛ نبود endpoint مستقیم حذف برای رکوردهای هدف در مسیرهای مرورشده؛ وجود soft actionهای شعبه/slot که جایگزین lifecycle تاریخچه نیستند.
- **تست‌نشده:** database/roles/permissions مستقر؛ نسخه‌های دیگر PostgreSQL؛ رقابت هم‌زمان write/delete در محیط هدف؛ ابزارهای مدیریتی بیرون از مسیرهای مرورشده؛ workflowهای قانونی retention و حذف؛ رفتار backup/restore؛ و هرگونه rollout واقعی. دیتابیس پروژه یا مشتری متصل/تغییر داده نشده است.
- **تصمیم‌های باز:** همهٔ تأییدهای DBA، Security، Clinical و Privacy/Legal در بخش ۳؛ هیچ موردی بسته یا PASS انسانی اعلام نشده است.
- **نتیجه:** شواهد فنی برای **بازبینی و پذیرش فنی مشروط** آماده است؛ استقرار یا تغییر محیط تا دریافت تصمیم‌های حوزه‌ای و مجوزهای رسمی مجاز نیست. وضعیت Phase 0 در این گزارش تغییر داده نمی‌شود؛ Phase 0 همچنان طبق اسناد Gate خودش تعیین می‌شود و این سند هیچ مجوز اجرایی ایجاد نمی‌کند.

## ۵. وضعیت Git در زمان تهیهٔ این بسته

- Branch: `arena/e637f31c-rahmani`؛ HEAD: `ac91dc1b7892334f89d2aab60a6b332880e0da40`.
- وضعیت Git شامل تغییرات tracked و untracked پیشین متعدد است؛ این گزارش آن‌ها را بازنویسی یا حذف نمی‌کند.
- در میان تغییرات قبلی مرتبط: `apps/api/src/contact.ts` شامل import/ثبت `HistoryProtection1795046400035`؛ Migration در `apps/api/src/history-protection.ts` و تست native در `apps/api/tests/history-protection-native.mjs` untracked هستند. تست PGlite قبلی نیز موجود است.
- **Snapshot زمان تهیهٔ نسخهٔ قبلی این بسته:** فایل `docs/history-protection-acceptance-fa.md` تازه و untracked بود و در آن مرحله فایل دیگری ویرایش/commit/push/deploy نشد.
- **به‌روزرسانی Git:** سپس فقط همین سند در commit `cad9b3f9759f0be080ba157d670e41c1a4b7f53a` با پیام `docs: publish history protection acceptance evidence` روی همان branch منتشر شد؛ remote آن زمان به همین commit به‌روزرسانی شد.
- **بازنگری جاری:** در آغاز این بازنگری HEAD برابر `cad9b3f9759f0be080ba157d670e41c1a4b7f53a` بود. تغییر محتوایی این بازنگری محدود به همین سند است؛ وضعیت و تغییرات فایل‌های دیگر دست‌کاری نشده‌اند.

## ۶. ارزیابی کمکی چهار حوزه و وضعیت بازبینی واقعی

**انتساب، اختیار و تاریخ:** کاربر اعلام کرده اختیار تصمیم‌گیری پروژه دربارهٔ نتایج چهار حوزه را می‌پذیرد؛ این اعلام در سطح پروژه ثبت می‌شود، نه به‌عنوان امضای متخصص یا بازبینی مستقل. هویت/سمت کاربر مستقلاً راستی‌آزمایی نشده و نام/امضا/تأییدیهٔ سازمانی از او ثبت نمی‌شود. ChatGPT بازبین انسانی، DBA، متخصص امنیت سازمان، مسئول بالینی یا وکیل نیست. ارزیابی کمکی و ثبت این تصمیم‌ها در تاریخ واقعی `2026-11-19` انجام شده است. تاریخ `2026-11-29` در نسخهٔ قبلی درخواست شده بود، اما در تاریخ محیط آینده است و تاریخ ارزیابی محسوب نمی‌شود. برای هر چهار حوزه، نام و سمت مسئول تخصصی واقعی، تاریخ بازبینی مستقل، امضا و تأییدیهٔ سازمانی: `NOT PROVIDED`; وضعیت بازبینی مستقل: `OPEN — NOT PROVIDED`.

### ۶.۱ DBA / Platform

- **تصمیم در چارچوب اختیار پروژهٔ اعلام‌شده توسط کاربر:** `APPROVED WITH CONDITIONS`؛ این تصمیم، امضا یا تأیید تخصصی مستقل نیست.

- **ارزیابی کمکی ChatGPT:** `APPROVED WITH CONDITIONS`؛ این برچسب ارزیابی کمکی است و تأیید DBA یا اجازهٔ اجرا نیست.
- **مبنای ارزیابی:** زنجیرهٔ Migrationهای واقعی برنامه طبق گزارش بخش ۱ روی PostgreSQL native 18.6 موقت و دادهٔ مصنوعی از مسیر Nest/TypeORM اجرا شد؛ ثبت Migration، رفتار Runner، اجرای مجدد بدون اجرای دوباره، رد orphan، rollback تراکنشی در شکست مصنوعی و رفتار هشت FK با `RESTRICT` گزارش شده‌اند. `down()` عمداً از بازگرداندن رفتار مخرب قبلی خودداری می‌کند.
- **شروط باز و آزمون‌پذیر:**
  1. DBA هر هشت FK را با schema snapshot واقعی محیط هدف تطبیق دهد و نام constraint، ستون‌ها و action قبل/بعد را ثبت کند.
  2. role و حداقل مجوز لازم برای اجرای Migration مستند و بازبینی شود؛ اجرای آن با هویت مجاز و محدود آزموده شود.
  3. DBA lock، performance و زمان DDL را در محیط مصنوعی هم‌نسخه ارزیابی کند؛ معیار زمان/بار را خود DBA پیش از آزمون تعیین کند و نتیجهٔ اندازه‌گیری ثبت شود.
  4. migration window مصوب و ترتیب اجرای کنترل‌شده تعیین شود؛ تأیید change record پیش‌شرط اجرا باشد.
  5. backup قابل‌بازیابی تهیه و restore آن در محیط مجاز آزموده شود؛ صرف وجود backup کافی نیست.
  6. مسئول و روش forward-recovery پس از شکست یا اجرای جزئی تعیین و به‌صورت rehearsal مستند شود؛ `down()` مسیر بازگشت محسوب نمی‌شود.
  7. اثر `RESTRICT` بر حذف دستی DBA و ابزارهای خارج از API با سناریوهای synthetic بررسی و رویهٔ مجاز برخورد با FK violation ثبت شود.
- **مدرک پذیرش شرطی:** خروجی تطبیق schema، grants، گزارش lock/performance، migration window مصوب، مدرک restore موفق و runbook/rehearsal forward-recovery؛ هر مورد باید مالک‌دار باشد.
- **وضعیت انسانی:** `OPEN — NOT PROVIDED`. نام/سمت/امضا/تأییدیهٔ سازمانی: `NOT PROVIDED`.
- **مسئول اقدام:** DBA / Platform owner واقعی؛ نام و سمت ارائه نشده است.

### ۶.۲ Security

- **تصمیم در چارچوب اختیار پروژهٔ اعلام‌شده توسط کاربر:** `APPROVED WITH CONDITIONS`؛ این تصمیم، امضا یا تأیید تخصصی مستقل نیست.

- **ارزیابی کمکی ChatGPT:** `APPROVED WITH CONDITIONS`؛ نه تأیید سازمانی Security و نه ادعای immutability.
- **مبنای ارزیابی:** `RESTRICT` حذف cascade‌شدهٔ child را هنگام حذف parent از مسیر FK متوقف می‌کند. حفاظت برابر حذف مستقیم child، DDL، تغییر constraint، superuser/DBA یا restore جایگزین تضمین نمی‌دهد. Migration به‌تنهایی Audit Store مستقل، WORM یا Hash Chain ایجاد نمی‌کند. شواهد موجود می‌گویند `ClinicalGuard` تغییر نکرده و باید `DENY-BY-DEFAULT` بماند.
- **شروط باز و آزمون‌پذیر:**
  1. threat review مستند برای app role، migration role، DBA/superuser و restore operator تکمیل شود.
  2. privileged-role matrix شامل مجوزهای DML/DDL و مسئولیت هر هویت تهیه و تأیید شود.
  3. آزمون منفی synthetic نشان دهد app role قادر به DDL/DROP یا حذف مستقیم history نیست؛ خروجی آزمون ضمیمه شود.
  4. نقش‌هایی که همچنان توان bypass (از جمله DBA/superuser) دارند صریحاً ثبت و برای residual risk مالک تعیین شود؛ ادعای حفاظت در برابر آنان نشود.
  5. شکست Migration در pipeline مجاز ثبت و alert شود؛ گزارش آزمون نشان دهد alert به مقصد مسئول رسیده است.
  6. بازبینی کد/پیکربندی و تست منفی تأیید کند `ClinicalGuard` همچنان `DENY-BY-DEFAULT` است و مسیر بالینی/اضطراری فعال نشده.
- **مدرک پذیرش شرطی:** threat review، privileged-role matrix، نتایج آزمون app-role و bypass، شواهد alert و کنترل deny-by-default.
- **وضعیت انسانی:** `OPEN — NOT PROVIDED`. نام/سمت/امضا/تأییدیهٔ سازمانی: `NOT PROVIDED`.
- **مسئول اقدام:** Security owner واقعی؛ نام و سمت ارائه نشده است.

### ۶.۳ Clinical

- **تصمیم در چارچوب اختیار پروژهٔ اعلام‌شده توسط کاربر:** `APPROVED WITH CONDITIONS`؛ این تصمیم، امضا یا تأیید تخصصی مستقل نیست.

- **ارزیابی کمکی ChatGPT:** `APPROVED WITH CONDITIONS`؛ محدوده صرفاً اثر فنی Migration بر جلوگیری از حذف ناخواستهٔ history وابسته به پرونده است، نه تأیید چرخهٔ عمر بالینی یا ایمنی کامل workflow درمان.
- **مبنای ارزیابی:** جلوگیری از حذف پروندهٔ دارای access log برای حفظ سابقهٔ دسترسی محافظه‌کارانه است؛ تست synthetic باقی‌ماندن child را پس از رد حذف parent نشان داده است. مسیر مصوب archive/erasure در شواهد موجود ارائه نشده. انتقال assignment و revoke متخصص قبلی با این Migration پوشش داده نمی‌شود. هیچ دسترسی بالینی یا اضطراری فعال نشده است.
- **شروط باز و آزمون‌پذیر:**
  1. lifecycle پرونده و رویدادهای دسترسی موردنیاز تدوین و توسط مسئول بالینی تصویب شود.
  2. مسیر archive و محدودسازی دسترسی بدون حذف ناخواستهٔ history تعریف شود؛ آزمون synthetic نشان دهد archive دسترسی را محدود می‌کند و access log باقی می‌ماند.
  3. پایان درمان و غیرفعال‌سازی بدون اتکا به hard delete تعریف و سناریوی آن آزموده شود.
  4. انتقال assignment و revoke دسترسی متخصص قبلی، شامل session/token/cache در صورت کاربرد، با آزمون و evidence جداگانه پوشش داده شود؛ این Migration به‌تنهایی آن رفتار را اثبات نمی‌کند.
  5. برای عملیات مجاز متوقف‌شده توسط `RESTRICT`، مسیر escalation و مسئول تصمیم مشخص شود.
  6. retention و erasure با Privacy/Legal هماهنگ و مکتوب شود.
  7. `ClinicalGuard` در همهٔ این مراحل `DENY-BY-DEFAULT` بماند؛ هیچ مجوزی برای دسترسی مثبت یا emergency access ایجاد نمی‌شود.
- **مدرک پذیرش شرطی:** سیاست lifecycle امضاشده، تست archive/پایان درمان و assignment-revoke، مسیر escalation و تأیید هم‌راستایی با retention/erasure.
- **وضعیت انسانی:** `OPEN — NOT PROVIDED`. نام/سمت/امضا/تأییدیهٔ سازمانی: `NOT PROVIDED`.
- **مسئول اقدام:** Clinical owner واقعی؛ نام و سمت ارائه نشده است.

### ۶.۴ Privacy / Legal

- **تصمیم در چارچوب اختیار پروژهٔ اعلام‌شده توسط کاربر:** `NOT APPROVED`؛ این تصمیم، امضا یا تأیید تخصصی مستقل نیست.

- **ارزیابی کمکی ChatGPT:** `NOT APPROVED`؛ این فقط نشان می‌دهد شواهد ارائه‌شده برای تأیید این حوزه کافی نیست. به معنی غیرقانونی‌بودن Migration نیست و نظر حقوقی ایران محسوب نمی‌شود.
- **دلایل:** مبنای حقوقی نگهداری داده در حوزهٔ قضایی ایران در شواهد موجود تعیین نشده؛ مدت نگهداری بالینی، مالی، تماس و access/audit به تفکیک مشخص نیست؛ فرایند اجرایی erasure، rectification و legal hold ارائه نشده؛ تکلیف backup و restore نامشخص است. از شواهد فنی Migration نمی‌توان انطباق حقوقی با قوانین ایران را نتیجه گرفت.
- **شروط بازبینی مجدد:**
  1. نظر مکتوب وکیل واجد صلاحیت در حوزهٔ قضایی ایران دریافت شود؛ هیچ ماده یا نتیجهٔ حقوقی در این سند حدس زده نمی‌شود.
  2. retention matrix برای هر دستهٔ داده، همراه با مبنا و trigger نگهداری تدوین و مالک آن مشخص شود.
  3. فرایند احراز، ثبت و اجرای درخواست‌های erasure و rectification تعریف شود.
  4. سیاست legal hold و اختیار/چرخهٔ رفع hold مشخص شود.
  5. اثر backup/restore و دادهٔ بازیابی‌شده بر erasure، retention و hold تعیین و آزمون مصنوعی طراحی شود.
  6. data minimization و pseudonymization به تفکیک رویداد/شناسه بررسی شود؛ pseudonymization ناشناس‌سازی فرض نشود.
  7. مالک مسئول هر تصمیم و شواهد approval مشخص شود.
- **مدرک بازبینی مجدد:** Legal Opinion مکتوب، retention matrix، رویهٔ erasure/rectification و legal hold، برنامهٔ backup/restore و ارزیابی minimization/pseudonymization.
- **وضعیت انسانی:** `OPEN — NOT PROVIDED`; ارزیابی کمکی `NOT APPROVED`. نام/سمت/امضا/تأییدیهٔ سازمانی: `NOT PROVIDED`.
- **مسئول اقدام:** Privacy owner و وکیل واجد صلاحیت واقعی؛ نام و سمت ارائه نشده است.

## ۷. جمع‌بندی تصمیم، شروط و وضعیت نهایی

| حوزه | ارزیابی کمکی ChatGPT | تصمیم پروژه بر اساس اختیار اعلام‌شدهٔ کاربر | بازبینی تخصصی مستقل | وضعیت پذیرش |
|---|---|---|---|---|
| DBA / Platform | `APPROVED WITH CONDITIONS` | پذیرفته‌شده به‌صورت مشروط؛ نام/امضا ثبت نشده | `OPEN — NOT PROVIDED` | مشروط؛ اجرای محیط هدف مجاز نشده |
| Security | `APPROVED WITH CONDITIONS` | پذیرفته‌شده به‌صورت مشروط؛ نام/امضا ثبت نشده | `OPEN — NOT PROVIDED` | مشروط؛ privileged bypass همچنان ممکن است |
| Clinical | `APPROVED WITH CONDITIONS` فقط برای اثر فنی محدود Migration | پذیرفته‌شده به‌صورت مشروط در همین محدوده؛ نام/امضا ثبت نشده | `OPEN — NOT PROVIDED` | مشروط؛ چرخهٔ کامل بالینی یا دسترسی مثبت تأیید نشده |
| Privacy / Legal | `NOT APPROVED`؛ شواهد کافی نیست، نه حکم غیرقانونی بودن | عدم تأیید پروژه؛ نام/امضا ثبت نشده | `OPEN — NOT PROVIDED` | تأیید نشده |

### شروط حل‌نشده و مدرک لازم

- **DBA / Platform:** تطبیق هر هشت FK با schema هدف؛ role و least privilege؛ اندازه‌گیری lock/performance/زمان DDL با معیار از پیش تعیین‌شدهٔ DBA؛ migration window مصوب؛ backup و restore آزموده؛ مسئول و روش forward-recovery؛ سنجش اثر `RESTRICT` بر حذف دستی و ابزارهای بیرونی.
- **Security:** threat review برای app/migration/DBA/superuser/restore؛ privileged-role matrix؛ آزمون منفی synthetic برای DDL و حذف مستقیم history با app role؛ ثبت roleهای دارای bypass و residual risk owner؛ آزمون log/alert شکست Migration؛ تأیید حفظ `DENY-BY-DEFAULT`.
- **Clinical:** lifecycle و رویدادهای دسترسی مصوب؛ archive/محدودسازی و پایان درمان بدون hard delete، با آزمون حفظ history؛ آزمون transfer/revoke assignment شامل session/token/cache در صورت کاربرد؛ escalation برای حذف متوقف‌شده؛ هماهنگی retention/erasure با Privacy/Legal؛ حفظ `DENY-BY-DEFAULT`.
- **Privacy / Legal:** نظر مکتوب وکیل واجد صلاحیت ایران؛ retention matrix دسته‌بندی‌شده با مبنا و trigger؛ فرایند erasure/rectification؛ سیاست legal hold؛ تکلیف backup/restore؛ بررسی data minimization و pseudonymization؛ مالک هر تصمیم.
- **آزمون‌ها/شواهد مشترک باقیمانده:** آزمون‌های policy/privilege و workflow در محیط synthetic مجاز، evidence رسمی ownerها، و بررسی شرایط محیط هدف؛ داده/DB واقعی استفاده نشود مگر در فرایند مجاز جداگانه. تست‌های قبلی PostgreSQL native 18.6 فقط همان محیط موقت synthetic را پوشش داده‌اند.

**نتیجهٔ کلی:** `READY WITH CONDITIONS — TECHNICAL EVIDENCE REVIEWED; DEPLOYMENT NOT AUTHORIZED`

این وضعیت نتیجهٔ تصمیم پروژه بر اساس اختیار اعلام‌شدهٔ کاربر و ارزیابی کمکی است، نه بازبینی تخصصی مستقل. DBA، Security و Clinical مشروط پذیرفته شده‌اند؛ Privacy / Legal تأیید نشده است؛ بازبینی تخصصی مستقل هر چهار حوزه `OPEN — NOT PROVIDED` است. پذیرش رسمی تخصصی کامل حاصل نشده؛ هیچ مجوز اجرای Migration روی DB هدف، Deploy یا فعال‌سازی دسترسی بالینی صادر نشده است. `ClinicalGuard` باید `DENY-BY-DEFAULT` بماند. Phase 0 تابع Gate رسمی خودش است و در این سند تغییر نمی‌کند؛ Phase 1 شروع نشده است.

**ثبت اختیار و reviewerها:** کاربر اختیار تصمیم‌گیری پروژه را اعلام کرده؛ نام/سمت مستقلاً راستی‌آزمایی نشده و نام/امضا/تأییدیهٔ سازمانی ثبت نشده است. نام/سمت/امضا/تأییدیهٔ DBA، Security، Clinical، Privacy/Legal و وکیل نیز `NOT PROVIDED` است. ارزیابی کمکی به هیچ بازبینی تخصصی یا حقوقی نسبت داده نمی‌شود.

</div>
