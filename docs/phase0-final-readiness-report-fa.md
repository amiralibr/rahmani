# گزارش نهایی تجمیعی آمادگی Phase 0 مؤسسه دکتر رحمانی

**تاریخ:** ۲۰۲۶-۱۱-۱۹ (UTC)  
**نتیجه:** **Phase 0 = BLOCKED؛ عبور به Phase 1 مجاز نیست.**  
**دامنهٔ این گزارش:** بازبینی اسناد و شواهد ثبت‌شده، بدون اجرای تست runtime یا تغییر کد/پایگاه داده/تنظیم اجرایی. `ClinicalGuard` باید deny-by-default بماند؛ پرداخت/refund واقعی، داده/credential واقعی، Docker installation، Commit/Push/Deploy و Phase 1 انجام نشده‌اند.

## 1. خلاصه مدیریتی

پروژه شواهد محدود و نسخه‌محور از build، PGlite، PostgreSQL native 16.2 و 17.12، بخشی از integrationها و backup/restore مصنوعی دارد. این شواهد برای محیط/نسخهٔ ذکرشده معتبرند و به Compose، production، نسخه‌های دیگر DB یا egress سطح host تعمیم‌پذیر نیستند. Docker Engine/Compose در Arena در دسترس نبوده و runtime acceptance اجرا نشده است.

موانع تصمیم‌ساز: acceptance کامل Docker/Compose؛ تکمیل supply-chain/provenance و پذیرش ریسک PG17؛ egress میزبان/ارائه‌دهنده اثبات‌نشده؛ policy/approval بالینی و امنیتی/حقوقی؛ ریسک Audit شامل `ON DELETE CASCADE` از clinical record به access log؛ نبود پوشش مشاهده‌شده برای emergency/assignment/admin events؛ backup/restore و DR عملیاتی اثبات‌نشده؛ و integration/acceptance matrix ناقص. در نتیجه هیچ PASS محدودی به‌معنی قبولی کامل Phase 0 نیست.

## 2. مبنای شواهد و وضعیت Git

اسناد بررسی‌شده: `prd-final-fa.md`, `product-panels-fa.md`, `product-data-api-fa.md`, `product-acceptance-trace-fa.md`, `product-open-issues-fa.md`, `product-decision-history-fa.md`, `clinical-access-policy-proposal-fa.md`, `audit-architecture-review-fa.md`, `phase0-readiness-fa.md`, `phase0-gate-review-fa.md`, `api-fa.md`, `security-fa.md`. شواهد اجرا از دو سند Phase 0 موجود گرفته شده و با scope/version آن‌ها حفظ شده است؛ تست جدیدی در تهیهٔ این گزارش اجرا نشد.

گزارش‌ها می‌گویند پاسخ‌های مالک محصول به پرسش‌های ۱ تا ۸۲ وجود دارند، اما متن مستقل آن پرسش/پاسخ‌ها در workspace بررسی‌شده موجود نیست؛ بنابراین **تطبیق کامل با پاسخ‌های ۱ تا ۸۲ ادعا نمی‌شود**. تصمیم‌های قابل مشاهده در PRD و تاریخچه CURRENT/SUPERSEDED هستند؛ موارد OPEN و approvalها جدا هستند.

## 3. وضعیت کلی موانع در ۱۲ دسته

