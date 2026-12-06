# پیشنهاد معماری نهایی Audit — طرح اجرایی برای تصویب

**وضعیت:** پیشنهاد طراحی؛ **تصویب نشده، پیاده‌سازی نشده و مجوز فعال‌سازی نیست.** مبنا: `docs/audit-architecture-review-fa.md` و بازبینی read-only سورس فعلی در checkout. هیچ کد، SQL، migration، schema، تنظیم یا قابلیت اجرایی در این کار تغییر نکرد؛ هیچ تست runtime یا نصب وابستگی/سرویس انجام نشد. `ClinicalGuard` باید deny-by-default بماند و Phase 0 **BLOCKED** است.

## 1. خلاصه تصمیم پیشنهادی

**پیشنهاد برای بررسی/تصویب:** معماری لایه‌ای با **Audit Store مستقل از دیتابیس عملیاتی** به‌عنوان محل ثبت معتبر (system of record)، append-only با مجوز write-only برای سرویس ثبت، و **Hash Chain با anchor امضاشدهٔ دوره‌ای در ذخیره‌سازی WORM** برای کشف دستکاری و تاب‌آوری در برابر حذف. این یک انتخاب پیشنهادی است، نه راهکار مصوب.

دلیل: نیاز محصول، گزارش حسابرسی غیرقابل‌حذف می‌خواهد. append-only در همان DB جلوی حذف cascade مستقیم را می‌گیرد اگر درست طراحی شود، اما مدیر DB/migration/backup همچنان مرز اعتماد است. Audit Store مرز دسترسی/خرابی جدا می‌سازد. Hash chain و WORM به‌ترتیب تغییر/حذف را در زنجیره قابل کشف می‌کنند و نسخهٔ خارج از DB را در برابر حذف دشوارتر می‌سازند. هیچ‌کدام به‌تنهایی «غیرقابل‌حذف مطلق» را تضمین نمی‌کند؛ هزینه، عملیات و ریسک حریم خصوصی بیشتر است، بنابراین انتخاب نهایی نیازمند Security، DBA، Privacy/Legal و Platform approval است.

## 2. مبنای فعلی و ریسک‌های موجود

بررسی سند audit و سورس نشان می‌دهد:

- `clinical.access_log` فعلی فقط `create/list/read`، `record_id`, `slot_id`, `actor`, `action`, `at` دارد؛ `record_id` به `clinical.records` با `ON DELETE CASCADE` وصل است. حذف parent record می‌تواند access log را پاک کند. `slot_id` FK ندارد.
- `clinical.records.slot_id` به slot با `ON DELETE RESTRICT` و `professional_id` به staff با FK پیش‌فرض متصل است؛ حذف slot/staff مرجع‌دار محدود می‌شود، اما این، audit را immutable نمی‌کند.
- `contact_status_events.request_id → contact_requests` با cascade است؛ تاریخچه با حذف درخواست از بین می‌رود. actor تغییر status از context تراکنش می‌آید؛ eventهای public/baseline ممکن است actor نداشته باشند.
- `attendance_events` و `session_moves` event-like history دارند، ولی migrationهای `down()` آن‌ها را DROP می‌کنند؛ tamper protection مستقل ندارند.
- Refund workflow (`cancellation_reviews`, `refund_receipts`, `refund_inquiries`, `inquiry_replies`) دارای cascade chain است و بخشی از stateها UPDATE می‌شوند؛ event audit جامع و immutable نیست.
- `ON DELETE SET NULL` در migrations بررسی‌شده پیدا نشد. FK بدون action صریح معمولاً NO ACTION در PostgreSQL است. schema runtime بررسی نشده است.
- API مستقیم برای UPDATE/DELETE `clinical.access_log` دیده نشد؛ DB owner، SQL دستی، cascade، migration rollback و restore همچنان قادر به حذف/تغییرند.
- source eventهای emergency access، تغییر assignment/revoke، تغییر نقش/مجوز، export و عملیات مدیریتی را پوشش نمی‌دهد. `ClinicalGuard` در کد فعلی unconditional 403 است؛ مسیرهای read/list/create بسته‌اند.

