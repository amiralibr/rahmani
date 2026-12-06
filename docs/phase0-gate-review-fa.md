# بازبینی دروازهٔ Phase 0 (Phase 0 Gate Review)

**وضعیت تصمیم: BLOCKED — Phase 1 شروع نشده است.**

این سند بستهٔ شواهد برای تصمیم‌گیری است؛ به‌معنی تأیید فنی کامل یا approval انسانی نیست. شواهد تفصیلی در `docs/phase0-readiness-fa.md` و پیش‌نویس بالینی در `docs/clinical-access-policy-proposal-fa.md` قرار دارند. داده‌های پایگاه‌های آزمایشی و fixtures مصنوعی‌اند. هیچ credential تولیدی یا endpoint واقعی پرداخت استفاده نشده است.

## 1. خلاصهٔ وضعیت Phase 0

- **PASSهای محدود:** ۹ suite قبلی و تست‌های تکمیلی روی PGlite 0.6.0؛ payments/cohorts و migration/health روی PostgreSQL native 17.12؛ backup/restore مصنوعی روی PostgreSQL 17.12 با client tools 18.7؛ Payments و backup/restore قبلی PostgreSQL native 16.2؛ Refund Browser روی PGlite؛ deny-by-default بالینی و namespace networking در محدودهٔ تست.
- **NOT RUN:** Docker Engine/Compose واقعی؛ suite کامل روی PG17؛ Docker tmpfs/network/cleanup؛ و اجرای Refund Browser روی native PG17.
- **تصمیم‌های رسمی مالک محصول ثبت‌شده:** Dr Rahmani پاسخ داده است: specialist فقط مراجعان تخصیص‌یافته؛ manager access؛ revoke فوری متخصص قبلی هنگام انتقال؛ emergency access برای مدیر کلینیک تعیین‌شده؛ retention تقریبی ۲–۳ سال و خلاصه؛ نقش حذف؛ qualification/listing متخصصان؛ پرداخت آنلاین در V1 و approval بازپرداخت؛ آموزش پس از V1 و approval محتوا. دامنه دقیق و تأیید بالینی/حقوقی/امنیتی هنوز کامل نیست.
- **محدودیت‌های باز:** firewall host محلی deny-all نیست و egress جامع اثبات نشده؛ artifact server PG17 از بستهٔ prerelease است و supply-chain verification مستقل کامل نیست؛ مسئول نهایی بالینی/امنیتی هنوز مشخص نیست.
- **کنترل بالینی:** `ClinicalGuard` به‌صورت unconditional 403 باقی است. ثبت تصمیم محصول به‌معنی تصویب تخصصی یا فعال‌شدن دسترسی نیست.

## 2. جدول معیارهای پذیرش و شواهد

وضعیت `PASS` در این جدول فقط به شواهد همان version/scope اشاره دارد. `BLOCKED` یعنی معیار کلی هنوز مانع دارد، حتی اگر یک probe یا کنترل محدود PASS شده باشد.

