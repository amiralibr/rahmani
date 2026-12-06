# گزارش نهایی رفع موانع و آمادگی Gate — Phase 0

**تاریخ:** ۲۰۲۶-۱۱-۱۹ UTC  
**Branch:** `arena/e637f31c-rahmani` — working tree قبلی حفظ شد  
**HEAD شروع:** `25702bc9fd76fabb053a72ed1b841de6d5eb9d7d`  
**دامنهٔ عملیاتی:** synthetic-only؛ بدون Docker، Production/customer DB، دادهٔ واقعی بالینی/شخصی، پرداخت یا سرویس بیرونی واقعی، Deploy، Commit یا Push. Phase 1 شروع نشده است.

## حکم نهایی

# BLOCKED — REMAINING REQUIREMENTS LISTED

Gate هنوز قابل‌بستن نیست. شمارش کنونی ۳۳ شناسه: **۱۸ BLOCKED، ۲ OPEN، ۶ NOT TESTED، ۵ PASS محدود، ۲ APPROVED BY PROJECT OWNER (scope deferral محدود)**. هیچ شناسه‌ای `COMPLETED` نشده است. پذیرش‌های مالک‌محور دو مورد، صرفاً تصمیم محدوده/عدم‌فعال‌سازی‌اند و جای آزمون، review مستقل یا مدرک قانونی را نمی‌گیرند.

## نتیجه‌های اجرایی کلیدی

- سه Suite اصلاح‌شده (`cohorts.mjs`, `payments.mjs`, `reception-report.mjs`) در اجرای جداگانه با PGlite و PostgreSQL native 18.6، همگی exit 0 و **PASS** شدند؛ cleanup به‌صورت child-first انجام می‌شود.
- `history-protection-pglite.mjs` و `history-protection-native.mjs` **PASS** شدند. هیچ FK/constraint/migration تضعیف نشد.
- `refund-browser.mjs` ابتدا به‌علت یافت‌نشدن `libnspr4.so` در loader fail شد؛ فایل در `/tmp/browserlib/lib` وجود داشت و با `LD_LIBRARY_PATH=/tmp/browserlib/lib` در محیط مجاز فراهم شد. Browser suite در EN و FA روی PGlite و PostgreSQL native 18.6 پس از اصلاح teardown **PASS** شد.
- بعد از Suiteهای native، query شمارش ۲۶ جدول public کسب‌وکاری در cluster موقت نتیجهٔ `remaining: []` داد؛ در پایان cluster موقت متوقف و حذف شد.
- اجرای اخیر PGlite: ۱۱ suite غیرمرورگری PASS، و browser EN/FA PASS. Native: سه suite اصلاح‌شده، browser EN/FA و history-protection PASS. جزئیات و محدودیت نسخه‌ها در `docs/phase0-audit-update-fa.md` ثبت است.
- `npm run build`، `node --check` سه Suite اصلی، `clinical-access-deny.mjs`، `cohorts-fetch-guard.mjs`، `phase0-controls.mjs` و history-protection PGlite **PASS** شدند.
- Docker در دسترس نبود (`command -v docker` خروجی ندارد) و اجرا نشد. PGlite و PostgreSQL native 18.6 دو evidence جدا هستند؛ هیچ‌یک معادل Docker/Compose یا target مصوب PG17 نیست.

## ۱۸ شناسهٔ BLOCKED — معیار، علت، اقدام و آنچه هنوز مانع است

