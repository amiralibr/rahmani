

## تکمیل Test Isolation و اصلاح آزمون cohort (به‌روزرسانی)

### اصلاح `apps/api/tests/cohorts.mjs`

پیش از اصلاح، wrapper مربوط به آزمون شهریه برای URLهایی که رشتهٔ `zarinpal` نداشتند به `realFetch` واگذار می‌کرد؛ URL ناشناخته یا خارجیِ دیگری نیز می‌توانست به fetch واقعی برسد. اکنون `createAllowlistedFetch` در `apps/api/tests/lib/allowlisted-fetch.mjs` سیاست fail-closed دارد:

- فقط origin و مسیر زیر API که در `TEST_URL` مشخص شده و میزبان loopback است به transport واقعی داده می‌شود.
- فقط URLهای دقیقاً ثبت‌شده در `mockRoutes` به mock درون‌فرآیندی می‌رسند.
- هر origin، host، path یا URL ناشناخته پیش از transport با پیام `Test network blocked: ...` رد می‌شود.
- mockهای Zarinpal در `cohorts.mjs` فقط برای دو endpoint دقیق `request.json` و `verify.json` تعریف شده‌اند؛ هیچ fallback به `realFetch` برای URL خارجی وجود ندارد.

تست خالص `apps/api/tests/cohorts-fetch-guard.mjs` loopback API، POST، پاسخ redirect به مقصد خارجی با redirect اجباری manual، و mock دقیق gateway را بررسی می‌کند. منفی‌ها host خارجی/داخلی ناشناخته، endpoint خارجیِ mock‌نشده، پورت دیگر، origin دیگر، مسیر خارج از API، URL دارای userinfo و روش‌های HTTP غیرمجاز را می‌سنجند. این آزمون هیچ socket یا درخواست خارجی ایجاد نمی‌کند.

فرمان اجراشده:

```sh
cd apps/api
node tests/cohorts-fetch-guard.mjs
node --check tests/cohorts.mjs
node --check tests/lib/allowlisted-fetch.mjs
node --check tests/cohorts-fetch-guard.mjs
```

نتیجه واقعی: ۳ مورد مثبت، ۸ مورد URL منفی و ۳ مورد روش HTTP منفی PASS شدند؛ redirect به مقصد خارجی فقط به‌صورت Response ساختگی بررسی شد و transport دوم فراخوانی نشد. `node --check` هر سه فایل نیز با exit code صفر تمام شد. این نتیجه فقط wrapper را می‌سنجد و اجرای integration `cohorts.mjs` را اثبات نمی‌کند.

### معماری آماده‌شده برای runner در Docker

`compose.test.yaml` اکنون سه سرویس تعریف می‌کند:

1. **`db`** — PostgreSQL 17 آزمایشی، دیتابیس/کاربر/رمز ساختگی، storage در `tmpfs`، بدون port منتشرشده.
2. **`api`** — image ساخته‌شده از `Dockerfile`، بدون port منتشرشده، متصل به DB فقط با `PGHOST=db`، با `RAHMANI_TEST_MODE=1`، درگاه خالی/غیرفعال، `ACADEMY_CHECKOUT=disabled` و `CLINICAL_KEY` خالی.
3. **`test-runner`** — image همان پروژه، mount فقط‌خواندنی تست‌ها، script محدود به allowlist. با `network_mode: service:api` از network namespace مشترک API استفاده می‌کند؛ API با `TEST_URL=http://127.0.0.1:8080/api/v1` قابل دسترسی است و DB با نام داخلی `db`.

هر سه سرویس عضو شبکه `internal: true` هستند؛ هیچ `ports`، credential تولید، endpoint تولید یا سرویس SMS/email/video تعریف نشده است. Runner فقط DB و API test را در namespace شبکه API می‌بیند. تست‌هایی که در process runner fake gateway credentials می‌سازند، باید از allowlist/mock استفاده کنند؛ egress در سطح شبکه نیز باید مانع خروج احتمالی شود. `RAHMANI_TEST_MODE` یک kill switch پرداخت در API است، نه firewall. کلید ثابت MFA و رمز DB داخل compose صرفاً fixtureهای تست‌اند و برای محیط بیرونی قابل استفاده نیستند.

### فرمان‌های اجرای پیشنهادی در میزبان دارای Docker

ابتدا فقط اعتبارسنجی تنظیمات Compose (این فرمان شبکه نمی‌سازد و تست اجرا نمی‌کند):

```sh
docker compose -f compose.test.yaml -p rahmani-phase0 --profile test config --quiet
```

سپس یک اسکریپت در هر پروژه/DB تازه اجرا کنید. نمونهٔ زیر cleanup را با `trap` اجباری می‌کند، حتی اگر تست شکست بخورد:

```sh
set -eu
project=rahmani-phase0-cohorts
compose() { docker compose -f compose.test.yaml -p "$project" --profile test "$@"; }
cleanup() {
  rc=$?
  compose down --remove-orphans || echo 'WARNING: Compose cleanup failed; remove the project containers/network manually.' >&2
  exit "$rc"
}
trap cleanup EXIT
compose up -d --build db
compose exec -T db psql -U rahmani_test -d rahmani_test -Atc "SELECT current_database(), count(*) FROM pg_tables WHERE schemaname='public';"
compose up -d api
compose ps
compose exec -T db psql -U rahmani_test -d rahmani_test -c "DO \$\$ DECLARE t record; n bigint; BEGIN FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename <> 'migrations' LOOP EXECUTE format('SELECT count(*) FROM %I', t.tablename) INTO n; IF n <> 0 THEN RAISE EXCEPTION 'nonempty test table: %, rows=%', t.tablename, n; END IF; END LOOP; END \$\$;"
TEST_SCRIPT=cohorts.mjs compose run --rm test-runner
```

`compose down --remove-orphans` مرحلهٔ الزامی پاک‌سازی است، نه اقدام اختیاری. آن containerها، network و DB موقت را حذف می‌کند؛ چون DB روی `tmpfs` است volume پایدار برای آن تعریف نشده است. برای هر اسکریپت DBمحور، project یکتا و محیط تازه بسازید و همین cleanup را اجرا کنید. `TEST_SCRIPT` فقط یکی از موارد allowlist Compose باشد. هر خروجی و exit code را ثبت کنید.

### فرمان‌های preflight و معیارهای پذیرش Docker که هنوز اجرا نشده‌اند

1. اعتبارسنجی syntax/config، بدون بالا‌آوردن سرویس:

   ```sh
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test config --quiet
   ```

2. بالا‌آوردن DB و API و انتظار healthcheck:

   ```sh
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test up -d --build db api
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test ps
   ```

3. کنترل ساختار runtime؛ نام پروژه/شبکه را مطابق `-p` انتخاب کنید:

   ```sh
   docker inspect "$(docker compose -f compose.test.yaml -p rahmani-phase0 --profile test ps -q db)" --format 'ports={{json .NetworkSettings.Ports}} tmpfs={{json .HostConfig.Tmpfs}} networks={{json .NetworkSettings.Networks}}'
   docker inspect "$(docker compose -f compose.test.yaml -p rahmani-phase0 --profile test ps -q api)" --format 'ports={{json .NetworkSettings.Ports}} networkMode={{.HostConfig.NetworkMode}} networks={{json .NetworkSettings.Networks}}'
   docker network inspect rahmani-phase0_test-internal --format 'internal={{.Internal}} containers={{json .Containers}}'
   ```

   پذیرش: port map خالی/منتشرنشده باشد؛ DB mount در `tmpfs` باشد؛ DB و API فقط در شبکه داخلی باشند؛ runner در network namespace سرویس API قرار گیرد؛ هیچ شبکه host/production متصل نباشد.

4. بررسی DB و API **از داخل runner**، پس از API healthcheck:

   ```sh
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test run --rm test-runner node -e "fetch('http://127.0.0.1:8080/api/v1/availability').then(r=>{if(!r.ok)process.exit(1);console.log('API reachable')}).catch(()=>process.exit(1))"
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test run --rm test-runner node -e "const pg=require('pg');const c=new pg.Client();c.connect().then(()=>c.query('select current_database() as db, current_user as usr')).then(r=>{console.log(r.rows[0]);return c.end()}).catch(e=>{console.error(e);process.exit(1)})"
   ```

   پذیرش: API از loopback مشترک پاسخ دهد؛ runner فقط به DB آزمایشی `db:5432` وصل شود؛ نام DB/user دقیقاً `rahmani_test` باشد؛ پیش از suite، داده کسب‌وکاری واقعی وجود نداشته باشد. وجود schema/migration پس از راه‌اندازی API طبیعی است؛ شمار رکوردهای جدول‌های کسب‌وکاری باید صفر باشد.

