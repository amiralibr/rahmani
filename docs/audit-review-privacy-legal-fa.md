# بسته بازبینی معماری Audit — Privacy / Legal

**وضعیت:** برای نظرخواهی؛ retention، deletion، pseudonymization، WORM، Audit Store و fail-closed **PROPOSED/OPEN — NOT APPROVED**. این بسته نظر حقوقی یا privacy opinion نیست.

## 1. هدف بررسی

تعیین مبنای مجاز برای ثبت و نگهداری eventها و شناسه‌های مرتبط، سازگاری حذف قانونی با Audit Store/WORM/backup، محدودیت افشای اطلاعات مراجع و مسئولیت‌های قراردادی/data residency. هیچ دادهٔ واقعی یا محتوای Word در این بسته بازنشر نشده است.

## 2. فایل‌های مرتبط و کفایت

| فایل | دلیل انتخاب | کفایت/محدودیت |
|---|---|---|
| `docs/audit-final-architecture-proposal-fa.md` | privacy-by-design، pseudonymous refs، erasure/mapping، WORM conflict | پیشنهاد؛ مبنای قانونی/مدت retention/vendor مشخص نیست |
| `docs/audit-approval-package-fa.md` | فرم deletion/retention و sign-off privacy/legal | همهٔ fields عمداً خالی و OPEN |
| `docs/audit-architecture-review-fa.md` | ارتباط Audit با clinical/client/contact/refund data و cascade | static review؛ همهٔ data flows/vendors/DB runtime پوشش داده نشده |
| `docs/product-open-issues-fa.md` | حقوق مراجع، consent، retention/delete و policyهای product | فهرست ابهام‌هاست، نه مشاوره یا تأیید حقوقی |
| `docs/clinical-access-policy-proposal-fa.md` | سیاست داده بالینی و قواعد دسترسی فعلی/تاریخی | draft و محتاج approval؛ محتوای خلاصهٔ بایگانی OPEN |
| `docs/vps-backup-fa.md` | دامنه backup و پشتیبان رمز‌شده/offsite | روش/دامنه مستنداتی؛ تضمین WORM یا compliance و retention قانونی نیست |
| `سایت روانشناسی دکتر رحمانی.docx` | سند داخلی حاوی اطلاعات پروژه و مطالب مرتبط با دسترسی/امنیت/داده | **Sensitive — not attached/copied.** این بسته فقط ارجاع می‌دهد؛ هر دسترسی باید از مالک و با redaction مجاز شود |

مستندات `security-fa.md`, `api-fa.md`, `admin-guide-fa.md`, `README.md` بعضی داده‌گردش‌ها را توصیف می‌کنند، اما برای اثبات مبنای حقوقی یا روش پردازش داده **INSUFFICIENT** هستند.

## 3. پرسش‌های تخصصی Privacy/Legal

1. برای هر event category، مبنای پردازش/نگهداری، ضرورت، مدت و محدودیت دسترسی چیست؟ آیا eventها خودشان داده شخصی/حساس هستند؟
2. `subject_ref` pseudonymous چه زمانی همچنان قابل انتساب است؟ چه شخص/سرویسی mapping را می‌بیند؛ mapping کجا و چه مدت نگهداری می‌شود؟
3. در درخواست حذف، کدام داده‌های business، audit metadata، mapping، replicas، backups، exports و WORM objects باید حذف/ناشناس شوند؟ چه استثنا/legal hold مجاز است؟
4. آیا hash/HMAC/signature، timestamp، reason code، role snapshot یا resource ID ممکن است شخص را شناسایی کند؟ کدام فیلد باید حذف/کاهش یابد؟
5. آیا WORM retention lock با حق حذف/اصلاح یا دستور قانونی تعارض دارد؟ آیا retention policy باید قابلیت توقف/erasure controlled داشته باشد؟
6. چه داده‌ای از emergency reason/action قابل نگهداری است بدون متن بالینی؟ چه مدت و برای چه نقش‌هایی؟
7. consent notice برای Audit/access logging چه disclosure می‌خواهد؟ آیا جمع‌آوری IP/device fingerprint لازم یا ممنوع است؟
8. کدام jurisdiction/data residency، processor contract، subprocessor و cross-border transfer approvals برای Audit Store/KMS/WORM لازم‌اند؟ Vendor هنوز انتخاب نشده.
9. آیا حذف درخواست مراجع در محصول نهایی از نظر قانون قابل قبول است؟ این نیازمندی محصول به‌تنهایی حق قانونی را نفی نمی‌کند.
10. چه فرایند appeal، legal hold، data subject response، breach notification و audit export لازم است؟

## 4. ریسک‌ها و موارد باز

- Pseudonymous refs و hashها ممکن است همچنان اطلاعات شخصی باشند؛ hash خام شناسهٔ مستقیم راه‌حل حریم خصوصی نیست.
- WORM/backup retention می‌تواند پاکسازی کامل را دشوار کند؛ immutability نباید راهی برای دورزدن حذف قانونی شود.
- `clinical.access_log` فعلی دارای cascade به پرونده است؛ این با policy حفظ Audit ناسازگار، اما رفع cascade به‌تنهایی مبنای نگهداری داده را ایجاد نمی‌کند.
- audit metadata ممکن است افشای ارتباط کاربر با خدمت/درمان را ممکن کند؛ access/export خود audit باید محدود و ثبت شود.
- سند Word پروژه‌ای حساس است و به بسته الصاق نشده؛ محتوایش نقل یا تکثیر نشده. برای legal review لازم است فقط نسخه مجاز/کمینه ارائه شود.
- زمان/مدت retention، deletion timeline، jurisdiction، vendors، legal basis و WORM escape/retention design همگی **OPEN** هستند.

## 5. محل ثبت نظر و تأیید

در `docs/audit-approval-package-fa.md` به‌ویژه `AP-04`, `AP-07`, `AUD-AC-01`, `AUD-AC-09` و فرم privacy/deletion مراجعه کنید. هر نظر باید با دستهٔ داده، مدت، scope، jurisdiction، exception و مدرک/مرجع قانونی ثبت شود. نتیجه در این سند نیز به صورت خلاصه و بدون داده حساس درج شود.

## 6. فرم تأیید Privacy/Legal

- نام مسئول: ____________________
- سمت/حوزه تخصص: `Privacy / Legal` — ____________________
- تاریخ بررسی: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- دامنه/دسته داده و jurisdiction بررسی‌شده: ____________________
- مبنای قانونی/شرط نگهداری/حذف: ____________________
- توضیحات، شروط، استثناها، مدت بازنگری: ____________________
- مرجع نظر/پرونده محرمانه (بدون افشای سند در اینجا): ____________________

**تأیید Privacy/Legal خالی است؛ هیچ نظر حقوقی از طرف فردی ثبت نشده است.** Phase 0 BLOCKED.