| شناسه / معیار پذیرش رسمی | علت/وابستگی | اقدام قابل انجام و مدرک موجود | تست/نتیجه | اقدام و مانع باقیمانده |
|---|---|---|---|---|
| **P0-DOC-01** — اسناد جاری API/Security/Phase 0 با کد و policy سازگار؛ ادعای تاریخی به‌عنوان وضعیت امروز عرضه نشود؛ claims به evidence پیوند بخورد و review رسمی انجام شود. | PRD، Guard و Audit review؛ review owner مستندات، فنی و Security هنوز ثبت نشده است. | `api-fa.md` و `security-fa.md` همین workspace وضعیت `ClinicalGuard` و محدودیت‌های Audit را صریح کرده‌اند؛ گزارش‌ها و ماتریس با نتایج جدید addendum گرفتند. | بازبینی ایستا و `git diff --check` PASS؛ هیچ امضای review تولید نشده. | بازبینی نسخه‌دار/مستقل مالک اسناد، فنی و Security؛ کنترل هر claim با artifact/commit/نسخه. تا آن زمان BLOCKED. |
| **P0-RBAC-01** — ماتریس role/resource/action، least privilege، role stacking و segregation of duties با enforcement و tests. | source-of-truth assignment، manager/supervisor scope و permissionهای بالینی unresolved؛ owner/security reviewer رسمی تعیین نشده. | `product-panels-fa.md` و RBAC notes بررسی شدند؛ `ClinicalGuard` unconditional deny باقی است. پیش‌تر تست‌های منفی کنترل‌ها PASS ثبت شده‌اند؛ این‌ها positive authorization را ثابت نمی‌کنند. | `clinical-access-deny`/API negative و phase0-controls PASS در شواهد پیشین؛ positive clinical test عمداً اجرا نشد. | تصمیم Clinical/Product روی scope، ماتریس versioned، security review و enforcement/test مجاز در محیط آینده. role-only یا header-based اجازه ممنوع. |
| **P0-AUD-01** — Event Catalog و coverage کامل رویدادها، failure/alert policy و traceability به مسیرها. | حوزه‌های event، مجاز/ممنوع، actor/data minimization و retention؛ وابستگی مفهومی به AUD-02 و policy. | Catalog و proposalهای audit بررسی شدند؛ `audit-final-architecture-proposal-fa.md` و approval package فعلی همچنان proposal/open هستند. | آزمون‌های history FK فقط persistence/delete relation را می‌سنجند؛ completeness event coverage **NOT VERIFIED**. | Event Catalog نسخه‌دار، مسیرهای read/write/assignment/emergency/admin/outcome map، review Security/Clinical/Privacy و synthetic coverage tests. |
| **P0-AUD-02** — lifecycle و دسترسی Audit طوری محافظت شود که حذف business parent یا rollback ناخواسته history را حذف نکند؛ recovery/backup evidence و approvals. | مدل مستقل Audit Store/WORM هنوز تصویب/پیاده نشده؛ FK/cascade و migration safeguards نیازمند scope، privilege و policy retention هستند. | history-protection migration موجود در workspace هشت FK را به RESTRICT تبدیل می‌کند؛ Native PG18.6 tests و PGlite tests، orphan preflight، rollback و child-first behavior را PASS کردند. | `history-protection-native.mjs` PASS، `history-protection-pglite.mjs` PASS؛ suite cleanup evidence نیز PASS. | هیچ DB عملیاتی بررسی نشده؛ مستقل‌بودن Audit Store، grants، backup/restore/WORM، business/legal exception و Security/DBA/Legal approval باز است. Migrationهای down دیگر و policy کامل نیز باید بررسی شوند. |
| **P0-AUD-04** — history coverage و actor attribution برای contact/financial/attendance و تغییرهای مهم؛ شکاف‌های mutable/cascade بسته و آزموده شوند. | feedback mutable، بعضی رویدادها بدون event-specific history/actor و عدم coverage کامل اداری/بالینی؛ وابسته به AUD-01 و inventory. | Schema و migration review؛ FK history test با contact، payment، education و clinical edges. | subset FK protection PASS؛ completeness/actor coverage و privacy/redaction tests **NOT VERIFIED**. | Domain event inventory، تحلیل audit vs operational log، فهرست missing events، policy و integration tests مصوب + Security/domain owner review. |
| **P0-CL-02** — positive clinical authorization فقط با assignment/source-of-truth و scope CRUD مصوب، server-side enforcement و آزمون مجاز. | source-of-truth و lifecycle assignment، shared/multi-care، مالک بالینی و RBAC/Audit approval باز. | default-deny حفظ شد؛ `clinical-access-policy-proposal-fa.md` و owner decisions بازبینی شدند. | فقط negative tests PASS؛ positive access deliberately NOT RUN. | Clinical/Security policy و approval، source-of-truth قابل‌اعتماد، design و synthetic positive/negative suite با مجوز جداگانه. تا آن زمان Guard بسته. |
| **P0-CL-03** — پس از تغییر assignment، session/token/cache/API دسترسی متخصص قبلی را revoke کند و event ثبت شود. | policy assignment، endpoint/token/cache inventory و معیار زمانی/SLA مصوب موجود نیست؛ وابستگی به CL-02/AUD-01. | Guard فعلی همه را deny می‌کند؛ هیچ مسیر revoke/positive-access را با حدس اضافه نکردیم. | تست مثبت/transfer session-cache **NOT RUN**؛ deny-only evidence معتبر برای revoke نیست. | Policy و inventory تصویب‌شده، implementation/atomicity، synthetic stale-token/cache tests و Audit coverage. |
| **P0-CL-04** — emergency access فقط eligible roles، reason/expiry/action log/post-review و failure policy مصوب؛ deny عام fail-open ممنوع. | تصمیم محصول eligibility موجود است، اما safety case، زمان/scope، outage, review و Clinical/Security/Privacy approval مستقل مفقودند. | تصمیم‌های CURRENT/SUPERSEDED در `product-decision-history-fa.md` بررسی شد؛ emergency و clinical route فعال نشد. | هیچ positive emergency test اجرا نشد؛ guard deny و negative checks PASS هستند. | مسئول بالینی رسمی، threat/safety review، policy نسخه‌دار و test plan/approval. هیچ emergency bypass در این تغییر مجاز نیست. |
| **P0-LEGAL-01** — retention/deletion/legal hold policy با مبنا/مدت/استثنا، تمام copy/backupها و synthetic behavior؛ legal/privacy sign-off. | فقط نیازمندی محصولی «۲–۳ سال از آخرین جلسه» وجود دارد؛ jurisdiction، deletion/erasure، legal hold و backup/WORM با قانون منطبق نشده. | نیازمندی ثبت شده؛ حذف خودکار/retention واقعی فعال نشده. | تست قانونی واقعی در repo/محیط وجود ندارد؛ NOT PROVIDED. | نظر مکتوب Legal/Privacy برای jurisdiction و دسته داده، retention matrix/hold/delete method و آزمون synthetic پس از تصویب. Owner product decision نظر حقوقی نیست. |
| **P0-DB-02** — FK inventory، cascade/delete behavior، privileges، rollback/restore safeguards و DBA/security/legal signoff. | Schema deployed/role grants/target-version هنوز بررسی نشده؛ Audit design/approval وابسته. | Native PostgreSQL 18.6 history-protection scenarioها و migration chain تست شدند؛ DB temp fresh بود و ۲۶ جدول بعد از suite خالی ماندند. | subset native و PGlite PASS؛ این را target PG17 یا deployed DB ننامیم. | target schema/grants inventory با مجوز، full deletion/rollback/restore matrix، target acceptance و DBA/Security/Legal signoff. |
| **P0-NET-02** — host/provider boundary egress policy/evidence با scope معتبر و اثبات upstream. | Upstream/Arena policy و provider-wide inspection از workspace در دسترس نیست؛ namespace test قابل تعمیم نیست. | در تست ایزوله PGlite namespace، route/interface/proxy/DNS/TCP/UDP probes نشان‌دهندهٔ عدم egress در همان namespace بود. هیچ firewall/host setting تغییر نکرد. | محدود به namespace؛ P0-NET-01 محدود evidence، نه host-wide PASS. | Platform/Arena owner باید policy و inspect logs معتبر با scope بدهد؛ Security تأیید کند. هیچ firewall change یا remote probe مجاز/انجام نشد. |
| **P0-SC-01** — provenance/signature/hash verification مستقل artifact/dependencies و risk acceptance. | Server/dependency provenance، signing identity و release artifact evidence مستقل ناقص؛ risk owner و policy pinning لازم. | Local package-lock/integrity و اسناد supply-chain بررسی شدند؛ هیچ verify بیرونی/امضای vendor انجام نشد. | Test مستقل provenance/signature **NOT RUN**؛ نصب/browser lib از فایل موجود در `/tmp/browserlib` بود و به عنوان artifact trusted گزارش نشده. | Artifact origin/provenance/signature/registry proof، pin policy و independent Security/DBA review؛ external vendor evidence باید ارائه شود. |
| **P0-INT-01** — allowlist suite کامل روی target DB/Compose با version, fixtures, logs/exit codes و review. | target/version و suite list رسمی کامل/open است؛ Compose acceptance ممنوع در این مرحله/ابزار unavailable. | ۱۱ suite non-browser PGlite و browser EN/FA؛ سه cleanup suite + browser EN/FA native PG18.6؛ migration tests native/PGlite. | موارد فوق PASS واقعی؛ Compose و پذیرش target کامل NOT RUN. | owner/QA/DBA باید target و allowlist تعیین کنند؛ سپس محیط مجاز Compose/target acceptance و reviewer signoff. |
| **P0-PAY-01** — policy مالی و approvals، mock evidence و vendor/credential scope؛ Phase 0 واقعی پرداخت ممنوع. | Finance/Legal/Security approvalها، provider/vendor، settlement/chargeback/reconciliation policy لازم است. | `payments.mjs`, `cohorts.mjs` و `refund-browser.mjs` همگی فقط mock داخلی؛ payment kill switch tests. | mock suites PASS روی test DB؛ پرداخت واقعی/درگاه واقعی NOT RUN و ممنوع. | Finance + Legal + Security ownerهای جدا، policy امضاشده و مجوز provider test مستقل؛ هیچ integration واقعی در این مأموریت. |
| **P0-HUM-01** — clinical authority نام‌دار با scope/version/date و امضای قابل‌تأیید. | کاربر اختیار مالک پروژه را اعلام کرد، اما مسئول بالینی رسمی/صلاحیت/سمت و approval مستند مشخص نیست. | تصمیم Phase0 no-access ثبت شد؛ این تصمیم جای انتصاب/clinical approval نیست. | هیچ امضای بالینی/اطلاعات authority ارائه نشده. | سازمان باید مسئول بالینی واجد اختیار را تعیین کند؛ policy versioned و امضاشده ارائه شود. |
| **P0-HUM-02** — Security و Privacy approvals مستقل و مجزا، نام/اختیار/scope/evidence/date. | Security review مشروط در docs وجود دارد ولی reviewer identity/signature کامل نیست؛ Privacy approval خالی. | بسته‌های بازبینی و شرط‌های open به‌روز/ارجاع شدند؛ هیچ status تخصصی جعلی ثبت نشد. | Security proposal review ≠ independent signoff؛ Privacy/Legal **NOT PROVIDED**. | Security و Privacy reviewers واقعی، مستقل و نام‌دار؛ پاسخ به شروط و evidence bundle/امضای معتبر. |
| **P0-HUM-03** — Legal/Finance/Platform approvals تفکیک‌شده و ریسک‌پذیری حوزه‌ای. | مالکان رسمی و sign-offهای حوزه‌ای/تفکیک مسئولیت ثبت نشده‌اند؛ Project Owner authority نمی‌تواند نظر تخصصی/قانونی را جعل کند. | owner scope deferral ثبت شد؛ egress, finance, legal, supply-chain, DR همچنان unresolved. | هیچ approval بیرونی امضا نشده. | هر حوزه owner مستقل خود و risk acceptance با scope/date/version/ticket ارائه کند؛ خصوصاً Legal, Finance, Platform. |
| **P0-GATE-01** — evidence bundle کامل و traceable، approvals معتبر و تصمیم رسمی Gate. | تعداد زیادی BLOCKED/OPEN/NOT TESTED و approval مفقود؛ Gate owner/approvers هنوز تعیین نشده‌اند. | ماتریس و این گزارش با evidence تازه به‌روز شدند؛ تعداد ۳۳ شناسه کنترل شد. | ۱۸ BLOCKED و سایر وضعیت‌های باز باقی‌اند؛ Gate test خودکار نیست و رأی انسانی ندارد. | Gate owner/approvers واقعی همهٔ ردیف‌ها را بازبینی و تصمیم تاریخ‌دار/نسخه‌دار ثبت کنند؛ تا آن زمان BLOCKED. |