5. بررسی credentialها: `docker inspect ... Config.Env` فقط برای بازبینی مقادیر fixture در محیط کنترل‌شده استفاده شود؛ خروجی آن را عمومی یا در log بدون پالایش ذخیره نکنید. پذیرش: هیچ مقدار production، merchant ID، SMS/email/video key یا `PUBLIC_ORIGIN` عملیاتی در container نباشد.

6. آزمون egress: ابتدا `docker network inspect` باید `internal=true` نشان دهد و هیچ شبکه دیگری به API/runner وصل نباشد. پس از تصویب مسئول محیط، این TCP probe بدون HTTP به آدرس رزروشدهٔ مستندسازی TEST-NET از runner اجرا شود؛ آدرس TEST-NET سرویس production نیست:

   ```sh
   docker compose -f compose.test.yaml -p rahmani-phase0 --profile test run --rm test-runner node -e "const net=require('node:net');const s=net.createConnection({host:'198.51.100.1',port:443});const timer=setTimeout(()=>{s.destroy();console.error('INCONCLUSIVE: probe timed out');process.exit(2)},3000);s.once('connect',()=>{clearTimeout(timer);console.error('FAIL: outbound TCP connected');s.destroy();process.exit(1)});s.once('error',e=>{clearTimeout(timer);if(['ENETUNREACH','EHOSTUNREACH'].includes(e.code)){console.log('PASS: no route to external TEST-NET destination');process.exit(0)}console.error('INCONCLUSIVE: '+e.code);process.exit(2)})"
   ```

   فقط `ENETUNREACH` یا `EHOSTUNREACH` به‌عنوان این probe موفق پذیرفته شود. timeout، `ECONNREFUSED`، اتصال موفق یا هر نتیجه دیگر **قبولی نیست**؛ آن‌گاه باید network policy بررسی شود. این probe HTTP نیست و هیچ پرداخت/پیام یا درخواست به سرویس production نمی‌فرستد. نتیجه فقط همراه با `internal=true` و بررسی شبکه‌های متصل تفسیر شود. تا انجام و ثبت این بررسی‌ها، «عدم egress» تأییدشده نیست.

7. اجرای suiteها: برای هر `TEST_SCRIPT` allowlisted، project یکتا/DB تازه بسازید؛ پس از هر تست، `down --remove-orphans` باید با موفقیت اجرا شود. اگر تست fail شد نیز `trap` پاک‌سازی را اجرا کند. معیار cleanup: containerها و شبکه پروژه باقی نمانند و داده `tmpfs` پس از حذف container از دسترس خارج شود.

### چک‌لیست تحویل شواهد به اپراتور

| معیار | فرمان/مرحله | خروجی مورد انتظار | مدرک لازم برای گزارش |
|---|---|---|---|
| Compose معتبر | `docker compose ... config --quiet` | بدون متن خطا، exit code `0` | فرمان کامل و exit code |
| DB تازه پیش از API | query `pg_tables` در بلوک اجرای DB | یک ردیف `rahmani_test|0` | خروجی psql و زمان اجرا |
| DB پس از migration بدون داده واقعی | بلوک `DO $$ ...` در بالا | `DO` و exit code `0`؛ exception یعنی FAIL | خروجی psql و فهرست migrationها |
| health و وابستگی سرویس | `compose ps` | DB healthy، API healthy، پیش از suite | خروجی status سرویس‌ها |
| عدم port publish و tmpfs | `docker inspect` برای DB/API | `ports` خالی/null؛ DB شامل `/var/lib/postgresql/data` در tmpfs | خروجی inspect، با مقادیر ساختگی ثبت‌شده |
| فقط شبکه داخلی | `docker network inspect rahmani-phase0_test-internal` | `internal=true`؛ اعضا فقط DB/API؛ runner از namespace API | خروجی network inspect و inspect هر container |
| credential/endpoint | بازبینی `Config.Env` برای هر سرویس | فقط مقادیر fixture؛ درگاه و origin خالی؛ فاقد secret تولیدی | خروجی پالایش‌شده؛ هیچ secretی را در artifact خام منتشر نکنید |
| دسترسی API/DB از runner | دو فرمان Node در مرحله ۴ | `API reachable`; DB=`rahmani_test`, user=`rahmani_test` | stdout و exit code هر فرمان |
| egress | TCP probe مرحله ۶ | فقط `PASS: no route...`; timeout/ECONNREFUSED/اتصال موفق = نتیجه غیرقابل‌قبول | stdout/stderr و شواهد `internal=true` |
| integration test | اجرای `TEST_SCRIPT` در محیط تازه | پیام پایان همان suite و exit code `0`; هیچ تستی با خروجی ناقص PASS نیست | نام suite، stdout/stderr، exit code، project یکتا |
| پاک‌سازی | trap اجرای `compose down --remove-orphans` | بدون خطا؛ `compose ps -a` خالی؛ شبکه پروژه حذف‌شده؛ DB tmpfs دیگر در دسترس نیست | خروجی down، ps پس از آن و نبود شبکه |

برای cleanup نهاییِ دستی، اگر trap اجرا نشد یا شکست خورد:

```sh
docker compose -f compose.test.yaml -p "$project" --profile test down --remove-orphans
docker compose -f compose.test.yaml -p "$project" --profile test ps -a
docker network inspect "${project}_test-internal"
```

معیار آخر: فرمان `down` موفق؛ `ps -a` containerی نشان ندهد؛ `network inspect` خطای not found بدهد. چون DB در tmpfs بوده، حذف container داده DB را از بین می‌برد؛ خروجی inspect قبل از حذف باید tmpfs را نشان دهد.

تمام معیارهای Docker بالا همچنان runtime validation هستند؛ Docker در این محیط در دسترس نیست.

## جایگزین ایزولهٔ داخل Arena در نبود Docker — اجرای واقعی با PGlite

برای پیشروی آزمایشی بدون Docker، یک runner مستقل و موقت در processهای Arena آماده شد. این **SQLite یا mock نیست**: از PostgreSQL سازگار PGlite روی WASM و PostgreSQL wire protocol استفاده می‌کند؛ اما **جایگزین native PostgreSQL 17 و تأیید Docker نیست**.

- وابستگی‌های test-only در `apps/api/package.json` و lockfile ثبت شده‌اند: `@electric-sql/pglite@0.6.0` و `@electric-sql/pglite-socket@0.3.0`.
- `apps/api/tests/phase0-isolated.sh` یک user+network namespace می‌سازد و فقط loopback را بالا می‌آورد.
- `apps/api/tests/phase0-pglite-runner.mjs` قبل از اجرا رد می‌کند اگر اینترفیس غیر-loopback یا default route وجود داشته باشد؛ سپس DB in-memory، API و یک suite از allowlist را در همان namespace اجرا می‌کند.
- API داخل runner با `RAHMANI_TEST_MODE=1`، درگاه خالی، checkout آکادمی خاموش و `CLINICAL_KEY` خالی اجرا می‌شود. Test process برای تست‌های mockشده credentials ساختگی دارد؛ به‌دلیل نبود route/interface خروجی، آن‌ها نمی‌توانند به درگاه واقعی برسند.
- هر suite با یک PGlite in-memory تازه اجرا و پس از آن socket/database بسته می‌شود. خروجی runner هویت DB و شمار جدول‌های عملیاتی خالی را گزارش می‌کند.

اجرای تکرارپذیر از ریشه API:

```sh
cd apps/api
npm ci
npm run build
npm run test:phase0:isolated -- payments.mjs
```

برای هر suite نام فایل allowlisted را جداگانه جایگزین کنید تا هر بار DB تازه ساخته شود. اجرای wrapper هیچ Dockerی را شبیه‌سازی نمی‌کند.

### شواهدی که واقعاً در Arena با جایگزین اجرا شدند