1. **محصول/نیازمندی:** تصمیم‌های موجود در PRD ثبت شده‌اند، اما متن ۱–۸۲ مستقل برای تطبیق در دسترس نیست. OPENهای واقعی مانند زبان دوم، providerها، قواعد اجرایی مالی/تقویم، معیار recommendation و تعریف شاخص‌ها باقی است. برای برنامه‌ریزی دامنه، وجود PRD PASS اجرایی نیست.
2. **بالینی:** `ClinicalGuard` unconditional 403؛ assignment source/lifecycle، access scopes، full-record manager scope، جزئیات summary، CRUD و approval بالینی نامشخص/تأییدنشده. Positive clinical test عمداً انجام‌نشده.
3. **حقوقی/حریم خصوصی:** retention/deletion، عدم پیش‌بینی درخواست حذف، حقوق مراجع، consent/guardian و privacy notice تأیید حقوقی نشده‌اند.
4. **امنیت/RBAC:** ماتریس محصولی طراحی شده، اما policy اجرایی و least privilege در کل نقش‌ها اثبات نشده؛ مسئول امنیت/حریم خصوصی مشخص نشده؛ threat model/penetration/ASVS approval موجود نیست.
5. **Audit:** حذف cascade برای `clinical.access_log` و `contact_status_events`؛ cascade در refund workflow؛ migration down قابل حذف است؛ دسترسی DB/restore خارج از API مانع immutability؛ پوشش emergency/assignment/admin اثبات نشده؛ گزینه معماری منتخب نیست.
6. **پایگاه‌داده/migration:** migration/health PASSهای محدود در نسخه‌ها ثبت شده؛ اجرای کامل migration matrix در Compose و databaseهای هدف/production و rollback/recovery acceptance کامل نیست.
7. **Docker Compose/runtime:** **NOT RUN**؛ CLI/daemon/socket در Arena غایب (docker commands exit 127). Config/build/health/network/tmpfs/ports/cleanup در Engine واقعی اثبات نشده.
8. **Network isolation/egress:** namespace API/test runner با loopback، بدون default route و probeهای انجام‌شده محدود PASS؛ egress host/provider-wide **NOT PROVEN** و host محلی deny-all نیست. DB process در برخی harnessها خارج namespace بوده.
9. **Supply-chain:** npm integrity، local SHA-256، commit metadata و client-tool SLSA ثبت‌اند، اما server PG17 prerelease، provenance upstream مستقل ناکافی، signature audit timeout و hash upstream مستقل موجود نیست؛ اعتماد کامل **NOT PROVEN**.
10. **Backup/restore/DR:** dump/restore مصنوعی PG16.2 با client 16.2 و PG17.12 با client 18.7 PASS محدود؛ این‌ها DR production، زمان‌بندی، retention، رمزنگاری، ذخیره بیرونی، RPO/RTO یا disaster recovery را ثابت نمی‌کنند. RPO/RTO در `security-fa.md` هم pending هستند.
11. **Integration/acceptance:** PGlite و native PostgreSQL suiteهای منتخب PASS؛ تست‌های کامل روی Docker/Compose، کل suiteها روی PG17 و browser روی native PG17 NOT RUN. PGlite نسخه/engine جدا دارد و concurrency/durability native را ثابت نمی‌کند.
12. **تأییدهای انسانی:** owner approvals بالینی/security/privacy/legal، مالی و platform/supply-chain لازم‌اند. هیچ تصمیم محصولی جای این approvals نیست.

## 4. جدول شروط پذیرش و شواهد

**تعریف وضعیت:** `PASS` فقط برای همان شرط محدود با شواهد اجرایی ثبت‌شده؛ `FAIL` شاهد شکست موجود؛ `BLOCKED` مانع/ریسک باز جلوی قبولی معیار؛ `NOT TESTED` آزمون اجرا نشده؛ `OPEN` تصمیم/معیار/تأیید تعریف‌نشده. هیچ شرط کلی صرفاً با طراحی مستند PASS نشده است.

| شناسه شرط | شرح شرط | شواهد موجود | وضعیت | اقدام لازم | مسئول تأیید | وابستگی‌ها |
|---|---|---|---|---|---|---|
| P0-PRD-01 | فهرست کامل نیازمندی‌های مصوب و traceable | PRD، RBAC، trace، history موجود؛ متن مستقل پاسخ‌های ۱–۸۲ در workspace نیست | OPEN | پاسخ‌های مرجع را در صورت دسترسی تطبیق و اختلاف‌ها/IDs را ثبت کنید | مالک محصول | سند مرجع ۱–۸۲ |
| P0-PRD-02 | بستن OPENهای کلیدی محصول، بدون حدس | فهرست OPEN موجود برای زبان، providers، مالی، تقویم، metrics ویدئو | OPEN | هر ابهام را با owner تصمیم‌گیر و تصمیم مکتوب ببندید یا برای طراحی جدا scope دهید | مالک محصول/مالی/فنی | پاسخ/موافقت مکتوب |
| P0-DOC-01 | سازگاری API/security/Phase 0 اسناد با کد و سیاست جاری | **Snapshot تاریخی ۲۰۲۶-۱۱-۱۹، پیش از اصلاحات**: توصیف ناسازگار API/Security که در همان تاریخ ثبت شده بود؛ برای وضعیت جاری مرجع نهایی نیست. پس از آن اصلاحات مستنداتی در `docs/api-fa.md` (بخش‌های دسترسی بالینی/ثبت رویداد و تصریح deny-by-default و حدود شواهد) و `docs/security-fa.md` (بخش کنترل دسترسی بالینی و محدودیت‌های Audit/NOT VERIFIED) ثبت شده‌اند. Review رسمی پس از اصلاحات از مالک مستندات، فنی و Security ارائه نشده؛ تطبیق نهایی با کد/سیاست و پیوند evidence برای claims باقی است | BLOCKED | Review نسخه‌دار پس از اصلاحات، ثبت evidence ادعاها و به‌روزرسانی snapshot جاری؛ معیارهای ماتریس باید کامل شوند | مالک مستندات + فنی + Security | PRD، Guard، Audit review؛ dependency رسمی P0 با شناسه در ماتریس تعریف نشده است |
**یادداشت تاریخی P0-DOC-01 (۲۰۲۶-۱۱-۱۹):** متن وضعیت آن تاریخ در ردیف بالا حفظ شده و صرفاً snapshot پیش از اصلاح `api-fa.md` و `security-fa.md` است؛ آن را به‌عنوان وضعیت جاری یا تأیید محتوای امروز تلقی نکنید. اصلاح مستندات انجام‌شده، به‌تنهایی معیار Gate را نمی‌بندد. وضعیت رسمی تا تکمیل معیارهای `docs/phase0-execution-matrix-fa.md` همچنان **BLOCKED** است؛ review رسمی پس از اصلاح از مالک مستندات، فنی و Security و evidence قابل ردیابی هنوز موجود نیست. وابستگی‌های ماتریس پیشنهادی‌اند و شناسهٔ dependency رسمی P0 برای این ردیف تعریف نشده است.