مرجع تفصیلی جدول‌ها، routeها و رفتار حذف: `docs/audit-architecture-review-fa.md`. شواهد کد repo معادل schema بالفعل DB نیست.

## 3. طبقه‌بندی سه معماری

ارزیابی کیفی با فرض نیاز بالا به integrity و داده بالینی حساس؛ هزینه واقعی به حجم، vendor، SLA و jurisdiction بستگی دارد و هنوز برآورد نشده.

| معیار | ۱) Append-only audit table در همان DB | ۲) Audit Store مستقل | ۳) WORM یا Hash Chain |
|---|---|---|---|
| امنیت/مرز اعتماد | متوسط: نقش DB جدا، INSERT-only، trigger و DDL controls؛ DB owner و superuser می‌توانند bypass کنند | بالاتر از همان DB در برابر compromise یک‌طرفه؛ write-only ingress و read-only audit؛ همچنان به admin/service credentials وابسته | WORM مقاومت حذف بالا در سطح object retention؛ hash chain تغییر را تشخیص می‌دهد نه جلوگیری؛ key/storage admin هنوز در threat model |
| هزینه | کم تا متوسط، استفاده از DB جاری | متوسط تا بالا: سرویس/DB/monitoring/backup/HA جدا و عملیات جدید | متوسط تا بالا؛ WORM storage/retention fee یا key management/verification service؛ ترکیب با store هزینه را می‌افزاید |
| پیچیدگی | کم تا متوسط | بالا: delivery، idempotency، outage، ترتیب، queue/outbox و دو سامانه | بالا: canonical serialization، chain partitioning، key rotation، anchoring، verification و legal retention |
| محدودیت | atomicity app/DB راحت‌تر؛ admin همان DB می‌تواند history را پاک کند؛ partition/table truncate خطر | consistency بین business transaction و event دشوار؛ outage/lag؛ retry duplicate؛ نیاز به fail-closed | WORM لاگ کامل بودن را ثابت نمی‌کند؛ chain بدون anchor قابل بازسازی توسط مهاجم کلیددار؛ deletion قانونی و correction پیچیده |
| حذف آبشاری | با حذف FK cascade و snapshot شناسه قابل حل در همان DB؛ هنوز migration/privileged SQL | مستقل از lifecycle رکورد عملیاتی؛ حذف FKهای cross-store آسان‌تر | بیرون از DB، ولی WORM ممکن است retention قانونی/erasure را سخت کند |
| قابلیت بازیابی | در همان backup DB؛ احتمالاً همان failure domain | backup/replication جدا؛ باید ordering و consistency restore شود | object version retention یا بازسازی chain؛ verification بعد از restore لازم |
| کشف دستکاری | محدود به DB auditing؛ append-only به‌تنهایی evidence نیست | جداسازی actor و storage trail بهتر، اما admin تغییر می‌تواند بی‌اثر کند | Hash chain/HMAC/signature موجب کشف تغییر/delete/reorder تا anchor؛ WORM حفظ نسخه را تقویت می‌کند |
| تناسب پیشنهادی | baseline کم‌هزینه یا outbox موقت | ستون اصلی پیشنهادی | لایه تکمیلی برای anchor/حفظ خارج از DB، نه به‌تنهایی system of record |

## 4. معماری پیشنهادی: سه لایه، بدون تصویب vendor

### 4.1 جریان داده