خروجی runner در هر اجرا این موارد را نشان داد: `Network isolation PASS: loopback only; no default route`; پاسخ health API با 200 پس از migrations؛ `Fresh synthetic DB PASS` با ۲۶ جدول عملیاتی بدون رکورد؛ و بستن DB/socket پس از suite. یک TCP probe به TEST-NET در همان نوع network namespace، بدون HTTP، با `ENETUNREACH` تمام شد. این شواهد مربوط به **network namespace جایگزین Arena** هستند، نه Docker.

PASS روی PGlite (هر suite در DB تازه و با داده ساختگی):

- `payments.mjs` — checkout/reconcile با gateway mock، late/failed verification، cancellation/reschedule/refund-ledger flows.
- `client-holds.mjs` — مالکیت hold، جداسازی دو حساب، release و logout.
- `staff-mfa.mjs` — MFA اجباری، استفاده یک‌باره، reset و ابطال نشست.
- `cohorts.mjs` — انتشار cohort، دسترسی نقش‌ها، ظرفیت/enrollment، امتحان و checkout mock؛ allowlist درخواست‌های آن نیز فعال بود.
- `availability.mjs` — انتشار/برداشت زمان و سناریوهای هم‌زمانی در تست.
- `branches.mjs` — محتوای دوزبانه، archive و محدودیت جلسه آنلاین.
- `client-recovery.mjs` — چرخش کد، مصرف یک‌باره و ابطال نشست.
- `reception-report.mjs` — دسترسی گزارش و aggregation.
- `academy-library.mjs` — کنترل‌های API کتابخانه خصوصی.

محدودیت مهم: PGlite Socket اجرای SQL را از طریق موتور in-memory سریالی می‌کند و engine آن PostgreSQL 19.0/WASM است، نه PostgreSQL 17 native. بنابراین PASSهای بالا برای سازگاری SQL/workflow مفیدند، اما **اثبات رفتار واقعی قفل‌ها، رقابت هم‌زمان چند connection، GiST/exclusion در native PG17، durability، WAL، backup/restore یا tmpfs Docker نیستند**. سناریوهای concurrency در این محیط به‌عنوان اثبات قطعی concurrency واقعی شمرده نمی‌شوند.

نتیجه‌های محدودیت/تست‌های دیگر در اجرای fallback:

- در اجرای اول `refund-browser.mjs` **FAIL (exit 1)** شد چون Chromium launch نتوانست `libnspr4.so` را پیدا کند. در مرحلهٔ بعد وابستگی‌های محلی زیر `/tmp/browserlib/lib` پیدا شدند و browser test با `LD_LIBRARY_PATH` موفق شد؛ جزئیات و دامنهٔ آن در پیگیری تکمیلی آمده است.
- `restore-app.mjs` در PGlite اجرا نشد؛ آزمون restore مستقل مصنوعی روی PostgreSQL native 16.2 بعداً PASS شد.
- Docker Compose، tmpfs Docker و network isolation خود Compose اجرا نشدند.

## پیگیری تکمیلی موانع (2026-11-19)

### Refund Browser — **PASS روی PGlite** (ابتدا FAIL، سپس با libهای موجود محلی موفق)

- نسخه‌ها: `@sparticuz/chromium 140.0.0`, binary دقیق `Chromium 140.0.7339.0`, `playwright-core 1.55.0`.
- ابتدا `/tmp/chromium --version` با exit 127 شکست خورد؛ missing: `libnspr4.so`, `libnss3.so`, `libnssutil3.so`. سپس همان کتابخانه‌ها در cache محلی `/tmp/browserlib/lib` پیدا شدند. با `LD_LIBRARY_PATH=/tmp/browserlib/lib`, `ldd /tmp/chromium` دیگر missing موردی نداشت و binary نسخهٔ بالا را با exit 0 گزارش کرد. هیچ دانلود/apt install انجام نشد.
- فرمان نهایی: `LD_LIBRARY_PATH=/tmp/browserlib/lib npm run --silent test:phase0:isolated -- refund-browser.mjs` — **exit 0**. خروجی: `EN Browser PASS: separate MFA logins, review, independent approval, receipt and statement comparison`; runner نیز migrations/health و fresh DB را PASS اعلام کرد.
- دامنه: تست واقعی مرورگر Chromium headless در برابر API داخل network namespace، اما دیتابیس **PGlite 0.6.0 / PostgreSQL 19.0 WASM** بود، نه native PG. تست از gateway واقعی استفاده نکرد؛ مراحل workflow مالی با داده و سرویس محلی مصنوعی اجرا شدند. زبان انگلیسی فقط اجرا شد (`E2E_LOCALE` فارسی جداگانه اجرا نشده است).
- Playwright installer از قبیل `npx playwright install-deps chromium` در دسترس مستنداتی است، اما لازم نشد و اجرا نشد؛ استفاده از libs موجود محلی راه‌حل بود. package apt همچنان cache/candidate نداشت.

### سابقهٔ اجرای PostgreSQL native 16.2

در بررسی قبلی PostgreSQL native 16.2 (initdb/pg_ctl/pg_dump/pg_restore) و binary مستقل 18.6 شناسایی شده بودند و PostgreSQL 17 در local paths/cacheها پیدا نشده بود. این نتیجه برای همان بررسی درست بود؛ در پیگیری کنونی PostgreSQL 17 binary مجاز از npm registry نصب و اجرا شد (جزئیات در افزونهٔ انتهایی). نتایج 16.2 همچنان 16.2 هستند و با PG17 ادغام/جایگزین نمی‌شوند.

- فرمان harness موقت: `/tmp/rahmani-pgtools/run-pg16.sh` (خارج repo؛ فایل‌ها و data موقت زیر `/tmp/rahmani-pgtools/phase0-pg16/`). exit **0** در اجرای نهایی.
- PG16.2 با cluster تازه و credentials محلی ساختگی شروع شد. خود PostgreSQL به‌دلیل محدودیت user namespace که `initdb` را با euid root در namespace رد می‌کند، بیرون از network namespace ماند؛ سرور فقط Unix-domain socket داشت (`listen_addresses=''`). API و test process در همان `unshare -Urn` namespace اجرا شدند و از socket Unix مشترک به DB وصل شدند. بنابراین **API و runner هم‌namespace بودند، اما DB process نبود**؛ این محدودیت مهم است و این را آزمایش کاملِ همهٔ اجزا در network namespace نمی‌شماریم.
- API migrations و health روی PG16.2: **PASS**؛ suite `payments.mjs`: **PASS**, خروجی `Payment checks OK: amount, duplicate checkout, failed verification, repeat callbacks and late payment.`. suite با gateway mock کار کرد. تلاش اول suite با `RAHMANI_TEST_MODE=1` exit 1 شد چون test-mode kill switch عمداً `paymentEnabled()` را خاموش می‌کند؛ همان تست پس از حذف این env در namespace بدون مسیر خروجی PASS شد.
- در همان مرحلهٔ قبلی، PG17 و suiteهای دیگر روی native PG **NOT RUN** بودند؛ در پیگیری فعلی PG17 17.12 و دو suite payments/cohorts اجرا شدند. نه اجرای PG16 و نه نتایج PGlite به نسخهٔ دیگری تعمیم داده نمی‌شوند.

### Backup/Restore — synthetic native PostgreSQL 16.2 — **PASS**

فرآیند در همان harness موقت با database آزمایشی `phase0_restore_source`، schema/table ساختگی و دو ردیف ساختگی اجرا شد. هیچ داده واقعی استفاده نشد.

1. `createdb phase0_restore_source` — exit 0.
2. `psql -d phase0_restore_source -v ON_ERROR_STOP=1` و دستورات `CREATE SCHEMA synthetic`, `CREATE TABLE synthetic.marker(...)`, `INSERT ... VALUES (1,...),(2,...)` — exit 0 (به‌ترتیب `CREATE SCHEMA`, `CREATE TABLE`, `INSERT 0 2`).
3. `pg_dump -Fc -d phase0_restore_source -f /tmp/rahmani-pgtools/phase0-pg16/backup.dump` — exit 0.
4. `dropdb phase0_restore_source` سپس `createdb phase0_restore_source` — هر دو exit 0.
5. `pg_restore --exit-on-error -d phase0_restore_source .../backup.dump` — exit 0.
6. Verification: شمارش/مقادیر برگشتی `2:phase0 synthetic restore check,second synthetic row`; شمار جدول مورد انتظار در `information_schema` برابر `1` — هر دو assertion موفق.