| معیار | وضعیت | شواهد/محیط دقیق | محدودیت شواهد | اقدام لازم | مسئول اقدام/تأیید |
|---|---|---|---|---|---|
| Build و whitespace checks | PASS | `npm run build` و `git diff --check`؛ خروجی موفق ثبت‌شده در readiness report | فقط build/checkهای ثبت‌شده؛ runtime Compose را پوشش نمی‌دهد | برای این artifact اقدام اضافه لازم نیست؛ build را در Compose acceptance نیز ثبت کنید | تیم فنی برای build؛ اپراتور Compose برای runtime |
| Migration/health و integration fallback | PASS | PGlite 0.6.0 (engine 19.0 WASM)؛ DB تازه، health 200؛ ۹ suite فهرست‌شده | جایگزین native PG/Compose نیست | نتایج را فقط به همین fallback محدود نگه دارید | تیم QA/فنی برای ثبت version |
| Refund Browser | PASS محدود | Chromium 140.0.7339.0; `@sparticuz/chromium` 140.0.0; Playwright Core 1.55.0; DB=PGlite 0.6.0; English locale | Persian locale و native PG browser run انجام نشده؛ provider واقعی استفاده نشده | در صورت الزام، اجرای locale/native PG جداگانه با محیط آزمایشی | QA و اپراتور محیط تست |
| PostgreSQL native 16.2 payments | PASS محدود | PG 16.2 migrations/health و `payments.mjs`; gateway mock | نتیجهٔ PG16.2 نیست برای PG17؛ سایر suiteها اجرا نشدند | تنها اگر معیار رسمی برای suites دیگر PG16.2 دارد، آن‌ها را جدا اجرا کنید | QA/DB operator |
| PostgreSQL native 16.2 backup/restore | PASS محدود | PG16.2 + pg_dump/pg_restore 16.2؛ دو ردیف synthetic، drop/recreate/restore موفق | نه PG17 و نه disaster recovery واقعی | هیچ اقدام اضافه مگر اینکه PG16.2 در معیار هدف بماند | DB operator/QA |
| PostgreSQL native 17.12 migrations/health/payments/cohorts | PASS محدود | server 17.12؛ migrations/health؛ `payments.mjs` و `cohorts.mjs`, gateway mocks | فقط دو suite؛ DB process بیرون netns بود و socket-only | اگر معیار رسمی suiteهای دیگر می‌طلبد، آن suiteها روی PG17 اجرا شوند | QA/DB operator |
| PG17.12 backup/restore | PASS محدود | server PG17.12 + client tools pg_dump/restore 18.7؛ ۳۵ migrations؛ schema/index inventory و دو رکورد synthetic برابر قبل/بعد | clientها PG18.7 هستند؛ نه PG17 client؛ restore production/DR پوشش ندارد | اگر PG17-versioned client صریحاً لازم است، تأمین و آزمون جداگانه؛ در غیر این صورت scope همین test را تأیید کنید | DB owner/QA و مالک پذیرش معیار |
| دسترسی بالینی و ownership | BLOCKED | ClinicalGuard deny-by-default؛ unit/API negative tests: list/read/create=403 و update/delete=404 روی API/PGlite؛ تصمیم محصول specialist-to-assigned-client ثبت شد | منبع assignment، shared access، CRUD scope و clinical/security approval بازند؛ تست مثبت NOT RUN | تعریف source-of-truth و approve کردن scope؛ بعد پیاده‌سازی server-side و تست‌های مجاز | مسئول نهایی بالینی هنوز تعیین نشده؛ مالک محصول + مسئول بالینی + Security |
| نمایش متخصص تأییدنشده در فهرست مراجعان | NOT RUN | تصمیم محصول: Dr Rahmani مدارک/صلاحیت را تأیید می‌کند؛ تا تأیید، specialist نباید در فهرست دیده شود | اتصال qualification state به public listing و تست runtime بررسی نشده | افزودن شرط server-side و آزمون فهرست قبل/بعد تأیید در فاز مجاز | Dr Rahmani برای qualification؛ تیم فنی/مالک محصول برای enforcement |
| پرداخت و refund نسخه اولیه | BLOCKED (نیازمندی محصول ثبت شده؛ اجرای واقعی ممنوع در Phase 0) | پرداخت آنلاین برای initial release؛ refund لغو نیازمند مدیر بالاتر و تأیید نهایی Dr Rahmani | هیچ پرداخت/refund واقعی در این فاز فعال نشده؛ workflow مالی تغییر نکرد | نیازمندی را ثبت کنید؛ پیش از activation بررسی مالی/حقوقی/امنیتی و mock test مجاز | Dr Rahmani + مسئول مالی/حقوقی/امنیتی که باید تعیین شود |
| Egress API/Test Runner | BLOCKED | namespace probe PASS محدود: loopback HTTP 200؛ route/interface/proxy check؛ TCP/UDP/DNS/proxy external attempts failed | فقط همان namespace/probeها؛ DNS config وجود دارد؛ egress جامع ثابت نشده | تأیید سیاست egress موردنیاز و شواهد runtime مناسب؛ host rule تغییر نداده‌ایم | مسئول امنیت/Platform/Arena operator |
| Egress host/sandbox | BLOCKED | host OUTPUT ACCEPT، nft ruleset خالی، eth0/default route | egress upstream و processهای دیگر خارج از scope؛ host deny-all نیست | Platform/Arena owner سیاست upstream را مشخص و شواهد دهد؛ بدون مجوز firewall را تغییر ندهید | Arena/Platform owner + Security |
| Docker Compose runtime | NOT RUN | Docker/Compose CLI، daemon و sockets غایب؛ docker commands exit 127 | config، health، network، ports، tmpfs و cleanup runtime بررسی نشده | اجرای Docker Runtime Acceptance Requirements در محیط مجاز دارای Engine/Compose | اپراتور مجاز Docker/Platform |
| PostgreSQL binary supply chain | BLOCKED | npm integrity، local SHA-256، repo/commit و client 18.7 SLSA metadata ثبت شده | PG17 package prerelease؛ server provenance upstream یافت نشد؛ signature audit timeout؛ binary upstream hash مستقل نیست | بررسی مستقل artifact/provenance/signature و تصمیم پذیرش ریسک | Security/Supply-chain owner و DBA |
| تأیید تخصصی سیاست بالینی/retention | BLOCKED | تصمیم‌های محصول Dr Rahmani در proposal ثبت شده‌اند؛ مبدأ retention، خلاصه و دسترسی، break-glass audit و سازگاری حذف OPEN هستند | product response جایگزین clinical/legal/privacy approval نیست؛ مسئول امنیت و تصمیم‌گیر نهایی clinical هنوز نامشخص است | موارد OPEN را تعیین؛ مسئول نهایی را مشخص و approval کتبی با دامنه/تاریخ ثبت کنید | مسئول بالینی (هنوز تعیین نشده)، Security/Privacy/Legal، مالک محصول |