1. سرویس عملیاتی پس از احراز هویت/مجوز، رویداد با schema versioned به Audit Ingestion ارسال می‌کند؛ payload حداقلی و بدون متن بالینی/credential.
2. Ingestion هویت سرویس را از credentials فنی احراز و actor انسانی/سامانه‌ای را از context تأییدشده دریافت می‌کند؛ actor و caller هر دو ثبت می‌شوند.
3. Audit Store مستقل event را با unique `event_id` و idempotency key ذخیره می‌کند؛ ترتیب chain برای هر `tenant + stream/partition` server-side تخصیص می‌یابد.
4. برای عملیات حساس، سرویس قبل از افشای داده یا اعمال mutation باید receipt پایدار Audit برای `attempt/intent` دریافت کند. پس از نتیجه، event `succeeded/failed` جداگانه ثبت می‌شود. برای عملیات DB که نیاز به atomicity دارند، transactional outbox موقت می‌تواند در همان تراکنش business write شود، ولی outbox خودش Audit Store نهایی نیست؛ حذف/retention outbox باید بعد از receipt تأییدشده باشد.
5. Chain verifier به‌صورت دوره‌ای segmentها را کنترل و root hash را با امضای کلید نگهداری‌شده خارج از DB anchor می‌کند؛ anchor در WORM/object-lock با retention مصوب نوشته می‌شود.
6. Auditor نقش read-only مجزا دارد؛ برنامه عملیاتی اجازه query مستقیم به تمام Audit Store ندارد. alert در صورت gap، write failure، hash mismatch، تأخیر anchor یا تلاش غیرمجاز برای mutation.

### 4.2 مدل داده منطقی پیشنهادی

این schema مفهومی است و **SQL/schema آماده اجرا نیست**.

| فیلد | الزام/هدف |
|---|---|
| `event_id` | UUID تصادفی یکتا، idempotency/deduplication مستقل |
| `schema_version` | نسخه قرارداد event برای تغییرات آینده |
| `tenant/org_id` | مؤسسه یا مرز سازمانی؛ حداقل شناسه لازم |
| `occurred_at` و `recorded_at` | زمان رخداد ادعاشده و زمان پذیرش Audit؛ UTC، server-stamped، clock source/uncertainty monitored |
| `sequence` و `stream_id/partition_id` | ترتیب monotonic در scope تعریف‌شده؛ ordering بین partitionها ادعا نشود |
| `actor_type`, `actor_id_ref` | staff/client/service/system; شناسه pseudonymous یا stable reference؛ username/email/raw token ذخیره نشود |
| `initiator_id_ref`, `approver_id_ref` | actor آغازکننده در برابر approver/ناظر تفکیک شود؛ delegation id در صورت وجود |
| `action`, `event_category` | واژگان ثابت: `read`, `create`, `amend`, `assign`, `revoke`, `approve`, `deny`, `export`, `archive`, `delete_request`, `admin_change`, `emergency_open/close` و غیره |
| `resource_type`, `resource_ref` | نوع منبع + شناسه opaque/pseudonymous؛ FK به رکورد mutable/قابل حذف ممنوع |
| `outcome`, `reason_code` | success/denied/failed/pending، کد علت؛ reason متن آزاد حساس حداقلی/محدود |
| `request_id`, `correlation_id`, `causation_id` | ربط درخواست، workflow و زنجیره علت؛ بدون secret یا داده بالینی |
| `source`, `channel`, `service_version` | API/UI/job/admin tool، client app/service identity، نسخه و محیط |
| `auth_context_ref`, `role_snapshot`, `grant_snapshot_ref` | مجوز مؤثر هنگام رخداد و delegation مرجع‌شده؛ فقط حداقل داده لازم و policy approved |
| `emergency_case_ref` | emergency reason code و case ref؛ جزئیات narrative در منبع بالینی محدود، نه event log عمومی |
| `data_classification`, `privacy_flags` | حساسیت، masking/retention/legal hold category |
| `payload_digest` | hash محتوا/نسخه برای اثبات اتصال به blob نگهداری‌شده؛ متن بالینی را در Audit تکرار نمی‌کند |
| `previous_hash`, `event_hash`, `hash_algorithm`, `key_id`, `signature` | chain integrity; canonical encoding و key version مشخص |
| `anchor_id`, `anchor_time` | مرجع batch root و WORM receipt، پس از anchor |

