# دفتر تصمیم‌های مالک و بستهٔ تصمیم‌های باز — Phase 0

**تاریخ بازبینی:** ۲۰۲۶-۱۱-۱۹ (UTC)
**قاعده:** فقط اعلام/تأیید صریح موجود در منابع کاربر/تاریخچه با وضعیت APPROVED ثبت می‌شود. این دفتر امضا، هویت رسمی یا رأی تخصصی ایجاد نمی‌کند. همهٔ موارد جدید `PROPOSED — AWAITING OWNER DECISION` هستند؛ پذیرش ریسک جایگزین انطباق قانونی یا تأیید تخصصی نیست.

## تصمیم‌های محدودِ قبلاً اعلام‌شده

| شناسه | تصمیم ثبت‌شده | دامنه و اثر | آنچه تصویب نشده |
|---|---|---|---|
| `P0-PRD-02` | **APPROVED BY PROJECT OWNER — Phase 0 deferral/no activation only** | موارد OPEN محصولی در Phase 0 به‌جای حدس‌زدن deferred و فعال نمی‌شوند. | حذف نیازمندی، مجوز release یا approval فنی/قانونی. |
| `P0-CL-05` | **APPROVED BY PROJECT OWNER — Phase 0 no-access only** | مدیر/سرپرست در Phase 0 به full clinical record و summary دسترسی ندارند. | هرگونه دسترسی مثبت، فیلد summary، bypass یا emergency workflow. |

## بستهٔ تصمیم‌های پیشنهادی — همگی منتظر تصمیم مالک/صاحب اختیار