## چهار OPEN اولیه و تصمیم‌های مالک‌محور

| شناسه | وضعیت اکنون | تصمیم/ارزیابی | آنچه هنوز لازم است |
|---|---|---|---|
| P0-PRD-01 | OPEN | baseline repository و traceability بررسی شد؛ پاسخ/مرجع مستقل سؤال‌های ۱–۸۲ در workspace نیست؛ نسبت‌دادن کامل PRD به آن مرجع ممکن نیست. | منبع مرجع کامل Q1–82 و review پوشش requirement→acceptance→evidence. |
| P0-PRD-02 | APPROVED BY PROJECT OWNER — Phase 0 deferral only | بر مبنای دستور فعلی که اختیار مالک را تصریح می‌کند، همهٔ موارد OPEN نامقدار برای Phase 0 deferred/no activation شدند؛ هیچ value حدس زده و آیتمی از محصول کامل حذف نشد. در `product-decision-history-fa.md` §8 ثبت شد. هویت/امضای مستقل requester تأیید نشده است. | پیش از release آینده، هر مورد OPEN باید تصمیم و owner حوزه‌ای نسخه‌دار بگیرد؛ موارد حقوقی/بالینی/مالی همچنان approval مستقل لازم دارند. |
| P0-CL-05 | APPROVED BY PROJECT OWNER — Phase 0 no-access deferral only | برای جلوگیری از دسترسی نامصوب، manager/supervisor در Phase 0 full-record یا summary نمی‌بینند؛ content/role-field matrix deferred و ClinicalGuard بسته است. | برای هر future positive access، فیلدها و scope باید توسط Clinical/Security/Privacy تصویب و تست شوند. |
| P0-LEGAL-02 | OPEN | تصمیم محصول دربارهٔ نیاز consent، رضایت سرپرست و عدم فعال‌سازی workflow جدید ثبت شد؛ این انتخاب، مبنای قانونی/سن/withdrawal را تعیین نمی‌کند. | Legal/Privacy باید jurisdiction، age/capacity/guardian authority، notice/version/evidence/withdrawal را مکتوب تصویب کنند؛ فقط سپس synthetic workflow test. |