**عدم ثبت:** raw clinical note, summary content, password, session token, payment secrets, full request body, email/phone/name مگر approval مستدل و حداقل‌سازی. IP/device fingerprint نیز پیش‌فرض ذخیره نشود تا Security/Privacy ضرورت/مدت را تصویب کنند.

### 4.3 ارتباط به رکوردهای عملیاتی

- Audit event به business row با FK سخت وصل نشود؛ cascade نباید Audit را حذف کند.
- برای ارتباط، `resource_type + resource_ref` opaque، snapshot حداقلی، و در صورت نیاز HMAC-based subject reference استفاده شود. کلید mapping identity جدا و دسترسی‌محدود نگهداری شود.
- eventها immutable هستند؛ اصلاح معنایی با event جبرانی جدید، `supersedes_event_id` یا `correlation_id` انجام شود، نه UPDATE گذشته.
- در صورت حذف قانونی business record، event حداقلی با subject pseudonymized باقی می‌ماند فقط اگر basis/retention آن تأیید شده باشد؛ mapping قابل حذف یا crypto-shred می‌شود طبق سیاست. اگر قانون حذف event را هم الزام کند، فقط پس از Legal/Privacy approval، tombstone/erasure record غیرشخصی و WORM-compatible فرایند شود. هیچ طرحی نباید با نگهداری hash قابل انتساب، حذف قانونی را دور بزند.

### 4.4 مجوزهای DB و جلوگیری از حذف/بازنویسی

- سرویس برنامه مجوز مستقیم به Audit Store ندارد؛ تنها identity سرویس ingestion با مجوز `append` محدود دارد.
- writer نتواند `SELECT` کامل، `UPDATE`, `DELETE`, `TRUNCATE`, DDL یا تغییر retention انجام دهد. reader مجوز read-only و scope دارد.
- schema/object owner و migration identity از runtime writer جدا و در دسترس اپراتورهای محدود؛ migrationهای destructive ممنوع‌اند مگر change approval، backup/anchor verification، two-person approval و maintenance record.
- حذف parent در operational DB هرگز FK/cascade به Audit Store ایجاد نکند. در همان DB/outbox موقت نیز event row بدون cascade و بدون FK وابسته باشد.
- revoke user account: audit actor reference stable pseudonymous remains; identity mapping may be erased/anonymized as legally approved. FK به staff/client account برای actor منع شود.
- محدودیت truncate/drop را در grant/policy و monitoring پوشش دهید؛ trigger دفاعی کنترل فرعی است، نه سد در برابر superuser.
- برای جداول legacy `clinical.access_log`, `contact_status_events`, `attendance_events`, `session_moves` و refund evidence، cascade chains و `down()` های drop در مرحله migration/review جداگانه مدیریت شوند؛ تا زمانی که design تصویب نشده حذف legacy/migration rollback انجام نشود.

## 5. پوشش رویداد الزامی

هر event باید actor/system identity، زمان، action، resource ref، نتیجه، source و correlation داشته باشد. رویدادهای denied/failed نیز ثبت شوند؛ متن حساس درخواست ثبت نشود.