| ID | موضوع و گزینه‌های تصمیم | دلیل/پیامد امنیت و حریم خصوصی | ریسک باقی‌مانده و صاحبان تأیید لازم | متن تصمیم آماده |
|---|---|---|---|---|
| OD-01 | مرجع محصول Q1–82: (الف) ارائه مرجع نسخه‌دار؛ (ب) تأیید رسمی اینکه مرجع جایگزین ندارد و trace با اسناد جاری انجام شود. | بدون مرجع کامل ادعای traceability ناقص است؛ حدس‌زدن نیازمندی می‌تواند دسترسی/پردازش نامجاز بسازد. | تا تعیین تکلیف P0-PRD-01 باز؛ Product owner و reviewer. | «برای Phase 0 مرجع Q1–82 نسخه‌دار برابر ___ است / مرجع مستقلی وجود ندارد؛ دامنهٔ جایگزین trace برابر ___؛ اختلاف‌ها: ___.» |
| OD-02 | Clinical/RBAC: حفظ deny-all فعلی تا policy و approval؛ گزینهٔ دسترسی مثبت فقط پس از policy مبتنی بر assignment، scope، revoke و آزمون مجاز. Emergency فقط مطابق product concept برای Dr Rahmani/Senior Supervisor و پس از approval تخصصی. | بازکردن premature خطر افشای دادهٔ حساس و privilege escalation دارد؛ حفظ deny-all مانع دسترسی مجاز هم هست. | دسترسی بالینی عمداً بسته؛ Clinical + Security، Privacy/Legal حسب مورد؛ هیچ مجوز اجرای آزمون مثبت در این بسته نیست. | «ClinicalGuard تا completion/approval موارد ___ deny-all می‌ماند / تغییر بعدی مجاز است فقط برای ___ پس از شروط ___.» |
| OD-03 | Audit: انتخاب event scope، fail-closed طبقه‌بندی‌شده، retention، معماری (DB/outbox مستقل/WORM) و مسئولیت کلید/anchor؛ گزینه‌ها صرفاً طرح‌های موجودند، vendor انتخاب نشده. | پوشش ناکافی کشف سوءاستفاده را کم می‌کند؛ ثبت بیش‌ازحد خود مخزن حساس می‌سازد؛ WORM ممکن است با حذف قانونی تعارض کند. | طرح معماری موجود پیشنهاد است نه مصوبه؛ Security, DBA, Privacy/Legal و صاحبان داده. | «Eventهای لازم ___؛ metadata ممنوع ___؛ outage policy ___؛ معماری/کلید/retention ___؛ تأییدهای تخصصی پیوست ___.» |
| OD-04 | Privacy/Legal: تصویب data classes، retention/deletion/legal hold/correction، backup/restore، consent/guardian و مبنای پردازش؛ مقادیر تا نظر حقوقی واجد صلاحیت باز بمانند. | نگهداری بیش‌ازحد/کم‌ازحد هر دو زیان‌بار؛ تصمیم مالک جای نظر حقوقی ایران را نمی‌گیرد. | P0-LEGAL-01/02 باز؛ Legal/Privacy واجد صلاحیت و مالک داده. | «با نظر تخصصی پیوست ___، کلاس ___ برای هدف ___ تا مدت/رویداد ___؛ hold/correction/backup/erasure طبق ___؛ consent/guardian نسخه ___.» |
| OD-05 | DBA/Platform: تصویب target PostgreSQL/version/image provenance، grants/runtime identity، migration/rollback، backup location/encryption, restore target, DR؛ اعداد RPO/RTO به‌صورت هدف پیشنهادی فقط تا تصویب. | target نامعلوم یعنی compatibility و privilege نامعلوم؛ backup ناموفق/غیرقابل‌بازیابی خطر availability و disclosure دارد. | Compose runtime اجرا نشده؛ native/PGlite شواهدش جداست؛ DBA/Platform/Security و business owner. | «Target/version/digest ___؛ roles/grants ___؛ migration policy ___؛ RPO ___ و RTO ___؛ backup/DR test scope ___؛ approver ___.» |
| OD-06 | Network/Supply chain: تصویب egress allowlist/deny policy و package/image inventory، provenance، vulnerability review/update و risk acceptance. | egress می‌تواند داده را خارج کند؛ وابستگی ناشناخته ریسک compromise زنجیره تأمین دارد. | هیچ egress یا provenance approval از مالک ثبت نشده؛ Security/Platform. | «محیط ___ مجاز به egress فقط به ___ برای ___؛ inventory/sources/digests ___؛ vulnerability SLA ___؛ استثنا و انقضا ___.» |
| OD-07 | Integration/payment/browser: تصویب target/version، allowlist، timeout/retry/idempotency و failure/recovery acceptance با mock و داده مصنوعی؛ provider/payment واقعی خارج از scope. | retry نادرست می‌تواند double action؛ logها ممکن است PII/secret داشته باشند. | evidence EN/FA قبلی فقط محدود؛ جامعیت criterion و Compose/target ثابت نشده؛ QA/Product/Finance/Security. | «Mock target ___؛ allowlist ___؛ retry/idempotency ___؛ سناریوهای failure ___؛ داده فقط synthetic؛ معیار PASS ___.» |
| OD-08 | Gate: انتخاب نهایی فقط پس از evidence review همهٔ ۳۳ شناسه و امضای صاحبان اختیار؛ اکنون BLOCKED حفظ شود. | عبور زودرس می‌تواند ریسک‌های ناشناخته را به Phase 1 منتقل کند. | Phase 1 NOT STARTED؛ Gate owner و همهٔ approverهای حوزه‌ای تعیین/تأیید نشده‌اند. | «پس از ارائهٔ evidence به‌روز و حل موارد ___، Gate نتیجه ___ با شروط/استثناهای مصوب ___؛ تا آن زمان Phase 1 متوقف.» |

## مراجع و محدودیت منبع

در جست‌وجوی workspace برای Q1–82، فایل مرجع مستقل یافت نشد؛ نتیجه فقط مسیر داخلی `.git/objects/82` بود که سند پرسش‌وپاسخ محسوب نمی‌شود. منابع بیرونی حقوقی در این بازبینی استفاده نشده‌اند. برای حقوق ایران باید نظر مشاور/وکیل واجد صلاحیت اخذ شود. هیچ نام/سمت/امضا، target version، مقدار RPO/RTO، egress، WORM یا approval بالینی جدیدی ساخته یا به مالک منتسب نشده است.