## شش NOT TESTED: طرح، محیط و نتیجه

| شناسه | آزمون لازم | ابزار/محیط | نتیجه و مانع |
|---|---|---|---|
| P0-AUD-03 | threat model، key custody، tamper detect (change/delete/reorder/gap/duplicate/anchor), verifier و outage/recovery. | Synthetic verifier قابل‌ساخت است؛ WORM/KMS vendor و independent reviewer در دسترس/مصوب نیست. | migration/FK tests PASS اما tamper evidence **NOT TESTED**؛ الگوریتم، key, WORM و vendor open. |
| P0-COMP-01 | Compose config/build/up/health و service inventory در میزبان مجاز. | Docker executable موجود نیست؛ `docker` اجرا نشد. | **NOT RUN**؛ compose YAML فقط منبع طراحی است. ابزار/میزبان/مجوز runtime لازم است. |
| P0-COMP-02 | inspect ports/network/tmpfs/mounts/env/runner namespace/cleanup و assert حذف container/network. | نیازمند Docker Engine/runtime. YAML فقط static inspection. | **NOT RUN**؛ هیچ claim مبنی بر runtime isolation یا cleanup صادر نشود. |
| P0-BR-03 | اهداف RPO/RTO مصوب، backup storage/keys/runbook و timed recovery drill با integrity validation. | Native PG18.6 disposable available؛ target storage/keys/approved recovery environment در دسترس نیست. | **NOT TESTED** به‌عنوان DR/RPO/RTO acceptance؛ هیچ هدفی از پیش تعیین/پذیرفته نشد. |
| P0-INT-02 | browser/refund EN/FA روی DB/version هدف، trace/log/result review. | Chromium موجود؛ `libnspr4.so` در `/tmp/browserlib/lib` با LD_LIBRARY_PATH قابل load. PGlite و native PG18.6 disposable موجود. | Browser EN/FA روی PGlite و native 18.6 PASS، cleanup کامل. Status کلی **NOT TESTED** باقی است چون DB target/version/locale acceptance رسمی تعریف/تأیید نشده؛ این partial evidence نیست که به native PG17 یا target تعمیم یابد. |
| P0-INT-03 | سناریوهای مصوب cascade/role/migration/restore/Audit، artifact/result/signoff. | Native PG18.6 disposable و PGlite available؛ Compose ممنوع/موجود نیست. | history migration 8 FKs, orphan/rollback child-first subset PASS؛ suite کامل و test plan/security review مصوب هنوز ندارد، پس **NOT TESTED** به‌عنوان معیار جامع. |

