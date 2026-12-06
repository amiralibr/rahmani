# راهنمای توزیع بسته‌های بازبینی معماری Audit

**وضعیت توزیع:** آماده‌سازی اسناد؛ ارسال واقعی انجام نشده است. معماری Audit Store مستقل + append-only + Hash Chain + WORM و سیاست outage fail-closed همچنان **PROPOSED — NOT APPROVED** هستند. ClinicalGuard باید deny-by-default بماند. Phase 0 **BLOCKED** است.

## 1. هدف

راهنمای انتخاب پیوست‌های حداقلی و متن پیشنهادی ارسال به پنج گروه مسئول: Security، DBA/Platform، Privacy/Legal، Clinical و Product. هر گروه باید فقط بستهٔ مرتبط را دریافت کند. ارسال فایل به‌معنای تأیید محتوا یا تصمیم نیست.

## 2. وضعیت فایل‌های مرجع بررسی‌شده

| فایل | وضعیت/محتوای مرتبط با Audit | پیشنهاد توزیع |
|---|---|---|
| `docs/audit-approval-package-fa.md` | موجود؛ status صریح `PROPOSED — NOT APPROVED`، فرم‌ها و چک‌لیست‌ها خالی | پیوست مرکزی برای approverهای مربوط؛ در صورت نیاز بخش مرتبط را جدا کنید |
| `docs/security-fa.md` | موجود؛ security self-assessment و ادعای clinical access log کامل دارد | Security فقط با هشدار **INSUFFICIENT/نیازمند تطبیق** دریافت کند؛ نه به‌عنوان evidence نهایی |
| `docs/admin-guide-fa.md` | موجود؛ نقش‌ها و توالی کار، از جمله ادعای دسترسی specialist به clinical و ثبت log | Clinical/Security فقط برای تطبیق اختلاف با Guard؛ نسخه current authoritative نیست |
| `docs/api-fa.md` | موجود؛ مسیرهای API و clinical access را فعال توصیف می‌کند | Security/Clinical برای inventory و اصلاح؛ **INSUFFICIENT/قدیمی نسبت به Guard deny-by-default** |
| `docs/refund-acceptance-fa.md` | موجود؛ برگهٔ دستی پذیرش refund آزمایشی، نتایج مشاهده‌شده خالی | Finance/Product؛ فقط در صورت بحث eventهای مالی؛ نه مدرک Audit immutability |
| `docs/vps-backup-fa.md` | موجود؛ راهنمای backup رمز‌شدهٔ PostgreSQL و recovery drills | DBA/Platform و Privacy/Legal به‌عنوان زمینه؛ WORM/Audit Store/DR signoff را اثبات نمی‌کند |
| `README.md` | موجود؛ توسعه/Compose و شرح محصول، شامل ادعاهای clinical و ارجاع Word | Product/Clinical/Security برای زمینه؛ حاوی توصیف‌هایی که باید با status فعلی تطبیق شوند |
| `Dockerfile` | موجود؛ image چندمرحله‌ای web/API، `USER node`, port 8080 | DBA/Platform/Security برای topology/runtime review؛ Audit Store/key service در آن تعریف نشده |
| `compose.yaml` | موجود؛ web + PostgreSQL 17 با volume پایدار و port loopback | DBA/Platform/Security؛ Audit Store مستقل/WORM/isolated test architecture در آن نیست؛ runtime Compose **NOT RUN** |
| `سایت روانشناسی دکتر رحمانی.docx` | موجود؛ DOCX داخلی با حدود ۱۰۰۰ پاراگراف، ۱۹ جدول و تصویر؛ شامل مطالب پروژه‌ای مرتبط با معماری/دسترسی/امنیت/داده | **Sensitive: به هیچ بسته عمومی الصاق یا تکثیر نشود.** فقط مالک سند می‌تواند گزیده redacted و مجاز را مستقیماً به reviewer مشخص بدهد؛ این guide محتوایش را نقل نمی‌کند |
| `docs/audit-final-architecture-proposal-fa.md` | موجود؛ معماری و migration proposal | همهٔ گروه‌ها در حد لازم؛ proposal، نه approval |
| `docs/audit-architecture-review-fa.md` | موجود؛ یافته‌های static cascade/routes/event coverage | Security و DBA؛ source review است، schema runtime نیست |
| `docs/phase0-final-readiness-report-fa.md` | موجود؛ blockerها و evidence versions | نمای کلی برای chair/gate; اجرای tests جدید نیست |

### تصمیم پیوست‌دهی DOCX

فایل DOCX را به‌صورت پیش‌فرض **ضمیمه نکنید**. README به بخش‌هایی از آن ارجاع می‌دهد و آن فایل شامل محتوای سازمانی/احتمالاً حساس است. هیچ متن، نام، مشخصات یا جزئیات حساس آن در بسته‌های تخصصی کپی نشده است. اگر reviewer آن را لازم دانست، مالک سند باید: (الف) دسترسی موردی و مجاز فراهم کند، (ب) نسخهٔ redacted بسازد، (ج) classification/retention را تعیین کند. تا آن زمان status آن برای approval Audit **INSUFFICIENT/غیرقابل توزیع** است.