| P0-CL-01 | دسترسی بالینی deny-by-default تا approval | read-only code: `ClinicalGuard` unconditional `ForbiddenException`; negative tests قبلاً روی PGlite/API ثبت شده | PASS محدود (کنترل deny فعلی) | حفظ Guard؛ هر تغییر فقط پس از approvals و gate review | مسئول بالینی + امنیت | approval policy |
| P0-CL-02 | دسترسی مثبت فقط طبق assignment/مجوز مصوب | مالکیت/assignment implementation و positive access tests وجود ندارد؛ Guard رد می‌کند | BLOCKED | تعریف source-of-truth، lifecycle، scope CRUD، multi-care؛ server enforcement و test پس از approvals | مسئول بالینی + امنیت + فنی | CL-01، RBAC، Audit |
| P0-CL-03 | تغییر assignment دسترسی قبلی را فوراً revoke کند | تصمیم محصول ثبت؛ پیاده‌سازی/session/cache revoke و audit event اثبات نشده | BLOCKED | پیاده‌سازی اتمیک revoke و آزمون session/token/cache، audit تغییر | بالینی/امنیت/فنی | assignment policy |
| P0-CL-04 | emergency access فقط افراد مجاز، علت و اقدامات قابل ممیزی | تصمیم CURRENT ثبت؛ emergency event/path در source مرورشده یافت نشد | BLOCKED | پیاده‌سازی و اثبات authorization/event/expiry/review بعد از approval؛ هیچ مدیر کلینیک از سابقه SUPERSEDED مجاز نشود | مسئول بالینی + امنیت + حریم خصوصی | identity/role mapping، audit design |
| P0-CL-05 | دسترسی مدیر اصلی و summary طبق حداقل دسترسی | summary ACL محصول مشخص؛ محتوی summary OPEN؛ full-record scope مدیر اصلی OPEN | OPEN | full-record scope و summary fields را مشخص و کتبی approve کنید | مالک محصول + بالینی + امنیت | حقوق/حریم خصوصی |
| P0-LEGAL-01 | Retention/deletion compliant و مصوب | نیازمندی حدود ۲–۳ سال از آخرین جلسه؛ review حقوقی، حذف، backup/legal hold تأیید نشده | BLOCKED | حقوق، privacy و policy حذف/خلاصه را بررسی؛ تا آن زمان retention/deletion خودکار خاموش | Legal + Privacy + Clinical | retention rules، data inventory |
| P0-LEGAL-02 | Consent و رضایت سرپرست معتبر | نیازمندی‌ها در PRD؛ متن/versioning/proof/withdrawal و سن قانونی OPEN | OPEN | تعیین متن، capture evidence، guardian flow و legal basis | Legal + Privacy + مالک محصول | فرم/identity flows |
| P0-RBAC-01 | نقش‌ها و scopeها least privilege؛ role stacking بدون escalation | ماتریس طراحی؛ پیاده‌سازی کامل role/resource-level و tests کامل اثبات نشده | BLOCKED | role/permission model، separation-of-duties، negative/positive test matrix و review | Security + مالک محصول | policy نهایی، assignment |
| P0-AUD-01 | Audit event coverage برای read/write/assignment/emergency/admin | `clinical.access_log` فقط create/list/read handlers؛ emergency/assignment/admin events در source یافت نشد | BLOCKED | event taxonomy، coverage و failure/alert policy تعیین/پیاده شود | Security + Clinical + Privacy | event scope/retention |
| P0-AUD-02 | Audit حذف‌ناپذیر و مستقل از lifecycle پرونده | `clinical.access_log.record_id ON DELETE CASCADE`; direct API mutation پیدا نشد اما parent cascade و migrations down وجود دارد | BLOCKED | رفع cascade/drop paths با طراحی مصوب؛ تضمین در trust boundary، backup/restore و testها اثبات شود | Security + DB owner + Legal | P0-AUD-01، retention policy |
| P0-AUD-03 | تمامیت/تشخیص دستکاری audit | append-only grants، WORM، hash chain یا verification مستقل مصوب/تست‌شده نیست | NOT TESTED | threat model/option analysis، key custody، independent verification و recovery acceptance | Security + Platform/DBA | AUD-01/02، vendor review |
| P0-AUD-04 | تاریخچه تماس/مالی/حضور محفوظ و actor-attributed | `contact_status_events` trigger و actor setting؛ parent cascade؛ refund cascades؛ feedback mutable و event history مجزا ندارد | BLOCKED | حذف/تغییر/actor gaps و coverage را رفع؛ audit vs operational history تفکیک شود | Security + مالکان سیستم | schema/runtime review |
| P0-DB-01 | Migration/health روی نسخه هدف و schema ممیزی‌شده | PG16.2 و PG17.12 migration/health PASSهای ثبت‌شده؛ DB runtime فعلی بررسی نشد | PASS محدود | ثبت versions/config و تکمیل suite matrix در محیط acceptance معتبر | DB owner + QA | Compose/environment |
| P0-DB-02 | FK/cascade، حذف parent و migration rollback ایمن | static review یافته‌های فوق؛ runtime schema/privileges/effects بررسی نشد | BLOCKED | FK inventory از schema deployed، delete tests synthetic، rollback safeguards و signoff | DBA + Security + Legal | Audit design |
| P0-COMP-01 | Compose config/build و سرویس‌ها سالم | Docker/Compose CLI/daemon/socket غایب؛ config/run انجام نشده | NOT TESTED | اجرای چک‌لیست کامل `phase0-readiness-fa.md` در میزبان مجاز دارای Engine | Platform/اپراتور Docker + QA | Docker host، images |
| P0-COMP-02 | internal networking، no published ports، tmpfs، cleanup در Docker | فقط design YAML؛ runtime inspect انجام نشده | NOT TESTED | Inspect networks/ports/mounts/env/cleanup؛ DB تازه و removal proof | Platform/Security | COMP-01 |
| P0-NET-01 | Egress policy در boundary API/Test runner | namespace loopback-only؛ route/proxy/DNS/TCP/UDP probes در دامنه ثبت‌شده شکست خروجی را نشان دادند | PASS محدود | حفظ scope محدود؛ اجرا/اثبات در Docker container و boundary مصوب، بدون تعمیم | Security/Platform | Docker Compose |
| P0-NET-02 | عدم egress host/provider-wide | host دارای default route، OUTPUT ACCEPT، nft ruleset خالی؛ upstream خارج شواهد | BLOCKED | Platform/Arena ارائه policy و evidence؛ بدون مجوز firewall را تغییر ندهید | Platform/Arena owner + Security | policy host/provider |
| P0-SC-01 | منشأ و تمامیت مستقل binary/dependencies | npm integrity/local hashes/commit metadata؛ server prerelease؛ signature audit timeout و server provenance محدود | BLOCKED | artifact/provenance/signature verification مستقل، risk acceptance و pinning | Security/Supply-chain + DBA | artifact evidence، registry/repo |
| P0-BR-01 | Backup/restore synthetic روی PG16.2 | دو ردیف synthetic، pg_dump/restore 16.2، verification موفق طبق readiness | PASS محدود | حفظ artifact/versions؛ مشخص‌کردن معیار نسخه موردنیاز | DBA + QA | scope acceptance |
| P0-BR-02 | Backup/restore روی PG17.12 | دو synthetic rows، schema/index/migration comparison؛ server PG17.12 با client 18.7 | PASS محدود | اگر client version-match شرط است ابزار PG17 را جدا تأمین کنید؛ آزمون restore app/DR مجزا | DBA + پذیرش معیار | supply-chain، target policy |
| P0-BR-03 | DR، retention backup، encryption، RPO/RTO و recovery drill | آزمون synthetic local فقط؛ RPO/RTO هدف 1h/4h تأیید نشده | NOT TESTED | تعیین اهداف، storage/keys، runbook، restore drill و تأیید business owner | Platform + Security + مالک محصول | storage، credentials مصوب |
| P0-INT-01 | Integration کامل روی DB/Compose هدف | PGlite 0.6.0 selected suites PASS؛ PG16.2 payments؛ PG17.12 payments/cohorts | BLOCKED | allowlisted full matrix در Compose/target DB با محیط تازه و mocks | QA + DB owner | Compose، migration |
| P0-INT-02 | Runtime browser/refund flows روی DB هدف و localeها | Refund Browser PASS محدود Chromium+PGlite؛ Persian/native PG17 NOT RUN | NOT TESTED | فقط اگر معیار هدف لازم می‌داند، اجرای mock در محیط معتبر و زبان‌های مصوب | QA + Finance | DB/locale, approvals |
| P0-INT-03 | Audit deletion/cascade/security tests | بررسی static؛ no runtime deletion/privilege tests در این کار | NOT TESTED | synthetic cascade/role/migration/restore tests پس از طرح مصوب؛ هرگز روی داده واقعی | DBA + Security + QA | AUD-02/03 |
| P0-PAY-01 | پرداخت/refund واقعی مطابق سیاست محصول و approval | gateway mock suiteها PASS محدود؛ پرداخت واقعی Phase 0 ممنوع؛ provider/قواعد عملیاتی هنوز approvals می‌خواهد | BLOCKED | تکمیل approvals مالی/حقوقی/امنیتی؛ provider onboarding مجاز و تست کنترل‌شده پس از gate | Finance + Legal + Security | vendor, credentials, policy |
| P0-HUM-01 | تأیید بالینی رسمی، مسئول مشخص | مسئول نهایی مشخص/approval مکتوب موجود نیست | BLOCKED | تعیین صاحب اختیار، scope/date/version، امضای policy | مالک محصول + مسئول بالینی | کلینیک governance |
| P0-HUM-02 | تأیید امنیت و حریم خصوصی، مسئول مشخص | approval/مسئول رسمی ثبت نشده | BLOCKED | تعیین مسئول و ثبت review sign-off با scope/evidence | Security/Privacy owner | Audit/RBAC/network design |
| P0-HUM-03 | تأیید Legal/Finance/Platform | approval رسمی برای retention/privacy/payments/egress/supply chain/DR موجود نیست | BLOCKED | signoff تفکیک‌شده هر تخصص، risk acceptance و مسئولیت‌نامه | Legal, Finance, Platform, Product | موارد مربوطه |
| P0-GATE-01 | Gate review مجدد همه شروط الزامی و آگاهی از باقیمانده‌ها | اسناد این گزارش و قبلی؛ runtime evidence ناقص و approvals باز | BLOCKED | پس از بسته‌شدن هر blocker، بررسی evidence bundle و تصمیم رسمی gate | مالک محصول + Gate approvers | همه P0 شروط بالا |