### Browser dependency و اصلاح teardown

`ldconfig` و `find` نشان دادند `libnspr4` در loader system path نبود ولی فایل موجود در `/tmp/browserlib/lib` بود؛ به‌جای نصب/دانلود بیرونی، runner با `LD_LIBRARY_PATH` به آن معرفی شد. نخستین اجرای موفق Chromium نشان داد assertions EN passed اما cleanup `refund-browser.mjs` ابتدا `cancellation_requests` را حذف می‌کرد و با `cancellation_reviews_cancellation_history_fk` می‌خورد. این Suite جداگانه اصلاح شد: `inquiry_replies → refund_inquiries → refund_receipts → cancellation_reviews → cancellation_requests`؛ endpoint از `TEST_URL` می‌آید و asserts حذف fixtureها اضافه شد. اجراهای PGlite/native و EN/FA به‌طور واقعی PASS شدند. این تغییر در `apps/api/tests/refund-browser.mjs` است و سه suite اصلاح‌شدهٔ قبلی/history tests را تغییر نداد.

## پنج PASS محدود

| شناسه | مدرک | چرا محدود |
|---|---|---|
| P0-CL-01 | deny-by-default code/tests؛ در این اقدام عدم activation حفظ شد. | دسترسی مثبت/assignment/clinical approval ثابت نشده؛ تنها deny مسیر آزموده‌شده. |
| P0-DB-01 | اسناد قبلی PG16.2/PG17.12 migration/health. | scope دقیق نسخه/environment؛ native PG18.6 جدید جایگزین target مصوب نیست. |
| P0-NET-01 | network namespace isolated: loopback-only، no default route، egress probes fail. | فقط namespace؛ نه host/provider. |
| P0-BR-01 | شواهد قبلی backup/restore PG16.2 synthetic. | صرفاً نسخه و سناریوی مستند؛ RPO/RTO/DR کلان را نمی‌پوشاند. |
| P0-BR-02 | شواهد قبلی PG17.12 server + pg tools 18.7 synthetic. | tool/client version mismatch؛ acceptance policy version/restore scope باز است. |