## 3. بسته‌های پیشنهادی و متن ارسال

### Security

**پیوست:** `docs/audit-review-security-fa.md`, `docs/audit-approval-package-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-architecture-review-fa.md`, `docs/security-fa.md` (با هشدار insufficient), `docs/api-fa.md` (برای inventory، با هشدار outdated), `docs/phase0-final-readiness-report-fa.md`. در صورت لزوم فقط `Dockerfile` و `compose.yaml` برای topology. DOCX را نفرستید.

**پیام پیشنهادی:**
> موضوع: درخواست بازبینی امنیتی پیشنهاد معماری Audit — هنوز تصویب/پیاده نشده
>
> لطفاً فایل review اختصاصی Security و بسته تصمیم Audit را برای threat model، trust boundary، جداسازی writer/reader/admin، Hash Chain/WORM، مدیریت کلید و سیاست پیشنهادی fail-closed مرور کنید. همه موارد PROPOSED هستند؛ فرم‌های تصمیم و AUD-AC-01..12 خالی‌اند و هیچ گزینه‌ای تصویب نشده است. لطفاً نتیجه، شروط، ریسک پذیرفته‌شده، نام مسئول، تاریخ و مرجع تصمیم را در بسته ثبت کنید. `security-fa.md` و `api-fa.md` ممکن است با Guard و audit review فعلی هم‌خوان نباشند؛ آن‌ها را evidence قطعی تلقی نکنید.

### DBA / Platform

**پیوست:** `docs/audit-review-dba-fa.md`, `docs/audit-approval-package-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-architecture-review-fa.md`, `docs/vps-backup-fa.md`, `compose.yaml`, `Dockerfile`, `docs/phase0-final-readiness-report-fa.md`. Compose runtime انجام نشده؛ تست نصب/اجرا درخواست نمی‌شود.

**پیام پیشنهادی:**
> موضوع: درخواست امکان‌سنجی DBA/Platform برای Audit Store
>
> لطفاً توپولوژی مستقل، append-only roles، FK/cascade و migration safeguards، backup/restore، RPO/RTO، key recovery و behavior هنگام قطعی را بررسی کنید. پیشنهاد Audit Store + Hash Chain/WORM تصویب نشده و provider/هزینه/retention تعیین نشده است. لطفاً trade-offها، پیش‌نیازها، evidence لازم و نام/سمت/تاریخ/نتیجه را در بسته ثبت کنید؛ فعلاً هیچ سرویس یا migration اجرا نکنید.

### Privacy / Legal

**پیوست:** `docs/audit-review-privacy-legal-fa.md`, بخش‌های privacy/deletion در `docs/audit-approval-package-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/product-open-issues-fa.md`, `docs/clinical-access-policy-proposal-fa.md`, و `docs/vps-backup-fa.md` فقط برای دامنهٔ backup. DOCX فقط با اجازهٔ مالک و نسخهٔ redacted؛ هیچ داده‌ای از آن را در ایمیل/پیوست عمومی نقل نکنید.

**پیام پیشنهادی:**
> موضوع: درخواست بازبینی Privacy/Legal برای Audit و حذف اطلاعات
>
> لطفاً مبنای پردازش و retention eventها، pseudonymous references، حذف قانونی، backup/WORM/legal hold، کمینه‌سازی داده و حقوق مراجع را بررسی کنید. این اسناد پیشنهاد طراحی‌اند؛ مدت نگهداری، jurisdiction، provider و روش erasure تأیید نشده‌اند. لطفاً scope، مبنا/شرایط، استثناها، مسئول، تاریخ و نتیجه را در فرم ثبت کنید. فایل Word داخلی به پیوست عمومی اضافه نشده؛ در صورت نیاز نسخهٔ redacted را از مالک سند درخواست کنید.

### Clinical

**پیوست:** `docs/audit-review-clinical-fa.md`, `docs/clinical-access-policy-proposal-fa.md`, بخش clinical در `docs/audit-approval-package-fa.md`, `docs/audit-architecture-review-fa.md`, `docs/prd-final-fa.md`, `docs/product-decision-history-fa.md`, `docs/phase0-final-readiness-report-fa.md`. `api-fa.md` و `admin-guide-fa.md` صرفاً برای تعارض‌سنجی و با برچسب outdated/inconsistent. DOCX فقط با مجوز و redaction.