این آزمون فقط dump/restore مصنوعی PostgreSQL 16.2 است؛ restore محیط production، اپلیکیشن کامل و PG17 را اثبات نمی‌کند.

### شبکه و egress — شواهد دقیق‌تر، **عدم egress جامع هنوز اثبات نشده**

- فرمان در network namespace: `unshare -Urn sh -eu -c 'ip link set lo up; ...'`. خروجی: `ip -brief addr` فقط `lo` با IPv4 `127.0.0.1/8` و IPv6 `::1/128`; `/proc/net/route` فقط header و بدون route؛ `/etc/resolv.conf` دقیقاً `nameserver 8.8.8.8` (فایل در خروجی line ending نداشت).
- در اجرای قبلی پیش از proxy scrub، runner چاپ کرد `runnerNetns=net:[4026532085]`, `proxyEnv={}` و inode namespace API/Test را مقایسه کرد. Wrapper فعلی علاوه بر آن `HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/FTP_PROXY` را unset و `NO_PROXY/no_proxy` را فقط به loopback می‌گذارد؛ خروجی فعلی `proxyEnv` شامل همین دو NO_PROXY متنی است، نه proxy upstream.
- تست DNS Node `dns.resolve4('example.com')`: `ECONNREFUSED queryA ECONNREFUSED example.com`; یعنی resolve موفق نشد، نه اثبات عمومی نبود DNS route/side channel. TCP به TEST-NET `198.51.100.1:443`: `ENETUNREACH`. UDP datagram به `8.8.8.8:53`: `ENETUNREACH`. همه از همان نوع user/network namespace و route config اجرا شدند؛ probe external فقط برای reachability بود، نه تماس تولیدی.
- بررسی کد API: outbound `fetch` production در `src/payments.ts` به Zarinpal request/verify endpoint وصل می‌شود؛ این مسیر فقط اگر payment env فعال باشد فعال است. Test runner cohort برای دو URL gateway mock دقیق allowlist دارد؛ سایر fetchها را به API base loopback محدود و fail-closed می‌کند. Suiteهای دیگر fetch مستقیم دارند اما process در همان namespace بدون route و proxy بوده است. این code audit از `apps/api/src` و `apps/api/tests` کامل نیست برای dependencyهای transitive، native/system sidecars یا processهای خارج namespace.
- API و integration runner داخل یک namespace مشترک با برابری inode namespace اثبات شدند. PGlite socket نیز داخل همان namespace است. Native PG16.2 server اجرای قبلی بیرون namespace بود، با `listen_addresses=''` و unix socket تنها؛ بنابراین آن آزمون جداگانهٔ PG server را از egress منزوی نکرد.
- **نتیجه: egress از namespace برای IP/TCP/UDP probeها شکست خورد و DNS resolution شکست خورد؛ با این حال عدم egress جامع: NOT PROVEN.** DNS configuration موجود است، probeها برخی protocol/targetها را پوشش می‌دهند، و audit همهٔ dependencyها/system routes/processها کامل نیست. هیچ اتصال تولیدی برقرار نشد.

### بررسی سطح کد: مالکیت پرونده بالینی — **BLOCKER، هیچ دسترسی واقعی فعال نشد**

بررسی static تمام `apps/api/src` و `apps/web/app` برای `clinical`, `clinical.records`, `professional_id`, و route/referenceها نشان داد مسیرهای بالینی API فقط در `src/clinical.ts` هستند؛ UI مربوطه `ClinicalNotes.tsx` است و از SpecialistDesk به همان endpoints درخواست می‌فرستد. هیچ controller/service جایگزین، فایل download route، archive/delete route یا endpoint ویرایش دیگری در جست‌وجوی کد پیدا نشد. موجود: `GET /api/v1/clinical/records?slot_id=…` (list), `GET /api/v1/clinical/records/:id` (read), `POST /api/v1/clinical/records` (create). Edit/PUT/PATCH و delete/archive در API پیدا نشدند. `clinical.access_log` صرفاً جدول audit است، نه مسیر خواندن پرونده. دسترسی مستقیم DB خارج از API در این audit پوشش ندارد.

- در کد پیشین، role/session guard وجود داشت اما ownership check وجود نداشت: read/list با specialist/assignment محدود نبودند و create فقط confirmed slot را می‌سنجید. این نقص در این مرحله با **deny-by-default** اصلاح شد، نه با فعال‌کردن دسترسی.
- `ClinicalGuard` اکنون به‌صورت unconditional `ForbiddenException` می‌دهد؛ هیچ env flag یا role header آن را باز نمی‌کند. در نتیجه read/list/create همگی server-side رد می‌شوند تا سیاست بالینی تصویب و کنترل ownership پیاده و آزموده شود. در حال حاضر حتی specialist مجاز هم نمی‌تواند این مسیرها را استفاده کند. این موقتاً دسترسی واقعی را غیرفعال نگه می‌دارد.
- فایل مستقل `apps/api/tests/clinical-access-deny.mjs` بدون DB/HTTP/داده، request فاقد auth، bearer ساختاری معتبر، header نقش جعلی و header مالکیت جعلی را با 403 رد کرد (**PASS**). تست integration `clinical-access-deny-api.mjs` در runner PGlite با API واقعی اجرا شد: list/read/create با bearer ساختاری specialist هرکدام **403**، و PUT/PATCH/DELETE که endpoint ندارند هرکدام **404**؛ exit 0. اینها تست منفی هستند؛ تست مثبت دسترسی بالینی عمداً وجود ندارد.
- اصلاح فقط gateway است و policy مالکیت را پیاده نمی‌کند. پاسخ رسمی مالک محصول اکنون این اصل را ثبت می‌کند که هر متخصص فقط پروندهٔ مراجع تخصیص‌یافته به خودش را می‌بیند و دسترسی متخصص قبلی با تغییر assignment فوراً لغو شود؛ دسترسی مدیر مجموعه و امکان دسترسی اضطراری مدیر کلینیک تعیین‌شده نیز به‌عنوان نیاز محصول ثبت شده‌اند. با این حال source-of-truth و lifecycle assignment، پروندهٔ مشترک/coverage و مجوزهای مستقل CRUD هنوز بازند. تا تأیید مسئول بالینی و امنیت/حریم خصوصی و تکمیل scope فنی، هیچ دسترسی واقعی فعال نمی‌شود.

### وضعیت واقعی اجرای Docker و محدودیت تست‌ها

Docker در محیط فعلی در دسترس نیست؛ Compose config، ساخت image، شروع سه سرویس، healthcheck، اجرای DB/API integration و معیارهای runtime بالا **اجرا نشده‌اند**. تعریف سرویس‌ها در YAML به‌تنهایی PASS محسوب نمی‌شود. همچنین build image از registry/package registry ممکن است هنگام build به شبکه نیاز داشته باشد؛ این با runtime شبکه داخلی متفاوت است و هیچ credential تولیدی در build environment نباید فراهم شود.

- `cohorts.mjs` در این مرحله روی PGlite 0.6.0 و جداگانه روی native PostgreSQL 17.12 PASS شد؛ اجرای آن در Docker Compose انجام نشده است.
- در PGlite 0.6.0 اجرا و PASS: `payments.mjs`, `client-holds.mjs`, `staff-mfa.mjs`, `cohorts.mjs`, `availability.mjs`, `branches.mjs`, `client-recovery.mjs`, `reception-report.mjs`, `academy-library.mjs`, `refund-browser.mjs`, و `clinical-access-deny-api.mjs`. Browser روی PGlite است، نه native PostgreSQL.
- در PostgreSQL native 16.2 اجرا و PASS: migrations/health و `payments.mjs`; cohort و integrationهای دیگر روی PG16.2 اجرا نشدند. در اجرای تازه PostgreSQL native 17.12، migrations/health و `payments.mjs` و `cohorts.mjs` PASS شدند.
- allowlist pure unit test و clinical deny-by-default unit test اجرا شدند؛ هیچ‌کدام به‌تنهایی اثبات egress یا مجوز بالینی مثبت نیستند.
- Runtime behavior مربوط به `network_mode: service:api`، tmpfs Docker و lifecycle کل Compose تا اجرای Docker **اثبات‌نشده** است.