## بازارزیابی رسمی تمام ۳۳ شناسه

| شناسه | Status | آزمون/مدرک فعلی | مانع اصلی/اقدام بعدی |
|---|---|---|---|
| P0-PRD-01 | OPEN | اسناد PRD/trace در repo | پاسخ‌های مستقل Q1–82 و trace کامل ارائه شود. |
| P0-PRD-02 | APPROVED BY PROJECT OWNER (Phase0 scope only) | تصمیم §8 تاریخچه محصول | full product backlog owner decisions پیش از release؛ approvalهای تخصصی جدا. |
| P0-DOC-01 | BLOCKED | API/Security docs و addenda به‌روز؛ diff review | رسمی owner docs/technical/Security review و evidence references. |
| P0-CL-01 | PASS محدود | deny-by-default unit/API tests | فقط fail-closed؛ نه دسترسی مثبت. |
| P0-CL-02 | BLOCKED | guard deny، policy draft | assignment source, Clinical/Security approvals و tests مجاز. |
| P0-CL-03 | BLOCKED | policy/access inventory ناقص | session/token/cache revoke workflow و آزمون. |
| P0-CL-04 | BLOCKED | eligibility CURRENT در اسناد؛ اجرای خاموش | safety case، scope/expiry/review و approval. |
| P0-CL-05 | APPROVED BY PROJECT OWNER (Phase0 deferral only) | no-access decision in §8 | future field/scope + Clinical/Security/Privacy approvals. |
| P0-LEGAL-01 | BLOCKED | retention product rule only | written legal/privacy policy/jurisdiction. |
| P0-LEGAL-02 | OPEN | product consent requirement | legal basis/guardian/withdrawal/version advice. |
| P0-RBAC-01 | BLOCKED | role docs + limited negative tests | approved matrix/enforcement/review. |
| P0-AUD-01 | BLOCKED | proposed event model | versioned event catalog/coverage/alert review. |
| P0-AUD-02 | BLOCKED | native/PGlite migration/FK tests | independent store, privileges, backup, legal retention and approvals. |
| P0-AUD-03 | NOT TESTED | history tests only | threat model, keys/WORM/tamper verifier tests. |
| P0-AUD-04 | BLOCKED | history FK tests subset | coverage/actor attribution gaps, event inventory and approval. |
| P0-DB-01 | PASS محدود | prior PG16/17 evidence | target/version scope only. |
| P0-DB-02 | BLOCKED | native 18.6 migration/history subset | deployed schema/grants/target-version/full rollback review. |
| P0-COMP-01 | NOT TESTED | Docker unavailable; YAML exists | authorized Docker host, compose config/build/runtime health. |
| P0-COMP-02 | NOT TESTED | static Compose definition only | inspect ports/networks/tmpfs/cleanup in Docker runtime. |
| P0-NET-01 | PASS محدود | isolated namespace probes | does not prove host/provider boundary. |
| P0-NET-02 | BLOCKED | upstream policy not provided | Arena/Platform egress evidence and scope acceptance. |
| P0-SC-01 | BLOCKED | local integrity metadata only | independent provenance/signature/risk acceptance. |
| P0-BR-01 | PASS محدود | prior PG16.2 synthetic backup/restore | restore/DR beyond recorded scope. |
| P0-BR-02 | PASS محدود | prior PG17.12 server/client 18.7 | version-matched policy and acceptance. |
| P0-BR-03 | NOT TESTED | no approved RPO/RTO or runbook | target, keys/storage, timed drill and owner signoff. |
| P0-INT-01 | BLOCKED | PGlite suites; selected native PG18.6 suites | official target/complete allowlist/Compose acceptance. |
| P0-INT-02 | NOT TESTED (partial browser evidence) | Browser EN/FA PGlite + native18.6 PASS | target DB/version/locale acceptance unresolved. |
| P0-INT-03 | NOT TESTED (partial history evidence) | native/PGlite history subset PASS | complete approved Audit/role/restore scenario plan absent. |
| P0-PAY-01 | BLOCKED | mock-only payment/refund suite PASS | Finance/Legal/Security approvals and policies; no real payment. |
| P0-HUM-01 | BLOCKED | no named/signed clinical authority | formal designation and approval. |
| P0-HUM-02 | BLOCKED | security conditions in docs; privacy form empty | independent signed Security and Privacy reviews. |
| P0-HUM-03 | BLOCKED | no separate Legal/Finance/Platform signoffs | named authorities/risk records. |
| P0-GATE-01 | BLOCKED | evidence report/matrix updated | all required conditions and official decision. |

