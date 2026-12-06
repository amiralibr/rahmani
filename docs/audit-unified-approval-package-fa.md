<div dir="rtl" align="right">

# بستهٔ واحد بررسی و تصویب معماری Audit

**وضعیت معماری: `PROPOSED — NOT APPROVED`**

این سند برای بررسی مستقل پنج حوزهٔ امنیت، DBA/Platform، Privacy/Legal، Clinical و Product تهیه شده است. این بسته تصمیم انسانی را جایگزین نمی‌کند و به‌تنهایی مجوز پیاده‌سازی، تغییر زیرساخت، migration، استفاده از دادهٔ واقعی یا فعال‌سازی دسترسی بالینی نیست. همهٔ فرم‌های تأیید خالی‌اند؛ هیچ تأیید، امضا، نام یا تاریخی از طرف مسئولان ثبت نشده است.

**وضعیت جاری:** `ClinicalGuard` باید deny-by-default بماند؛ Phase 0 **BLOCKED** است و Phase 1 آغاز نشده است. Fail-closed در این سند صرفاً سیاست پیشنهادی است، نه سیاست مصوب یا رفتار اجرایی تأییدشده.

## دامنه و اسناد مبنا

این بسته بر بازبینی ایستای اسناد و شواهد موجود در مخزن متکی است؛ schema زنده، مجوزهای DB مستقر، WORM/KMS واقعی، runtime و backup/restore عملیاتی در این بازبینی آزموده نشده‌اند. وجود سند به‌تنهایی نه کفایت محتوایی است و نه تأیید.

اسناد محوری برای بررسی:

- `docs/audit-final-architecture-proposal-fa.md` — طرح پیشنهادی معماری و گزینه‌ها.
- `docs/audit-architecture-review-fa.md` — یافته‌های read-only دربارهٔ جدول‌ها، cascadeها، routeها و پوشش رویدادها.
- `docs/audit-approval-package-fa.md` — ماتریس تصمیم‌ها و معیارهای AUD-AC-01..12.
- `docs/phase0-final-readiness-report-fa.md` — blockers و وضعیت Gate.
- اسناد تخصصی/زمینه‌ای در بخش‌های مرتبط همین سند و پیوست‌های ذکرشده در هر بخش.

---

## بخش اول — معرفی معماری پیشنهادی

### 1. هدف Audit Store مستقل

هدف، ایجاد مرجع ثبت رویدادهای حسابرسی مستقل از دیتابیس عملیاتی است تا چرخهٔ عمر رکورد business، حذف آبشاری، تغییرات عادی برنامه یا یک failure domain واحد به‌تنهایی نتواند تاریخچه را پاک یا بی‌اثر کند. Audit Store باید حداقل event لازم برای پاسخ‌گویی به «چه actor یا سرویسی، چه عملی روی کدام منبع، چه زمانی و با چه نتیجه‌ای انجام داد؟» را نگه دارد؛ نه کپی پرونده یا payload کامل درخواست را.

### 2. طرح پیشنهادی

1. **Append-only ingestion:** سرویس ثبت رویداد، eventهای schema-valid را می‌پذیرد و receipt پایدار می‌دهد. رویداد قدیمی با UPDATE بازنویسی نمی‌شود؛ اصلاح/ابطال معنایی با event جبرانی و ارجاع به رویداد پیشین بیان می‌شود.
2. **Audit Store جدا:** محل ثبت معتبر از دیتابیس عملیاتی و دسترسی‌های روزمرهٔ آن جدا باشد. Eventها به رکوردهای business با FK/cascade متصل نشوند.
3. **Hash Chain:** رویدادهای canonicalized در scope/partition تعریف‌شده به hash قبلی متصل شوند؛ verifier مستقل gap، حذف، reorder، duplicate و mismatch را کشف کند. الگوریتم، قالب canonicalization و partitioning هنوز انتخاب و تصویب نشده‌اند.
4. **WORM:** checkpoint/root امضاشده به storage خارج از trust boundary با object-lock/WORM نوشته شود تا حفظ نسخه در بازهٔ retention دشوارتر از حذف محلی باشد. WORM به‌تنهایی کامل‌بودن eventها را ثابت نمی‌کند و ممکن است با حذف قانونی تعارض داشته باشد.
5. **تفکیک Writer / Reader / Admin:** Writer فقط append محدود و دریافت receipt؛ Reader/Auditor فقط read در scope مجاز؛ application دسترسی مستقیم owner نداشته باشد؛ DB/schema owner، migration، key custodian، backup/recovery و WORM admin هویت‌های جدا و کنترل‌شده داشته باشند. هیچ role عادی نباید UPDATE/DELETE/TRUNCATE/DDL یا تغییر retention انجام دهد.
6. **مدیریت کلید:** کلیدهای signing، encryption و pseudonymous reference از هم جدا باشند؛ signing key خارج DB و container برنامه، با custody محدود و rotation/revocation/recovery مستند. KMS/HSM، الگوریتم، quorum، cadence و provider هنوز تعیین نشده‌اند.
7. **Backup و Recovery:** Audit Store و anchorها در failure domain مناسب و با credential جدا پشتیبان‌گیری شوند. پس از restore، range/sequence، chain head، signature و WORM receipt مستقل verify شوند. هدف‌های RPO/RTO، دورهٔ نگهداری و تمرین DR هنوز تأیید نشده‌اند.
8. **سیاست پیشنهادی Fail-closed:** اگر برای عملیات حساس receipt پایدار Audit دریافت نشود، داده افشا نشود و mutation حساس موفق اعلام نگردد؛ خطا alert شود و recovery/replay محدود و idempotent باشد. این صرفاً پیشنهاد است؛ عملیات مشمول، استثناها، queue/buffer و موازنهٔ ایمنی/دسترس‌پذیری نیازمند تصویب امنیت، DBA/Platform و Clinical است.

### 3. محدودیت‌ها و ریسک‌های شناخته‌شده

- در سورس بررسی‌شده، `clinical.access_log.record_id` با `ON DELETE CASCADE` به پرونده متصل است؛ حذف parent می‌تواند log مرتبط را حذف کند. `contact_status_events` و بخشی از زنجیرهٔ refund نیز cascade دارند؛ برخی migrationهای `down()` جداول event-like را DROP می‌کنند.
- مسیرهای مشاهده‌شده، emergency access، assignment/revoke، تغییر نقش/مجوز و برخی عملیات مدیریتی را به‌طور کامل audit نمی‌کنند. `ClinicalGuard` در وضعیت جاری unconditional deny است.
- API فاقد endpoint مستقیم حذف یک log بودن، در برابر DB owner، cascade، migration، restore یا compromise تضمین immutability نیست.
- Hash Chain تشخیص دستکاری را تا حدود anchor فراهم می‌کند، اما به‌تنهایی جلوی حذف را نمی‌گیرد؛ آخرین بازهٔ anchor نشده، compromise کلید و دسترسی به هر دو trust domain ریسک باقی می‌مانند.
- WORM، pseudonymous ID و hash ممکن است همچنان اطلاعات شخصی باشند؛ immutability نباید برای دورزدن حذف قانونی استفاده شود.
- Audit Store مستقل هزینه، پیچیدگی، latency، availability و ناسازگاری dual-write می‌افزاید. Fail-closed می‌تواند عملیات حیاتی را متوقف کند؛ fail-open ممکن است ممیزی را ناقص بگذارد.
- هیچ provider، jurisdiction، retention period، SLA، RPO/RTO یا هزینهٔ زیرساختی در این proposal تصویب نشده است.

### 4. پرسش‌های تصمیم مشترک

- آیا معماری پیشنهادی پذیرفته می‌شود یا گزینهٔ دیگری انتخاب می‌شود؟ Trust boundary و residual risk چیست؟
- کدام eventها اجباری‌اند، چه metadata حداقلی مجاز است و کدام داده‌ها مطلقاً نباید ثبت شوند؟
- failure چه عملیاتی را متوقف می‌کند، آیا buffer/outbox مجاز است و recovery چگونه بدون duplicate/gap انجام می‌شود؟
- retention، حذف، legal hold، backup/WORM و mapping هویت چگونه با الزامات قانونی سازگار می‌شوند؟
- چه evidence، آزمون، معیار و مالکی برای پذیرش هر شرط لازم است؟ هیچ معیار صرفاً با متن این proposal PASS نمی‌شود.

---

## بخش دوم — بررسی امنیت اطلاعات (Security)

**اسناد مرتبط:** `docs/audit-review-security-fa.md`, `docs/audit-architecture-review-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-approval-package-fa.md`, `docs/security-fa.md`, `docs/api-fa.md`, و در صورت نیاز `Dockerfile` و `compose.yaml`.

`security-fa.md` و `api-fa.md` توصیف‌هایی از access logging/clinical دارند که برای اثبات طراحی نهایی کافی نیستند و باید با Guard deny-by-default و یافته‌های ممیزی تطبیق شوند. Schema و grants مستقر بررسی نشده‌اند.

### پرسش‌های تخصصی

1. در threat model، مهاجم application، writer credential، DB owner، migration operator، WORM/cloud admin و key custodian چگونه مدل می‌شوند؟ trust boundaryها کجا هستند؟
2. آیا append-only grant، جداسازی DB roles و کنترل DDL واقعاً UPDATE/DELETE/TRUNCATE غیرمجاز را رد و تلاش را alert می‌کنند؟ در برابر owner/superuser چه محدودیتی باقی می‌ماند؟
3. آیا طراحی Hash Chain canonicalization، ordering، partition و checkpoint را درست تعریف می‌کند؟ حذف/reorder/gap تا کدام anchor قابل کشف است؟
4. آیا WORM/object-lock خارج trust boundary است؟ چه کسی می‌تواند retention lock عوض کند یا anchor پاک کند؟ آیا تغییرات کنترل‌پلین خودشان ثبت می‌شوند؟
5. آیا Writer، Reader، application، Admin، migration، key custody و backup identities به اندازهٔ کافی جدا هستند؟ دسترسی به خود Audit و export نیز audit می‌شود؟
6. KMS/HSM، الگوریتم‌ها، key rotation، revocation، quorum، recovery و verify امضاهای تاریخی چگونه کنترل می‌شوند؟
7. چه eventها و outcomeهای denied/failed باید ثبت شوند؟ چه metadata مانند IP/device fingerprints غیرضروری یا پرریسک است؟
8. آیا Fail-closed پیشنهادی برای عملیات حساس از نظر threat model مناسب است؟ چه خطر availability، local buffer، retry، alert و incident response باقی می‌ماند؟
9. چه tamper simulation، privilege test، key recovery و independent verification evidence پیش از تصویب لازم است؟

**موارد باز:** threat boundary، الگوریتم/provider، anchor cadence، alert SLA، risk acceptance و آزمون‌های runtime تصویب نشده‌اند. هیچ تستی در تهیهٔ این بسته اجرا نشده است.

---

## بخش سوم — بررسی زیرساخت و پایگاه داده (DBA / Platform)

**اسناد مرتبط:** `docs/audit-review-dba-fa.md`, `docs/audit-architecture-review-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-approval-package-fa.md`, `docs/vps-backup-fa.md`, `compose.yaml`, `Dockerfile`, `docs/phase0-final-readiness-report-fa.md`.

`compose.yaml` توصیف سرویس web و PostgreSQL عملیاتی است؛ Audit Store مستقل/WORM در آن تعریف نشده و اجرای Compose در این بررسی انجام نشده است. راهنمای VPS backup، Audit Store و DR اختصاصی آن را اثبات نمی‌کند.

### پرسش‌های تخصصی

1. چگونه Audit Store از دیتابیس، credential و failure domain عملیاتی جدا شود؟ چه topology، replication و network boundary لازم است؟
2. چه هویتی مالک schema است و چه هویتی runtime writer، reader، migration، backup/recovery و operator؟ چگونه separation of duties اجرا و بازبینی می‌شود؟
3. چگونه UPDATE/DELETE/TRUNCATE/DDL/drop و تغییر retention غیرمجاز رد و پایش شوند؟ چه کنترل‌هایی در برابر DBA/owner قدرتمند باقی می‌مانند؟
4. آیا FK/cascade به business row حذف می‌شود؟ legacy eventها، migrationهای destructive و rollback چگونه مدیریت می‌شوند تا audit حذف نشود؟
5. Backup چگونه رمزگذاری، جدا، نگهداری و verify می‌شود؟ Restore چگونه chain head، ranges، gaps، anchors و duplicateها را می‌سنجد؟
6. برای ingest و read چه RPO/RTO لازم است؟ چه SLA، lag، ترتیب و idempotency قابل قبول‌اند؟ اعداد باید مالک‌دار و مصوب شوند.
7. در outage، queue/outbox محلی مجاز است؟ چه quota، encryption، retention، replay و reconciliation لازم است؟
8. چه migration/recovery path و change approval مانع پاک‌شدن تاریخچه می‌شود؟ آیا recovery دو نفره و دارای audit مستقل است؟
9. حجم event، مدت retention و concurrency چه ظرفیت، storage، monitoring، on-call و هزینه‌ای می‌طلبد؟ چه اعداد/فرض‌هایی برای cost estimate کم است؟
10. چه DR drill و محیط synthetic لازم است؟ این بسته مجوز نصب سرویس یا اجرای runtime نمی‌دهد.