| دسته | رویدادهای حداقلی پیشنهادی |
|---|---|
| پرونده | read/list/export attempt و نتیجه؛ create؛ amendment با نسخه قبلی/جدید به شکل digest و author؛ archive/restore؛ درخواست حذف و تصمیم/اجرای آن |
| دسترسی اضطراری | درخواست، actor، approver/eligibility، reason code، آغاز/پایان، resource scope، هر action در session، revoke و post-review؛ denied emergency attempts |
| assignment | ایجاد/تغییر/پایان assignment، مراجع و متخصص با opaque refs، initiator/approver، زمان مؤثر، revoke قبلی، شکست propagation/cache/session |
| RBAC | role/permission create/change/disable، انتساب/لغو grant، delegation آغاز/پایان، تغییر scope، actor و approver، before/after digest |
| عملیات مدیریتی | شعب/service/policy/CMS/setting تغییر حساس، export، حساب staff deactivate/reactivate، تغییر privilege، اجرای bulk broadcast؛ reason و approval در موارد لازم |
| مالی | checkout/verify outcome، POS match/mismatch، cancellation decision، refund proposal/approval/rejection/manual execution و receipt reference، settlement status؛ بدون PAN/gateway secret |
| حذف و lifecycle داده | deletion request، legal decision، export/correction, archive, retention action, legal hold, purge result و proof؛ به‌صورت pseudonymous و کمینه |
| زیرساخت Audit | auth success/failure به ingestion/admin, unauthorized mutation attempt, writer outage, queue lag, hash mismatch, anchor/backup/restore verification, config/key rotation |

برای «مشاهده» لازم است حداقل قبل از افشای resource، intent/attempt ثبت شود؛ نتیجهٔ موفق/خطا نیز event مجزا باشد. سیاست عدم ثبت متن کلینیکی و حداقل‌سازی metadata بر completeness مقدم نیست، اما موارد مجاز باید security/privacy approve شوند.

## 6. شکست عملیات و fail-closed

- عملیات clinical read/export/create/amend، emergency، grant/assignment و مالی حساس تا دریافت durable acknowledgement برای event attempt اجازه ادامه نداشته باشند؛ Audit Store در دسترس نیست → عملیات حساس fail closed، `ClinicalGuard` بدون تغییر deny.
- در failure، درخواست داده را برنگرداند؛ پاسخ امن/عمومی، correlation id غیرحساس و alert ارسال شود. خود failure با buffer محدود/محافظت‌شده ثبت و پس از بازیابی ارسال شود؛ buffer نباید تبدیل به مخزن بی‌حد یا خارج policy شود.
- idempotency با `event_id`; retry همان event را duplicate نکند. gap sequence/duplicateها monitor شوند.
- پس از business mutation موفق و عدم ثبت result event، durable outbox یا reconciliation باید inconsistency را حل کند؛ action حساس نباید «موفق» به کاربر اعلام شود تا audit receipt/result قابل اثبات باشد.
- برای public/low-risk operations سیاست outage جداگانه ممکن است لازم باشد؛ exception فقط با threat model و owner approval، نه fallback خاموش به log محلی.

## 7. Hash chain، anchor و تشخیص دستکاری

- Canonical serialization نسخه‌دار (مثلاً deterministic JSON/CBOR پس از انتخاب فنی) و الگوریتم hash/signature مصوب؛ فرمت نهایی OPEN فنی.
- هر رویداد `event_hash = H(canonical(event fields) || previous_hash)` با chain per tenant/partition. در صورت parallelism، partition count/ordering semantics صریح شود.
- هر بازهٔ زمانی یا تعداد ثابت، root/Merkle root محاسبه و با کلیدی در KMS/HSM تحت custody جدا امضا شود؛ کلید نباید در DB یا container برنامه باشد.
- signed root، range/sequence و metadata غیرحساس در WORM/object lock خارج از trust boundary ثبت شود؛ vendor، jurisdiction و retention هنوز انتخاب نشده.
- verifier مستقل chain، gap، duplicate، order، signature، anchor presence و WORM receipt را با هشدار عملیاتی بررسی کند؛ خروجی verification نیز audit شود.
- Hash chain فقط tampering بعد از anchor یا key compromise را در حدود مدل تشخیص می‌دهد؛ اگر مهاجم قبل از anchor آخرین segment را حذف یا کلید را تصاحب کند، خطر residual است. Anchor cadence و alert SLA باید approval بگیرند.

## 8. Backup، Restore و recovery

