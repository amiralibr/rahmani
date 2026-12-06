# بسته بازبینی معماری Audit — مسئول امنیت

**وضعیت:** برای نظرخواهی؛ معماری کلی **PROPOSED — NOT APPROVED** است. Fail-closed فقط پیشنهاد است و اجرا نشده. نتیجه/امضا خالی بماند.

## 1. هدف بررسی

درخواست threat-model و review امنیتی برای معماری Audit Store مستقل، append-only ingestion، Hash Chain و WORM anchor؛ بررسی trust boundary، RBAC، کلیدها، outage policy، تشخیص دستکاری و ریسک باقی‌مانده. این سند تصویب امنیتی یا مجوز تغییر Guard نیست.

## 2. فایل‌های مرتبط و کفایت برای بررسی

| فایل | دلیل انتخاب | کفایت/محدودیت |
|---|---|---|
| `docs/audit-final-architecture-proposal-fa.md` | طرح سه گزینه، معماری پیشنهادی، داده/رویداد، outage، key lifecycle، privacy و تست‌ها | **INSUFFICIENT برای approval اجرایی**؛ vendor/algorithms/SLA/runtime هنوز نامشخص و پیشنهاد تصویب نشده |
| `docs/audit-architecture-review-fa.md` | cascade، جدول‌ها، APIها، پوشش event و ریسک‌های فعلی | بررسی ایستا؛ schema زنده/privileges/runtime ثابت نشده |
| `docs/audit-approval-package-fa.md` | نقش‌ها، fail-closed، KMS/WORM و فرم تصمیم‌ها | **PROPOSED — NOT APPROVED**؛ تمام فرم‌ها خالی |
| `docs/security-fa.md` | زمینهٔ کنترل‌های فعلی و ادعای access logging | **INSUFFICIENT/نیازمند تطبیق**؛ ادعای «لاگ دسترسی کامل» با Guard فعلی و ممیزی Audit سازگار/اثبات‌شده نیست |
| `docs/api-fa.md` | توصیف routeها/احراز | **INSUFFICIENT/بخشی قدیمی**؛ clinical routes را فعال/specialist-only توصیف می‌کند درحالی‌که Guard فعلی unconditional deny است |
| `docs/phase0-final-readiness-report-fa.md` | وضعیت blockers و acceptance gate | شواهد قبلی نسخه‌محور؛ PASS اجرایی جدید برای طرح Audit نیست |
| `Dockerfile`, `compose.yaml` | بسته‌بندی اپ و deployment فعلی | فقط web + PostgreSQL را شرح می‌دهد؛ Audit Store مستقل/HSM/WORM سرویس‌بندی نشده؛ اجرای Compose اثبات نشده |

`سایت روانشناسی دکتر رحمانی.docx` سند داخلی با محتوای حساس و ارجاع‌های معماری است؛ **ضمیمه/کپی نشود**. اگر برای review لازم شد، مالک سند باید گزیدهٔ غیرحساس و نسخه‌دار را با مجوز جدا ارائه کند.

## 3. پرسش‌های تخصصی امنیت