## 5. PASSهای محدود، NOT TESTED و BLOCKED

### PASSهای محدود ثبت‌شده (نه قبولی کلی Phase 0)
- Unit/build/whitespace checks گزارش‌شده در readiness/gate؛ `git diff --check` در ممیزی مستندات جاری موفق.
- PGlite 0.6.0 suiteهای فهرست‌شده (payments, cohorts, holds, MFA, availability, branches, recovery, reception report, academy library, refund browser, clinical deny, network guard و دیگر suiteهای ذکرشده در readiness).
- PostgreSQL native 16.2 migrations/health/payments و synthetic backup/restore با client 16.2.
- PostgreSQL native 17.12 migrations/health/payments/cohorts و synthetic backup/restore با client 18.7.
- Namespace egress probes در scope مشخص؛ clinical negative guard tests.

هر PASS به همان DB/version, mock/data, process boundary و suite محدود است. نتایج PGlite ≠ native PG16/17؛ client 18.7 ≠ PG17 client؛ namespace ≠ host/Docker egress؛ هیچکدام Docker Compose acceptance نیستند.

### NOT TESTED
- Docker/Compose runtime و inspectها، PG17 full suite/browser native، Persian browser locale، DB deployed schema/privileges، Audit cascade/role/deletion tests، production/DR backup, recovery drills، egress جامع host/provider، positive clinical access (ممنوع تا approval).