- Audit Store و WORM anchors در failure domain جدا از operational DB؛ backup encryption، key separation، retention/legal hold و access logging لازم.
- backup شامل event ranges، sequence cursor، chain head، signing-key version references و verifier metadata باشد؛ secret signing keys خارج backup data plane و recovery از طریق key custody process.
- restore به staging isolated: restore event store، verify entire chain/anchors، compare ranges/counts، confirm no missing/duplicate sequences، سپس read-only acceptance و authorized cutover.
- WORM copy و backup نباید امکان بازنویسی anchor را بدهند؛ recovery credential از runtime writer جدا باشد و recovery خودش event ثبت کند.
- RPO/RTO برای event ingest و read جدا تعیین؛ pending events/outbox replay با idempotency و order check.
- تست DR دوره‌ای با synthetic events؛ هیچ داده واقعی تا privacy/security approval.

## 9. حذف قانونی اطلاعات مراجع و کمینه‌سازی Audit

1. Legal/Privacy تعریف کند کدام اطلاعات باید حذف، کدام سوابق باید نگهداری، و مبنای/مدت retention چیست؛ هیچ مدت یا استثنا از معماری حدس زده نشود.
2. Audit event شامل حداقل pseudonymous `subject_ref`, action, timestamps و policy code باشد؛ نام، شماره تماس، clinical narrative و payload کامل وارد نشود.
3. جدول mapping بین subject_ref و هویت واقعی جدا از Audit Store، رمزگذاری‌شده و با grant محدود نگهداری شود؛ mapping deletion/crypto-erasure پس از approval می‌تواند پیوند مستقیم را قطع کند، اما event hash غیرقابل‌انتساب بودن را خودبه‌خود تضمین نمی‌کند.
4. درخواست حذف/پاسخ/اجرای قانونی به‌صورت event کمینه ثبت شود؛ اگر حتی subject ref قابل شناسایی است، legal/privacy retention exception/erasure باید صریح بررسی شود. در صورت الزام حذف Audit data، WORM retention باید دارای فرایند قانونی/retention lock قابل قبول باشد؛ هیچ راه دورزننده‌ای فرض نشود.
5. hash دادهٔ شخصی هم می‌تواند داده شخصی/قابل dictionary attack باشد؛ HMAC keyed ref، کلید مجزا و policy rotation/erasure بررسی شود. hash خام شماره/شناسه ذخیره نشود.
6. حذف نرم‌افزاری باید اثر روی replica، backups، index، cache، exports و WORM copies را پوشش دهد؛ proof با event غیرشخصی ثبت شود، مشروط به تأیید حقوقی.

## 10. مرحله‌بندی مهاجرت (طرح آینده، هیچ مرحله‌ای اجرا نشده)

### Stage 0 — Governance و inventory
مالک Security، DBA، Clinical، Privacy/Legal و Platform تعیین؛ data classification/retention، threat model، event taxonomy، RPO/RTO، trust boundary، vendor constraints و risk acceptance تصویب. schema واقعی DB و privilegeها در محیط مجاز inventory شوند.

### Stage 1 — قرارداد event و prototype synthetic
تعریف schema/versioning، canonicalization، pseudonymous refs، failure semantics، event catalogue و verification tool. Design review بدون production data؛ threat-model مستقل. انتخاب vendor/technology هنوز تصمیم سازمانی است.

### Stage 2 — Audit Store و security boundary
فراهم‌سازی environment جدا، service identities، write-only ingestion، read-only auditor، DDL/migration role separation، encryption/key management، monitoring و backup. فقط synthetic events.

### Stage 3 — Dual-write/transactional outbox و coverage
افزودن coverage اول برای low-risk operational audit، سپس clinical/financial فقط بعد از approval. در هر مرحله old log و new store را با reconciliation مقایسه کنید. Fail closed برای عملیات حساس. هیچ تغییر به guard تا approvals جداگانه.