**پیام پیشنهادی:**
> موضوع: درخواست نظر مسئول بالینی درباره رویدادهای Audit
>
> لطفاً رویدادهای مشاهده/تغییر پرونده، emergency، علت/اقدامات، assignment/revoke، محتوای مجاز Audit و fail-closed را از منظر ایمنی بالینی بررسی کنید. در وضعیت فعلی `ClinicalGuard` deny-by-default است و نباید تغییر کند. emergency eligibility جاری فقط دکتر رحمانی و سوپروایزر ارشد است؛ دسترسی مدیر کلینیک در سابقه SUPERSEDED است. محتوای summary و full-record scope مدیر اصلی OPEN هستند. لطفاً نتیجه و شروط را در فرم، با نام/سمت/تاریخ، ثبت کنید؛ این درخواست مجوز فعال‌سازی نیست.

### Product

**پیوست:** `docs/audit-review-product-fa.md`, `docs/audit-approval-package-fa.md`, `docs/prd-final-fa.md`, `docs/product-acceptance-trace-fa.md`, `docs/product-decision-history-fa.md`, `docs/product-panels-fa.md`, `docs/product-open-issues-fa.md`. DOCX را به‌طور عمومی نفرستید؛ اگر مرجع ۱–۸۲ لازم است، از مالک آن نسخهٔ قابل‌توزیع بگیرید.

**پیام پیشنهادی:**
> موضوع: تأیید محدودهٔ محصولی Audit و گزارش‌گیری
>
> لطفاً مشخص کنید کدام رویدادهای مدیریتی، مالی، آموزشی و بالینی باید ثبت/گزارش شوند؛ نقش‌های مجاز read/search/export و نیازهای نگهداری را در حد مسئولیت محصول بیان کنید. معماری مستقل Audit Store، immutability method و fail-closed implementation به‌ترتیب نیازمند تأیید Security/DBA/Legal/Clinical هستند و در این مرحله PROPOSED هستند. متن مستقل پاسخ‌های ۱–۸۲ در workspace نیست، پس لطفاً تصمیم‌های جدید را با مرجع نسخه‌دار/قابل‌اشتراک ثبت کنید. نام، سمت، تاریخ، نتیجه و شروط را در فرم درج کنید.

## 4. کنترل توزیع و ثبت تحویل

- فقط پیوست‌های لازم برای همان نقش ارسال شوند؛ اصل principle-of-least-disclosure رعایت شود.
- فایل `سایت روانشناسی دکتر رحمانی.docx` عمومی/گروهی توزیع نشود. به هیچ بسته‌ای متن، نام، شماره، دادهٔ بالینی، تصویر یا نقل‌قول آن افزوده نشده است.
- ارسال واقعی، گیرنده، کانال، تاریخ و نسخه را فقط پس از مجوز سازمانی در سامانهٔ امن خود سازمان ثبت کنید؛ این repo فرم خالی فراهم می‌کند و ایمیل/ارسال انجام نداده است.
- در پاسخ reviewer، status را فقط خود مسئول یا ثبت‌کنندهٔ مجاز با استناد به تصمیم امضاشده تغییر دهد. تا آن زمان `OPEN`; هیچ `APPROVED` پیش‌فرضی نیست.
- فایل‌های `api-fa.md`, `admin-guide-fa.md`, `security-fa.md` حاوی ادعاهای clinical/audit هستند که با وضعیت Guard/cascade فعلی نیازمند راستی‌آزمایی/تصحیح‌اند؛ به‌عنوان گواهی قابل اتکا ضمیمه نشوند.

### فرم ثبت ارسال (خالی)

| بسته/گروه | نسخهٔ فایل‌ها | نام گیرنده/مسئول | سمت | کانال امن | تاریخ ارسال | وضعیت دریافت | توضیحات |
|---|---|---|---|---|---|---|---|
| __________ | __________ | __________ | __________ | __________ | __________ | __________ | __________ |

### فرم نتیجه/تأیید (برای هر reviewer جداگانه)

- گروه: ____________________
- نام مسئول: ____________________
- سمت/دامنه اختیار: ____________________
- فایل‌ها و نسخه‌های بررسی‌شده: ____________________
- تاریخ: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- توضیحات، شروط، ریسک پذیرفته‌شده و موارد ارجاع: ____________________
- مرجع تصمیم/امضا در سامانه سازمانی: ____________________

## 5. موارد تأییدنشده و وضعیت فاز

- معماری Audit Store مستقل، Append-only، Hash Chain و WORM: **PROPOSED — NOT APPROVED**.
- fail-closed برای عملیات حساس: **پیشنهاد، نه سیاست مصوب یا رفتار اجرایی**.
- تمام sign-offs و نتایج AUD-AC-01..12: **خالی/OPEN**.
- `compose.yaml` شامل Audit Store نیست و اجرای Compose Phase 0 **NOT RUN** است.
- `ClinicalGuard` deny-by-default؛ هیچ قابلیت بالینی/Audit Store جدید فعال نشده است.
- Phase 0 **BLOCKED**؛ Phase 1 آغاز نشده؛ هیچ ارسال واقعی، تست runtime، تغییر زیرساخت، نصب، commit، push یا deploy در این بسته انجام نشده است.