### BLOCKED
- بازکردن دسترسی clinical، audit immutability، final RBAC/approval، legal/privacy retention, Compose acceptance، egress host/provider proof/policy، independent supply-chain acceptance، DR criteria، full acceptance matrix و انسانی gate approval.

## 6. شروط Phase 0 بر اساس دسته‌بندی مانع

| دسته | وضعیت | موارد کلیدی برای بستن |
|---|---|---|
| محصولی/نیازمندی‌ها | OPEN | تطبیق مرجع ۱–۸۲ در صورت ارائه، رفع OPENهای product، approval scopeها |
| بالینی | BLOCKED | مسئول و policy، assignment, manager/supervisor scope، summary content، emergency workflow؛ Guard بسته بماند |
| حقوقی/حریم خصوصی | BLOCKED | retention/deletion، حقوق مراجع، consent/guardian، data/vendor processing |
| امنیتی/RBAC | BLOCKED | threat model، least privilege، role stacking، approvals و enforcement evidence |
| Audit/immutability | BLOCKED | رفع cascade/drop، coverage events، privileges، tamper evidence، backups، آزمون‌ها |
| DB/migration | BLOCKED | target schema/FK review، Compose/native acceptance، rollback/restore protections |
| Docker/Compose | NOT TESTED | محیط مجاز دارای Engine، config/build/run/health/network/tmpfs/cleanup |
| egress | BLOCKED | host/provider policy/evidence و Docker-level checks؛ عدم تغییر firewall بدون مجوز |
| supply-chain | BLOCKED | provenance/signature مستقل و پذیرش ریسک artifact prerelease |
| Backup/DR | NOT TESTED | اهداف RPO/RTO مصوب، backup خارج host، encryption/keys، restore & DR drill |
| Integration/acceptance | BLOCKED | full suiteها روی Compose/target versions، ثبت evidence/reproducibility |
| تأییدهای انسانی | BLOCKED | clinical, security/privacy, legal, finance, platform/supply-chain, product gate |