1. آیا مرز اعتماد Audit Store جدا، ingestion write-only، auditor read-only و admin کنترل‌شده در threat model لازم/کافی است؟ مهاجم مجاز فرضی چیست؟
2. کدام عملیات الزاماً fail-closed باشند؟ آیا محدودیت دسترس‌پذیری برای clinical/emergency قابل قبول است؟ استثنا اگر لازم است چه کسی و با چه کنترل‌هایی تصویب کند؟
3. سازوکار writer authentication، service identity، TLS/mTLS، credential rotation، rate limiting و replay/idempotency چیست؟
4. آیا writer هیچ‌گونه query عمومی، UPDATE/DELETE/TRUNCATE/DDL یا کنترل retention نداشته باشد؟ چگونه attemptهای غیرمجاز alert شوند؟
5. آیا Hash Chain partitioning، canonicalization و checkpoint cadence برای detection کافی است؟ بازهٔ پیش از anchor چه ریسکی دارد؟
6. WORM/object-lock چه control plane، jurisdiction و admin escape hatch دارد؟ چه کسی می‌تواند retention را تغییر دهد و آیا این کار خودش audit می‌شود؟
7. KMS/HSM، الگوریتم، rotation، quorum/custody، revocation و recovery چگونه باشند؟ آیا private key هرگز export شود؟
8. چه event metadataهایی نیازمند privacy minimization‌اند؟ آیا IP/device fingerprints یا role snapshots مجاز/ضروری‌اند؟
9. چه سطحی از «غیرقابل‌حذف» در برابر DB owner، cloud/root admin، compromise هم‌زمان یا legal order قابل ادعاست؟ residual risk و alert SLA چیست؟
10. چه security tests/penetration/recovery evidence برای پذیرش لازم‌اند؟

## 4. ریسک‌ها و موارد باز

- `clinical.access_log.record_id ON DELETE CASCADE` می‌تواند logهای مرتبط را پاک کند؛ contact events و refund chain نیز cascade دارند.
- migrationهای `down()` و DB owner/privileged operators می‌توانند جداول را حذف کنند؛ نبود API DELETE تضمین کافی نیست.
- پوشش emergency، assignment/revoke، role/grant، export و مدیریت در source اثبات نشده.
- schema زنده، DB grants، logging failure behavior، integrity keys، anchor/WORM provider و monitoring runtime مشاهده نشده‌اند.
- `docs/security-fa.md` و `docs/api-fa.md` حاوی توصیف‌هایی هستند که باید با deny-by-default فعلی و واقعیت Audit تطبیق داده شوند.
- هیچ راهکار یا fail-closed policy هنوز APPROVED نیست؛ هیچ تست AUD-AC-01..12 PASS نشده است.

## 5. محل ثبت نظر و تأیید

لطفاً تصمیم‌ها را در ماتریس `AP-01` تا `AP-11` و چک‌لیست `AUD-AC-01` تا `AUD-AC-12` در `docs/audit-approval-package-fa.md` ثبت کنید؛ این فرم و سند اصلی را به‌روز کنید، نه اینکه نظر را به‌صورت پیام غیرقابل‌ردیابی رها کنید.

## 6. فرم تأیید مسئول امنیت

- نام مسئول: ____________________
- سمت/دامنه اختیار: ____________________
- تاریخ بررسی: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- نسخه/شناسه اسناد بررسی‌شده: ____________________
- توضیحات، شروط، ریسک پذیرفته‌شده و تاریخ بازبینی: ____________________
- امضا/مرجع ثبت رسمی (در محل امن سازمان): ____________________

**نتیجهٔ اعلام‌شدهٔ بازبینی امنیتی در بخش ۷ ثبت شده است؛ نام، سمت، تاریخ و مرجع امضای مسئول در اطلاعات ارائه‌شده موجود نیست و جعل/تکمیل نشده است.** این نتیجه صرفاً مشروط است و APPROVED نهایی معماری یا مجوز اجرا محسوب نمی‌شود. `ClinicalGuard` deny-by-default و Phase 0 BLOCKED باقی می‌مانند.

## 7. ثبت نتیجهٔ رسمی بازبینی امنیت اطلاعات

### 7.1 نتیجه

- **Security Review:** `APPROVED WITH CONDITIONS`
- **دامنهٔ اثر:** تأیید مشروطِ اصول معماری پیشنهادی Audit Store، صرفاً در سطح طراحی.
- **محدودیت صریح:** این نتیجه به معنای تأیید پیاده‌سازی، امنیت Runtime، اثبات کنترل‌های محیط مستقر، تأیید نهایی معماری یا صدور مجوز اجرا نیست.
- **Audit Architecture:** `PROPOSED — CONDITIONALLY REVIEWED`؛ معماری همچنان `PROPOSED — NOT APPROVED` است و نباید به‌عنوان معماری نهایی APPROVED معرفی شود.
- **مبنای ثبت:** نتیجهٔ Security Review و شروط SEC-01 تا SEC-10 در درخواست ثبت‌شده برای این سند ارائه شده‌اند. نام مسئول امنیت، سمت، تاریخ بررسی، امضا و مرجع رسمی مستقل در اطلاعات ارائه‌شده ذکر نشده‌اند؛ این اطلاعات خالی می‌مانند و تأییدکنندهٔ مشخصی جعل نمی‌شود.