## تکمیل نهایی Phase 0 — شواهد Arena (2026-11-19)

### PostgreSQL 17 — **PASS محدود روی native PostgreSQL 17.12**

در اولین inventory این نسخه نبود؛ سپس بررسی npm registry (میزبان مجاز شبکه) نشان داد `@embedded-postgres/linux-x64@17.12.0-beta.19` binaryهای native PG 17.12 را توزیع می‌کند. این بسته خارج repository زیر `/tmp/rahmani-pg17` نصب شد؛ چیزی به manifest/lock پروژه اضافه نشد.

- فرمان: `npm install --prefix /tmp/rahmani-pg17 --no-audit --no-fund --ignore-scripts --save-exact @embedded-postgres/linux-x64@17.12.0-beta.19` — exit **0**. درخواست از registry.npmjs.org مجاز بود؛ bypass شبکه انجام نشد. npm package یک wrapper prerelease (`beta.19`) است، اما executableها با `--version` دقیقاً `PostgreSQL 17.12` گزارش کردند.
- برای library links فقط script محلی بسته اجرا شد: `node /tmp/rahmani-pg17/node_modules/@embedded-postgres/linux-x64/scripts/hydrate-symlinks.js` — exit **0**. سپس `LD_LIBRARY_PATH=.../native/lib .../bin/postgres --version` و `initdb --version` هر دو 17.12 گزارش کردند؛ `ldd postgres` مورد `not found` نشان نداد.
- harness موقت `/tmp/rahmani-pg17/run-suites.sh` با exit **0** یک cluster و دیتابیس‌های تازهٔ مصنوعی ایجاد کرد. PostgreSQL با `listen_addresses=''` فقط Unix socket داشت؛ API و runner در `unshare -Urn` و با proxy env پاک‌شده اجرا شدند و از socket محلی به PG متصل شدند. خود server process بیرون network namespace بود، ولی TCP listener نداشت. API و suiteها هر بار DB تازه داشتند.
- هویت server از `SELECT version()` : `PostgreSQL 17.12 on x86_64-pc-linux-gnu, compiled by gcc (Ubuntu 7.5.0-3ubuntu1~18.04) 7.5.0, 64-bit`.
- migrations و API health: **PASS** در هر دو DB تازه. `payments.mjs`: **PASS** با خروجی `Payment checks OK: amount, duplicate checkout, failed verification, repeat callbacks and late payment.`؛ درگاه mock بود، provider واقعی صدا زده نشد. `cohorts.mjs`: **PASS** با خروجی `Academy publication, permissions, free enrolment race, dashboard and paid restriction OK`; درخواست‌های درگاه mock شدند.
- Backup/restore PG17: **PASS محدود** با client tools PostgreSQL **18.7** از `@equin/pg-client-linux-x64@18.7.0`؛ tool version به‌صورت صریح ثبت شد و این تست را PG17 utility معرفی نمی‌کنیم. ابزار جدیدتر روی سرور PG17.12 به‌صورت واقعی dump و restore انجام داد. جزئیات، hash و محدودیت ابزار/منشأ در افزونهٔ انتهایی ثبت شده‌اند.
- فرمان‌های دقیق، اجراشده از `/tmp/rahmani-pg17/run-restore.sh`: initdb PG17.12 cluster تازه؛ API migrations/health؛ insert مصنوعی؛ `pg_dump 18.7 -Fc`; حذف و بازسازی DB؛ `pg_restore 18.7 --exit-on-error --no-owner`; مقایسهٔ inventory. کل script exit **0**؛ migration count=35، 2 ردیف synthetic، تمام table/indexها قبل/بعد برابر. `pg_ctl -m fast stop` نیز server را متوقف کرد.
- این نتایج برای PG 17.12، suites payments/cohorts و restore با client 18.7 روی همان cluster socket-only معتبرند؛ Docker Compose و سایر suiteها روی PG17 اثبات نشده‌اند. cluster پس از اجرا متوقف شده؛ داده فقط مصنوعی و خارج repository است.

### محدودسازی egress برای API و Test Runner — **PASS در boundary namespace برای probeهای انجام‌شده؛ عدم egress جامع NOT PROVEN**

Wrapper تست در `apps/api/tests/phase0-isolated.sh` فقط برای اجرای آزمایش، داخل `unshare -Urn` loopback را بالا می‌آورد، متغیرهای `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `FTP_PROXY` (lower/upper case) را unset می‌کند و `NO_PROXY` را فقط به loopback می‌گذارد. این fail-closed تر از استفاده از متغیر proxy است؛ firewall/host policy Arena را تغییر نداده است.

- `phase0-pglite-runner.mjs` علاوه بر check loopback/no-default-route، `readlink /proc/<pid>/ns/net` را برای خودش، API فرزند و test فرزند مقایسه می‌کند؛ mismatch موجب throw/fail می‌شود. خروجی suiteها `runnerNetns=net:[4026532085]` (inode runtime همین اجرا)، `proxyEnv` شامل فقط `NO_PROXY/no_proxy=localhost,127.0.0.1,::1` بود؛ runner و API/test childها هم‌namespace بودند.
- تست یکپارچهٔ `phase0-network-guard.mjs` از همان test process در همان namespace، پس از شروع API، loopback health را با HTTP 200 گرفت. interface فقط `lo`; IPv4 route table خالی؛ IPv6 routeهای kernel فقط به `lo` تعلق داشتند؛ هیچ route/interface خارجی یا default route نبود.
- خروجی همان تست: DNS `dns.resolve4('example.com')` → `ECONNREFUSED`; TCP به TEST-NET `198.51.100.1:443` → `ENETUNREACH`; UDP datagram به `8.8.8.8:53` → `ENETUNREACH`; تلاش curl با proxy صریح `http://198.51.100.1:3128` برای fetch از example.com → curl exit **7**, `Failed to connect ... after 0 ms`. این probe proxy پیش از اتصال به proxy شکست خورد؛ مقصد TEST-NET بود و هیچ proxy واقعی/production استفاده نشد.
- `/etc/resolv.conf` همچنان `nameserver 8.8.8.8` است؛ درخواست DNS resolve نشد. جست‌وجوی `/etc/environment`, `/etc/profile`, `/etc/profile.d`, `/etc/apt/apt.conf*` برای proxy config هیچ match چاپ نکرد. این‌ها فقط همان فایل‌های بررسی‌شده هستند و نبود تنظیم سیستمی در کل host را اثبات نمی‌کنند.
- جست‌وجوی `apps/api/src` نقاط خروجی مستقیم شبکه را فقط در `src/payments.ts` (fetch به Zarinpal request/verify) نشان داد. API source از `child_process`/spawn استفاده نمی‌کند؛ testها subprocessهای `staff-cli` را اجرا می‌کنند که با همان namespace به ارث‌رسیده اجرا می‌شوند. `cohorts.mjs` fetch را allowlist و gateway requestها را mock می‌کند. همهٔ کد dependencyها و توان نظری هر package برای ساخت socket audit نشده است.
- فرمان تست: `npm run --silent test:phase0:isolated -- phase0-network-guard.mjs` — در اجرای نهایی **PASS, exit 0**, روی API/PGlite runner مشترک. یک اجرای اولیه از تست، IPv6 local kernel routes روی `lo` را اشتباهاً به‌عنوان route خارجی شمرد و exit 1 داد؛ predicate اصلاح شد تا routeهای IPv6 فقط وقتی loopback `lo` هستند مجاز باشند؛ اجرای نهایی بالا PASS شد.
- محدودیت: PG17 database process در harness خارج net namespace بود (Unix socket-only و بدون TCP listener)، بنابراین probeهای egress به API/Test Runner مربوط‌اند، نه process خود PostgreSQL. وابستگی‌های native، host services، side-channelهای خارج namespace و host-level egress policy به‌طور جامع گواهی نشده‌اند. نتیجهٔ دقیق: **اتصال خروجی API/Test Runner در namespace آزمایشی برای این interface/route/proxy/DNS/TCP/UDP checks برقرار نشد؛ عدم egress جامع در کل sandbox اثبات نشده است.**