**موارد باز:** Audit Store مستقل، فناوری/provider، ظرفیت و هزینه، RPO/RTO، مجوزهای واقعی DB، backup/restore Audit و migration plan تأیید نشده‌اند. در بررسی ایستا هیچ schema زنده یا role مستقر inspect نشده است.

### نتیجهٔ اعلام‌شدهٔ DBA / Platform

- **نتیجه:** `APPROVED WITH CONDITIONS`
- **دامنه:** پذیرش مشروط معماری صرفاً برای ادامهٔ طراحی؛ این نتیجه **مجوز پیاده‌سازی نیست** و به‌معنای اثبات Runtime/زیرساخت نیست.
- **وضعیت پیگیری:** همهٔ موارد DBA-01 تا DBA-09 در آغاز `OPEN / NOT VERIFIED` هستند؛ موردی بدون شواهد معتبر بسته‌شده تلقی نمی‌شود.
- **مشخصات reviewer:** نام، سمت، تاریخ و امضای مسئول DBA/Platform در اطلاعات ارائه‌شده ذکر نشده‌اند و در این سند ساخته نمی‌شوند.

### ریسک‌ها و شروط DBA / Platform

| شناسه | شرط و ریسک | مسئول اصلی | وضعیت آغازین | مدرک لازم برای بستن |
|---|---|---|---|---|
| DBA-01 | **جداسازی واقعی Failure Domain از دیتابیس عملیاتی:** طرح باید خرابی مشترک، دسترسی مدیریتی، شبکه، storage، backup و control plane را بررسی کند؛ صرف نام‌گذاری DB جدا استقلال واقعی را اثبات نمی‌کند. | DBA/Platform؛ بازبینی Security | `OPEN / NOT VERIFIED` | معماری نسخه‌دار، نقشهٔ failure/control domains و شواهد بازبینی محیط هدف |
| DBA-02 | **تفکیک مالکیت، Credentialها و مجوزهای حساب‌ها:** مالک schema، runtime writer، read-only reader، migration، backup/recovery و operator identities جدا و least-privilege باشند؛ lifecycle credential و rotation مستند شود. | DBA/Platform؛ Security برای کنترل دسترسی | `OPEN / NOT VERIFIED` | ماتریس account/privilege مصوب، پیکربندی/بازبینی واقعی identities و شواهد دورهٔ rotation |
| DBA-03 | **جلوگیری از دست‌کاری توسط DB Owner و Superuser:** حدود تضمین در برابر owner/superuser روشن شود؛ کنترل‌های جبرانی مثل external anchor/WORM، separation of duties، alert و evidence trail ارزیابی شوند. ادعای جلوگیری مطلق بدون trust boundary پذیرفته نیست. | DBA/Platform و Security مشترک | `OPEN / NOT VERIFIED` | threat analysis و کنترل‌های مستقل آزموده‌شده؛ سناریوی privileged tampering و ثبت residual risk |
| DBA-04 | **طراحی مستقل Backup، Restore و Disaster Recovery:** backup و recovery مخصوص Audit Store/anchorها، encryption، جداسازی credential و failure domain، ترتیب replay و verification مستقل طراحی شود. موفقیت backup/restore یا WORM در گزارش موجود اثبات نشده است. | DBA/Platform | `OPEN / NOT VERIFIED` | runbook و گزارش تمرین restore/DR در محیط مجاز، با reconciliation و verification زنجیره/anchor |
| DBA-05 | **تدوین پروتکل Hash Verification و بازیابی زنجیره:** canonicalization، chain head، range/sequence، checkpoint، public key، تشخیص gap/duplicate/reorder، recovery و رفتار هنگام mismatch تعریف شود. | DBA/Platform با Security | `OPEN / NOT VERIFIED` | پروتکل نسخه‌دار، verifier مستقل و گزارش آزمون synthetic tamper/restore |
| DBA-06 | **تعیین و تصویب RPO، RTO و SLA:** مقادیر باید به تفکیک ingest/read/restore، latency/lag و outage semantics با owner تصمیم‌گیر تصویب شوند. هر عدد RPO/RTO موجود صرفاً پیشنهاد اولیه است، نه هدف مصوب یا اندازه‌گیری‌شده. | DBA/Platform؛ Product و Security برای اهداف سرویس | `OPEN / NOT VERIFIED` | اهداف عددی مصوب و صورت‌جلسه/تصمیم مالک، سپس گزارش آزمون قابل سنجش در محیط هدف |
| DBA-07 | **تدوین Migration و Schema Versioning Policy:** نسخه‌بندی event/schema، compatibility، rollout، forward recovery، legacy import/provenance و ممنوعیت rollback/drop مخرب برای تاریخچه تعریف شود. | DBA/Platform؛ Security برای change control | `OPEN / NOT VERIFIED` | policy نسخه‌دار، migration plan و rehearsal/inspection در محیط غیرتولیدی مجاز |
| DBA-08 | **تعیین Failure Policy هنگام قطعی Audit Store:** رفتار fail-closed/open، operation scope، timeout، durable receipt، buffer/outbox، replay، idempotency، reconciliation و recovery تعیین شود. Fail-closed فعلاً پیشنهاد است، نه policy مصوب یا اجرایی. | DBA/Platform با Security و Clinical؛ Product در availability | `OPEN / NOT VERIFIED` | تصمیم مشترک نسخه‌دار، تحلیل ایمنی/دسترس‌پذیری و fault-injection evidence؛ هیچ اجرا در این کار انجام نشده |
| DBA-09 | **تعیین ظرفیت و هزینهٔ عملیاتی:** throughput، حجم/رشد داده، retention، storage/replication/WORM، هزینهٔ provider، monitoring، on-call و recovery workload برآورد و پذیرفته شود. | DBA/Platform؛ Product/مالک بودجه | `OPEN / NOT VERIFIED` | فرضیات load و cost model نسخه‌دار، گزینه‌های مقایسه‌شده و پذیرش مالک بودجه/خدمت |

### موارد قابل پیگیری برگرفته از پرسش‌ها و ریسک‌های گزارش DBA

در نسخهٔ DBA موجود در مخزن، «بخش ۴» عنوان «ریسک‌ها و موارد باز» دارد و شش bullet ریسک ثبت کرده است؛ ۱۲ شرط شماره‌دار جداگانه در آن بخش وجود ندارد. برای جلوگیری از نسبت‌دادن نادرست، موارد زیر به‌عنوان **۱۲ کار پیگیری نرمال‌شده از پرسش‌های تخصصی بخش ۳ و ریسک‌های بخش ۴ همان گزارش** ثبت می‌شوند، نه نقل‌قول از ۱۲ شرط شماره‌دار موجود در گزارش. هر مورد به ریسک‌های DBA-01..09 پیوند دارد و در وضعیت `OPEN / NOT VERIFIED` است.

| شناسه پیگیری | کار/شرط قابل پیگیری | ریسک‌های مرتبط | مسئول اصلی | وضعیت |
|---|---|---|---|---|
| DBA-FU-01 | تعیین topology، جداسازی Audit Store، ingestion و WORM در failure/credential/network domain مستقل؛ انتخاب PostgreSQL Instance مستقل صرفاً گزینهٔ پیشنهادی است و تصمیم اجرایی مصوب نیست. | DBA-01, DBA-09 | DBA/Platform | `OPEN / NOT VERIFIED` |
| DBA-FU-02 | انتخاب datastore، partition/sequence و مدل ظرفیت بر اساس workload، throughput و retention؛ technology/provider فعلاً OPEN بماند. | DBA-01, DBA-09 | DBA/Platform | `OPEN / NOT VERIFIED` |
| DBA-FU-03 | تعریف مالکیت schema و ماتریس حساب‌های owner، migration، runtime writer، read-only auditor، backup/recovery و platform admin. | DBA-02 | DBA/Platform | `OPEN / NOT VERIFIED` |
| DBA-FU-04 | اثبات منع UPDATE/DELETE/TRUNCATE/DDL/drop و تغییر retention برای نقش‌های غیرمجاز؛ ماتریس GRANT/REVOKE هنوز آزمون عملی نشده است. | DBA-02, DBA-03 | DBA/Platform؛ Security | `OPEN / NOT VERIFIED` |
| DBA-FU-05 | تصمیم دربارهٔ FKها، عدم cascade به Audit، actor/resource reference بدون وابستگی به رکورد حذف‌پذیر، و lifecycle داده‌های legacy. | DBA-03, DBA-07 | DBA/Platform؛ Security/Privacy | `OPEN / NOT VERIFIED` |
| DBA-FU-06 | طراحی transactional outbox/ingestion، ordering، retry، idempotency، duplicate/gap detection و reconciliation بین business write و Audit receipt. | DBA-05, DBA-08 | DBA/Platform | `OPEN / NOT VERIFIED` |
| DBA-FU-07 | تعیین backup encryption، offsite/replication، retention، credential separation و دامنهٔ مستقل backup برای event store و anchorها. | DBA-04, DBA-06 | DBA/Platform؛ Security/Privacy | `OPEN / NOT VERIFIED` |
| DBA-FU-08 | تعریف restore verification شامل chain head، sequence/ranges، signature/public-key reference، anchor/WORM receipt، gap/duplicate و پذیرش read-only پیش از cutover. | DBA-04, DBA-05 | DBA/Platform؛ Security | `OPEN / NOT VERIFIED` |
| DBA-FU-09 | تصویب RPO/RTO و SLA جداگانه برای ingest/read/restore؛ اعداد اولیه، اگر در draftها ذکر شده‌اند، صرفاً پیشنهاد و نیازمند تصویب مالک‌اند. | DBA-06 | DBA/Platform؛ Product | `OPEN / NOT VERIFIED` |
| DBA-FU-10 | تدوین migration/schema-versioning و change control: legacy import با provenance و count/hash، compatibility، forward-fix، safeguards برای destructive `down()` و rollback ایمن. | DBA-07, DBA-03 | DBA/Platform؛ Security | `OPEN / NOT VERIFIED` |
| DBA-FU-11 | تعیین رفتار outage: عملیات مشمول fail-closed، durable acknowledgement، buffer/outbox مجاز، quota، replay window، alert و reconciliation. | DBA-08, DBA-06 | DBA/Platform؛ Security/Clinical/Product | `OPEN / NOT VERIFIED` |
| DBA-FU-12 | تهیهٔ cost/capacity و operational readiness: رشد و retention، storage/replication/WORM fees، monitoring، on-call، recovery، provider و staffing. | DBA-09, DBA-01, DBA-04 | DBA/Platform؛ Product/مالک بودجه | `OPEN / NOT VERIFIED` |

**قیود شواهد:** PostgreSQL Instance مستقل فقط پیشنهاد topology است و هنوز تصمیم اجرایی مصوب نیست. اعداد RPO/RTO صرفاً پیشنهاد اولیه‌اند. موفقیت Backup/Restore و WORM برای Audit Store در گزارش ارائه‌شده اثبات نشده است. ماتریس GRANT/REVOKE آزمون عملی نشده است. هیچ DBA-01..09 یا DBA-FU-01..12 بدون شواهد معتبر بسته نخواهد شد.

---

## بخش چهارم — بررسی حریم خصوصی و حقوقی (Privacy / Legal)

**اسناد مرتبط:** `docs/audit-review-privacy-legal-fa.md`, `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-approval-package-fa.md`, `docs/product-open-issues-fa.md`, `docs/clinical-access-policy-proposal-fa.md`, و `docs/vps-backup-fa.md` فقط به‌عنوان زمینهٔ backup.

فایل `سایت روانشناسی دکتر رحمانی.docx` داخلی و بالقوه حساس است؛ به این بسته پیوست نشده و محتوایش بازنشر نمی‌شود. در صورت نیاز، مالک سند باید نسخهٔ redacted و مجاز را مستقیماً در کانال امن فراهم کند. هیچ ادعای حقوقی از طرف این سند ارائه نمی‌شود.

### پرسش‌های تخصصی

1. برای هر دستهٔ رویداد، چه داده‌ای واقعاً ضروری و مجاز است؟ آیا نام، تماس، IP/device، role snapshot یا resource reference قابل شناسایی است؟
2. آیا pseudonymous `subject_ref` و HMAC reference همچنان دادهٔ شخصی/قابل انتساب‌اند؟ mapping کجا، با دسترسی چه کسانی و تا چه زمان نگهداری شود؟
3. چه اطلاعاتی ممنوع باشد؟ حداقل‌سازی باید مانع ثبت clinical narrative، محتوای summary، credential، token، payment secret و بدنهٔ کامل درخواست شود؟
4. مبنا و مدت retention برای هر رویداد چیست؟ از چه لحظه‌ای آغاز می‌شود و چه استثنای قانونی/قراردادی وجود دارد؟ هیچ مدت از این proposal فرض نشود.
5. درخواست حذف/اصلاح چگونه روی Audit event، identity mapping، replica، backup، export، WORM و legal hold اثر می‌گذارد؟ آیا/چگونه crypto-shred یا anonymization معتبر است؟
6. چگونه محرمانگی اطلاعات مراجعان حفظ شود، به‌خصوص در گزارش‌گیری، export، دسترسی auditor و event مربوط به مشاهدهٔ پرونده؟
7. آیا WORM retention یا hash قابل انتساب با حق حذف، اصلاح، محدودسازی یا legal order تعارض دارد؟ چه مسیر escalation/تصمیم انسانی لازم است؟
8. چه jurisdiction/data residency، processor/subprocessor، قرارداد، disclosure و الزامات اطلاع‌رسانی/رضایت باید پیش از انتخاب provider بررسی شوند؟
9. آیا record حذف‌شده را می‌توان برای مدت مشخص در Audit حفظ کرد؟ اگر بله، کدام مبنا و حداقل داده لازم است؛ اگر خیر، چه چیزی و چگونه پاک می‌شود؟