### 7.2 شروط امنیتی و پیگیری

**وضعیت آغازین تمام شروط: `OPEN / NOT VERIFIED`.** هیچ شرطی در این جدول بسته‌شده، اجراشده یا تأییدشده اعلام نمی‌شود؛ بسته‌شدن هر مورد مستلزم شواهد واقعی، قابل بازبینی و ثبت مرجع/نسخهٔ آن است.

| شناسه | شرط و شرح کامل | مسئول اصلی | وضعیت پیگیری آغازین | شواهد لازم برای بستن شرط |
|---|---|---|---|---|
| SEC-01 | **تکمیل Threat Model و Trust Boundary:** مستندسازی دارایی‌ها، actorها و مهاجمان مفروض (از جمله application/writer credential، DB owner، migration operator، زیرساخت/WORM admin و key custodian)، مرزهای اعتماد و خرابی، سناریوهای compromise، مسیرهای abuse، کنترل‌های کاهنده و ریسک باقیمانده؛ تعیین اینکه کدام ادعاها در برابر هر سطح مهاجم معتبرند. | مسئول امنیت اطلاعات (مالک)؛ با مشارکت DBA/Platform | `OPEN / NOT VERIFIED` | Threat model نسخه‌دار و تأییدشده، نمودار جریان/مرزها، abuse cases و ثبت risk acceptance/موارد خارج از scope |
| SEC-02 | **تصویب Hash Chain و الگوریتم‌ها:** تعیین و تصویب canonicalization، الگوریتم hash و امضا، نسخه‌بندی، partition/ordering، نحوهٔ محاسبهٔ checkpoint/root، anchor cadence، مدیریت gap/duplicate/reorder و محدودیت بازهٔ پیش از anchor؛ روشن‌کردن اینکه Hash Chain تشخیص می‌دهد و به‌تنهایی جلوی حذف را نمی‌گیرد. | مسئول امنیت اطلاعات (مالک)؛ با مشورت DBA/Platform | `OPEN / NOT VERIFIED` | تصمیم فنی نسخه‌دار و threat analysis، مشخصات verification، ثبت تصمیم دربارهٔ الگوریتم/partition/anchor و شواهد مستقل verifier در محیط آزمون مجاز |
| SEC-03 | **اثبات استقلال و اعتبار WORM:** اثبات جدایی WORM/object-lock از trust/control plane اصلی، تنظیم retention و جلوگیری/ثبت تغییر یا حذف توسط مدیران، تعیین jurisdiction/provider و سازوکار بررسی receiptها؛ ارزیابی compromise provider/root admin و تعارض با erasure قانونی. | مسئول امنیت اطلاعات (مالک امنیتی)؛ Platform مالک کنترل سرویس؛ Privacy/Legal برای retention/jurisdiction | `OPEN / NOT VERIFIED` | مدارک معماری و کنترل provider، پیکربندی/گواهی قابل راستی‌آزمایی، اثبات تغییرناپذیری در scope ادعاشده، بررسی مستقل admin path و تأیید Privacy/Legal؛ هیچ‌یک فعلاً ارائه نشده |
| SEC-04 | **تصویب ماتریس دسترسی‌ها:** تعریف least privilege و جداسازی Writer/Ingestion، Reader/Auditor، application، DB/schema owner، migration، key custodian، backup/recovery و WORM/Platform admin؛ منع دسترسی‌های ناموجه به read-all، UPDATE/DELETE/TRUNCATE/DDL، retention/key changes؛ تعریف break-glass، دو نفره‌بودن، بازبینی دوره‌ای و audit-of-audit. | مسئول امنیت اطلاعات (مالک)؛ DBA/Platform برای DB و زیرساخت؛ Privacy/Clinical برای دامنهٔ داده | `OPEN / NOT VERIFIED` | ماتریس هویت-مجوز-عملیات مصوب، grants/config مستقر در scope، negative privilege tests و گزارش بازبینی دسترسی و alerting؛ runtime evidence موجود نیست |
| SEC-05 | **تکمیل Key Management Policy:** تعیین KMS/HSM و jurisdiction، جدایی signing/encryption/pseudonymization keys، مالکیت و custody، quorum/two-person control، عدم خروج کلید خصوصی، key ID/version، rotation/revocation، compromise response، escrow/recovery و حفظ امکان verify امضاهای تاریخی. | مسئول امنیت اطلاعات (مالک policy)؛ Platform/DBA مسئول اجرای سرویس و recovery | `OPEN / NOT VERIFIED` | سیاست رسمی مصوب و runbook، مدارک custody/تفکیک، شواهد rotation/revocation و بازیابی/تأیید امضاهای تاریخی با کلیدهای آزمون؛ provider و آزمون واقعی تعیین نشده‌اند |
| SEC-06 | **اجرای آزمون‌های ضد دست‌کاری:** طراحی و اجرای آزمون‌های کنترل‌شده برای حذف، تغییر، reorder، gap، duplicate، جعل writer، privilege escalation، تغییر anchor و compromise سناریوهای مجاز؛ بررسی کشف مستقل، alert، ثبت incident و حفظ evidence. آزمون باید در محیط مجاز با دادهٔ synthetic باشد، نه production. | مسئول امنیت اطلاعات (مالک معیار و بازبینی)؛ DBA/Platform و QA اجراکنندگان | `OPEN / NOT VERIFIED` | برنامه و گزارش آزمون نسخه‌دار، محیط/نسخه/هویت‌ها، نتایج قابل تکرار، خروجی verifier/alert و sign-off security؛ هیچ آزمونی با این ثبت انجام نشده است |
| SEC-07 | **تکمیل سیاست Fail-closed:** تعیین فهرست عملیات حساس، شرط durable acknowledgement پیش از افشا/تغییر، timeout و رفتار خطا، queue/outbox/buffer مجاز و حدودش، idempotency/replay/reconciliation، alert/escalation و سناریوی تداوم خدمت؛ ارزیابی خطر ایمنی بالینی و availability. Fail-closed فعلاً پیشنهاد است، نه policy مصوب یا رفتار اجرایی. | مسئول امنیت اطلاعات (مالک امنیتی)؛ تصمیم مشترک DBA/Platform و Clinical؛ Privacy/Legal در صورت اثر داده/نگهداری | `OPEN / NOT VERIFIED` | policy/runbook نسخه‌دار با تصمیم‌های صریح، threat/safety review مشترک، fault-injection evidence در محیط مجاز و تأیید استثناها؛ رفتار runtime فعلاً اثبات نشده است |
| SEC-08 | **تکمیل Event Coverage و ثبت رویدادهای امنیتی:** inventory و نگاشت رویدادهای موفق/ردشده/ناموفق شامل read/export/change، assignment/revoke، role/grant/delegation، emergency، admin/config، writer/admin access، تلاش mutation غیرمجاز، key/anchor/backup/restore و outage؛ تعیین actor attribution، حداقل فیلدها، redaction، completeness، alerting و ثبت دسترسی به خود Audit. | مسئول امنیت اطلاعات (مالک امنیتی)؛ Clinical، Product، DBA و Privacy برای حوزه‌های خود | `OPEN / NOT VERIFIED` | event catalogue مصوب و traceability به مسیرهای واقعی، آزمون پوشش/منفی، نمونه‌های redacted و شواهد پایش؛ موارد emergency/assignment/admin در source موجود اثبات نشده‌اند |
| SEC-09 | **تصویب Retention و الزامات حذف:** تعیین category-specific retention و مبنا، deletion/anonymization/pseudonym mapping lifecycle، legal hold، اثر بر replica/backup/export/WORM، فرایند exception و ثبت outcome بدون افشای دوبارهٔ هویت؛ تضمین عدم استفاده از immutability برای دورزدن حقوق قانونی. | Privacy/Legal (مالک تصمیم retention/delete)؛ Security برای risk controls؛ Clinical برای پرونده‌های بالینی | `OPEN / NOT VERIFIED` | سیاست رسمی Privacy/Legal با دسته‌ها/مدت/مبنا/استثنا، data-flow و deletion test مصنوعی و تطبیق backup/WORM؛ retention و erasure فعلاً تصویب نشده‌اند |
| SEC-10 | **آزمون Backup، Restore و DR:** تعریف scope، encryption/key separation، isolated recovery، RPO/RTO مصوب، chain/sequence/anchor verification، gap/duplicate reconciliation، replay safety، access controls و recovery evidence؛ اجرای تمرین دوره‌ای با دادهٔ synthetic و ثبت شکست‌ها/اصلاحات. | DBA/Platform (مالک اجرا و recovery)؛ مسئول امنیت اطلاعات مالک بازبینی امنیتی | `OPEN / NOT VERIFIED` | معیارهای مصوب، runbook و گزارش DR/restore آزموده‌شده با نسخه/environment، verification نتایج زنجیره و anchor، RPO/RTO واقعی و sign-off امنیتی؛ شواهدی برای Audit Store مستقل ارائه نشده است |