## رخداد listener پورت 8080

بازبینی read-only فرایند نشان داد PID 31261، `node dist/main.js` با cwd این repository و parent `/tmp/arena-workspace/procs/aroly-style-b9c4daed/run.cmd` بوده است؛ این process، preview جاری پروژه بود. Launcher آن `PGPORT=55432` و key-fileهای `/tmp/rahmani-preview/` را استفاده می‌کرد؛ هیچ credential value خوانده، DB بررسی یا تغییر نشد. در تلاش دستی اولیه فقط health GET و POST فاقد Authorization به `/api/v1/academy/cohorts` رسید. `ReceptionGuard` پیش از mutation درخواست نامعتبر را رد می‌کند؛ CLI پیش از login معتبر روی DB disposable جداگانه شکست خورد. اثر داده‌ای از شواهد کد/ترتیب اجرا منتفی به نظر می‌رسد؛ امکان باقی‌ماندن log درخواست ردشده قابل نفی نیست. مالکیت process از parent/cwd و launcher معلوم است، اما DB contents/logهای آن بررسی نشد. اجرای نهایی از پورت API یکتا استفاده کرد.

## شروط باقی‌مانده برای Gate — blocker ledger اجرایی

1. **PRD/DOC:** پاسخ Q1–82، review نسخه‌دار اسناد و traceability کامل را ارائه/ثبت کنید. وابستگی: source owner و reviewerهای رسمی.
2. **Clinical/RBAC:** مسئول clinical و security/privacy را نام‌دار تعیین کنید؛ source-of-truth assignment، manager/supervisor scope، emergency workflow، role matrix و event coverage را تصویب کنید. تا آن زمان no-access.
3. **Audit/DB:** Event Catalog، threat model, trust boundaries, retention/deletion policy, privileges, external store/WORM/key custody و full native migration/rollback/recovery matrix را با ownerهای Security/DBA/Clinical/Privacy بررسی کنید؛ current 8-FK test evidence subset است.
4. **Legal/Privacy:** jurisdiction، retention/delete/legal hold، consent/guardian/withdrawal، data subject rights و vendor processing را با نظر مکتوب واجد صلاحیت ببندید؛ محصول تصمیم legal نیست.
5. **Platform/Network/Supply chain:** Docker host مجاز برای COMP-01/02؛ upstream egress policy برای NET-02؛ independent artifact provenance/signature برای SC-01. این مأموریت این موارد را اجرا/تغییر نداده است.
6. **DR/Integration/Finance:** RPO/RTO و storage/keys/runbook/drill؛ target DB/version و suite allowlist؛ QA/Finance acceptance EN/FA؛ refund policy و provider approval. Real payment همچنان خارج از مجوز است.
7. **Human Gate:** Clinical, Security, Privacy, Legal, Finance, Platform و Gate owner امضاهای جداگانه با نام/اختیار/scope/version/date/evidence؛ سپس Gate review رسمی. Project Owner scope deferral صرفاً دو تصمیم PRD-02/CL-05 را می‌پوشاند.

## Working tree و فایل‌های تغییرکرده در این مأموریت

تغییرات کدی/مستندی قبلی workspace حفظ شدند؛ هیچ reset/deletion نامرتبط انجام نشد. در این مأموریت این فایل‌های جدید/تغییریافته مرتبط‌اند:

- `apps/api/tests/refund-browser.mjs` — LD_LIBRARY_PATH-compatible existing env, TEST_URL-derived origin, child-first cleanup and zero-leftover assertions.
- `docs/product-decision-history-fa.md`, `docs/product-open-issues-fa.md` — owner-directed Phase 0 scope deferral, carefully distinguished from technical/legal/independent approval.
- `docs/phase0-execution-matrix-fa.md`, `docs/phase0-audit-update-fa.md`, `docs/phase0-final-readiness-report-fa.md`, `docs/phase0-gate-review-fa.md` — status/evidence addenda and corrections.
- `docs/phase0-final-remediation-report-fa.md` — this per-ID final assessment.