**موارد باز:** مبنای قانونی، دسته/مدت retention، حذف در برابر WORM، jurisdiction/provider، notice/consent، legal hold و backup erasure تصویب نشده‌اند. این بسته جای مشاوره یا نظر حقوقی را نمی‌گیرد.

### نتیجهٔ اعلام‌شدهٔ بازبینی Privacy / Legal

- **تاریخ گزارش دریافتی:** ۲۵ آبان ۱۴۰۵.
- **نتیجه:** `APPROVED WITH CONDITIONS`.
- **عبارت رسمی و دامنهٔ دقیق نتیجه:** «پذیرش مفهومی مشروط؛ عدم صدور مجوز پیاده‌سازی، تغییر زیرساخت، Migration، فعال‌سازی WORM، اتصال به محیط عملیاتی یا استفاده از داده واقعی مراجعان.»
- این نتیجه نظریهٔ حقوقی نهایی نیست، تأیید حقوقی نهایی معماری نیست و هیچ مجوز اجرایی صادر نمی‌کند. نام، سمت، تاریخ بررسی/امضا و مرجع رسمی مسئول در اطلاعات ارائه‌شده درج نشده؛ جعل یا تکمیل نمی‌شود.

### Approval Gates — شروط و ارجاع‌های بین‌حوزه‌ای

**وضعیت همهٔ ردیف‌ها: `OPEN / NOT VERIFIED`.** گزارش دریافت‌شده هیچ‌یک از شروط را با مدرک قابل بررسی نمی‌بندد. شرح‌های زیر به‌عنوان معیار پیگیری در این بسته ثبت شده‌اند؛ برای SEC-01 و DBA-01 ارجاع به شرط اصلی موجود است و متن/شناسهٔ موجود آن‌ها جایگزین یا بازنویسی نمی‌شود. CLN-01 نیز ارجاع بین‌حوزه‌ای است و status آن در این جدول به‌معنای تأیید Clinical نیست.

| شناسه | عنوان و شرح شرط برای پیگیری | مدرک مورد انتظار برای بستن | مسئول پیشنهادی پیگیری | ارتباط | وضعیت |
|---|---|---|---|---|---|
| LEG-01 | **مبنای قانونی پردازش:** برای هر دسته از اطلاعات روان‌شناختی و بالینی، هدف، مبنای قانونی، ضرورت، دستهٔ داده، مسئولیت مؤسسه و محدودیت استفاده باید توسط وکیل واجد صلاحیت بررسی و به‌صورت مکتوب مستند شود؛ تا آن زمان مبنای مجاز فرض نشود. | نظر حقوقی مکتوب، نسخه‌دار و ناظر بر دسته/هدف/جریان‌های داده و حوزهٔ قضایی | Privacy/Legal؛ وکیل مؤسسه | PRV-01, PRV-02, PRV-09 | `OPEN / NOT VERIFIED` |
| LEG-02 | **مدت و الزام نگهداری:** مدت هر نوع سوابق باید جداگانه با مبنا، مبدأ شمارش، استثنای legal hold و trigger پایان مشخص و تأیید شود؛ یک مدت واحد برای همهٔ داده‌ها مفروض نیست. | Retention Matrix مصوب با استناد/نظر حقوقی، دسته‌بندی و مسئول دوره‌ای | Privacy/Legal؛ مالک سوابق | PRV-03, PRV-07, DBA-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| LEG-03 | **حقوق حذف، اصلاح و محدودسازی در برابر immutability:** سازگاری Append-only، Hash/WORM، تصحیح، erasure، restriction و legal hold باید توسط وکیل بررسی و فرایند مجاز هر حالت ثبت شود؛ نگهداری دائمی/نامحدود بدون تأیید حقوقی پذیرفته نیست. | Legal Opinion، تصمیم مکتوب دربارهٔ هر حق/استثنا، Erasure and Rectification Design و آزمون synthetic مطابق policy | Privacy/Legal؛ Security و DBA برای راه‌حل کنترلی | PRV-03, PRV-07, PRV-08, SEC-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-01 | **Inventory و طبقه‌بندی داده:** شناسایی کامل داده‌های مراجعان/کارکنان، حساسیت، منبع، هدف، محل، گیرنده و lifecycle، به تفکیک محیط و پردازش Audit. | Data Inventory نسخه‌دار، مالک‌دار، مصوب Privacy/Legal و متصل به سامانه‌ها/دسته‌ها | Privacy؛ مالکان داده | LEG-01, PRV-02, PRV-04 | `OPEN / NOT VERIFIED` |
| PRV-02 | **Data Flow و انتقال:** ترسیم جریان داده از collection تا ingestion، storage، key/mapping، reader/export، backup، vendor و deletion؛ انتقال برون‌مرزی و دسترسی از راه دور نیز مشخص شود. | Data Flow Diagram تأییدشده با boundary، محل پردازش، مقصد/دسترسی و نسخه/محیط | Privacy؛ DBA/Platform و Security | LEG-01, PRV-09, SEC-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-03 | **Retention Matrix:** تعیین جداگانهٔ نگهداری event، identity mapping، backup، replica، export، WORM و legal hold؛ شروع/پایان و اقدام پایان دوره باید روشن باشد و هیچ مدت تأییدنشده اجرا نشود. | Retention Matrix مصوب Legal/Privacy و trace به backup/WORM/copyها | Privacy/Legal؛ DBA/Platform برای copyها | LEG-02, LEG-03, DBA-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-04 | **حداقل‌سازی و Event Data Specification:** تعریف فیلدهای مجاز/ممنوع، هدف هر فیلد و کنترل فیلدهای آزاد؛ جلوگیری از ثبت نام، تماس، متن روان‌شناختی/بالینی، credential، token یا اطلاعات محرمانهٔ غیرضروری. | Audit Event Data Specification/Catalog مصوب، redaction rules و نمونه‌های synthetic بررسی‌شده | Privacy؛ Security و Product؛ Clinical برای فیلد بالینی | PRV-01, PRV-05, SEC-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-05 | **مستعارسازی و خطر بازشناسایی:** ارزیابی linkability، نگهداری mapping، دسترسی/کلید mapping، حملهٔ پیوندی و حذف یا جداسازی نگاشت؛ مستعارسازی را ناشناس‌سازی تلقی نکنید. | Pseudonymization Design، threat/linkability assessment و آزمون re-identification با دادهٔ synthetic | Privacy؛ Security و DBA/Platform | PRV-04, PRV-07, SEC-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-06 | **کنترل دسترسی به داده و گزارش:** نقش‌های مجاز برای event، mapping، search، export، decrypt و audit-of-audit تعریف شوند؛ دسترسی پیمانکار و privileged admin نیز محدود و قابل ردیابی باشد. | Access Control Matrix مصوب، role/permission evidence و بازبینی دسترسی‌های انسانی/سرویسی | Privacy؛ Security و DBA/Platform؛ Clinical برای scope بالینی | SEC-01, DBA-01, CLN-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-07 | **Erasure / Rectification و تکثیر داده:** فرایند درخواست، احراز، تصمیم، اصلاح/حذف/محدودسازی و ثبت نتیجه باید تمام primary، mapping، index، cache، replica، backup، export و WORM را پوشش دهد؛ event ثبت حذف به‌تنهایی اثبات پاک‌شدن همه نسخه‌ها نیست. | Erasure and Rectification Design، lifecycle/restore handling، evidence checklist و آزمون synthetic همهٔ کپی‌ها | Privacy/Legal؛ DBA/Platform برای backup/replica؛ Security برای audit evidence | LEG-03, PRV-03, PRV-08, DBA-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-08 | **DPIA یا ارزیابی معادل:** ارزیابی مستند ضرورت و تناسب، ریسک اشخاص، re-identification، WORM/retention، vendor/transfer، access abuse و اقدامات کاهنده تهیه و توسط ownerهای لازم بازبینی شود. | DPIA/ارزیابی معادل نسخه‌دار، ریسک‌ها و mitigations، تصمیم‌های باقیمانده و approvals | Privacy؛ Security, Clinical, DBA/Platform | PRV-01..PRV-09، SEC-01 و DBA-01 (ارجاع) | `OPEN / NOT VERIFIED` |
| PRV-09 | **محل پردازش، پیمانکار و سرویس ثالث:** محل هر copy و control plane، support/remote access، subprocessor، jurisdiction، قرارداد و cross-border transfer مشخص شود. قرار داشتن سرور اصلی در ایران به‌تنهایی نبود انتقال/دسترسی خارج از کشور را اثبات نمی‌کند. | Processor Register کامل، قراردادها/مکانیسم‌های انتقال و مستندات data residency/access از vendorها | Privacy/Legal؛ DBA/Platform برای inventory فنی | LEG-01, PRV-02, PRV-08 | `OPEN / NOT VERIFIED` |
| SEC-01 | **ارجاع به Threat Model و Trust Boundary امنیت:** شرط اصلی SEC-01 در `docs/audit-review-security-fa.md` است؛ Privacy باید در تکمیل threat model، re-identification، disclosure و trust boundary اشخاص/داده مشارکت کند. این ردیف شناسه یا متن شرط Security را جایگزین نمی‌کند. | بستن صرفاً طبق مدرک/موافقت ثبت‌شده برای SEC-01 در گزارش Security و evidence مشترک مربوط به privacy risks | مسئول امنیت؛ Privacy مشارکت‌کننده | گزارش Security: SEC-01 | `OPEN / NOT VERIFIED` |
| DBA-01 | **ارجاع به Failure Domain زیرساختی:** شرط اصلی DBA-01 در همین بسته، بخش DBA/Platform است. برای Privacy باید در Data Flow/Inventory روشن شود کجا داده و کپی‌ها پردازش/نگهداری می‌شوند و آیا جدایی failure domain، جدایی دسترسی/جغرافیا را نیز پوشش می‌دهد. این ردیف شرط DBA-01 اصلی را بازنویسی یا جایگزین نمی‌کند. | بستن صرفاً طبق مدرک/موافقت ثبت‌شده برای DBA-01 و تطبیق آن با Data Flow، محل کپی‌ها و ارزیابی انتقال داده | DBA/Platform مالک شرط اصلی؛ Privacy مشارکت‌کننده | شرط اصلی DBA-01 در بخش DBA همین سند | `OPEN / NOT VERIFIED` |
| CLN-01 | **ارجاع به محرمانگی و پردازش دادهٔ بالینی:** شرط مشترک برای تأیید Clinical دربارهٔ حداقل‌سازی event، scope دسترسی، linkage به پرونده، اضطرار و پیامد حذف/نگهداری؛ هیچ دسترسی یا processing بالینی با این ارجاع مجاز نمی‌شود. | شرط/تصمیم Clinical نسخه‌دار با نظر مسئول بالینی و تطبیق Privacy؛ ثبت evidence برای محرمانگی و scope | مسئول Clinical؛ Privacy مشارکت‌کننده | Clinical Review؛ کلید پیگیری مشترک CLN-01 | `OPEN / NOT VERIFIED` |

### ریسک‌ها و ملاحظات اصلی گزارش Privacy / Legal

1. مبنای قانونی پردازش اطلاعات روان‌شناختی و بالینی نامشخص است.
2. مدت قانونی نگهداری هر دسته از سوابق نامشخص است؛ مدت واحد/قطعی برای همهٔ داده‌ها تصویب نشده.
3. احتمال تعارض WORM و Append-only با حذف، اصلاح یا محدودسازی پردازش وجود دارد.
4. خطر ثبت اطلاعات هویتی، بالینی یا محرمانه در eventها و فیلدهای آزاد وجود دارد.
5. شناسه‌های مستعار ممکن است با داده‌های دیگر به اشخاص بازپیوند داده شوند؛ مستعارسازی مساوی ناشناس‌سازی نیست.
6. Data Inventory و Data Flow Diagram تأییدشده ارائه نشده است.
7. Audit Event Data Specification مصوب ارائه نشده است.
8. Retention Matrix و فرآیند Erasure / Rectification مصوب ارائه نشده است.
9. وضعیت حذف/بقای داده در Backup، Replica و Export و جلوگیری از احیای دادهٔ حذف‌شده نامشخص است.
10. DPIA یا ارزیابی مستند معادل ارائه نشده است.
11. محل پردازش و سطح دسترسی پیمانکاران/سرویس‌های ثالث نامشخص است؛ سرور اصلی ایران به‌تنهایی نفی انتقال/دسترسی برون‌مرزی نیست.
12. نظر حقوقی مکتوب وکیل دربارهٔ ۱۵ مورد بخش ۱۱ گزارش ارائه نشده است؛ موارد آن تا دریافت گزارش/مدرک قابل استناد، باز می‌مانند.