### Stage 4 — Hash chain/anchor/WORM
Enable hashing/versioned canonical form، signed checkpoints، WORM retention و independent verifier؛ restore drill، tamper simulation، key rotation/recovery و alert runbook.

### Stage 5 — Legacy event migration
از legacy logs/event tables snapshot immutable با count/ID range/hash تهیه؛ origin/schema limitations و gaps را label کنید، داده قبلی را به‌عنوان کامل/قطعی بازسازی نکنید. Import با provenance=`legacy`, imported_at, source table, original IDs و verification evidence. پس از reconciliation و approval، روابط cascade را در migration آینده حذف/جایگزین کنید؛ در این سند هیچ SQL یا migration آماده اجرا ارائه نمی‌شود.

### Stage 6 — Cutover و retirement
Cutover فقط پس از acceptance امضاشده؛ writer قدیمی غیرفعال، retention/archive plan ثبت، rollback بدون پاک‌کردن eventها طراحی؛ جدول legacy فقط پس از قانونی/security approval و evidence preservation retirement شود. `down()` destructive برای Audit ممنوع یا نیازمند فرآیند دو نفره/محدودیت عملیاتی است.

## 11. معیارهای پذیرش و تست‌های لازم در آینده

**هیچ تستی در این نوبت اجرا نشده است.** تست‌ها آینده‌اند، در محیط غیرتولیدی و با داده synthetic، و نیازمند approval و DB target مشخص.

| ID | معیار PASS پیشنهادی | نوع آزمون/مدرک |
|---|---|---|
| AUD-AC-01 | هر event اجباری موفق/ناموفق/denied با actor، وقت، action، resource ref، outcome و correlation معتبر ثبت شود؛ payload حساس وجود نداشته باشد | unit + integration coverage matrix، schema validation |
| AUD-AC-02 | حذف clinical record/client/staff/slot/contact/refund parent نتواند event نهایی Audit را حذف/تغییر دهد؛ cascade graph audit store = none | synthetic DB FK/deletion tests، runtime catalog inspection |
| AUD-AC-03 | writer runtime قادر به SELECT غیرمجاز، UPDATE، DELETE، TRUNCATE، DDL، DROP، retention change یا purge نباشد؛ mutation attempts fail و alert شوند | privilege tests با نقش‌های واقعی DB (نه owner) |
| AUD-AC-04 | تغییر role/assignment و revoke فوری، emergency access و approver/reason/action، و clinical read/export در event coverage قابل ردیابی باشند | API/integration tests پس از approvals؛ clinical مثبت هنوز خاموش تا approval |
| AUD-AC-05 | هنگام unavailable بودن Audit Store، عملیات حساس هیچ داده/تغییری را بدون durable audit acknowledgment افشا/تأیید نکند؛ recovery/retry duplicate نسازد | fault injection، timeout/outage، idempotency test |
| AUD-AC-06 | حذف/تغییر/reorder/gap/duplicate event در chain با verifier تشخیص و alert شود؛ قبل/بعد آخرین anchor residual risk مشخص باشد | synthetic tamper injection؛ signed root verification |
| AUD-AC-07 | کلید rotation/revocation و signer compromise recovery بدون تغییر خاموش تاریخچه قابل اثبات باشد | key lifecycle/recovery exercise |
| AUD-AC-08 | backup/restore تمام event ranges و chain head را restore کند؛ anchor/WORM verify، gap/duplicate = صفر، RPO/RTO مصوب پاس | isolated DR drill و گزارش signed |
| AUD-AC-09 | legal deletion در synthetic identity، mapping removal/crypto-shred، retained minimal audit، backup/WORM policy و عدم disclosure را مطابق مصوبه اجرا کند | privacy/legal test case signoff؛ نه production data |
| AUD-AC-10 | migration legacy eventها count/hash/provenance را حفظ کند و historical gaps را صادقانه label کند؛ rollback مسیر حذف audit نداشته باشد | migration rehearsal، parity report و DBA/security signoff |
| AUD-AC-11 | event order و partition behavior در load/concurrency هدف و queue outage/replay سالم باشد | load/chaos tests؛ معیار SLA مصوب |
| AUD-AC-12 | audit reader فقط scope مصوب را بخواند، report/export هم رویداد ثبت کند؛ هیچ API عملیاتی و مدیریتی امکان ویرایش/حذف ندارد | RBAC/API negative tests و access review |