`git diff --check` و ۳۳ شناسهٔ یکتا باید در validation نهایی پاس شوند. هیچ Commit، Push، Deploy یا Docker اجرا نشد.

## Addendum نهایی تکمیلی — ۲۰۲۶-۱۱-۱۹

این بازبینی درخواست remediation را در حدود مجاز تکمیل کرد: اسناد product/RBAC و audit، API guards/handlers/migrations، اجزای UI بالینی، Compose و backup/restore material به‌صورت ایستا تطبیق داده شدند. در کد هیچ policy مثبت بالینی یا مسیر emergency فعال نشد و هیچ migration، FK یا آزمون history-protection دستکاری نشد. اسناد تصمیم‌گیری جدید در `docs/phase0-owner-decisions-fa.md` ثبت شده‌اند؛ همهٔ پیشنهادهای جدید منتظر تصمیم‌اند. ماتریس نهایی ۳۳ شناسه‌ای و ردیف مستقل شواهد/وابستگی/مانع در `docs/phase0-execution-matrix-fa.md` بخش ۶ آمده است.

### یافته‌ها و شواهد افزوده

- `apps/api/src/clinical.ts` همچنان ClinicalGuard را deny-all نگه می‌دارد؛ این شاهد حفظ fail-closed است، نه اثبات مجوز مثبت، assignment lifecycle یا emergency. رابط `apps/web/app/ClinicalNotes.tsx` مسیرهای clinical API را ارائه می‌کند، اما guard سمت API مانع دسترسی موفق است. متن UI دربارهٔ رمزنگاری/ثبت مشاهده، به‌تنهایی پوشش مستقل Audit یا سیاست retention را اثبات نمی‌کند.
- migration پایهٔ clinical access log شامل cascade بوده و `apps/api/src/history-protection.ts` آن را به RESTRICT تغییر می‌دهد. این نوبت فقط مرور ایستا بود؛ migration محافظت و child-first cleanup دست‌نخورده ماندند. این طرح DB محلی هنوز Audit Store مستقل، append-only مقاوم در برابر مدیر DB، hash-chain anchor یا WORM نیست.
- Compose target فعلی `postgres:17-alpine` است؛ این فقط config مشاهده‌شده است، نه version pin به digest، egress/runtime assurance یا Compose acceptance. `compose.test.yaml` نیز فقط config است. Docker عمداً اجرا نشد.
- `ops/backup`, `ops/tests/backup.sh`, `ops/tests/postgres-restore.sh` و `docs/vps-backup-fa.md` نشان‌دهندهٔ design و harnessهای موجودند؛ موفقیت قبلی synthetic/native در گزارش‌های تاریخی با همین دامنه حفظ می‌شود و اثبات backup عملیاتی، RPO/RTO مصوب، Compose یا DR acceptance نیست.
- آزمون تازهٔ این نوبت: `npm run build` در `apps/api` با exit 0. این فقط compile است؛ هیچ suite runtime تازه اجرا نشد. `npm test` عمداً استفاده نشد، چون package script آشکارا `no test specified` و exit 1 دارد. شواهد suiteهای قبلی فقط با scope/version تاریخی‌شان ارجاع می‌شوند.
- Q1–82: جست‌وجوی repository متن مستقل قابل‌استفاده پیدا نکرد؛ نتیجهٔ `.git/objects/82` صرفاً شیء Git است و سند محسوب نمی‌شود. تطبیق کامل با Q1–82 ادعا نمی‌شود.

**نتیجهٔ Gate:** `BLOCKED — REMAINING REQUIREMENTS LISTED`. Phase 1: `NOT STARTED`. مبنا، شمارش جاری ماتریس است: ۱۸ BLOCKED، ۲ OPEN، ۶ NOT TESTED، ۵ PASS محدود و ۲ approval محدود. snapshotهای متفاوت اسناد قدیمی، تاریخی محسوب می‌شوند. هیچ approval بالینی/حقوقی/Security/DBA، تصمیم egress، هدف RPO/RTO یا معماری WORM جدیدی ساخته نشده است. قیود این مأموریت رعایت شد: داده/پرداخت/سرویس خارجی واقعی، production DB، Docker، deploy، commit و push انجام نشد.