### محدودیت‌های حقوقی صریح

- گزارش بازبینی حاضر **نظریهٔ حقوقی رسمی نیست**.
- شمول و تفسیر قوانین/مقررات نسبت به مؤسسه باید توسط وکیل بررسی شود.
- مدت نگهداری واحد و قطعی برای همهٔ داده‌ها تأیید نشده است.
- قرار داشتن سرور اصلی در ایران، به‌تنهایی اثبات‌کنندهٔ عدم انتقال داده به خارج از کشور یا عدم دسترسی برون‌مرزی نیست.
- مستعارسازی معادل ناشناس‌سازی نیست و امکان linkability باید جدا ارزیابی شود.
- ثبت رویداد حذف، به‌تنهایی اثبات حذف واقعی از تمام نسخه‌ها، backupها، replicaها و exportها نیست.
- WORM دائمی یا نامحدود بدون تأیید حقوقی قابل پذیرش نیست.

### Deliverables موردنیاز — وضعیت اثبات

این فهرست از ۱۲ مدرک درخواستی بخش ۱۳ گزارش است. در بررسی inventory نام فایل‌های متناظر مستقل و evidence تأییدشده در مخزن دیده نشد؛ وجود مستندات زمینه‌ای مانند `docs/vps-backup-fa.md` یا policy proposal جایگزین deliverable یا approval نیست. وضعیت زیر **NOT PROVIDED / NOT VERIFIED** است؛ تهیه یا تأیید هیچ مدرکی ادعا نمی‌شود.

| # | مدرک موردنیاز | وضعیت فعلی در این بسته | حداقل مدرک برای پذیرش |
|---:|---|---|---|
| 1 | Data Inventory | `NOT PROVIDED / NOT VERIFIED` | فهرست داده/دسته، منبع، هدف، حساسیت، مالک، محل و lifecycle با approval |
| 2 | Data Flow Diagram | `NOT PROVIDED / NOT VERIFIED` | جریان، مرز، copy، مقصد، انتقال و دسترسی‌های انسانی/سرویسی تأییدشده |
| 3 | Audit Event Catalog | `NOT PROVIDED / NOT VERIFIED` | event/action/actor/outcome و field allow/deny به تفکیک دامنه و نسخه |
| 4 | Retention Matrix | `NOT PROVIDED / NOT VERIFIED` | مدت/trigger/mبنای هر دسته و تکلیف copy، backup، WORM و hold |
| 5 | Erasure and Rectification Design | `NOT PROVIDED / NOT VERIFIED` | فرایند درخواست و اثر اثبات‌پذیر بر primary/mapping/index/cache/backup/replica/export/WORM |
| 6 | Pseudonymization Design | `NOT PROVIDED / NOT VERIFIED` | تولید/نگهداری/دسترسی/چرخش/حذف mapping و ارزیابی re-identification |
| 7 | Access Control Matrix | `NOT PROVIDED / NOT VERIFIED` | نقش، منبع، عملیات، scope، privileged access، vendor access و approval |
| 8 | Processor Register | `NOT PROVIDED / NOT VERIFIED` | فهرست پردازشگر/subprocessor، محل، دسترسی، قرارداد و انتقال |
| 9 | DPIA | `NOT PROVIDED / NOT VERIFIED` | DPIA یا ارزیابی معادل با ریسک‌ها، mitigations و تصمیم ownerها |
| 10 | Legal Opinion | `NOT PROVIDED / NOT VERIFIED` | نظر مکتوب وکیل، از جمله بررسی ۱۵ مورد بخش ۱۱ گزارش |
| 11 | Backup / Restore Test Plan | `NOT PROVIDED / NOT VERIFIED` | برنامهٔ آزمون مصنوعی، کپی‌ها، erasure behavior، RPO/RTO و verification |
| 12 | Evidence of Approval | `NOT PROVIDED / NOT VERIFIED` | approvals واقعی، نسخه/دامنه، نام/سمت/تاریخ/مرجع رسمی و شروط هر حوزه |

---

## بخش پنجم — بررسی بالینی (Clinical)

**اسناد مرتبط:** `docs/audit-review-clinical-fa.md`, `docs/clinical-access-policy-proposal-fa.md`, `docs/audit-architecture-review-fa.md`, بخش‌های بالینی `docs/audit-approval-package-fa.md`, `docs/prd-final-fa.md`, `docs/product-decision-history-fa.md`.

`docs/api-fa.md`, `docs/admin-guide-fa.md` و `docs/security-fa.md` صرفاً برای تطبیق‌اند؛ برخی توصیف‌های دسترسی/ثبت باید با وضعیت جاری بررسی شوند. `ClinicalGuard` فعلی unconditional deny است؛ هیچ دسترسی مثبت یا emergency workflow با این بسته فعال نمی‌شود. در تصمیم‌های تاریخی، دسترسی مدیر کلینیک superseded است؛ emergency eligibility جاری که در policy ثبت شده فقط دکتر رحمانی و سوپروایزر ارشد است، اما اجرای آن اثبات نشده است.

### پرسش‌های تخصصی

1. چه رویدادهایی برای مشاهده، فهرست، ایجاد، اصلاح، export، archive/restore و درخواست حذف پرونده ثبت شوند؟ برای هرکدام attempt، deny و outcome لازم است؟
2. چه اطلاعات حداقلی برای ثبت مشاهده/تغییر لازم است، بی‌آنکه متن پرونده، تشخیص یا خلاصهٔ درمان در Audit تکرار شود؟
3. چگونه انتقال پرونده، ایجاد/پایان assignment، revoke قبلی و propagation به session/cache به‌طور قابل اثبات ثبت شوند؟
4. در دسترسی اضطراری، چه actorهایی واجد شرایط‌اند، چه resource scope، مدت، reason code، approver، اقدامات، پایان دسترسی و post-review لازم است؟
5. کدام محدودیت‌های دسترسی متخصصان باید enforce شوند؟ آیا فقط متخصصِ منتسب می‌تواند مشاهده کند؟ پوشش/چندمتخصصی چه استثنایی دارد و چه کسی تأیید می‌کند؟
6. کدام metadata بالینی ممنوع یا بسیار محدود باشد؟ چه کسانی می‌توانند audit را بخوانند یا export کنند؟ آیا auditor باید محتوای پرونده را نبیند؟
7. اگر Audit Store unavailable باشد، fail-closed برای read، emergency و درمان از نظر ایمنی بیمار چه پیامدهایی دارد؟ آیا استثنای اضطراری لازم است و چه کنترل‌های جایگزینی/ثبت بعدی و approval لازم دارد؟
8. چگونه خطاهای Audit به افشای داده یا توقف نامحدود خدمت منجر نشوند، بدون آن‌که عملیات حساس بی‌ثبت انجام شود؟
9. چه retention، correction و حذف بالینی/حقوقی لازم است و چه تصمیمی باید مشترکاً با Privacy/Legal گرفته شود؟

**موارد باز:** event coverage، emergency/assignment workflow، محتوای مجاز summary، full-record scope، Fail-closed safety assessment و retention بالینی تأیید نشده‌اند. Guard باید بسته بماند تا تصمیم‌ها و Gateهای جداگانه تکمیل شوند.

### نتیجهٔ رسمی بازبینی Clinical

- **نتیجه:** `APPROVED WITH CONDITIONS`.
- **دامنه:** پذیرش مشروط اصول معماری از منظر ایمنی بالینی و قابلیت پیگیری فعالیت‌های درمانی.
- **محدودیت صریح:** بدون مجوز پیاده‌سازی، فعال‌سازی دسترسی بالینی، استفاده از پروندهٔ واقعی یا فعال‌سازی دسترسی اضطراری. `ClinicalGuard` تغییر نمی‌کند و deny-by-default باقی می‌ماند.
- نام، سمت، تاریخ دقیق گزارش، امضا یا هویت مسئول Clinical در اطلاعات دریافتی ارائه نشده؛ هیچ‌یک جعل یا استنباط نمی‌شود.

### شروط Clinical — همه در وضعیت `OPEN / NOT VERIFIED`

گزارش دریافت‌شده به‌تنهایی اجرای شرط یا تأیید evidence محسوب نمی‌شود. بستن هر gate مستلزم evidence واقعی و بازبینی در محیط غیرعملیاتی با دادهٔ مصنوعی است.

| شناسه | عنوان و شرح دقیق شرط پیگیری | مدرک مورد انتظار | مسئول پیشنهادی | وضعیت |
|---|---|---|---|---|
| CLIN-01 | **پوشش کامل رویدادهای بالینی:** تعریف و پوشش attempt/result برای مشاهده و فهرست پرونده، ایجاد/اصلاح، export، archive/restore، درخواست حذف، deny/failure و تغییرات مجوز؛ event باید actor، زمان، عمل، منبع با ref کمینه، outcome و correlation لازم را پوشش دهد. | ماتریس نهایی رویدادهای بالینی متصل به route/workflow و coverage evidence synthetic؛ تطبیق با Audit Event Catalog | Clinical؛ Security و Product | `OPEN / NOT VERIFIED` |
| CLIN-02 | **ثبت چرخهٔ کامل انتقال پرونده:** ثبت آغاز/تأیید/موثرشدن انتقال، مبدأ و مقصد به شناسهٔ محدود، زمان، initiator/approver، وضعیت و نتیجهٔ انتقال؛ انتقال ناموفق/لغوشده نیز قابل تشخیص باشد. | نمودار گردش انتقال پرونده، event catalogue، سناریوهای موفق/ناموفق و traceability evidence | Clinical؛ Product و DBA/Platform | `OPEN / NOT VERIFIED` |
| CLIN-03 | **لغو فوری دسترسی متخصص قبلی:** پس از مؤثرشدن انتقال، دسترسی قبلی فوراً در Backend و API و نیز session، token و cache لغو شود؛ متخصص جدید فقط پس از ثبت موفق انتساب جدید دسترسی گیرد. | سیاست دسترسی/لغو و نتایج آزمون synthetic برای درخواست هم‌زمان، session/token/cache، stale credential و مرز زمانی انتقال | Clinical و Security؛ تیم فنی فقط در مرحلهٔ مجاز آینده | `OPEN / NOT VERIFIED` |
| CLIN-04 | **کنترل دسترسی اضطراری:** eligibility فقط برای دکتر رحمانی و سوپروایزر ارشد؛ دسترسی محدود به ضرورت بالینی، resource scope و بازهٔ زمانی؛ هویت/نقش، احراز و مجوز باید پیش از افشا کنترل شوند. | نمودار emergency workflow، policy نقش/دامنه/مدت و آزمون مثبت/منفی synthetic؛ sign-off بالینی و امنیتی | Clinical؛ Security | `OPEN / NOT VERIFIED` |
| CLIN-05 | **ثبت کامل دسترسی اضطراری:** ثبت درخواست، علت کدگذاری‌شده، آغاز/پایان، approver در صورت الزام، اقدامات و منابع مشاهده‌شده، outcome، revoke و بازبینی پس از وقوع؛ ثبت نباید narrative بالینی غیرضروری را تکثیر کند. | Emergency event specification، نمونهٔ redacted synthetic، trace از begin تا close/review و audit-of-audit | Clinical؛ Security و Privacy | `OPEN / NOT VERIFIED` |
| CLIN-06 | **حداقل‌سازی اطلاعات بالینی:** متن کامل پرونده، یادداشت جلسه، تشخیص و شرح حال به‌صورت پیش‌فرض وارد Audit Store نشوند؛ فیلد آزاد محدود/کنترل شود و شناسهٔ مستعار نیز قابل linkability تلقی شود. | allow/deny field list و data-flow review؛ آزمون redaction با payloadهای مصنوعی و تأیید Privacy/Clinical | Clinical و Privacy؛ Security برای redaction | `OPEN / NOT VERIFIED` |
| CLIN-07 | **سیاست ایمن قطعی Audit Store:** تفکیک عملیات حساس، غیرحساس و emergency طبق سیاست زیر انجام شود؛ هیچ fail-open عمومی یا دسترسی بدون حسابرسی مجاز/مصوب تلقی نشود. Queue/Outbox به‌تنهایی ثبت پایدار و مستقل نیست. | policy مصوب مشترک Clinical/Security/DBA/Product؛ تحلیل safety/availability، queue durability/security/order/idempotency/recovery proof و fault-injection synthetic | Clinical و Security؛ DBA/Platform و Product | `OPEN / NOT VERIFIED` |
| CLIN-08 | **ثبت شکست‌ها:** denied، خطای مجوز، write failure، timeout، قطعی، replay/recovery mismatch و شکست مسیرهای انتقال/emergency ثبت و alert شوند؛ event failure نباید حاوی اطلاعات حساس اضافی باشد. | فهرست failure modes، event/alert mapping و آزمون synthetic برای تولید/ارسال/بازیابی خطاها | Clinical؛ Security و DBA/Platform | `OPEN / NOT VERIFIED` |
| CLIN-09 | **آزمون ایمنی بالینی:** سناریوهای انتقال، revoke، متخصص قبلی، emergency، قطعی و recovery و تأخیر را پیش از هر تصمیم اجرا ارزیابی کنید؛ تمام آزمون‌های آتی فقط غیرعملیاتی و با دادهٔ مصنوعی باشند. | test plan و گزارش نتایج versioned، severity/mitigation، pass criteria و sign-off Clinical/Security؛ بدون پروندهٔ واقعی | Clinical؛ QA و Security | `OPEN / NOT VERIFIED` |
| CLIN-10 | **بازبینی مستقل:** طراحی، شواهد و ریسک‌های باقیمانده توسط reviewer مستقل از پیاده‌سازی/عملیات اصلی بررسی شود؛ تعارض منافع، scope، نسخه و نتیجه مستند گردد. | گزارش review مستقل، دامنه/نسخه، یافته‌ها، رفع/پذیرش ریسک و تأیید مسئولان مربوط | مسئول Clinical و reviewer مستقل؛ Security/Privacy مشارکت‌کننده | `OPEN / NOT VERIFIED` |