## 7. اقدامات لازم به ترتیب اولویت

1. **P0 ایمنی:** هیچ تغییر Guard/فعال‌سازی clinical انجام نشود؛ مسئول بالینی و security/privacy owner تعیین شوند؛ scope پرونده، summary، assignment، emergency و audit را امضا کنند.
2. **P0 Audit:** threat model، event taxonomy، حذف cascade/rollback، DB ownership، privacy/retention و WORM/hash/external options را بررسی؛ گزینه نهایی فقط با Security/DB/Legal approval انتخاب شود.
3. **P0 قانونی/حریم خصوصی:** retention/delete/summary, rights, consent/minors, notices و vendor processing را بررسی و تصمیم مکتوب بگیرید؛ هیچ delete خودکار یا داده واقعی تا آن زمان.
4. **P0 محیط:** Platform میزبان مجاز Docker را فراهم کند؛ Compose acceptance کامل با evidence پاک‌شده و بدون production secrets، network/tmpfs/cleanup checks.
5. **P0 شبکه:** Platform/Arena مشخص کند egress policy موردنیاز چیست و evidence host/provider دهد؛ firewall host بدون مجوز دست‌کاری نشود.
6. **P0 supply-chain:** independently verify server/client packages، attestations/signatures/upstream hashes، source/build provenance؛ مسئول DBA/Security risk signoff دهد.
7. **P0 DB/DR:** استاندارد versions و client tools، backup encryption/retention, RPO/RTO، independent storage و recovery drills مصوب.
8. **P0 acceptance:** در Compose/DBهای هدف suiteهای allowlisted و migration/freshness/security tests کامل؛ نسخه و exit code دقیق ثبت؛ هیچ تستی خارج approval اجرا نشود.
9. **Gate:** همهٔ evidenceها بازبینی شوند؛ blockers با owner/زمان/approval بسته شوند؛ گزارش Gate با امضا و تصمیم صریح بازبینی شود.

## 8. حداقل معیارهای عبور به Phase 1

Phase 1 فقط پس از **همه** موارد زیر قابل بررسی است (این فهرست خودبه‌خود مجوز نیست):
1. تمام معیارهای الزامی پروژه با evidence اجرایی معتبر پاس شده یا exception رسمیِ ریسک‌پذیری با owner/محدودیت ثبت شده باشد؛ هیچ NOT TESTED/BLOCKED الزامی با متن طراحی جایگزین نشود.
2. Docker Compose واقعی روی محیط معتبر اجرا و network isolation, ports, tmpfs, health, fresh DB, cleanup و allowlisted integration suites اثبات شوند.
3. PostgreSQL هدف/version/client policy و migrations/backup/restore acceptance تکمیل و provenance supply-chain با risk signoff پذیرفته شود.
4. policy بالینی، scope RBAC، assignment/revocation و emergency access به تأیید کتبی owner بالینی و Security/Privacy برسد؛ Audit cascade/immutability/event coverage اصلاح و آزمون شود. تا این موارد، clinical functionality بسته می‌ماند.
5. Legal/Privacy تصویب retention/deletion/summary/consent/guardian و رعایت حقوق مراجع را ثبت کنند؛ هیچ policy نامصوب اجرا نشود.
6. Audit/DB privileges، no-delete protection، tamper-evidence و backup/restore boundary طبق راهکار مصوب آزموده و evidence ارائه شود.
7. egress host/provider policy و حدود اثبات برای workload هدف مشخص و تأیید شود؛ هیچ firewall bypass یا ادعای جامع بدون شواهد.
8. RPO/RTO، incident response, monitoring, security review، و پرداخت/provider mock/real boundary بر اساس approvals تکمیل شود؛ پرداخت واقعی تا approval مالی/حقوقی/امنیتی خاموش بماند.
9. مالک محصول و تمام approverهای لازم تصمیم Gate نهایی را با تاریخ، نسخه و دامنه ثبت کنند.