## 3. تست‌های PASS

نتایج PGlite و نسخهٔ دیتابیس برای هر آزمون تفکیک شده‌اند؛ هیچ نتیجه‌ای به native PostgreSQL تعمیم داده نمی‌شود.

- **PGlite 0.6.0 (engine گزارش‌شده PostgreSQL 19.0/WASM):** payments, cohorts, clinical-access-deny-api, phase0-network-guard؛ Refund Browser نیز همین DB را استفاده کرد. ۹ suite قبلی این fallback در readiness report فهرست شده‌اند.
- **PostgreSQL native 16.2:** migrations/health/payments؛ backup/restore مصنوعی روی همین نسخه.
- **PostgreSQL native 17.12:** migrations/health, payments, cohorts.
- **PG17.12 server + PG18.7 client:** synthetic dump/drop/recreate/restore؛ schema، index، migration count و داده مقایسه شد.
- **Unit/static:** `clinical-access-deny.mjs`, `phase0-controls.mjs`, `cohorts-fetch-guard.mjs`, build، `git diff --check`.

## 4. تست‌های FAIL و تلاش‌های اصلاح‌شده

این موارد به‌عنوان سابقه ثبت می‌شوند؛ شکست اولیه به‌جای نتیجهٔ نهایی موفق پنهان نشده است:

- Refund Browser اولین بار با exit 1 به‌علت نبود `libnspr4.so` (و missingهای NSS) بالا نیامد؛ کتابخانه‌های محلی `/tmp/browserlib/lib` پیدا شدند و اجرای بعدی browser test روی PGlite PASS شد.
- اولین اجرای `phase0-network-guard.mjs` routeهای IPv6 kernel روی `lo` را route خارجی شمرد و exit 1 داد؛ predicate اصلاح شد تا IPv6 route فقط در صورت تعلق به `lo` قبول شود؛ اجرای نهایی PASS شد.
- تلاش نخست `payments.mjs` روی PG16.2 با `RAHMANI_TEST_MODE=1` به exit 1 رسید، چون kill switch پرداخت عمدی gateway را می‌بست؛ suite سپس با mock در namespace و بدون آن متغیر برای API PASS شد.
- تلاش برای افزودن nft rule در user namespace با `Operation not supported`, exit 1 پایان یافت؛ هیچ firewall rule تغییر نکرد.
- `npm audit signatures` برای دو prefix پس از 60 ثانیه timeout شد؛ verification امضا **PASS نیست**.

## 5. موارد NOT RUN