### الزامات قطعی بالینی و تصمیم‌های پیشین محصول

موارد زیر به‌عنوان الزامات مصوب/جاری در اسناد تصمیم محصول و policy بالینی حفظ می‌شوند؛ این ثبت تصمیم محصول جدید یا متعارضی ایجاد نمی‌کند. منابع مرتبط: `docs/product-decision-history-fa.md` (از جمله CL-H01 و CL-H04/CL-H05) و `docs/clinical-access-policy-proposal-fa.md`. این الزامات نیازمند پیاده‌سازی/تأیید اجرایی جداگانه‌اند و با ثبت در اینجا فعال نمی‌شوند.

1. هر متخصص فقط به پروندهٔ مراجعان تخصیص‌یافتهٔ فعال خود دسترسی دارد.
2. پس از مؤثرشدن انتقال، دسترسی متخصص قبلی باید فوراً لغو شود.
3. لغو دسترسی باید در Backend، API، Session، Token و Cache اعمال شود.
4. متخصص جدید فقط پس از ثبت موفق انتساب جدید دسترسی می‌گیرد.
5. دسترسی اضطراری فقط برای دکتر رحمانی و سوپروایزر ارشد مجاز است؛ دسترسی تاریخی مدیر کلینیک superseded می‌ماند.
6. دسترسی اضطراری به دامنه، زمان و ضرورت بالینی محدود است.
7. علت، اقدامات و منابع مشاهده‌شده در emergency باید قابل پیگیری باشند.
8. محتوای کامل پرونده، یادداشت جلسه، تشخیص و شرح حال به‌صورت پیش‌فرض در Audit Store قرار نمی‌گیرد.
9. مشاهدهٔ پرونده نیز مانند تغییر آن یک رویداد بالینی حساس است.
10. گزارش حسابرسی نباید قابل حذف یا بازنویسی غیرمجاز باشد؛ این نیازمندی به‌تنهایی اثبات فنی immutability نیست.

### سیاست پیشنهادی Fail-closed — تفکیک سه گروه عملیات

این تفکیک نیازمند تصویب مشترک و آزمون آینده است؛ در حال حاضر policy اجرایی مصوب نیست.

| گروه | رفتار موردنیاز برای بررسی/تصویب | مرز صریح |
|---|---|---|
| عملیات حساس | بدون تضمین ثبت پایدار، عملیات نباید موفق اعلام شود و داده حساس نباید افشا گردد؛ رفتار outage، durable acknowledgement، retry و recovery باید از پیش تعریف شود. | Buffer/Queue/Outbox به‌تنهایی معادل ثبت پایدار و مستقل نیست؛ durability، encryption، access controls، ordering، event ID یکتا، deduplication، بازیابی و تطبیق باید اثبات شوند. |
| عملیات غیرحساس | قطعی Audit Store نباید بدون ضرورت موجب توقف سرویس عمومی شود؛ scope این دسته و هر ثبت تأخیری باید تحلیل و تصویب شود. | این بند مجوز fail-open عمومی یا انجام عملیات حساس بدون حسابرسی نیست. |
| شرایط اضطراری بالینی | فقط از مسیر مستقل و از پیش تصویب‌شده، با احراز هویت، محدودیت دامنه/زمان، ثبت event، هشدار و بازبینی پس از وقوع. | در نبود مسیر مستقل مصوب، دسترسی اضطراری فعال نمی‌شود؛ مسیر اضطراری نباید راه دورزدن guard یا حسابرسی باشد. |

هیچ مسیر Fail-open عمومی یا دسترسی بدون حسابرسی به‌عنوان راهکار مصوب ثبت نشده است.

### ریسک‌های بالینی گزارش و اتصال به شروط

| ریسک | شدت | شروط مرتبط | وضعیت |
|---|---|---|---|
| مشاهدهٔ پرونده بدون ثبت رویداد | بحرانی | CLIN-01, CLIN-06, CLIN-08 | `OPEN / NOT VERIFIED` |
| باقی‌ماندن دسترسی متخصص قبلی پس از انتقال | بحرانی | CLIN-02, CLIN-03, CLIN-09 | `OPEN / NOT VERIFIED` |
| دسترسی اضطراری بدون ثبت علت | بالا | CLIN-04, CLIN-05, CLIN-08 | `OPEN / NOT VERIFIED` |
| توقف خدمات حیاتی هنگام قطعی Audit Store | بحرانی | CLIN-07, CLIN-09 | `OPEN / NOT VERIFIED` |
| ذخیرهٔ محتوای پرونده در Audit Store | بحرانی | CLIN-06, CLIN-01 | `OPEN / NOT VERIFIED` |
| ناقص‌بودن ثبت رویدادها | بالا | CLIN-01, CLIN-08, CLIN-10 | `OPEN / NOT VERIFIED` |
| دسترسی غیرمجاز به گزارش حسابرسی | بالا | CLIN-10؛ همچنین ارجاع بین‌حوزه‌ای CLN-01 (بخش Privacy / Legal) | `OPEN / NOT VERIFIED` |
| عدم تطبیق رویدادهای بازیابی‌شده | بالا | CLIN-07, CLIN-09, CLIN-10 | `OPEN / NOT VERIFIED` |
| تأخیر زیاد در ثبت رویداد | بالا | CLIN-01, CLIN-07, CLIN-09 | `OPEN / NOT VERIFIED` |

### Deliverables بالینی — وضعیت فعلی

وضعیت همهٔ deliverableها در این بسته `NOT PROVIDED / NOT VERIFIED` است؛ وجود پیشنهادها/شرح‌های متنی به‌تنهایی نتیجهٔ آزمون یا approval نیست. هر آزمون آتی فقط در محیط غیرعملیاتی و با دادهٔ مصنوعی انجام شود.

| # | مدرک موردنیاز | وضعیت | شواهد لازم برای پذیرش |
|---:|---|---|---|
| 1 | ماتریس نهایی رویدادهای بالینی | `NOT PROVIDED / NOT VERIFIED` | نگاشت رویدادها، actor/action/resource/outcome به workflowها و مسیرهای واقعی؛ پوشش attempt/deny/failure |
| 2 | نمودار گردش انتقال پرونده | `NOT PROVIDED / NOT VERIFIED` | حالت‌ها، زمان مؤثر، approver، نتیجه و مرز revoke/assign جدید |
| 3 | نمودار گردش دسترسی اضطراری | `NOT PROVIDED / NOT VERIFIED` | eligibility محدود، احراز، scope/time, reason, event, alert, close و post-review |
| 4 | سند سیاست دسترسی و لغو مجوز | `NOT PROVIDED / NOT VERIFIED` | Backend/API/session/token/cache، تقدم assignment جدید و آزمون revoke |
| 5 | سند سیاست Fail-closed و مسیر اضطراری | `NOT PROVIDED / NOT VERIFIED` | تفکیک سه گروه عملیات، safety case، مسیر مستقل اضطراری و عدم fail-open عمومی |
| 6 | فهرست فیلدهای مجاز و ممنوع Audit Event | `NOT PROVIDED / NOT VERIFIED` | allow/deny list، redaction، ممنوعیت پیش‌فرض narrative/diagnosis/full record |
| 7 | نتایج آزمون دسترسی متخصص قبلی پس از انتقال | `NOT PROVIDED / NOT VERIFIED` | synthetic tests در backend/API/session/token/cache و نتیجهٔ منع پس از انتقال |
| 8 | نتایج آزمون دسترسی اضطراری | `NOT PROVIDED / NOT VERIFIED` | synthetic positive/negative tests، scope/time/identity/event/review؛ نه clinical live access |
| 9 | نتایج آزمون قطعی و بازیابی Audit Store | `NOT PROVIDED / NOT VERIFIED` | outage/recovery/fault injection، durability, replay, order, dedupe و reconciliation |
| 10 | گزارش بررسی کامل‌بودن و یکپارچگی رویدادها | `NOT PROVIDED / NOT VERIFIED` | coverage, integrity verification, gap/duplicate/latency results و findings |
| 11 | مستند فرایند بازبینی رخدادهای بالینی | `NOT PROVIDED / NOT VERIFIED` | مسئول، trigger، SLA، access controls، escalation و ثبت نتیجهٔ review |
| 12 | تأیید مشترک مسئول بالینی، امنیت و حریم خصوصی | `NOT PROVIDED / NOT VERIFIED` | تأییدهای واقعی، دامنه/نسخه، شروط، نام/سمت/تاریخ و مرجع رسمی هر حوزه |

**تفکیک شناسه‌ها:** `CLIN-01` تا `CLIN-10` شناسه‌های شروط گزارش Clinical هستند. `CLN-01` شناسهٔ ارجاع بین‌حوزه‌ای ثبت‌شده در بخش Privacy / Legal است. این شناسه‌ها متفاوت‌اند؛ هیچ‌کدام ادغام، rename یا جایگزین دیگری نشده و `CLN-01` همچنان باز می‌ماند.

---

## بخش ششم — بررسی محصول (Product Owner)

**اسناد مرتبط:** `docs/audit-review-product-fa.md`, `docs/prd-final-fa.md`, `docs/product-acceptance-trace-fa.md`, `docs/product-decision-history-fa.md`, `docs/product-panels-fa.md`, `docs/product-open-issues-fa.md`, `README.md`, `docs/api-fa.md`, `docs/refund-acceptance-fa.md` در صورت بحث eventهای مالی.

این اسناد requirement و گردش کار را توصیف می‌کنند، اما به‌تنهایی coverage یا approval معماری را اثبات نمی‌کنند. متن مستقل پاسخ‌های محصولی ۱–۸۲ در workspace موجود نیست؛ تطبیق کامل با آن‌ها ادعا نمی‌شود.

### پرسش‌های تخصصی

1. چه رویدادهایی در حوزه‌های مدیریتی، مالی، آموزشی و بالینی باید پوشش داده شوند؟ برای هر domain فهرست success/failed/denied و owner چیست؟
2. منظور محصول از «غیرقابل‌حذف بودن گزارش‌ها» دقیقاً در برابر کدام actorها/سناریوهاست (کاربر، مدیر، DBA، migration، backup operator)؟ مرز و استثناهای قانونی چیست؟ ادعای مطلق بدون trust boundary پذیرفته نشود.
3. چه سطوحی مجاز به مشاهده، جست‌وجو، export و verification گزارش‌اند؟ دسترسی به خود گزارش و export چگونه audit می‌شود؟
4. کدام عملیات حساس نیازمند ثبت قبل از افشا/تغییر و receipt پایدار است؟ آیا audit denied/failed هم نیاز محصول است؟
5. نیاز محصول به نگهداری، جست‌وجو، export، archive و بازیابی چیست؟ مدت و مبنای retention را Privacy/Legal تعیین و تصویب کند.
6. نیازمندی‌های مؤسسه دربارهٔ availability هنگام Audit outage چیست؟ Fail-closed پیشنهادی چه workflowهایی را متوقف می‌کند و چه trade-offی باید به‌صراحت پذیرفته شود؟
7. معیارهای قابل سنجش acceptance، reporting، completeness، latency و recovery چه هستند؟ مالک هر معیار و evidence لازم کیست؟
8. چگونه scope محصول با محدودیت‌های بالینی، امنیتی و حقوقی هماهنگ می‌شود؟ کدام موارد به owner تخصصی ارجاع می‌شوند؟
9. آیا منابع نسخه‌دار و مجاز برای تکمیل traceability requirementها در دسترس‌اند؟ هر تصمیم جدید در PRD/decision history ثبت شود.

**موارد باز:** دامنهٔ eventها، گزارش/export roles، تعریف محصولی immutability، معیار پذیرش/latency، جزئیات نگهداری و تأیید requirementها نیازمند تصمیم مالک محصول و هم‌ترازی با چهار حوزهٔ دیگر است.