**وضعیت فعلی این شروط: تکمیل نشده‌اند؛ Phase 0 BLOCKED باقی می‌ماند و Phase 1 شروع نمی‌شود.**

## 9. Git و تغییرات workspace در زمان این گزارش

بررسی read-only در branch `arena/e637f31c-rahmani` (status اعلام‌شده: active) انجام شد. Snapshot وضعیت هنگام ممیزی:

**Tracked modified:** `apps/api/package-lock.json`, `apps/api/package.json`, `apps/api/src/clinical.ts`, `apps/api/src/payments.ts`, `apps/api/tests/cohorts.mjs`.

**Untracked code/test/compose:** `apps/api/tests/clinical-access-deny-api.mjs`, `apps/api/tests/clinical-access-deny.mjs`, `apps/api/tests/cohorts-fetch-guard.mjs`, `apps/api/tests/lib/allowlisted-fetch.mjs`, `apps/api/tests/phase0-controls.mjs`, `apps/api/tests/phase0-isolated.sh`, `apps/api/tests/phase0-network-guard.mjs`, `apps/api/tests/phase0-pglite-runner.mjs`, `compose.test.yaml`.

**Untracked docs observed:** `docs/audit-architecture-review-fa.md`, `docs/clinical-access-policy-proposal-fa.md`, `docs/phase0-gate-review-fa.md`, `docs/phase0-readiness-fa.md`, `docs/prd-final-fa.md`, `docs/product-acceptance-trace-fa.md`, `docs/product-data-api-fa.md`, `docs/product-decision-history-fa.md`, `docs/product-open-issues-fa.md`, `docs/product-panels-fa.md`.

این فهرست وضعیت کل workspace در لحظه بررسی است، نه تغییرات ساخته‌شده در این گزارش. فایل تازه در این اقدام فقط `docs/phase0-final-readiness-report-fa.md` است؛ هیچ فایل کدی تغییر نکرد. اسناد دیگر از قبل در workspace untracked بودند؛ تغییرات قبلی حذف/بازنشانی نشدند. `git diff --check` برای تغییرات بررسی‌شده موفق شد. هیچ commit, push یا deploy اجرا نشد.

## 10. وضعیت بستهٔ تصویب معماری Audit

بستهٔ تصمیم‌گیری در `docs/audit-approval-package-fa.md` ایجاد/ارجاع شده و بر `docs/audit-final-architecture-proposal-fa.md` مبتنی است. معماری Audit Store مستقل + append-only + hash chain + WORM، تفکیک writer/reader/administrator، fail-closed برای عملیات حساس هنگام قطعی Audit Store، key lifecycle و حذف قانونی همگی **PROPOSED — NOT APPROVED** هستند. فرم‌های مسئول، تاریخ، وضعیت و توضیح در بسته عمداً خالی‌اند؛ هیچ تأیید انسانی از طرف فردی ثبت نشده است.

AUD-AC-01 تا AUD-AC-12 در بسته به چک‌لیست قابل امضا تبدیل شده‌اند؛ هیچ‌یک در این اقدام runtime-tested یا PASS نشده‌اند. Cascade در `clinical.access_log`، cascadeهای event/business history و migration `down()` همچنان مانع پذیرش Audit هستند. ثبت این بسته blocker را نمی‌بندد و هیچ راهکار معماری را مصوب نمی‌کند.

**اثر بر Gate:** P0-AUD-01..04، P0-DB-02، P0-AUD-03 و P0-HUM-02 همچنان BLOCKED/NOT TESTED هستند. مسئول امنیت و DBA/Platform باید پیشنهاد و trust boundary را بررسی کنند؛ Clinical/Legal/Privacy باید event scope، retention و erasure را تأیید کنند. Phase 0 همچنان **BLOCKED** باقی می‌ماند.

## به‌روزرسانی شواهد و ارزیابی Gate — ۲۰۲۶-۱۱-۱۹ (تکمیلی، جایگزین snapshot تاریخی در موارد ذکرشده)

این addendum بر snapshotهای پیشین تقدم دارد فقط برای نتایج اجرای تازه، نه برای معیار رسمی/مجوزها.