- Docker Engine/Compose: config parse/runtime، images/containers، service health/dependencies، network internal، no published ports، tmpfs تازگی داده، پاک‌سازی volumes/containerها و test-runner integration.
- PG17: suiteهای دیگر فراتر از payments/cohorts؛ Refund Browser و کل integration matrix.
- PG17-native `pg_dump`/`pg_restore`: ابزارهای بستهٔ server موجود نبودند؛ ابزار 18.7 جدیدتر استفاده شد و به‌عنوان 17 معرفی نمی‌شود.
- Persian Refund Browser locale.
- Egress آزمون جامع در سطح host یا process PostgreSQL؛ host firewall deny-all.
- Positive clinical access test؛ تا approval سیاست باید اجرا نشود.

## 6. محدودیت‌های محیط Arena

- Docker/Compose و socket daemon حاضر نیستند؛ Compose acceptance در همین محیط قابل انجام نبود.
- API و Test Runner با `unshare -Urn` در namespace loopback-only اجرا شدند و proxyهای HTTP/HTTPS/ALL/FTP پاک شدند؛ `NO_PROXY` فقط loopback است. این یک مرز آزمایشی برای همان processها است، نه گواهی host-wide.
- `/etc/resolv.conf` هنوز `nameserver 8.8.8.8` دارد. DNS در runner با `ECONNREFUSED` شکست خورد. Host namespace دارای eth0/default route و `iptables OUTPUT ACCEPT` است؛ nft ruleset محلی خالی است. در host firewall دست‌کاری نشد.
- PostgreSQL native PG17 process برای harness روی Unix socket-only و بیرون namespace اجرا شد؛ API و Test Runner در namespace جدا بودند. egress probeها به خود DB process تعمیم ندارند.
- PG17 binary package prerelease است. npm integrity metadata، repository/commit و local checksums شواهد دریافت artifact هستند، نه تأیید رسمی PostgreSQL یا اثبات کامل build reproducibility.
- egress upstream، برخی سرویس‌های سیستمی، native/transitive dependencyها و processهای خارج namespace در اختیار/دامنهٔ اثبات این آزمون نیستند.

## 7. ثبت تاریخی تصمیم‌های اولیه مالک محصول — موارد SUPERSEDED با مرجع جاری در پیوست انتهایی

موارد زیر در پاسخ رسمی مالک محصول، Dr Rahmani، مطرح شدند و در `clinical-access-policy-proposal-fa.md` ثبت شده‌اند. این‌ها scope/نیازمندی‌های محصول‌اند، نه approval بالینی، حقوقی، حریم خصوصی یا مجوز اجرا:

| تصمیم محصول ثبت‌شده | وضعیت دقیق |
|---|---|
| متخصص فقط پروندهٔ مراجعان تخصیص‌یافته به خودش؛ دسترسی مدیر مجموعه | تصمیم ثبت شد؛ منبع/چرخه assignment، دامنهٔ manager و دسترسی مشترک هنوز نیازمند تعیین است |
| revoke فوری متخصص قبلی هنگام تغییر assignment | نیازمندی محصول ثبت شد؛ semantics نشست/cache و رویداد assignment نیازمند طراحی/تست است |
| مدیر کلینیک تعیین‌شده می‌تواند در اضطرار دسترسی داشته باشد | تصمیم اصل قابلیت ثبت شد؛ شروط، دلیل، audit و scope باز است؛ تا آن زمان bypass غیرفعال |
| نگهداری تقریبی ۲–۳ سال، سپس خلاصه؛ مدیر کلینیک مسئول فرایند حذف/تأیید با اطلاع مدیر اصلی؛ سیاست جاری درخواست حذف مراجع را پیش‌بینی نکرده | تصمیم محصول ثبت شد؛ مبدأ، محتوا، دسترسی و قانونی‌بودن OPEN؛ هیچ retention/deletion روی دادهٔ واقعی فعال نیست |
| Dr Rahmani صلاحیت متخصص را تأیید می‌کند؛ متخصص تأییدنشده نباید در فهرست مراجعان دیده شود | نیازمندی ثبت شد؛ server-side enforcement و تست public listing اجرا/تأیید نشده‌اند |
| پرداخت آنلاین برای initial release؛ refund لغو نیازمند مدیر بالاتر و تأیید نهایی Dr Rahmani | نیازمندی محصول ثبت شد؛ پرداخت/refund واقعی در Phase 0 خاموش و workflow مالی تغییرنکرده است |
| سامانهٔ آموزش پس از initial release ممکن است توسعه یابد؛ محتوای آموزشی به تأیید مدیر آموزش نیاز دارد | تصمیم ثبت شد؛ خارج از این gate اجرایی؛ محتوایی فعال/تأییدشده نیست |
| تأیید محصول بر عهدهٔ Dr Rahmani | مسئولیت محصول ثبت شد |
| تصمیم‌گیر نهایی بالینی/امنیت اطلاعات: گزینه‌های مطرح‌شده مدیر تخصصی بالینی یا Dr Rahmani | **OPEN**؛ هنوز انتخاب نشده و هیچ تأیید به‌جای آن ثبت نشده است |