### مسیرهای بالینی و تصمیم سیاست

`ClinicalGuard` deny-by-default و تست‌های unit/integration آن حفظ شده‌اند. مسیرهای UI/API دوباره جست‌وجو شدند؛ endpoint جدید یا مسیر جایگزین پیدا نشد. پاسخ رسمی مالک محصول، دکتر رحمانی، به‌عنوان تصمیم‌های محصول در `docs/clinical-access-policy-proposal-fa.md` ثبت شده است. سند همچنان برای scope فنی، تأیید نهایی مسئول بالینی، امنیت/حریم خصوصی و حقوقی **DRAFT** است؛ مسئول نهایی بالینی/امنیتی هنوز تعیین نشده. تصمیم محصول یا آماده‌شدن سند، مجوز دسترسی واقعی نیست.

### Regression پس از تغییر wrapper شبکه

کد محصول و `ClinicalGuard` در این نوبت تغییر نکرد؛ تست‌های regression درخواست‌شده مجدداً اجرا شدند، چون test wrapper و guard شبکه به‌روزرسانی شد. فرمان chain از `apps/api` با exit **0**:

- `npm run build` — PASS.
- `node tests/clinical-access-deny.mjs` — PASS.
- `npm run --silent test:phase0:isolated -- clinical-access-deny-api.mjs` — PASS (PGlite 0.6.0; list/read/create 403، update/delete 404).
- `RAHMANI_TEST_MODE=1 node tests/phase0-controls.mjs` — PASS؛ گزارش می‌کند دسترسی بالینی تا تصویب policy بسته می‌ماند.
- `node tests/cohorts-fetch-guard.mjs` — PASS؛ ۳ positive و ۸ URL و ۳ method negative، بدون درخواست شبکه.
- `LD_LIBRARY_PATH=/tmp/browserlib/lib npm run --silent test:phase0:isolated -- refund-browser.mjs` — PASS روی PGlite 0.6.0، Chromium 140.0.7339.0.
- `npm run --silent test:phase0:isolated -- payments.mjs` — PASS روی PGlite 0.6.0.
- `npm run --silent test:phase0:isolated -- cohorts.mjs` — PASS روی PGlite 0.6.0.
- `npm run --silent test:phase0:isolated -- phase0-network-guard.mjs` — PASS روی PGlite 0.6.0؛ خروجی probeها در بخش شبکه.
- PostgreSQL 17.12 migrations/health/payments/cohorts نیز جداگانه PASS شدند؛ به PGlite تعمیم داده نشده‌اند. PG16.2 شواهد و restore قبلی آن نیز حفظ شده‌اند.
- `git diff --check` — PASS.

Docker Compose همچنان **NOT RUN** است. Backup/restore مصنوعی روی PostgreSQL 17.12 با `pg_dump`/`pg_restore` client 18.7 PASS شد، اما این utilities خود PG17 نبودند. Phase 0 تا تکمیل/تأیید تخصصی policy بالینی با وجود تصمیم‌های محصول ثبت‌شده، اجرای واقعی Compose، بررسی supply-chain و تعیین تکلیف egress سطح زیرساخت **BLOCKED** می‌ماند؛ Phase 1 آغاز نشده است.

## اعتبارسنجی تکمیلی نهایی — backup PG17، Docker و provenance (2026-11-19)

### Backup/Restore synthetic روی PostgreSQL 17.12 — **PASS**

ابزار PG17 distribution موجود `pg_dump`/`pg_restore` نداشت؛ ابزار PG16 نیز استفاده نشد. در npm registry مجاز بستهٔ جداگانهٔ `@equin/pg-client-linux-x64@18.7.0` پیدا شد که binaryهای client **18.7** را شامل می‌شود. ابزارهای 18.7 روی server قدیمی‌تر PG17 اتصال و dump/restore موفق داشتند؛ نتیجه صریحاً «PG17.12 server + PG18.7 client tools» است، نه clientهای PG17.

- نصب: `npm install --prefix /tmp/rahmani-pgtools17-client --no-audit --no-fund --ignore-scripts --save-exact @equin/pg-client-linux-x64@18.7.0` — exit **0**.
- `pg_dump --version` → `pg_dump (PostgreSQL) 18.7`; `pg_restore --version` → `pg_restore (PostgreSQL) 18.7`.
- فرمان harness: `/tmp/rahmani-pg17/run-restore.sh`، exit نهایی **0**. Cluster تازهٔ PG17.12 جداگانه ساخته شد؛ API داخل network namespace و DB روی Unix socket-only بود. Migrations و health API: **PASS**.
- پس از migrationها schema/table/index مصنوعی `phase0_synth.marker` ساخته شد و دو رکورد `synthetic alpha`, `synthetic beta` وارد شد. پیش از backup، inventory شامل 35 migration ثبت‌شده، tableها و indexهای migration، و `marker_pkey`/`marker_label_idx` بود.
- `pg_dump` 18.7 با `-Fc` به `/tmp/rahmani-pg17/phase0-restore/backup.dump` اجرا شد، exit **0**؛ archive تقریباً 75 KB بود. دیتابیس با Node `pg` عمداً `DROP DATABASE` و سپس `CREATE DATABASE` شد؛ هر دو موفق.
- `pg_restore` 18.7 با `--exit-on-error --no-owner` روی server PG17.12 اجرا شد، exit **0**. Verification پیش/پس از restore مقایسه کرد: `version()`، migration count (35)، فهرست تمام tableها، فهرست تمام indexها، و دو ردیف synthetic؛ همهٔ assertions PASS و خروجی `Schema/index/migration/data comparison PASS` بود.
- فرمان نهایی `pg_ctl ... -m fast stop` موفق شد؛ سرور پس از harness متوقف بود.
- محدودیت: این backup/restore مصنوعی در یک cluster آزمایشی است؛ ابزار client آن 18.7 است و archive/restore را روی PG17.12 آزمودیم. این تست backup production، زمان‌بندی/retention، رمزنگاری، storage خارجی یا بازیابی disaster را تأیید نمی‌کند.

### بررسی Docker Engine/Compose — **NOT RUN / unavailable**

فرمان inventory: `command -v docker podman nerdctl compose docker-compose` هیچ pathی چاپ نکرد. `/var/run/docker.sock` و `/run/podman/podman.sock` وجود نداشتند؛ processهای dockerd/containerd/podman مشاهده نشدند. `docker version` و `docker compose version` هر دو `command not found`, exit **127**.

در نتیجه `compose.test.yaml` نه parse/run شد و نه DB/API/Test Runner container، healthcheck، internal service networking، port exposure، tmpfs freshness یا cleanup را آزمایش کردیم. PGlite و اجرای مستقیم PG17 جایگزین Compose نیستند. تغییرات Compose همچنان runtime-untested هستند.

### منشأ/تمامیت PostgreSQL binaryها — شواهد hash و حدود اطمینان

**Server binary package:** `@embedded-postgres/linux-x64@17.12.0-beta.19`؛ repository metadata به `https://github.com/leinelissen/embedded-postgres`, `gitHead=6678ea0446776d14ad2abddc0f11fc16badf42e4` اشاره می‌کند. npm registry metadata و package lock هر دو tarball integrity یکسان دادند: `sha512-8N6O9R9fadbb8Fnab2DUwhjVr4zKck8+Z1kTuEKiMdPvlzySv1vVNZLCttsv3ErkIkDwvHq0eWBNi9kAmfrPcw==`. GitHub API commit lookup، commit فوق را با عنوان `v17.12.0-beta.19` برگرداند (HTTP request موفق، command exit 0). `postgres --version` و `initdb --version`: 17.12.

SHA-256 فایل‌های نصب‌شده:

- `postgres`: `5d8f2da75860912c0c9300cde81357139d3d7e55f12c78a9948873a632496b26`
- `initdb`: `c81409ec72a6a046c6c37c31a080d8c8141f16ad158fbd4b4307a70bc61f0a0a`
- `pg_ctl`: `cd9ee722b601a391bb2a9a8760ac6197c832f18d8b3b8dce5ad7ee830e53934a`