- `cohorts.mjs`, `payments.mjs`, `reception-report.mjs`: خطای اولیه واقعاً در teardown و با SQLSTATE/FK مربوط به history protection بود. cleanup کودک‌اول اصلاح شد؛ هر سه suite جداگانه روی PGlite و native PostgreSQL 18.6 با exit 0 PASS شدند. هیچ constraint یا migration تغییر نکرد.
- `refund-browser.mjs`: Chromium با کتابخانهٔ موجود `/tmp/browserlib/lib/libnspr4.so` از طریق `LD_LIBRARY_PATH` اجرا شد؛ teardown آن نیز به‌علت FK بررسی و child-first اصلاح شد. EN و FA روی PGlite و native PostgreSQL 18.6 PASS (exit 0)؛ این نتیجه نسخه/محیط را به PG18.6/PGlite محدود می‌کند.
- `history-protection-native.mjs` و `history-protection-pglite.mjs` PASS در scope آزموده‌شده؛ native suite، migration chain، orphan preflight، rollback و هشت FK RESTRICT را بررسی کرد. پس از آزمون‌های native، شمارش ۲۶ جدول public کسب‌وکاری `remaining: []` بود.
- P0-INT-01 همچنان BLOCKED است؛ target/version/allowlist مصوب و Compose acceptance کامل نیست. P0-INT-02 و P0-INT-03 همچنان NOT TESTED در سطح معیار کامل هستند، با وجود شواهد جزئی browser/history. P0-DB-02 نیز به‌دلیل inventory/privilege/target acceptance و reviewهای باقیمانده BLOCKED می‌ماند.
- دستور جاری کاربر scope deferral/no-activation برای Phase 0 را مجاز کرد. `P0-PRD-02` فقط برای Phase 0 و `P0-CL-05` برای عدم دسترسی manager به full record/summary در Phase 0 با وضعیت `APPROVED BY PROJECT OWNER (scope deferral only)` ثبت شده‌اند؛ هویت/امضای مستقل احراز نشده و هیچ‌یک جایگزین clinical/security/privacy/legal review نیستند.
- پس از این ممیزی، Gate **BLOCKED** است و Phase 1 **NOT STARTED**. هنوز ۱۸ BLOCKED، ۲ OPEN، ۶ NOT TESTED، پنج PASS محدود و دو پذیرش مالک‌محور محدود ثبت‌اند؛ جزئیات هر شناسه و اقدام/مدرک لازم در `docs/phase0-final-remediation-report-fa.md` است.

### رخداد محلی پورت 8080

بازبینی read-only `/proc` و `ss` نشان داد listener پورت 8080 فرایند `node dist/main.js` (PID 31261، کاربر `user`) با cwd `/home/user/rahmani/apps/api` بوده و parent آن `bash /tmp/arena-workspace/procs/aroly-style-b9c4daed/run.cmd` (PID 31257)، یعنی preview جاری پروژه، بوده است. Launcher آن را با `PGPORT=55432` و مقادیر key از فایل‌های زیر `/tmp/rahmani-preview/` اجرا می‌کرد؛ هیچ مقدار credential خوانده/ثبت نشد و DB آن بررسی یا تغییر داده نشد.

در تلاش تست misconfigured، فقط GET health و یک POST بدون Authorization به `/api/v1/academy/cohorts` به این listener فرستاده شد. Route تحت `ReceptionGuard` است و suite برای درخواست فاقد token پاسخ 401 را انتظار می‌کشد؛ بعد از آن CLI ساخت staff به DB آزمایشی جداگانهٔ بدون migration برخورد کرد و suite پیش از login معتبر متوقف شد. بنابراین شواهد کد/trace با رد درخواست قبل از mutation سازگار است؛ هیچ login موفق یا write با هویت معتبر رخ نداده است. این یک misconfiguration عملیاتی تست بود؛ listener preview شناسایی شد، DB دست‌نخورده ماند و اجرای بعدی از پورت‌های یکتا استفاده کرد. این تحلیل، query مستقیم DB یا بررسی logهای listener نبود؛ اثر احتمالی صرفاً log درخواست ردشده را نمی‌توان از شواهد فعلی نفی کرد.

## به‌روزرسانی بازبینی ۲۰۲۶-۱۱-۱۹

این گزارش را با ماتریس جاری ۳۳ شناسه‌ای در `phase0-execution-matrix-fa.md` بخش ۶ هم‌تراز کنید؛ snapshotهای قبلی تاریخی‌اند. شمارش جاری: ۱۸ BLOCKED، ۲ OPEN، ۶ NOT TESTED، ۵ PASS محدود، ۲ APPROVED با scope محدود. `npm run build` در apps/api موفق بود؛ build جای runtime acceptance نیست. مرور ایستا تأیید می‌کند ClinicalGuard deny-all است و دسترسی مثبت/emergency فعال نشده؛ UI بالینی و policy مفهومی را evidence اجرای RBAC تلقی نکنید. PostgreSQL target در Compose `postgres:17-alpine` دیده شد، اما Compose/Docker اجرا نشد. مرجع مستقل Q1–82 یافت نشد. Gate همچنان `BLOCKED — REMAINING REQUIREMENTS LISTED` و Phase 1 `NOT STARTED` است. برای بسته‌های تصمیم منتظر پاسخ، `phase0-owner-decisions-fa.md` را ببینید.