### تصمیم‌های تکمیلی که مالک محصول/مسئولان هنوز باید روشن کنند

1. source-of-truth و lifecycle assignment؛ پرونده‌های مشترک/coverage.
2. مجوز مستقل list/read/create/update، دامنهٔ دسترسی مدیر مجموعه و مدیر کلینیک اضطراری.
3. ۶ مورد صریحاً OPEN در proposal: مبدأ retention؛ اجزای خلاصه؛ نقش‌های مجاز به خلاصه؛ log و علت emergency access؛ مسئول امنیت/privacy؛ قانونی‌بودن سیاست عدم پذیرش درخواست حذف.
4. معیارهای صلاحیت متخصص، ثبت approval و اتصال آن به فهرست عمومی.
5. مسیر تأیید مالی/حقوقی/امنیتی پیش از فعال‌شدن payment/refund واقعی.

هیچ مورد OPEN به تصمیم قطعی تبدیل نشده است.

## 8. تصمیم‌های لازم از مسئول نهایی بالینی — هنوز تعیین نشده

- انتخاب رسمی یک مسئول نهایی بالینی و ثبت دامنهٔ اختیارش؛ پاسخ محصول دو گزینه داده و هیچ‌کدام انتخاب نشده‌اند.
- تأیید/اصلاح مدل دسترسی specialist-only-to-assigned clients، manager access و emergency access.
- تعریف assignment معتبر، پروندهٔ مشترک/coverage، CRUD جداگانه، انتقال/revoke، انواع note و lifecycle پرونده.
- تعیین audit و شرایط emergency access؛ تعیین سیاست خلاصه، retention، حذف/آرشیو و تداوم سوابق.

تا انتخاب و approval این مسئول، دسترسی بالینی مجاز نیست و `ClinicalGuard` deny-by-default می‌ماند.

## 9. تصمیم‌های لازم از Security/Privacy/Legal و مالی

- **Security/Privacy:** تعیین مسئول رسمی؛ threat model/IDOR و query scoping؛ audit fields/deny logs، دسترسی و نگهداری log؛ emergency access controls؛ security review hosting/egress.
- **Legal/Privacy:** بررسی سازگاری retention حدود ۲–۳ سال، نگهداری خلاصه، عدم پیش‌بینی درخواست حذف، حذف پس از دوره و backup/legal-hold با قوانین و تعهدات قابل اعمال. هیچ نتیجهٔ حقوقی فعلاً تأیید نشده.
- **Finance/Legal/Security:** پیش از پرداخت آنلاین یا refund واقعی در V1، approval و verification workflow، جداسازی سطوح مدیر، gateway secret handling، reconciliation و مسئولیت نهایی Dr Rahmani را بررسی کنند؛ هیچ جریان مالی در این Phase 0 فعال نیست.
- **Supply chain/Security:** بررسی بیشتر provenance/registry signatures و تصمیم پذیرش prerelease server binary؛ npm signature audit timeout شد.
- **Arena/Platform:** host egress policy و Compose runtime در اختیار محیط است؛ host firewall فعلی deny-all نیست، تغییرش در این مرحله مجاز/انجام نشده است.

## 10. شروط لازم برای بررسی بسته‌شدن Phase 0