### نتیجهٔ رسمی Product Review

- **نتیجه:** `APPROVED WITH CONDITIONS`.
- **تاریخ بازبینی:** `۱۴۰۵/۰۹/۰۴`.
- **دامنه:** پذیرش مشروط جهت‌گیری معماری از منظر محصول؛ این نتیجه تأیید نهایی معماری یا مجوز پیاده‌سازی نیست.
- **نام مسئول محصول:** `NOT PROVIDED`.
- **امضا/تأیید رسمی:** `NOT PROVIDED`.
- شرط‌های PROD-01 تا PROD-12 همگی `OPEN — NOT VERIFIED` هستند. صرف ثبت توضیح در این سند بستن شرط نیست.

### شروط Product و Approval Gates

| شناسه | عنوان و شرح شرط | معیار بسته‌شدن | مالک مسئول پیشنهادی | مدرک موردنیاز | وضعیت |
|---|---|---|---|---|---|
| PROD-01 | **Event Catalog نسخه‌دار:** تعریف eventها برای حوزه‌های مدیریتی، مالی، آموزشی و بالینی، actor/action/resource/outcome، source، correlation، داده‌های مجاز/ممنوع و version lifecycle. | تمام چهار دامنه به workflowها trace شده؛ ownerها تأیید کرده‌اند و تغییرات versioned هستند. | Product Owner؛ domain owners | Event Catalog نسخه‌دار و coverage mapping مصوب Security/Clinical/Privacy/DBA | `OPEN — NOT VERIFIED` |
| PROD-02 | **Outcome Coverage:** عملیات حساس در همهٔ دامنه‌های مصوب، outcomeهای Success، Failed و Denied را ثبت کند؛ event attempt/result و رفتار retry قابل تفکیک باشد. | coverage matrix همهٔ سناریوها را نشان دهد و آزمون synthetic نشان دهد هیچ outcome ضروری حذف/دوگانه نمی‌شود. | Product Owner؛ Security و domain owners | سناریوها، test cases و نتایج synthetic integration/negative tests | `OPEN — NOT VERIFIED` |
| PROD-03 | **Audit Access Matrix:** مجوز View، Search، Details، Export و Verify به تفکیک نقش، scope، هدف و حساسیت تعریف شود؛ دسترسی چندنقشی نباید privilege ناخواسته بسازد. | هر role/action/resource به تصمیم owner و least-privilege منتهی شود؛ deny/allow matrix با evidence بازبینی شود. | Product Owner؛ Security و Privacy؛ Clinical برای دادهٔ بالینی | Access Control Matrix نسخه‌دار، نقش/مجوزها و گزارش بازبینی/آزمون | `OPEN — NOT VERIFIED` |
| PROD-04 | **Immutability و استثناها:** معنای غیرقابل‌حذف/بازنویسی، trust boundary، Legal Hold، اصلاح جبرانی، استثناهای قانونی و فرایند نگهداری تعریف شود؛ هیچ ادعای مطلق بدون حدود و approval ثبت نشود. | تعریف محصولی با Security/DBA/Privacy/Legal هم‌راستا؛ استثناها و evidence trail مشخص و مصوب شوند. | Product Owner؛ Privacy/Legal، Security، DBA/Platform | تصمیم versioned، policy immutability/retention/hold و threat boundary | `OPEN — NOT VERIFIED` |
| PROD-05 | **انتقال پرونده و لغو دسترسی:** workflow انتقال، مؤثرشدن انتساب جدید، لغو فوری متخصص قبلی در Backend/API/Session/Token/Cache و عدم دسترسی متخصص جدید پیش از ثبت موفق انتساب تعریف شود. | معیارهای زمانی و ترتیب عملیات مصوب و آزمون‌های synthetic برای مسیرهای موازی/stale credentials پاس شوند؛ زمان/SLA عددی تا تصویب باز بماند. | Product Owner و Clinical؛ Security/Platform | نمودار workflow، decision record و آزمون revoke در backend/API/session/token/cache | `OPEN — NOT VERIFIED` |
| PROD-06 | **Emergency Access:** workflow فقط برای نقش‌های واجد شرایط جاری، محدود به ضرورت/دامنه/زمان، با reason، اقدامات، منابع، outcome، هشدار، خاتمه و post-review تعریف شود. | سناریوهای مجاز/ردشده و audit trail کامل تأیید Clinical/Security/Privacy شود؛ اجرای واقعی مجاز نیست. | Product Owner؛ Clinical و Security | emergency flow، event spec و نتایج synthetic tests/review procedure | `OPEN — NOT VERIFIED` |
| PROD-07 | **Outage و Fail-closed:** سیاست جدا برای عملیات حساس، غیرحساس و مسیر اضطراری مستقل کنترل‌شده تدوین شود؛ مسیر عمومی fail-open یا دسترسی بدون audit مجاز نشود. | دامنه/receipt، timeout، buffer، replay، recovery و safety trade-off توسط Product/Clinical/Security/DBA تصویب و با synthetic fault tests سنجیده شود. | Product Owner؛ Security، DBA/Platform، Clinical | outage policy نسخه‌دار، safety/availability review و fault-injection evidence | `OPEN — NOT VERIFIED` |
| PROD-08 | **Retention:** دسته‌بندی و نیاز محصولی نگهداری/جست‌وجو/پاکسازی تعیین شود؛ مدت‌ها و استثناها فقط پس از Privacy/Legal approval قابل پذیرش‌اند. | retention matrix هر دسته با مبنا و lifecycle از Privacy/Legal تصویب؛ backup/WORM هم پوشش داده شود. | Product Owner؛ Privacy/Legal و DBA | Retention Matrix مصوب و product traceability به نیازها | `OPEN — NOT VERIFIED` |
| PROD-09 | **گزارش، جست‌وجو و فیلتر محصولی:** نیازهای query، filters، time range، actor/action/category/outcome/resource و pagination/retention مشخص شوند؛ فیلترها نباید دسترسی را دور بزنند. | use caseها و outputها تعریف، role-scoped و با privacy/security review تأیید شوند؛ اعداد performance تا تصمیم صریح OPEN بمانند. | Product Owner؛ Security/Privacy؛ Clinical برای reports بالینی | requirements و نمونهٔ UX/API/report، scope matrix و review evidence | `OPEN — NOT VERIFIED` |
| PROD-10 | **Acceptance Criteria و آزمون:** criteria قابل مشاهده و traceable برای completeness، integrity، access، export، outage، recovery، privacy و domain workflows تعریف شود. | criteria به PRD/trace وصل، environment/data/version مشخص و evidence قابل تکرار با دادهٔ مصنوعی بازبینی شود. | Product Owner؛ QA و هر domain owner | Acceptance matrix، test plan/results، traceability و sign-offهای تخصصی | `OPEN — NOT VERIFIED` |
| PROD-11 | **Audit-of-Audit:** View، Search، Details، Export و Verify روی خود Audit Store و گزارش‌ها event شود؛ reader/admin نتواند این ردپاها را بدون مجوز حذف/بازنویسی کند. | فعالیت‌های خود Audit در event catalog و tests پوشش داده شوند؛ دسترسی محدود و tamper evidence مستقل بازبینی شود. | Product Owner؛ Security و DBA/Platform | audit-of-audit event spec، access matrix و synthetic verification evidence | `OPEN — NOT VERIFIED` |
| PROD-12 | **نسخه‌بندی PRD و Decision History:** نیازها، تصمیم‌های جاری/ superseded، تعارض‌ها، ownerها، شروط و معیارها در اسناد مرجع versioned و traceable شوند. | PRD/Decision History و Acceptance Trace نسخه‌دار با شناسه‌های سازگار و approvals/تغییرات قابل ردیابی باشند. | Product Owner | PRD و `docs/product-decision-history-fa.md`/Acceptance Trace versioned با change record | `OPEN — NOT VERIFIED` |

### الزامات تکمیلی محصول برای طراحی

این‌ها الزامات محصولی برای پیگیری و طراحی‌اند؛ ثبتشان هیچ توانایی اجرایی یا مدرک تحقق ایجاد نمی‌کند:

- ثبت رویدادهای مدیریتی، مالی، آموزشی و بالینی مطابق scope مصوب.
- ثبت نقش‌ها و مجوزهای مؤثر در لحظهٔ عملیات، با لحاظ چندنقشی بودن کارکنان و بدون privilege accumulation ناخواسته.
- ثبت عملیات موفق، ناموفق و ردشده.
- ثبت عملیات روی خود Audit Store، از جمله View/Search/Details/Export/Verify.
- ثبت اصلاحات و اقدامات جبرانی به‌صورت event جدید و بدون بازنویسی رویداد گذشته.
- نسخه‌بندی سیاست دسترسی و قواعد محصول.
- قابلیت جست‌وجو و گزارش‌گیری با کنترل دسترسی و scope مجاز.
- محدودسازی Export و ثبت کامل درخواست، actor، scope، نتیجه و مقصد مجاز؛ اطلاعات غیرضروری در خروجی افشا نشود.
- ثبت حداقل metadata ضروری و ممنوعیت ذخیرهٔ محتوای بالینی و اطلاعات محرمانهٔ غیرضروری در Audit Store.

### تصمیم‌های قطعی محصول که حفظ می‌شوند

این فهرست به decision history موجود ارجاع می‌دهد و تصمیم تازه یا متعارض ایجاد نمی‌کند: `docs/product-decision-history-fa.md`، `docs/clinical-access-policy-proposal-fa.md` و PRDهای ارجاع‌شده.

1. مدیریت شعب متمرکز است.
2. کارکنان ممکن است چند نقش هم‌زمان داشته باشند.
3. متخصص فقط به پروندهٔ مراجعان تخصیص‌یافتهٔ خود دسترسی دارد.
4. پس از انتقال پرونده، دسترسی متخصص قبلی باید فوراً در Backend، نشست‌ها، Token و Cache لغو شود.
5. دسترسی اضطراری فقط برای دکتر رحمانی و سوپروایزر ارشد مجاز است.
6. دسترسی اضطراری باید محدود، زمان‌دار، دارای دلیل و قابل بازبینی باشد.
7. گزارش‌های حسابرسی از طریق رابط کاربری، API و عملیات عادی قابل حذف یا بازنویسی نیستند؛ این نیازمندی به‌تنهایی تضمین فنی/مطلق immutability نیست.
8. استثناهای قانونی نگهداری و حذف هنوز نیازمند تصمیم Privacy/Legal هستند.
9. محتوای پرونده، شرح جلسات، تشخیص، یادداشت متخصص، خلاصهٔ بالینی و اطلاعات محرمانهٔ غیرضروری نباید در Audit Store ذخیره شوند.
10. هیچ مدت نگهداری ثابتی برای تمام دسته‌های اطلاعات تصویب نشده است.
11. سیاست Outage باید بین عملیات حساس، غیرحساس و اضطراری تفکیک شود.
12. عملیات حساس بدون ثبت معتبر Audit نباید موفق اعلام شوند.

### معیارهای پذیرش محصول — بدون اعداد SLA مفروض

این معیارها اسامی/ابعاد پذیرش‌اند، نه نتایج آزمون. تأخیر ثبت، ظرفیت، RPO و RTO هنوز تصویب نشده‌اند؛ هیچ مقدار پیشنهادی به‌عنوان SLA/معیار قطعی تلقی نمی‌شود.

| معیار | تعریف پذیرش موردنیاز | وضعیت |
|---|---|---|
| Event Coverage | تمام eventهای مصوب به workflow/domainهای مربوطه trace شوند؛ eventهای missing شناسایی شوند. | `OPEN — NOT VERIFIED` |
| Outcome Coverage | Success/Failed/Denied برای عملیات حساس پوشش یابد؛ retry/dedup رفتار تعریف‌شده داشته باشد. | `OPEN — NOT VERIFIED` |
| Event Integrity | تغییر، حذف، reorder، gap و mismatch طبق threat model شناسایی و evidence نگهداری شود. | `OPEN — NOT VERIFIED` |
| Access Control | View/Search/Details/Export/Verify و scope داده به نقش مجاز محدود و denyها آزموده شوند. | `OPEN — NOT VERIFIED` |
| Export Control | Export محدود، حداقلی و مجاز باشد و درخواست/خروجی/نتیجه در Audit ثبت شود. | `OPEN — NOT VERIFIED` |
| Emergency Traceability | eligibility، علت، زمان، scope، اقدام، منابع، پایان، هشدار و post-review قابل پیگیری باشد. | `OPEN — NOT VERIFIED` |
| Transfer Integrity | انتقال و revoke قبلی/assignment جدید در ترتیب درست و در تمام session/token/cache قابل اثبات باشد. | `OPEN — NOT VERIFIED` |
| Recovery Integrity | پس از recovery، sequence/ranges/chain/anchor بررسی و عدم تطبیق/تکرار/فقدان گزارش شود. | `OPEN — NOT VERIFIED` |
| Privacy | فقط حداقل fieldهای مجاز ذخیره شوند؛ narrative بالینی و دادهٔ محرمانهٔ غیرضروری افشا/تکثیر نشود؛ retention/deletion approved باشد. | `OPEN — NOT VERIFIED` |
| Outage Handling | سه گروه حساس/غیرحساس/اضطراری مطابق policy مصوب رفتار کنند و هیچ مسیر عمومی fail-open ایجاد نشود. | `OPEN — NOT VERIFIED` |