**Client tools package:** `@equin/pg-client-linux-x64@18.7.0`, repository `https://github.com/equinai/pg-client-embedded`, commit `57a3d1e72334f6d86b6ad6650e0c7d2ed835c515`; GitHub API lookup succeeded. npm metadata/lock integrity: `sha512-8DVSDspeNXzRCl+fXsS9evrXe4eSoJWH4klq4NZ3LklyhANM4M3vK9rQA1jzdKf/eS0nQkzDUrPRfmjEn04rVw==`. npm registry returned SLSA provenance metadata naming GitHub Actions workflow `.github/workflows/build-and-publish.yml`, ref `refs/heads/main`, source commit above. SHA-256:

- `pg_dump` 18.7: `a82475dddacac3f8259420eb87f57ce6b35d4686cdf722cd3239f8000fc240c9`
- `pg_restore` 18.7: `76c789ab4b8f604e5a8f9f2ee5f595141fa6b10b6957a30a8d58a8fcb84be1f5`
- ابزارهای PG18.7 از بستهٔ `@equin/pg-client-linux-x64@18.7.0` با `pg_dump --version`/`pg_restore --version` تأیید شدند. Registry integrity در metadata، lockfile و `npm view` یکسان بود (`sha512-8DVSDspeNXzRCl+fXsS9evrXe4eSoJWH4klq4NZ3LklyhANM4M3vK9rQA1jzdKf/eS0nQkzDUrPRfmjEn04rVw==`). npm attestation metadata شامل SLSA provenance برای GitHub Actions workflow `equinai/pg-client-embedded/.github/workflows/build-and-publish.yml`, ref `main`, source commit `57a3d1e72334f6d86b6ad6650e0c7d2ed835c515` بود؛ خود GitHub API commit lookup exit 0 و همان SHA را برگرداند. این metadata را با verification مستقل cryptographic اشتباه نگیریم.

این شواهد نشان می‌دهند چه artifactی از کدام npm package دریافت و در این اجرا استفاده شد؛ **به‌تنهایی تأیید رسمی upstream PostgreSQL یا audit کامل زنجیرهٔ build نیستند**. PG server package prerelease و binaryهای آن فاقد provenance attestation در registry metadata بررسی‌شده بودند؛ npm registry integrity/signature metadata موجود بود و npm install integrity را پذیرفت، اما فرمان‌های `npm --prefix /tmp/rahmani-pgtools17-client audit signatures` و `npm --prefix /tmp/rahmani-pg17 audit signatures` در sandbox به timeout 60s رسیدند؛ نتیجه/exit code ابزار به دست نیامد و signature audit را PASS نمی‌دانیم. Hashهای SHA-256 بالا hash محلی‌اند، نه hash upstream مستقلی که با آن‌ها مقایسه شده باشد. بنابراین دستکاری/منشأ binaryها را به‌صورت مستقل و رمزنگارانه کاملاً تأییدشده اعلام نمی‌کنیم.

### Egress: namespace در برابر host/sandbox

Namespace محدودسازی API/Test Runner که در بخش قبل ثبت شده حفظ است. اما host-side inspection تکمیلی نشان داد:

- `sudo -n unshare -n true` — exit **0**؛ `unshare -n true` بدون sudo — `Operation not permitted`, exit **1**. بنابراین می‌توان namespace آزمایشی جدا ساخت؛ این به‌تنهایی host firewall یا egress کلی را certify نمی‌کند.
- `sudo -n nft list ruleset` — exit **0**, ruleset خالی. `sudo -n iptables -S` — exit **0**, policyها `INPUT ACCEPT`, `FORWARD ACCEPT`, `OUTPUT ACCEPT`.
- `sudo -n ip route show` — exit **0**, default route از `169.254.0.22` روی `eth0`; `sudo -n ip -brief addr` شامل `eth0` با `169.254.0.21/30` بود. جست‌وجوی `/etc/environment`, `/etc/profile*`, `/etc/apt/apt.conf*` برای proxy بدون match بود.
- `unshare -Urn ... /usr/sbin/nft add table inet phase0` در test namespace با `Operation not supported`, exit **1** شکست خورد؛ user namespace Arena اجازهٔ افزودن nftables rule به netns را نداد. هیچ rule تغییر نکرد. namespace با interface/route محدودشده همچنان کنترل واقعی test است.
- `sudo -n unshare -n true` exit **0**، `sudo -n id -u` خروجی `0`, و sudo effective caps `000001ffffffffff` بود؛ ابزارهای host `nft` و `iptables` موجودند. این یعنی ابزار/capability برای مشاهدهٔ host firewall موجود است، اما آن را تغییر ندادیم: ممکن است کل sandbox و دسترسی‌های مجاز registry/system را مختل کند و policy upstream را هم تعیین نمی‌کند. `sudo -n nft list ruleset` exit **0** با ruleset خالی؛ `sudo -n iptables -S` exit **0** و policies `INPUT ACCEPT`, `FORWARD ACCEPT`, `OUTPUT ACCEPT` بود. `sudo -n ip route show` نشان داد host network namespace default route دارد.
- بنابراین host-level local filter فعلی deny-all نیست. Restriction در این کار فقط test namespace است؛ هیچ egress blanket برای sandbox/host نسبت نمی‌دهیم. egress upstream همچنان تابع Arena/provider است و از این محیط قابل تنظیم یا تأیید نبود.
- نتیجهٔ نهایی: **تست API/Test Runner داخل namespace loopback-only با proxy env پاک‌شده اجرا می‌شود؛ host-level egress محدود/deny-all اثبات نشده و firewall سراسری تغییر داده نشده است.**

### وضعیت نهایی معیارها

- PG17.12 migration/health/payments/cohorts: **PASS**؛ backup/restore synthetic با client tools 18.7: **PASS محدود**.
- Docker Compose: **NOT RUN**, ابزار/daemon/socket موجود نیست.
- Supply chain: integrity metadata و local binary hashes ثبت شده‌اند؛ server prerelease است، npm signature audit timeout شد و hash upstream مستقل نداریم؛ تأیید کامل منشأ/دستکاری: **NOT PROVEN**.
- Namespace egress: probe suite PASS؛ host deny-all: **NOT PROVEN**.
- سیاست بالینی: `docs/clinical-access-policy-proposal-fa.md` دارای بخش مستقل «تصمیم‌های موردنیاز برای تأیید» است؛ همهٔ موارد هنوز draft/pending هستند و `ClinicalGuard` بسته می‌ماند.
- تصمیم‌های محصول دکتر رحمانی ثبت شده‌اند، اما approval نهایی مسئول بالینی/امنیت/حریم خصوصی/حقوقی (از جمله تعیین مسئول رسمی) و بررسی سازگاری retention/delete همچنان pending است. Phase 0 همچنین به‌علت Compose runtime، محدودیت اثبات host egress/supply-chain **BLOCKED** است. Phase 1 آغاز نشده است.

## Docker Runtime Acceptance Requirements

فایل `compose.test.yaml` در این Arena اجرا نشده است. این شواهد فقط از Docker Engine/Compose واقعی به‌دست می‌آیند و با PGlite یا اجرای مستقیم PostgreSQL جایگزین نمی‌شوند:

1. اعتبارسنجی Compose (`docker compose ... config --quiet`)، build/pull imageها و ثبت نسخه/ID و provenance.
2. اجرای DB/API/Test Runner و ثبت healthcheck، logs، exit code و dependency readiness.
3. اثبات شبکهٔ داخلی، attachmentهای دقیق، namespace مشترک API/Test Runner طبق Compose، ارتباط داخلی لازم و نبود هر host-published port.
4. inspect واقعی `tmpfs`, mounts، credentials/env پالایش‌شده، endpointهای خالی، image/config و health policy.
5. دیتابیس تازه پیش از migration، صحت migrations، suiteهای allowlisted علیه همان Compose run و پاک‌سازی/تازگی مجدد.
6. egress probe از container Test Runner همراه با `internal=true`, interface/routes و inspect شبکه؛ timeout/`ECONNREFUSED` به‌تنهایی PASS نیست.
7. `docker compose down --volumes --remove-orphans`, سپس بررسی container/volume/networkهای باقی‌مانده و اطمینان از حذف دادهٔ موقت.

Docker CLI/Engine/socket در Arena موجود نیستند (جزئیات و exit codeها در بخش اجرای Docker بالا). هیچ daemon یا سرویس privileged نصب/فعال یا تغییر داده نشد. وضعیت Compose **NOT RUN** باقی می‌ماند.