- اجرای `compose.test.yaml` در Docker Engine/Compose مورد اعتماد با نتایج کامل health, networking, tmpfs freshness/cleanup, ports/credentials, allowlist suites و logs.
- تصمیم‌های محصول Dr Rahmani دریافت و ثبت شده‌اند؛ اما موارد OPEN، انتخاب مسئول نهایی بالینی، و approval امنیت/حریم خصوصی/حقوقی برای access, audit, retention/deletion و break-glass هنوز تکمیل نشده‌اند. پس از آن implementation review و تست‌های مجاز لازم است؛ تا آن زمان deny-by-default.
- توافق/اثبات کنترل egress موردنیاز در سطح runtime/host/provider؛ شواهد فعلی فقط namespace API/runner را پوشش می‌دهد.
- تصمیم دربارهٔ supply-chain prerelease و artifact verification؛ ادعای اعتماد کامل مجاز نیست.
- نتیجهٔ PG17 restore به‌عنوان synthetic و با PG18.7 clients پذیرفته/محدودسازی شود؛ اگر معیار صریح PG17 client utility خواسته شود، باید native PG17 utility تأمین و آزمون جدا انجام شود.
- بستن همهٔ موارد `NOT RUN` متناسب با معیار رسمی؛ سپس Gate Review مجدد و ثبت approval واقعی. Phase 1 پیش از این مراحل شروع نمی‌شود.

## Docker Runtime Acceptance Requirements

این شواهد را فقط اجرای واقعی Docker Engine و Compose فراهم می‌کند؛ فایل YAML، PGlite یا اجرای مستقیم PostgreSQL جایگزین آن نیست:

1. `docker compose ... config --quiet` و بررسی interpolation/merge/compose version؛ سپس build/pull imageهای موردنیاز با provenance/lock معلوم.
2. بالا آوردن DB, API و Test Runner؛ ثبت image ID، container ID، health status و logs، exit codeها و ترتیب dependencies.
3. اثبات DB و API در شبکهٔ داخلی، Test Runner در namespace مشترک API طبق config، ارتباط‌های موردنیاز برقرار، و هیچ host port منتشر نشده باشد؛ `docker inspect` و `docker network inspect` ضمیمه شوند.
4. بررسی `tmpfs` واقعی روی data directory، credentials و env پالایش‌شده، عدم secret/endpoint تولیدی، healthcheck، restart policy، mounts/volumes, read-only mounts و نبود شبکهٔ اضافی.
5. DB تازه پیش از migration و schema/migration inventory پس از آن؛ suiteهای allowlisted با API/DB همین run اجرا شوند؛ payment/gateway فقط mock باشد.
6. egress probe از خود container Test Runner و بررسی `internal=true`, network attachments و route/interfaceها؛ timeout یا `ECONNREFUSED` به‌تنهایی PASS egress نیست.
7. پس از stop/down، اثبات پاک‌شدن containerها و tmpfs داده؛ اجرای مجدد باید DB خالی/تازه نشان دهد. فهرست باقی‌ماندهٔ container/volume/network بررسی شود.
8. cleanup با `docker compose down --volumes --remove-orphans`, خروجی نهایی `docker ps -a`/volume/network inspect و exit code ثبت شود.

**وضعیت کنونی این بخش: NOT RUN، چون Docker CLI/Engine/Compose در Arena حاضر نیستند. هیچ daemon نصب/فعال یا privileged service تغییر داده نشده است.**

## 11. جدول تصمیم Gate Review

| دسته | موارد | وضعیت پیشنهادی برای جلسه |
|---|---|---|
| قابل تأیید به‌عنوان شواهد محدود | PGlite suiteها؛ PG16.2 payments و restore؛ PG17.12 payments/cohorts؛ PG17.12 restore با client18.7؛ Refund Browser روی PGlite؛ تست‌های clinical deny و namespace | نتیجه و دامنهٔ دقیق ثبت شده؛ approval فقط برای همان محیط/version |
| نیازمند اصلاح فنی/تکمیل | Server package prerelease supply-chain review؛ egress policy/اثبات موردنیاز؛ تصمیم در صورت الزام PG17 client tools | host firewall را در این مرحله تغییر ندهید؛ تکمیل طبق policy مورد تأیید |
| نیازمند اجرای محیط خارجی/معتبر | Docker Engine/Compose runtime acceptance | اپراتور مجاز در محیط دارای Docker؛ اجرای کامل و artifact خروجی لازم |
| نیازمند تأیید انسانی | Assignment, shared access, transfer/revoke, grants, break-glass, audit/retention؛ محصول و clinical sign-off | نام/تاریخ/تصمیم رسمی ثبت شود؛ بدون approval، دسترسی بالینی خاموش |