### 7.3 محدودیت‌های تأیید و مجوز

نتیجهٔ `APPROVED WITH CONDITIONS` به‌تنهایی هیچ‌یک از موارد زیر را مجاز نمی‌کند:

- **پیاده‌سازی معماری یا قابلیت Audit**؛
- **اجرای migration یا تغییر schema/database**؛
- **تغییر زیرساخت، ایجاد/پیکربندی سرویس، provider یا WORM/KMS**؛
- **فعال‌سازی دسترسی بالینی یا تغییر `ClinicalGuard`**؛
- **اجرای تست runtime یا استفاده از دادهٔ واقعی**.

پس از رفع شروط، ارائهٔ شواهد واقعی و ثبت وضعیت هر SEC، **تأیید مجدد امنیت** لازم است. پیش از هر تصمیم اجرایی نیز بررسی مشترک Security، DBA/Platform، Privacy/Legal و Clinical لازم است؛ هر حوزه باید در دامنهٔ اختیار خود تصمیم مستقل ثبت کند. این نتیجه جایگزین approval آن گروه‌ها یا Gate رسمی نیست.

### 7.4 وضعیت کلی پروژه پس از ثبت نتیجه

| مورد | وضعیت ثبت‌شده |
|---|---|
| Audit Architecture | `PROPOSED — CONDITIONALLY REVIEWED`؛ معماری نهایی همچنان **NOT APPROVED** |
| Security Review | `APPROVED WITH CONDITIONS` — اصول پیشنهادی در سطح طراحی، مشروط به SEC-01 تا SEC-10 |
| شروط SEC-01..SEC-10 | همگی `OPEN / NOT VERIFIED`؛ هیچ موردی با این سند بسته نشده است |
| Phase 0 | **BLOCKED** |
| ClinicalGuard | **DENY-BY-DEFAULT**؛ بدون تغییر |
| Phase 1 | **NOT STARTED** |

**این ثبت، APPROVED نهایی معماری نیست و هیچ مجوز پیاده‌سازی، Migration، تغییر زیرساخت یا فعال‌سازی بالینی صادر نمی‌کند.**