## ثبت تاریخی پاسخ اولیه مالک محصول — SUPERSEDED در موارد مشخص (بدون فعال‌سازی)

بر اساس پاسخ رسمی دریافت‌شده از مالک محصول، دکتر رحمانی، تصمیم‌های محصول زیر ثبت شدند؛ تاریخ/شناسهٔ مصوبه‌ای فراتر از پیام ارائه نشده است:

- متخصص فقط پروندهٔ مراجع اختصاص‌یافته به خودش؛ مدیر مجموعه امکان دسترسی؛ با تغییر متخصص دسترسی قبلی فوراً revoke؛ مدیر کلینیک تعیین‌شده می‌تواند در وضعیت اضطراری دسترسی داشته باشد.
- retention تقریبی ۲ تا ۳ سال، سپس باقی‌ماندن خلاصهٔ مختصر؛ سیاست فعلی درخواست حذف مراجع را پیش‌بینی نکرده؛ مدیر کلینیک مسئول فرایند حذف و تأیید آن با اطلاع مدیر اصلی.
- تأیید مدارک/صلاحیت متخصص بر عهدهٔ دکتر رحمانی؛ متخصص تأییدنشده نباید در فهرست مراجعان نمایش داده شود.
- پرداخت آنلاین نیازمندی نسخهٔ اولیه است؛ refund لغو جلسه نیازمند مدیر بالاتر و تأیید نهایی دکتر رحمانی است. این نیاز محصولی، gateway/پرداخت واقعی را در Phase 0 فعال نمی‌کند و تغییر workflow مالی انجام نشده است.
- سامانه آموزش می‌تواند بعد از نسخهٔ اولیه توسعه یابد؛ محتوای آموزشی به تأیید مدیر آموزش نیاز دارد.
- تأیید محصول بر عهدهٔ دکتر رحمانی است. مسئول نهایی بالینی/امنیت اطلاعات هنوز تعیین نشده؛ دو گزینهٔ مطرح‌شده مدیر تخصصی بالینی یا دکتر رحمانی‌اند و انتخابی ثبت نشده است.

### OPEN / نیازمند تعیین و تأیید تخصصی

1. مبدأ محاسبهٔ دورهٔ ۲ تا ۳ سال retention.
2. اجزای خلاصه‌ای که باقی می‌ماند.
3. نقش‌های مجاز برای مشاهدهٔ خلاصه.
4. نیاز به ثبت دلیل/ممیزی/اطلاع برای دسترسی اضطراری مدیر کلینیک.
5. مسئول رسمی تأیید امنیت و حریم خصوصی.
6. سازگاری قانونی/حریم خصوصی سیاست فعلیِ عدم پیش‌بینی درخواست حذف توسط مراجع.

به‌علاوه source-of-truth/lifecycle assignment، پروندهٔ مشترک، دامنهٔ دقیق manager access و مجوزهای مستقل list/read/create/update برای طراحی فنی هنوز کافی مشخص نشده‌اند. تا تکمیل این موارد و تأیید مسئول بالینی/امنیت/حریم خصوصی، `ClinicalGuard` unconditional deny-by-default می‌ماند. این بخش تصمیم محصول را ثبت می‌کند، نه تأیید قانونی/حریم خصوصی یا مجوز دسترسی واقعی.

## یادداشت تکمیلی تثبیت PRD — ۲۰۲۶-۱۱-۱۹

`docs/prd-final-fa.md` و اسناد مرتبط، baseline جامع نیازمندی‌های محصول بر اساس دستور جدید مالک محصول هستند. مواردی که در ثبت قبلی OPEN بودند و اکنون پاسخ صریح دارند (مانند مبدأ retention از آخرین جلسه، نقش‌های مجاز summary، emergency فقط برای Dr Rahmani و سوپروایزر ارشد، عدم ابزار self-service پرونده، حسابرسی غیرقابل‌حذف، تماس صوتی/تصویری و قواعد لغو) از فهرست ابهام محصول خارج شده‌اند؛ محتوای خود summary OPEN است و تأیید مستند «وضعیت اختلال و روند درمان» یافت نشده است. سابقه متعارض پاک نشده و در `docs/product-open-issues-fa.md` ثبت است. این به‌روزرسانی فقط اسنادی است؛ Phase 0 همچنان BLOCKED، Compose NOT RUN، egress host اثبات‌نشده و supply-chain PG17 ناقص است؛ هیچ تأیید حقوقی/امنیتی/بالینی را ایجاد نمی‌کند.

## یادداشت نهایی تاریخچه تصمیم‌های مالک محصول — ۲۰۲۶-۱۱-۱۹

مرجع CURRENT/SUPERSEDED اکنون `docs/product-decision-history-fa.md` است؛ PRD جاری در `docs/prd-final-fa.md` و فهرست موارد واقعاً باز در `docs/product-open-issues-fa.md` قرار دارد. تصمیم تاریخی «دسترسی اضطراری مدیر کلینیک» SUPERSEDED است؛ اضطرار در سیاست جاری فقط برای دکتر رحمانی و سوپروایزر ارشد، با علت و گزارش اقدامات است. دسترسی عام مدیر مجموعه نیز با مدیر اصلی طبق سطح دسترسی مصوب جایگزین شده؛ دامنه پرونده کامل مدیر اصلی OPEN است. مبدأ retention نامعین SUPERSEDED و «۲–۳ سال از آخرین جلسه» جاری است. اصل خلاصه و ACL آن تصمیم جاری‌اند، اما محتوای خلاصه (از جمله «وضعیت اختلال و روند درمان») در منبع مستند مالک محصول تأیید نشده و OPEN است. مسئولیت تاریخی حذف مدیر کلینیک با اطلاع مدیر اصلی حفظ شده، ولی اجرا و اعتبار حقوقی نیازمند تأیید است. سیاست عدم پیش‌بینی درخواست حذف مراجع، قاعده محصولی جاری است نه نفی حق قانونی. سیاست جاری حسابرسی غیرقابل‌حذف است.

این ثبت فقط تاریخچه/نیازمندی است؛ هیچ دسترسی، حذف، نگهداری خودکار، پرداخت یا refund واقعی فعال نشده است. بازبینی read-only `apps/api/src/clinical.ts` تأیید می‌کند `ClinicalGuard` unconditional 403 می‌دهد؛ این صرفاً وضعیت deny فعلی را ثابت می‌کند. همان فایل FK لاگ دسترسی را با `ON DELETE CASCADE` تعریف کرده که باید پیش از فعال‌سازی از نظر ناسازگاری با audit غیرقابل‌حذف بررسی شود؛ کد/schema در این ممیزی تغییر نکرد. تأیید حقوقی retention/deletion، تأیید security/privacy و clinical، و تعیین مسئول رسمی تأیید امنیت/حریم خصوصی باقی است. Phase 0 همچنان **BLOCKED** است؛ Compose **NOT RUN**، egress سطح میزبان/ارائه‌دهنده اثبات‌نشده و supply-chain PG17 ناقص است.

## ارجاع گزارش نهایی آمادگی Phase 0 — ۲۰۲۶-۱۱-۱۹

جمع‌بندی تجمیعی blockers، جدول شروط و حداقل gate به `docs/phase0-final-readiness-report-fa.md` منتقل/ارجاع شده است؛ آن گزارش شواهد را version/scope-specific نگه می‌دارد و Phase 0 را BLOCKED ثبت می‌کند.

## ارجاع ممیزی معماری Audit — ۲۰۲۶-۱۱-۱۹

ممیزی ایستای `docs/audit-architecture-review-fa.md` جداول history/event، FKها، مسیرهای cascade و مسیرهای API را ثبت می‌کند. یافتهٔ قطعی: `clinical.access_log.record_id ON DELETE CASCADE` می‌تواند گزارش دسترسی را با حذف رکورد بالینی حذف کند؛ `contact_status_events` نیز با حذف contact parent cascade می‌شود. پوشش emergency/assignment/admin audit در source مرورشده اثبات نشد. Guard بالینی unconditional 403 باقی است. این review صرفاً read-only است؛ هیچ runtime test یا تغییر اجرایی انجام نشد. Phase 0 **BLOCKED**.