## 12. موارد مانع Phase 1

- Docker Compose runtime acceptance اجرا نشده.
- تصمیم‌های محصول Dr Rahmani دریافت و ثبت شده‌اند؛ اما منبع assignment/CRUD و دامنهٔ manager/emergency access باز است و مسئول نهایی بالینی هنوز انتخاب نشده؛ approval بالینی دریافت نشده.
- security/privacy/legal تصمیم‌های audit, retention, deletion و break-glass را تأیید نکرده‌اند.
- egress host/provider-wide اثبات نشده؛ شواهد فعلی فقط API/Test Runner namespace را پوشش می‌دهد.
- اعتماد کامل به prerelease binary supply chain اثبات نشده.

**نتیجهٔ Gate: BLOCKED. این بسته برای تصمیم انسانی آماده است، اما Phase 0 بسته و Phase 1 مجاز نیست.**

## یادداشت تکمیلی نیازمندی محصول — ۲۰۲۶-۱۱-۱۹

برای تصمیم‌های جدید و تجمیع کامل نیازمندی‌ها، `docs/prd-final-fa.md`، `docs/product-panels-fa.md`، `docs/product-data-api-fa.md`، `docs/product-acceptance-trace-fa.md` و `docs/product-open-issues-fa.md` مرجع‌اند. موارد قبلی مربوط به emergency access مدیر کلینیک و مبدأ retention به‌عنوان تاریخچه حفظ شده و تعارض آن‌ها ثبت شده است؛ اجرای clinical همچنان deny-by-default. ثبت تصمیم‌های محصول gateهای runtime/امنیتی را نمی‌بندد. Phase 0 **BLOCKED** می‌ماند: Compose NOT RUN، egress میزبان اثبات‌نشده، supply-chain PG17 ناقص و approvalهای انسانی لازم دریافت‌نشده‌اند.

## ثبت تاریخچه و سیاست جاری مالک محصول — ۲۰۲۶-۱۱-۱۹

مرجع CURRENT/SUPERSEDED اکنون `docs/product-decision-history-fa.md` است؛ PRD جاری در `docs/prd-final-fa.md` و فهرست موارد واقعاً باز در `docs/product-open-issues-fa.md` قرار دارد. تصمیم تاریخی «دسترسی اضطراری مدیر کلینیک» SUPERSEDED است؛ اضطرار در سیاست جاری فقط برای دکتر رحمانی و سوپروایزر ارشد، با علت و گزارش اقدامات است. دسترسی عام مدیر مجموعه نیز با مدیر اصلی طبق سطح مصوب جایگزین شده است. مبدأ retention نامعین SUPERSEDED و «۲–۳ سال از آخرین جلسه» جاری است؛ اصل خلاصه و ACL آن CURRENT است، اما محتوای خلاصه (از جمله «وضعیت اختلال و روند درمان») در منبع مستند مالک محصول تأیید نشده و OPEN است. دامنه پرونده کامل مدیر اصلی نیز OPEN است. مسئولیت تاریخی حذف مدیر کلینیک با اطلاع مدیر اصلی حفظ شده، ولی اجرا و اعتبار حقوقی نیازمند تأیید است. سیاست عدم پیش‌بینی درخواست حذف مراجع، یک تصمیم محصول جاری است نه نفی حق قانونی. سیاست جاری حسابرسی غیرقابل‌حذف است.

این ثبت فقط تاریخچه/نیازمندی است؛ هیچ دسترسی، حذف، نگهداری خودکار، پرداخت یا refund واقعی فعال نشده است. بازبینی read-only کد `apps/api/src/clinical.ts` نشان داد `ClinicalGuard` unconditional `ForbiddenException` پرتاب می‌کند؛ بنابراین gate دسترسی همچنان بسته است. همان فایل تعریف `clinical.access_log.record_id ... ON DELETE CASCADE` دارد که با الزام جاری audit غیرقابل‌حذف، ریسک ناسازگاری طراحی است و پیش از هر فعال‌سازی باید security/technical review شود؛ در این کار کد/schema تغییر نکرد. این مشاهده اثبات کامل امنیت/ممیزی نیست. تأیید حقوقی retention/deletion، تأیید security/privacy و clinical، و تعیین مسئول رسمی تأیید امنیت/حریم خصوصی باقی است. Phase 0 همچنان **BLOCKED** است؛ Compose **NOT RUN**، egress سطح میزبان/ارائه‌دهنده اثبات‌نشده و supply-chain PG17 ناقص است.