## 12. تصمیم‌های لازم و مسئولیت‌ها

### نیازمند مسئول امنیت
- threat model و انتخاب نهایی trust boundary؛ Audit Store separation، writer/reader/admin roles و incident response.
- hash/signature algorithms، key custody، HSM/KMS/vendor، anchor cadence، WORM configuration، tamper alerting و residual risk acceptance.
- actor attribution، denied events، metadata minimization، no secret/PHI, access to audit, admin access logging.

### نیازمند DBA/Platform
- DB roles/ownership، FK redesign، no-cascade guarantees، migration/drop/truncate safeguards، transactional outbox/consistency.
- storage/replication/backup/restore، RPO/RTO، capacity/partitioning، order/idempotency, failover, operational runbooks.
- WORM service/vendor feasibility، encryption, key separation, retention lock, outage and disaster recovery.

### نیازمند Legal/Privacy/Clinical/Product
- داده‌هایی که می‌توان/باید نگه داشت، retention/erasure، privacy rights، summary access/content، lawful hold.
- emergency reasons and post-review، clinical event scope، subject pseudonymization و اینکه retained audit بعد از deletion قانونی باشد یا نه.
- مشخص‌کردن مسئول رسمی امنیت/حریم خصوصی و clinical approver، هر دو هنوز در اسناد pending هستند.

## 13. ریسک‌های باقی‌مانده و نتیجه

- provider و jurisdiction WORM/خارجی انتخاب نشده؛ هزینه/قانون/availability قابل نهایی‌کردن نیست.
- ضمانت «غیرقابل‌حذف مطلق» وجود ندارد مقابل compromise کامل هر دو trust domain، signing key، cloud/root operator یا الزام قانونی حذف؛ باید threat boundary و residual risk پذیرفته شود.
- Audit Store مستقل دسترس‌پذیری/latency و dual-write consistency می‌افزاید؛ fail-closed ممکن است عملیات حیاتی را متوقف کند؛ fail-open می‌تواند ممیزی را ناقص کند.
- Hash chain per partition ترتیب جهانی ندارد و آخرین segment تا anchor آسیب‌پذیرتر است؛ anchor cadence، key loss/rotation، clock drift و canonicalization باید حل شود.
- نگهداری شناسه‌های pseudonymous/hash همچنان می‌تواند داده شخصی تلقی شود؛ privacy/legal signoff لازم.
- schema زنده، DB privileges، backup storage و runtime migration در این بررسی اجرا/تأیید نشده‌اند؛ migrationهای فعلی دارای cascade/drop باقی‌اند.
- `docs/security-fa.md` ادعاهای logging بالینی گسترده‌تری دارد از آنچه source فعلی و `ClinicalGuard` بسته اثبات می‌کنند؛ مستندات اجرایی باید پس از بازبینی فنی همسان شوند.

**معماری پیشنهادی:** Audit Store مستقل و append-only به‌عنوان source of record، به‌علاوهٔ hash-chain checkpoints امضاشده و WORM anchor به‌عنوان لایهٔ تشخیص/حفظ خارج از DB؛ پذیرش نهایی فقط پس از Security + DBA + Platform + Privacy/Legal approval. تا آن زمان این صرفاً proposal است، Audit فعلی تضمین غیرقابل‌حذف ندارد، `ClinicalGuard` deny-by-default می‌ماند و Phase 0 **BLOCKED** است.