### هم‌ترازی بین حوزه‌ها و موارد باز

- PROD-05/06/07 و privacy controls باید با `CLIN-01` تا `CLIN-10`، همه در وضعیت `OPEN / NOT VERIFIED`، هم‌تراز شوند؛ هیچ شرط بالینی با این mapping بسته نمی‌شود.
- Immutability، hash chain، WORM، privileged access، outage و recovery در Product باید با شروط موجود Security (از جمله SEC-01..SEC-10 در سند تخصصی) و DBA (از جمله DBA-01..DBA-09 و DBA-FU-01..12 در همین بسته) هم‌راستا باشند، نه جایگزین آن‌ها.
- Retention، deletion، correction، legal hold و processor/data transfer باید با LEG-01..03 و PRV-01..09 Privacy/Legal هماهنگ شوند؛ آن شروط همچنان `OPEN / NOT VERIFIED` هستند.
- `CLN-01` شناسهٔ مستقل cross-domain در بخش Privacy/Legal است و `CLIN-01` شرط بالینی جداگانه است؛ این شناسه‌ها ادغام یا rename نمی‌شوند.
- هر اختلاف یا تصمیم حل‌نشده میان Product، Security، DBA/Platform، Privacy/Legal و Clinical به‌صورت `OPEN` باقی می‌ماند تا مرجع اختیارمند تصمیم نسخه‌دار ثبت کند؛ در این بسته تعارضی با حدس رفع نشده است.
- برای هم‌ترازی نهایی ممکن است PRD، Product Acceptance Trace و Decision History نیازمند به‌روزرسانی باشند؛ این بسته فقط نیاز را ثبت می‌کند و آن فایل‌ها در این مأموریت تغییر نمی‌کنند.

---

## بخش هفتم — فرم‌های مستقل تأیید پنج حوزه

**دستور:** هر مسئول فرم حوزهٔ خود را مستقل تکمیل کند. هیچ فیلدی پیش‌پر نشده است. نتیجه فقط یکی از گزینه‌های تعیین‌شده باشد؛ در صورت شرط، شروط دقیق، مالک و مهلت در همان فرم بیاید. «تأیید مشروط» به‌معنای مجوز اجرا نیست مگر تصمیم/Gate جداگانه چنین اجازه‌ای بدهد.

### 7.1 فرم مسئول امنیت اطلاعات (Security)

- حوزهٔ تخصصی: ______________________________
- نام و نام خانوادگی: ______________________________
- سمت: ______________________________
- تاریخ بررسی: ______________________________
- نتیجه (`APPROVED / APPROVED WITH CONDITIONS / REJECTED`): ______________________________
- ایرادها و ریسک‌های شناسایی‌شده: ______________________________
- اصلاحات و شروط ضروری: ______________________________
- توضیحات تکمیلی: ______________________________
- امضا یا تأیید رسمی: ______________________________

### 7.2 فرم مسئول زیرساخت و پایگاه داده (DBA / Platform)

- حوزهٔ تخصصی: ______________________________
- نام و نام خانوادگی: ______________________________
- سمت: ______________________________
- تاریخ بررسی: ______________________________
- نتیجه (`APPROVED / APPROVED WITH CONDITIONS / REJECTED`): ______________________________
- ایرادها و ریسک‌های شناسایی‌شده: ______________________________
- اصلاحات و شروط ضروری: ______________________________
- توضیحات تکمیلی: ______________________________
- امضا یا تأیید رسمی: ______________________________

### 7.3 فرم مسئول حریم خصوصی و امور حقوقی (Privacy / Legal)

- حوزهٔ تخصصی: ______________________________
- نام و نام خانوادگی: ______________________________
- سمت: ______________________________
- تاریخ بررسی: ______________________________
- نتیجه (`APPROVED / APPROVED WITH CONDITIONS / REJECTED`): ______________________________
- ایرادها و ریسک‌های شناسایی‌شده: ______________________________
- اصلاحات و شروط ضروری: ______________________________
- توضیحات تکمیلی: ______________________________
- امضا یا تأیید رسمی: ______________________________

### 7.4 فرم مسئول بالینی (Clinical)

- حوزهٔ تخصصی: ______________________________
- نام و نام خانوادگی: ______________________________
- سمت: ______________________________
- تاریخ بررسی: ______________________________
- نتیجه (`APPROVED / APPROVED WITH CONDITIONS / REJECTED`): ______________________________
- ایرادها و ریسک‌های شناسایی‌شده: ______________________________
- اصلاحات و شروط ضروری: ______________________________
- توضیحات تکمیلی: ______________________________
- امضا یا تأیید رسمی: ______________________________

### 7.5 فرم مالک محصول (Product Owner)

- حوزهٔ تخصصی: ______________________________
- نام و نام خانوادگی: ______________________________
- سمت: ______________________________
- تاریخ بررسی: ______________________________
- نتیجه (`APPROVED / APPROVED WITH CONDITIONS / REJECTED`): ______________________________
- ایرادها و ریسک‌های شناسایی‌شده: ______________________________
- اصلاحات و شروط ضروری: ______________________________
- توضیحات تکمیلی: ______________________________
- امضا یا تأیید رسمی: ______________________________

---

## بخش هشتم — تصمیم نهایی و Gate

### 8.1 جدول وضعیت تأیید پنج حوزه

مشخصات هویتی، سمت، تاریخ بررسی مستقل و امضا/مرجع رسمی برای reviewerها در اطلاعات دریافتی ارائه نشده و خالی مانده است؛ وضعیت‌های نتیجه فقط مطابق گزارش‌های اعلام‌شده ثبت شده‌اند. `APPROVED` نهایی را فقط بر پایهٔ فرم رسمی تکمیل‌شده و نسخهٔ اسناد بررسی‌شده وارد کنید.

| حوزه | نام مسئول | سمت | تاریخ بررسی | نتیجه | شروط/ریسک‌های باز | مرجع/امضای رسمی |
|---|---|---|---|---|---|---|
| Security | نام/سمت اعلام نشده | __________ | __________ | `APPROVED WITH CONDITIONS` | SEC-01..SEC-10: `OPEN / NOT VERIFIED`؛ نتیجه فقط طراحی، نه مجوز اجرا | مرجع/امضا ارائه نشده |
| DBA / Platform | نام/سمت اعلام نشده | __________ | __________ | `APPROVED WITH CONDITIONS` | DBA-01..DBA-09 و DBA-FU-01..DBA-FU-12: `OPEN / NOT VERIFIED`؛ ادامهٔ طراحی مشروط، نه مجوز پیاده‌سازی | مرجع/امضا ارائه نشده |
| Privacy / Legal | نام/سمت اعلام نشده | __________ | ۲۵ آبان ۱۴۰۵ (تاریخ گزارش دریافتی) | `APPROVED WITH CONDITIONS` | LEG-01..03, PRV-01..09 و ارجاع‌های SEC-01/DBA-01/CLN-01: همگی `OPEN / NOT VERIFIED`؛ پذیرش مفهومی مشروط، بدون مجوز اجرا | مرجع/امضای رسمی ارائه نشده |
| Clinical | نام/سمت اعلام نشده | __________ | __________ | `APPROVED WITH CONDITIONS` | CLIN-01..CLIN-10: همگی `OPEN / NOT VERIFIED`؛ پذیرش اصول، بدون مجوز پیاده‌سازی/دسترسی/داده واقعی/اضطراری | مرجع/امضای رسمی ارائه نشده |
| Product Owner | `NOT PROVIDED` | `NOT PROVIDED` | `۱۴۰۵/۰۹/۰۴` | `APPROVED WITH CONDITIONS` | PROD-01..PROD-12: همگی `OPEN — NOT VERIFIED`؛ پذیرش جهت‌گیری معماری، نه تأیید نهایی یا مجوز پیاده‌سازی | امضا/تأیید رسمی: `NOT PROVIDED` |

### 8.2 موارد باز و شروط باقی‌مانده

برای هر مورد، owner، evidence و موعد/شرط بسته‌شدن را ثبت کنید؛ این فهرست اکنون تصمیم یا تأیید نیست.

| مورد باز/شرط | حوزهٔ مسئول | اقدام یا evidence لازم | مسئول | موعد/شرط تکمیل | وضعیت/مرجع تصمیم |
|---|---|---|---|---|---|
| انتخاب/تصویب معماری، trust boundary و residual risk | __________ | __________ | __________ | __________ | __________ |
| event scope، writer/reader/admin roles و آزمون‌های امنیتی | __________ | __________ | __________ | __________ | __________ |
| DB topology، ownership/grants، cascade و migration/recovery | __________ | __________ | __________ | __________ | __________ |
| retention، مبنای حقوقی، pseudonymization و حذف/WORM | __________ | __________ | __________ | __________ | __________ |
| بالینی: مشاهده، انتقال، emergency، محدودیت‌ها و ایمنی Fail-closed | __________ | __________ | __________ | __________ | __________ |
| پوشش product domains، گزارش‌ها و acceptance criteria | __________ | __________ | __________ | __________ | __________ |
| هزینه/منابع، RPO/RTO، backup/restore و DR evidence | __________ | __________ | __________ | __________ | __________ |
| سایر شروط/ریسک‌های پذیرفته‌شده | __________ | __________ | __________ | __________ | __________ |

### 8.3 محل ثبت تصمیم نهایی

تصمیم نهایی باید در سامانه/مرجع رسمی مؤسسه ثبت و به نسخهٔ دقیق این بسته و مدارک پشتیبان ارجاع داده شود. ثبت در این جدول به‌تنهایی جای امضا یا governance رسمی را نمی‌گیرد.

- محل/سامانهٔ رسمی ثبت تصمیم: ______________________________
- شناسهٔ تصمیم/صورت‌جلسه/تیکت: ______________________________
- نسخه یا شناسهٔ بسته و پیوست‌های بررسی‌شده: ______________________________
- نام مسئول تصویب نهایی: ______________________________
- سمت و دامنهٔ اختیار: ______________________________
- تاریخ تصویب: ______________________________
- تصمیم نهایی و شروط/محدودیت‌ها: ______________________________
- امضا یا تأیید رسمی: ______________________________

### 8.4 وضعیت Gate در زمان تهیهٔ این سند

- **Security Review:** `APPROVED WITH CONDITIONS`؛ شروط SEC-01..SEC-10 همگی `OPEN / NOT VERIFIED` هستند و تأیید نهایی معماری یا مجوز اجرا نیست.
- **DBA / Platform Review:** `APPROVED WITH CONDITIONS`؛ DBA-01..DBA-09 و DBA-FU-01..DBA-FU-12 همگی `OPEN / NOT VERIFIED` هستند؛ صرفاً پذیرش مشروط برای ادامهٔ طراحی و بدون مجوز پیاده‌سازی.
- **Privacy / Legal Review:** `APPROVED WITH CONDITIONS`؛ پذیرش مفهومی مشروط، بدون مجوز پیاده‌سازی/زیرساخت/Migration/WORM/اتصال عملیاتی/دادهٔ واقعی؛ تمام LEG/PRV و ارجاع‌های بین‌حوزه‌ای OPEN / NOT VERIFIED.
- **Clinical Review:** `APPROVED WITH CONDITIONS`؛ CLIN-01..CLIN-10 همگی `OPEN / NOT VERIFIED` هستند؛ پذیرش اصول از منظر ایمنی/traceability، بدون مجوز پیاده‌سازی، دسترسی بالینی/اضطراری یا استفاده از پروندهٔ واقعی.
- **Product Review:** `APPROVED WITH CONDITIONS`؛ بازبینی مورخ `۱۴۰۵/۰۹/۰۴`، صرفاً پذیرش مشروط جهت‌گیری محصول؛ نام و امضا `NOT PROVIDED`؛ PROD-01..PROD-12 همگی `OPEN — NOT VERIFIED`.
- **Audit Architecture:** `PROPOSED — NOT APPROVED`.
- **Final Architecture Approval:** `NOT APPROVED`.
- Fail-closed: پیشنهاد نیازمند تأیید مشترک است، نه policy یا رفتار اجرایی مصوب؛ مسیر اضطراری هم فعال نشده است.
- **Implementation Authorization:** `NOT GRANTED`.
- **Real Data Processing Authorization:** `NOT GRANTED`.
- **Real Clinical Data Authorization:** `NOT GRANTED`.
- **Emergency Access Activation:** `NOT GRANTED`.
- فرم‌های حاوی نام/سمت/تاریخ/امضا و تصمیم نهایی همچنان خالی‌اند؛ statusهای review ثبت‌شده بر اساس گزارش‌های اعلام‌شده‌اند و reviewer/امضای مستقل جعل نشده است.
- `ClinicalGuard`: **DENY-BY-DEFAULT** باقی می‌ماند.
- Phase 0: **BLOCKED**؛ Phase 1: **NOT STARTED**.
- این سند صرفاً مستندسازی است: هیچ کد، SQL، schema، migration، تنظیم یا قابلیت اجرایی تغییر نمی‌دهد و مجوز تست runtime، نصب dependency، تغییر زیرساخت، commit، push یا deploy نیست.