## ارجاع گزارش نهایی آمادگی Phase 0 — ۲۰۲۶-۱۱-۱۹

جدول جامع شروط، blockers، شواهد نسخه‌محور و حداقل معیارهای بررسی Phase 1 در `docs/phase0-final-readiness-report-fa.md` قرار دارد. این گزارش Gate را نمی‌بندد و Phase 0 همچنان BLOCKED است.

## ریسک Audit پیش از فعال‌سازی بالینی

مطابق `docs/audit-architecture-review-fa.md`، ممیزی ایستا FK مستقیم cascade از `clinical.records` به `clinical.access_log` یافته است؛ بنابراین نیازمندی audit غیرقابل‌حذف هنوز برآورده/اثبات‌شده نیست. همچنین audit emergency، تغییر assignment و عملیات مدیریتی در source مرورشده پوشش اثبات‌شده ندارند. راهکار فنی نهایی انتخاب نشده و باید با security/privacy/legal و DB operations بررسی شود. `ClinicalGuard` unconditional 403 و Phase 0 **BLOCKED** باقی می‌مانند؛ هیچ runtime test در این نوبت انجام نشد.

## پیوست نتیجهٔ نهایی remediation — ۲۰۲۶-۱۱-۱۹

سه Suite قبلی پس از اصلاح child-first teardown روی PGlite و native PostgreSQL 18.6 پاس شدند؛ `refund-browser.mjs` نیز پس از فراهم‌سازی `LD_LIBRARY_PATH=/tmp/browserlib/lib` و اصلاح teardown/TEST_URL در EN و FA روی هر دو محیط PASS شد. `history-protection` PGlite و native نیز PASS جزئی ثبت شده است. هیچ FK/constraint یا assertionی ضعیف نشد. جزئیات، stack/SQL/FK، خروجی‌های واقعی و ماتریس ۳۳شناسه‌ای در `docs/phase0-final-remediation-report-fa.md` آمده است.

تصمیم scope owner-محور محدود در `product-decision-history-fa.md` §8 ثبت شد: موارد product OPEN خارج از Phase 0 و بدون activation؛ manager full-record/summary بسته می‌ماند. این تصمیم نه امضای تخصصی است و نه legal opinion. Listener 8080 در رخداد اولیه به preview جاری repository نسبت داده شد؛ درخواست POST فاقد اعتبارنامه و تحت guard بود؛ DB آن بررسی/تغییر نشد.

**نتیجهٔ Gate همچنان BLOCKED — Phase 1 NOT STARTED.** target/version و suite کامل، Compose، egress host/provider، supply-chain provenance، RPO/RTO/DR، Audit Store/tamper evidence، policyها و approvals مستقل/قانونی لازم هنوز بسته نشده‌اند. قبولی browser یا سه Suite قبلی، معیار کل Gate را برآورده نمی‌کند.

## Addendum revalidation — ۲۰۲۶-۱۱-۱۹

بازبینی ایستا و build API (exit 0) معیار Gate را تغییر نمی‌دهند. وضعیت جاری ۳۳ شناسه‌ای مطابق بخش ۶ ماتریس است؛ شمارش ۱۸ BLOCKED، ۲ OPEN، ۶ NOT TESTED، ۵ PASS محدود و ۲ approval محدود. Compose/Docker اجرا نشده، ClinicalGuard همچنان deny-all است، positive/emergency access فعال یا آزموده نشده، و source مستقل Q1–82 در repo یافت نشد. target config `postgres:17-alpine` به‌تنهایی version/digest/runtime acceptance نیست. تصمیم‌ها و بسته‌های آمادهٔ پاسخ در `phase0-owner-decisions-fa.md` آمده‌اند. نتیجه: **BLOCKED — REMAINING REQUIREMENTS LISTED؛ Phase 1 NOT STARTED**.