</div>

---

## بخش نهم — شواهد ایستای DB-02a / AUD-02a و تصمیم‌های باز

**دامنه و روش:** inventory زیر فقط متن migration/source موجود در checkout را توصیف می‌کند؛ migration اجرا، schema و grants زنده، داده، حذف واقعی، rollback عملیاتی و اثر بر DB مستقر بررسی نشده‌اند. بنابراین برای همهٔ موارد وضعیت DB زنده **`NOT VERIFIED`** است. مشاهدهٔ DDL یا `down()` اثبات نمی‌کند که migration اجرا شده یا داده‌ای حذف شده است. شمارهٔ خطوط زیر به نسخهٔ فعلی checkout در زمان ثبت این الحاق اشاره دارد و ممکن است با تغییر بعدی جابه‌جا شود.

### 9.1 یافته‌ها و ریسک‌ها

| مورد / شواهد قطعی در سورس | ریسک طراحی (استنباط؛ نه رخداد اثبات‌شده) و اثر احتمالی بر Audit/نگهداری | DB زنده | تصمیم/تأیید لازم | پیشنهاد اصلاح — تصویب/اجرا نشده |
|---|---|---|---|---|
| **بالینی — FK پرونده به access log:** `apps/api/src/clinical.ts:9` تعریف `clinical.access_log.record_id REFERENCES clinical.records(id) ON DELETE CASCADE` را دارد. | حذف parent در دیتابیسی که همین DDL را دارد می‌تواند logهای وابسته را حذف کند؛ تضعیف زنجیرهٔ نگهداری شواهد دسترسی. | `NOT VERIFIED` | Clinical + Security + Privacy/Legal + DBA: retention/deletion و lifecycle پرونده/Audit را تعیین و تأیید کنند. | حذف وابستگی آبشاری از event به business row یا نگهداری reference غیر-FK؛ انتخاب نهایی باز است. |
| **بالینی — slot_id بدون FK و actor FK:** همان `clinical.ts:9`، `slot_id uuid` بدون `REFERENCES`؛ `actor uuid REFERENCES staff_accounts(id)` بدون clause صریح `ON DELETE`/`ON UPDATE`. PostgreSQL default در متن صریح نشده؛ رفتار مؤثر/constraint مستقر از این بررسی نتیجه‌گیری نمی‌شود. | نبود FK برای slot می‌تواند reference نامعتبر/غیرقابل‌تطبیق ایجاد کند؛ actor FK می‌تواند حذف هویت را محدود کند یا رفتار پیش‌فرض DB داشته باشد، اما retention/هویت تاریخی را به‌تنهایی تضمین نمی‌کند. | `NOT VERIFIED` | DBA + Security + Clinical: معنای slot، actor تاریخی، حذف/غیرفعال‌سازی هویت و سیاست integrity را تصویب کنند. | هویت تاریخیِ حداقلی و reference پایدار با سیاست retention؛ قیود و actionهای لازم پس از تصمیم طراحی شوند. |
| **بالینی — rollback:** `clinical.ts:10` در `down()`، `DROP TABLE clinical.access_log`, `DROP TABLE clinical.records`, سپس `DROP SCHEMA clinical` را اجرا می‌کند. | اجرای rollback پس از وجود داده می‌تواند دادهٔ پرونده و access log را حذف کند؛ سورس نشان می‌دهد عملیات مخرب تعریف شده، نه اینکه اجرا شده باشد. | `NOT VERIFIED` | DBA + Security + Clinical + Legal/Privacy: کنترل rollback و نگهداری داده را تعیین کنند. | ارزیابی forward-only migration، backup/restore و مانع‌گذاری/approval چندنفره؛ هیچ‌کدام مصوب نیست. |
| **تماس — event و معکوس migration:** `apps/api/src/contact-history.ts:6-12`، `request_id ... REFERENCES contact_requests(id) ON DELETE CASCADE`; خطوط `14-23` function/trigger را تعریف می‌کند؛ `25-29` در `down()` trigger، function و `contact_status_events` را حذف می‌کند. | حذف parent می‌تواند تاریخچهٔ status را حذف کند؛ rollback حذف‌کننده هم می‌تواند event history را از بین ببرد و انتساب سابقه را مختل کند. | `NOT VERIFIED` | DBA + Security + مالک تماس + Privacy/Legal: نیاز به حفظ تاریخچه و استثناهای حذف را تأیید کنند. | جداسازی تاریخچه از lifecycle درخواست و rollback غیرمخرب/forward-only را ارزیابی کنند. |
| **مالی — زنجیرهٔ cascade:** `cancellation_requests` در `apps/api/src/cancellation.ts:5-9,19-20`؛ `finance-review.ts:5`، `refund_receipts` در `finance-review.ts:33-35`؛ `mismatch.ts:5-6,11-13`. FKهای صریح: `cancellation_reviews.quote_id → cancellation_requests.quote_id ON DELETE CASCADE`؛ `refund_receipts.quote_id → cancellation_reviews.quote_id ON DELETE CASCADE`؛ `refund_inquiries.quote_id → refund_receipts.quote_id ON DELETE CASCADE`؛ `inquiry_replies.quote_id → refund_inquiries.quote_id ON DELETE CASCADE`. | زنجیرهٔ parent-delete می‌تواند review، رسید استرداد، inquiry و reply/پاسخ‌های مالی را حذف کند؛ خطر فقدان trail و مدارک مالی. این امکان از DDL استنباط می‌شود، نه حذف مشاهده‌شده. | `NOT VERIFIED` | مالک مالی + DBA + Security + Privacy/Legal: نگهداری قانونی/عملیاتی رسید و سابقه، retention و erase/hold را تعیین کنند. | نگهداری ledger/event مستقل یا soft-delete/tombstone و حفظ اسناد؛ معماری و مبنای قانونی باز است. |
| **مالی — down و ستون‌های تصمیم:** `finance-review.ts:6,18,27,35`; `mismatch.ts:6,13`; `cancellation.ts:9,20`. `down()`ها DROP TABLE می‌کنند و rollbackهای تصمیم/مجوز، `DROP decision/decided_by/decided_at` و `DROP refund_decision/authorized_by/authorized_at` و `DROP proposed_irr/finished_at` دارند. | اجرای این rollbackها می‌تواند جداول مالی یا تصمیم/تأیید را حذف کند؛ با حذف اطلاعات actor/تصمیم، قابلیت پاسخ‌گویی کاهش می‌یابد. | `NOT VERIFIED` | DBA + مالک مالی + Security + Legal: مسیر rollback و الزامات نگهداری/حسابرسی را تأیید کنند. | forward-only یا migration جبرانی غیرحذف‌کننده را بررسی کنند؛ اجرای down بدون مجوز و حفاظ‌های مصوب پذیرفته نیست. |
| **سایر cascadeها — session و آموزش:** `apps/api/src/staff.ts:11-13`، `staff_sessions.staff_id → staff_accounts.id ON DELETE CASCADE`; `apps/api/src/cohorts.ts:9`، enrollment به `client_accounts` با cascade؛ `apps/api/src/exams.ts:6`، `academy_results` به enrollment با cascade. | حذف staff/client/enrollment می‌تواند sessionها یا نتایج آموزشی را حذف کند؛ اثر بر forensic trail، حضور/نتیجه و retention محتمل است؛ `down()`های مرتبط نیز tableها را حذف می‌کنند (`staff.ts:13`, `cohorts.ts:10`, `exams.ts:7`). | `NOT VERIFIED` | DBA + Security و مالکان هویت/آموزش: حذف حساب، لغو session و نگهداری سوابق را تفکیک و تأیید کنند. | غیرفعال‌سازی هویت/انقضای session را از پاک‌سازی سوابق جدا کنند؛ حفظ نتیجه و trail بر اساس سیاست مصوب. |
| **حضور و انتقال نوبت — rollback:** `apps/api/src/attendance.ts:13-14`، `attendance_events` و `down()` حذف table؛ `apps/api/src/reschedule.ts:5-6`، `session_moves` و `down()` حذف table. FKهای تعریف‌شده به slot/quote/staff در این خطوط clause صریح ON DELETE ندارند. | اجرای `down()` می‌تواند تاریخچهٔ حضور و انتقال نوبت را حذف کند؛ دادهٔ تاریخی برای اختلاف/بازبینی از دسترس خارج می‌شود. | `NOT VERIFIED` | DBA + مالکان عملیات/بالینی (در صورت شمول) + Security: retention، rollback و دسترسی به سوابق را تصویب کنند. | migration جبرانی/forward-only و retention مستقل را ارزیابی کنند. |
| **سایر FKها و مدیریتی:** migrationهای دیگر شامل FKهای بدون action صریح‌اند؛ نمونه‌ها `payments.ts:5-6`, `cash.ts:7-8`, `tuition.ts:8-13`, `site-settings.ts:7-8`. در `site-settings.ts:13` تنظیمات upsert و در مقدار خالی حذف می‌شود؛ در مسیر مرورشده Audit مستقل برای این تغییر مدیریتی اثبات نشد. `feedback.ts:8-9` هم `down()` حذف‌کننده دارد. | نبود action صریح در سورس، به‌تنهایی رفتار deployed را ثابت نمی‌کند. تغییر/حذف تنظیمات بدون event مستقل قابل مشاهده در source مرورشده، ممکن است انتساب و بازسازی تغییر را دشوار کند؛ این «عدم اثبات در مسیر مرورشده» است، نه اثبات نبود همهٔ Auditها. | `NOT VERIFIED` | مالک Product/Admin + Security + DBA: تغییرات حساس مدیریتی، actor/outcome و retention را تعیین کنند. | event مستقل برای تغییرات حساس، شامل قبل/بعد حداقلی و actor/outcome، پس از privacy review بررسی شود؛ هنوز طراحی مصوب نیست. |

### 9.2 مرز شواهد و پوشش inventory

- **قطعی در سورس:** DDL، clauseهای صریح `ON DELETE CASCADE`، نبود `REFERENCES` برای `clinical.access_log.slot_id`، actionهای FK که صریحاً درج نشده‌اند، و متن تخریبی `down()`های ارجاع‌شده.
- **استنباط طراحی:** اگر schema منطبق با همان migrationها نصب شده باشد، حذف parent می‌تواند آثار توضیح‌داده‌شده را داشته باشد؛ این پیامد بالقوه است، نه رخداد یا وضعیت دادهٔ واقعی.
- **NOT VERIFIED:** migration history محیط، schema/constraint فعال، grants، استفاده از down، وجود داده، حذف/rollback واقعی، backup/restore، audit sink و پوشش کامل سایر مسیرهای مدیریتی.
- ارجاع‌های بالا inventory مرتبط با بالینی، تماس، مالی، session، آموزش، حضور، انتقال و تنظیمات بررسی‌شده را پوشش می‌دهند؛ این متن گواهی exhaustiveness برای همهٔ schemaها یا DB محیطی نیست.

### 9.3 تصمیم‌های طراحی باز — هیچ موردی تصویب نشده

همهٔ موارد زیر `OPEN — NOT APPROVED` هستند؛ هیچ پیشنهاد معماری در این بخش تصمیم مصوب، مجوز تغییر یا واقعیت اجرایی محسوب نمی‌شود:

1. **حذف و نگهداری سوابق بالینی و Audit:** مالکیت/مبنای قانونی، retention به‌تفکیک دسته، legal hold، درخواست حذف/اصلاح و اثر بر نسخه‌ها.
2. **وابستگی Audit Event به `ON DELETE CASCADE`:** آیا FK حذف شود، reference پایدار/مستعار جایگزین شود یا راهکار دیگری؛ همراه با handling هویت actor و orphan.
3. **Rollback مخرب:** ممنوعیت/محدودیت `down()` در production، change approval و این‌که forward-only migrations لازم/مناسب‌اند یا نه.
4. **استقلال Audit Store و Failure Domain:** مرز اعتماد، جدایی credential/network/backup و رفتار dual-write/outage.
5. **هویت و مجوزها:** جداسازی و least privilege برای Writer، Reader، Verifier، DBA، migration operator و WORM Admin؛ مالکیت، rotation و audit-of-audit.
6. **Backup/Restore و chain verification:** نسخه‌ها، retention، recovery point، sequence/range/gap/duplicate/signature/anchor validation و تأییدکنندهٔ مستقل.
7. **حداقل داده و pseudonymization:** allow/deny fields، ضرورت/هدف، mapping custody، خطر linkability/re-identification، redaction و retention.

**وضعیت اقدام:** این ثبت مستنداتی است؛ migration، schema، کد، DB، تست runtime، Docker/Compose، شبکه یا سرویس بیرونی تغییر/اجرا نشده است. هیچ تأیید انسانی/تخصصی جعل نشده، هیچ PASS جدیدی اعلام نمی‌شود و `ClinicalGuard` همچنان `DENY-BY-DEFAULT` است.
