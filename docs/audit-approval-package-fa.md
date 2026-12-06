# بستهٔ تصمیم‌گیری و تصویب معماری Audit

**وضعیت بسته:** `PROPOSED — NOT APPROVED`  
**وابسته به:** `docs/audit-final-architecture-proposal-fa.md`, `docs/audit-architecture-review-fa.md` و `docs/phase0-final-readiness-report-fa.md`.  
**اثر اجرایی:** ندارد. این بسته طرحی برای تصمیم انسانی است؛ به‌تنهایی مجوز پیاده‌سازی، migration، فعال‌سازی clinical، استفاده از داده واقعی یا عبور Gate نیست. `ClinicalGuard` deny-by-default باقی می‌ماند و Phase 0 **BLOCKED** است.

> فرم‌های تصمیم/امضا عمداً خالی‌اند. هیچ نام، تاریخ، وضعیت تأیید یا توضیحی از طرف مسئولان جعل یا تکمیل نشده است.

## 1. تصمیم درخواستی

بررسی و در صورت صلاحدید تصویب معماری لایه‌ای زیر:

1. **Audit Store مستقل** از دیتابیس عملیاتی به‌عنوان مرجع رویدادها.
2. **Append-only ingestion** با write-only service identity و دسترسی read-only جداگانه برای auditor؛ مدیر runtime و migration نتوانند eventها را عادی UPDATE/DELETE/TRUNCATE کنند.
3. **Hash Chain/checkpoint امضاشده** برای کشف تغییر، حذف یا reorder در محدودهٔ تعریف‌شده.
4. **Anchor دوره‌ای در WORM/object-lock** خارج از trust boundary اصلی برای حفظ نسخه و مقاوم‌کردن حذف.
5. رویدادها به رکوردهای قابل حذف business با FK/cascade متصل نشوند؛ حداقل شناسهٔ pseudonymous، retention و deletion تابع approval حقوقی/حریم خصوصی.
6. **Fail-closed پیشنهادی** برای عملیات حساس، در صورت ناتوانی از دریافت تأیید durable از Audit Store؛ این سیاست تا تأیید Security/Clinical/DBA پیشنهاد است، نه قاعدهٔ اجرایی مصوب.

هیچ vendor، الگوریتم، jurisdiction، cadence، SLA، retention period یا کلید/سرویس معینی در این سند فرض/انتخاب نشده است.

## 2. ارزیابی گزینه‌ها و تصمیم پیشنهادی

برآورد هزینه کیفی است؛ مبلغ، ظرفیت و SLA بدون حجم event، retention، vendor و jurisdiction قابل برآورد قطعی نیست.

| گزینه | مزیت | ریسک/محدودیت | هزینه/پیچیدگی | مسئولان تصویب |
|---|---|---|---|---|
| Append-only table در همان DB | کم‌هزینه‌تر؛ query و تراکنش ساده‌تر؛ کنترل سریع بر cascade و مجوزهای CRUD | DB owner/superuser/migration می‌تواند bypass کند؛ همان failure/backup domain؛ trigger/grant جلوی operator privileged را تضمین نمی‌کند؛ hash-chain یا نسخه بیرونی ندارد | کم تا متوسط؛ نیاز به DB roles، outbox/transactions و migration controls | DBA + Security؛ Privacy/Legal برای retention و Product برای scope |
| Audit Store جدا | مرز مجوز/خرابی مستقل‌تر؛ writer/read separation؛ وابستگی Audit به lifecycle business row کاهش می‌یابد | dual-write consistency، queue/lag/retry/order/idempotency؛ outage ممکن است عملیات را متوقف کند؛ Admin همان store همچنان تهدید است | متوسط تا بالا؛ سرویس/DB مجزا، monitoring، replication, backup/restore و عملیات | Security + DBA/Platform؛ Clinical برای داده حساس؛ Privacy/Legal برای location/retention |
| WORM/object-lock | نگهداری نسخه خارج از DB و دشوارتر شدن پاک‌کردن/بازنویسی در مدت lock | completeness را ثابت نمی‌کند؛ lock ممکن است با حذف قانونی تعارض کند؛ provider/root admin، retention configuration و jurisdiction ریسک‌اند | متوسط تا بالا و وابسته به حجم/مدت/vendor؛ عملیاتی و قراردادی | Security + Platform + Legal/Privacy + DBA |
| Hash Chain + signed checkpoint | کشف تغییر، حذف، gap یا reorder تا آخرین anchor؛ proof قابل verify مستقل | به‌تنهایی جلوی حذف را نمی‌گیرد؛ بازه قبل از anchor آسیب‌پذیرتر؛ key compromise، truncation، canonicalization و partition ordering | متوسط تا بالا؛ verifier، key custody, rotation, anchor/alert operations | Security + DBA/Platform؛ Legal برای نگهداری evidence |
| **پیشنهاد ترکیبی: Audit Store append-only + hash chain + WORM anchor** | تفکیک ثبت، پیشگیری از تغییر معمول، کشف دستکاری و حفظ نسخه خارج DB؛ دفاع چندلایه | بیشترین پیچیدگی؛ consistency/failure modes؛ اطمینان مطلق در برابر compromise کامل یا الزام erasure نمی‌دهد؛ هزینه و privacy burden | بالا؛ نیازمند ظرفیت‌سنجی/هزینه‌سنجی و runbook | Security، DBA/Platform، Clinical، Privacy/Legal و Product؛ تصویب همگی در حوزه مربوط |

**وضعیت انتخاب:** گزینه ترکیبی **PROPOSED** است. اگر مسئولان آن را نپذیرند، گزینه جایگزین و ریسک باقی‌مانده باید در همین بسته یا نسخه‌دار بعدی ثبت و امضا شود؛ پیش‌فرض فنی به‌تنهایی approval نیست.

### فرم تصمیم معماری

- تصمیم مورد بررسی: ______________________________
- گزینه منتخب/ردشده: ______________________________
- دلیل و threat boundary: ______________________________
- ریسک پذیرفته‌شده/کنترل جبرانی: ______________________________
- نام مسئول تصمیم‌گیر: ______________________________
- سمت/دامنه اختیار: ______________________________
- تاریخ تصمیم: ______________________________
- وضعیت: `OPEN / APPROVED / REJECTED / DEFERRED` (یکی انتخاب شود): __________________
- توضیحات/شرایط/انقضای approval: ______________________________

## 3. سیاست پیشنهادی قطعی برای Audit Store outage

### 3.1 پیش‌فرض پیشنهادی

تا تصویب رسمی، **fail-closed را design proposal** در نظر بگیرید: عملیات حساس نباید داده حساس افشا یا mutation حساس را موفق اعلام کند، مگر آنکه Audit Store برای attempt/intent یک durable acknowledgement بدهد. پس از نتیجه نیز event outcome باید ثبت یا از مسیر transactional outbox/reconciliation قابل اثبات باشد. **این policy در runtime تصویب یا اجرا نشده است.**

### 3.2 عملیات حساس مشمول fail-closed پیشنهادی

- clinical read/list/export/create/amend/archive/restore و deletion workflow؛
- emergency access: آغاز، هر مشاهده/عمل، پایان و post-review؛
- ایجاد/تغییر/لغو assignment، تغییر role/permission/delegation و revoke؛
- مدیریت محرمانگی/consent، تغییر سیاست retention یا legal hold؛
- refund approval/execution، POS reconciliation adjustment، تسویه و تغییر حساس مالی؛
- export گزارش‌های حاوی داده حساس، تغییرات privileged مدیریتی و عملیات bulk.

در دسترس نبودن Audit Store: عدم تحویل resource/عدم تأیید عملیات، پاسخ غیرحساس با correlation id، ایجاد alert و ثبت تلاش شکست‌خورده اگر buffer محدود/مصوب موجود است. هیچ log محلی خاموش یا fail-open مجاز نیست. Buffer/queue فقط با quota، encryption، expiry و replay/idempotency approval؛ buffer خودش مرجع نهایی نمی‌شود.

برای عملیات عمومی کم‌ریسک ممکن است رفتار availability متفاوت پیشنهاد شود، اما تا threat model/owner approval، استثنا تعریف نشده است. خطای Audit به‌خودی‌خود نباید متن بالینی یا credential را در خطا/log دیگری آشکار کند.

### فرم تصویب outage policy

- scope عملیات حساس (تأیید/اصلاح): ______________________________
- سیاست پیشنهادی: `FAIL-CLOSED` / جایگزین با استدلال: __________________
- مجازبودن buffer/outbox و حدود آن: ______________________________
- رفتار recovery/replay و حداکثر تأخیر: ______________________________
- مسئول Security: __________________ تاریخ: __________ وضعیت: ______ توضیحات: ______
- مسئول Clinical: __________________ تاریخ: __________ وضعیت: ______ توضیحات: ______
- DBA/Platform: ___________________ تاریخ: __________ وضعیت: ______ توضیحات: ______

## 4. تفکیک دقیق مجوزها

| هویت | مجوز پیشنهادی | ممنوعیت پیشنهادی | تأیید/کنترل لازم |
|---|---|---|---|
| **Writer/Ingestion service** | احراز service identity؛ append eventهای schema-valid؛ idempotency lookup محدود به همان `event_id`; دریافت receipt | بدون query آزاد تمام رویدادها؛ بدون UPDATE/DELETE/TRUNCATE/DDL/DROP، تغییر retention، read raw clinical data، مدیریت کلید امضا یا تغییر policy | Security/DBA؛ mTLS/credential mechanism طبق انتخاب سازمانی؛ rate limits، schema validation، audit روی writer |
| **Reader/Auditor** | read-only؛ query scope/role موجه؛ export کنترل‌شده؛ مشاهده verification reports | بدون append business event جعلی، UPDATE/DELETE، DDL، تغییر ACL/retention، دسترسی خارج از scope | Security + Clinical/Privacy؛ تفکیک auditor و subject data; read/export خود audit شود |
| **Operational application** | ارسال event از ingestion API و خواندن receipt لازم برای flow | هیچ اتصال owner credential یا direct mutation/query به store | Security/DBA؛ service boundary و secrets custody |
| **DB/schema owner** | migration/configuration فقط از مسیر change-controlled و maintenance window؛ backup/restore وظیفه‌ای | استفاده روزمره از owner؛ حذف event، truncate، تغییر retention یا DDL یک‌نفره | DBA lead + Security؛ دو نفره، ticket، break-glass, immutable record و post-review |
| **Key custodian/signer** | امضای checkpoint از طریق KMS/HSM interface؛ key lifecycle محدود | export کلید خصوصی، استفاده از کلید در app container، writer access به signing key | Security; دو نفره برای key admin؛ key usage log |
| **Backup/Recovery identity** | backup و restore در محدودهٔ مجاز؛ read/restore evidence | runtime writer credentials؛ پاک‌کردن WORM/anchor یا تغییر chain history | DBA/Platform + Security; isolated credentials, break-glass trail |
| **Platform/WORM admin** | storage lifecycle/availability طبق policy مصوب | تغییر بی‌ردپای retention lock یا حذف anchor؛ app runtime access | Platform + Legal/Privacy + Security؛ provider controls و evidence |

**اصل:** مدیر سامانه یا مدیر اصلی محصول نباید به‌طور ضمنی مجوز حذف/ویرایش Audit داشته باشد. تعریف roleهای مجاز فقط پس از approval سازمانی، امنیتی و حقوقی انجام شود.

## 5. کلید امضا، rotation، backup و recovery

### پیشنهاد کنترل‌ها

1. کلید خصوصی امضا در KMS/HSM یا معادل تحت مدیریت سازمان؛ vendor هنوز انتخاب نشده. کلید در DB، source code، container env یا backup معمولی ذخیره نشود.
2. کلیدهای encryption و signing جدا؛ کلید HMAC subject pseudonymization نیز جدا از signing و قابل rotation/erasure.
3. هر signature دارای `key_id`, algorithm/version و validity metadata باشد؛ public verification keys و تاریخچه key state برای بررسی آتی محفوظ بماند.
4. Rotation دوره‌ای بر اساس key policy مصوب و رویدادهای compromise؛ checkpointهای جدید با کلید جدید امضا شوند، chain گذشته بازنویسی/دوباره امضا نشود. key transition event به کلید قدیم/جدید ارجاع دهد و با هر دو اعتبارسنجی/ثبت شود اگر policy تأیید کرد.
5. Revocation/compromise: کلید جاری disable، نقطه شروع احتمالی compromise تعیین، آخرین anchor معتبر identify، verifier هشدار دهد؛ recovery با کلید تازه و incident record، نه بازسازی خاموش chain.
6. Backup شامل key references، signer metadata، public keys، chain heads و verifier config است؛ private key backup فقط در قالب کنترل‌شدهٔ KMS/HSM escrow با quorum و custodianهای مجزا، نه فایل backup اپلیکیشن. بازیابی باید با دو نفر و رویداد audit مستقل باشد.
7. قبل از قطع/تعویض سرویس کلید، قابلیت verify امضاهای تاریخی و recovery plan آزمایش مصنوعی شود؛ امضای قدیمی تا پایان retention قابل verify بماند یا اثر از دست رفتن کلید رسماً پذیرفته شود.
8. Rotation cadence، الگوریتم، quorum، RTO، escrow، provider و retention **تصمیم باز امنیتی/DBA/Platform** هستند؛ این بسته مقادیر را حدس نمی‌زند.

### فرم تصمیم Key Management

| تصمیم | مقدار/پیشنهاد | نام مسئول | تاریخ | وضعیت | توضیحات/شرایط |
|---|---|---|---|---|---|
| KMS/HSM/provider و jurisdiction | OPEN | __________ | __________ | OPEN | __________ |
| الگوریتم امضا/hash و canonicalization | OPEN | __________ | __________ | OPEN | __________ |
| rotation cadence و رویدادهای compromise | OPEN | __________ | __________ | OPEN | __________ |
| custodian/quorum و separation of duties | OPEN | __________ | __________ | OPEN | __________ |
| backup/escrow/recovery/RTO | OPEN | __________ | __________ | OPEN | __________ |
| key revocation و verify تاریخچه | OPEN | __________ | __________ | OPEN | __________ |

## 6. حذف قانونی و privacy-by-design

- در event payload پیش‌فرض **نام، موبایل، ایمیل، متن پرونده، خلاصه درمان، تصویر/مدرک، token، credential، PAN یا بدنه کامل درخواست وارد نشود**.
- از `subject_ref` pseudonymous و opaque resource ID استفاده شود. HMAC keyed reference می‌تواند dictionary attack ساده را کاهش دهد، اما همچنان ممکن است داده شخصی تلقی شود؛ کلید mapping جدا، scope محدود و erasure plan لازم است.
- payload فقط action/outcome/reason code/ضروریات امنیتی حداقلی ثبت کند؛ emergency reason ترجیحاً code باشد. متن توضیح آزاد در سامانه بالینی محدود بماند و در Audit Store کپی نشود.
- Legal/Privacy باید قبل از اجرا تعیین کنند: دسته‌های رویداد قابل نگهداری، مبنای قانونی، مدت، دسترسی audit، legal hold، تعامل با حق حذف، داده‌هایی که باید anonymize/delete شوند، و رفتار replica/backup/WORM.
- در درخواست حذف: هویت ابتدا در mapping service بررسی؛ business payload مطابق تصمیم حقوقی حذف/ناشناس می‌شود؛ نگهداری event حداقلی فقط با basis و مدت تأییدشده؛ mapping یا کلید subject ref طبق مصوبه حذف/crypto-shred؛ یک deletion outcome کمینه و غیرقابل‌شناسایی ثبت می‌شود، فقط اگر Legal تصویب کند.
- WORM retention lock یا signed hash نباید برای دورزدن حق حذف استفاده شود. اگر erasure با immutability تعارض دارد، توقف workflow و ارجاع به Legal/Privacy الزامی است؛ تصمیم خودکار فرض نشود.
- گزارش Audit و export آن خودشان داده حساس‌اند؛ دسترسی read، search، export و decrypt mapping نیز event شود و توسط reader/admin قابل پاک‌کردن نباشد.

### فرم تصویب privacy/deletion

- دسته داده و eventهای مجاز: ______________________________
- subject_ref و امکان شناسایی مجدد: ______________________________
- retention قانونی و trigger آغاز: ______________________________
- فرایند حذف mapping/business data/backups/WORM: ______________________________
- legal hold/استثنا و مجوز: ______________________________
- مسئول Legal: __________ تاریخ: ______ وضعیت: ______ توضیحات: ______
- مسئول Privacy: _________ تاریخ: ______ وضعیت: ______ توضیحات: ______
- مسئول Clinical: ________ تاریخ: ______ وضعیت: ______ توضیحات: ______

## 7. چک‌لیست قابل تأیید AUD-AC-01 تا AUD-AC-12

**قاعده:** هر خانهٔ status و مسئول عمداً خالی است؛ پس از پیاده‌سازی، مدرک اجرایی/نسخه/environment و sign-off باید افزوده شود. طراحی حاضر هیچ موردی را PASS نمی‌کند.

| ID | چک‌لیست قبولی | مدرک موردنیاز برای امضا | نام مسئول | تاریخ | وضعیت | توضیحات/شرط |
|---|---|---|---|---|---|---|
| AUD-AC-01 | [ ] رویدادهای اجباری success/failure/denied actor/time/action/resource/outcome/correlation دارند و payload حساس ندارند | Coverage matrix، نمونه event مصنوعی، schema validation و redaction evidence | ______ | ______ | OPEN | ______ |
| AUD-AC-02 | [ ] حذف parentهای clinical/client/staff/slot/contact/refund نمی‌تواند Audit Store را cascade-delete کند | FK/catalog inventory و synthetic deletion test؛ cascade graph بدون مسیر حذف Audit | ______ | ______ | OPEN | ______ |
| AUD-AC-03 | [ ] writer runtime قادر به SELECT غیرمجاز، UPDATE/DELETE/TRUNCATE/DDL/DROP یا تغییر retention نیست | آزمون grants با identities واقعی غیر-owner؛ رد عملیات و alert | ______ | ______ | OPEN | ______ |
| AUD-AC-04 | [ ] clinical read/amend/export، emergency، assignment/revoke و role/delegation تماماً event و قابل ردیابی‌اند | API/integration coverage بر محیط مجاز؛ approval clinical/security پیش از positive access | ______ | ______ | OPEN | ______ |
| AUD-AC-05 | [ ] قطع Audit Store باعث عدم افشا/عدم تأیید عملیات حساس بدون durable acknowledgement و retry تکرارنشدنی می‌شود | Fault injection، outage/recovery، idempotency و fail-closed evidence | ______ | ______ | OPEN | ______ |
| AUD-AC-06 | [ ] تغییر، حذف، reorder، gap و duplicate در chain تشخیص و alert می‌شود؛ مرز آخرین anchor مشخص است | tamper injection مصنوعی، verifier output، signed anchor check | ______ | ______ | OPEN | ______ |
| AUD-AC-07 | [ ] rotation/revocation/compromise recovery امضاهای تاریخی را verify می‌کند و chain خاموش بازنویسی نمی‌شود | key lifecycle/recovery exercise و dual-control record | ______ | ______ | OPEN | ______ |
| AUD-AC-08 | [ ] restore تمام range/sequence/chain head را برمی‌گرداند؛ anchor، gap، duplicate و اهداف RPO/RTO بررسی می‌شوند | DR drill، reconciliation، signed report و restore logs | ______ | ______ | OPEN | ______ |
| AUD-AC-09 | [ ] حذف قانونی synthetic identity mapping/PII را مطابق policy پاک/ناشناس می‌کند و disclosure باقی‌مانده ندارد | سناریوی مصوب Legal/Privacy، backup/WORM review، verification evidence | ______ | ______ | OPEN | ______ |
| AUD-AC-10 | [ ] انتقال legacy events count/hash/provenance را حفظ و gapها را label می‌کند؛ rollback Audit را حذف نمی‌کند | migration rehearsal در test DB، parity report و rollback inspection | ______ | ______ | OPEN | ______ |
| AUD-AC-11 | [ ] ترتیب partition، concurrency، queue outage/replay زیر معیار بار/SLA مصوب پایدار است | load/chaos test، lag/ordering metrics، SLA approval | ______ | ______ | OPEN | ______ |
| AUD-AC-12 | [ ] reader دسترسی فقط به scope مصوب دارد؛ search/export ثبت می‌شوند؛ هیچ API نقش عادی امکان ویرایش/حذف ندارد | RBAC/API negative tests، access review و audit-of-audit evidence | ______ | ______ | OPEN | ______ |

## 8. ماتریس تصمیم‌ها و sign-off مستقل

هر ردیف approval مستقل است. `OPEN` وضعیت اولیهٔ خالی برای تکمیل انسانی است، نه تأیید. اگر تصمیم رد/مشروط/موکول شد، وضعیت و دلیل ثبت شود. نام مسئول از پیش درج نشده است.

| ID | تصمیم مورد تصویب | حوزه | نام مسئول | تاریخ | وضعیت (`OPEN/APPROVED/REJECTED/DEFERRED`) | توضیحات/شرایط/ریسک پذیرفته‌شده |
|---|---|---|---|---|---|---|
| AP-01 | معماری ترکیبی Audit Store + append-only + hash chain + WORM anchor | Security + DBA/Platform | __________ | __________ | OPEN | __________ |
| AP-02 | fail-closed و فهرست عملیات حساس در outage | Security + Clinical + DBA | __________ | __________ | OPEN | __________ |
| AP-03 | role separation: writer/reader/app/admin/key/backup | Security + DBA | __________ | __________ | OPEN | __________ |
| AP-04 | event catalogue، fields، actor attribution و privacy minimization | Security + Clinical + Privacy | __________ | __________ | OPEN | __________ |
| AP-05 | الگوریتم، canonicalization، chain partitioning و anchor cadence | Security + DBA/Platform | __________ | __________ | OPEN | __________ |
| AP-06 | کلید امضا، KMS/HSM، rotation، custody، backup/recovery | Security + Platform | __________ | __________ | OPEN | __________ |
| AP-07 | حذف قانونی، pseudonymization، retention، backup/WORM erasure | Legal + Privacy + Clinical | __________ | __________ | OPEN | __________ |
| AP-08 | FK/cascade redesign، legacy import، migration/drop controls | DBA + Security + Legal | __________ | __________ | OPEN | __________ |
| AP-09 | RPO/RTO، DR، monitoring، runbook و incident response | DBA/Platform + Security | __________ | __________ | OPEN | __________ |
| AP-10 | معیار قبولی AUD-AC-01..12 و exception/risk acceptance | هر owner مربوط به معیار | __________ | __________ | OPEN | __________ |
| AP-11 | مجوز آغاز implementation پس از approvals و Gate | مالک محصول + Gate approvers | __________ | __________ | OPEN | __________ |

## 9. ترتیب بررسی و مستندات لازم از تصویب‌کنندگان

1. **مسئول امنیت:** threat model، ریسک trust-domain، key custody، tamper detection، access separation، alerting و incident response را مرور و شروط/ریسک باقیمانده را ثبت کند.
2. **DBA/Platform:** topology، identities/privileges، FK/cascade، schema/migration control، queue/outbox consistency، backup/restore، RPO/RTO، ظرفیت و WORM feasibility را بررسی کند.
3. **مسئول بالینی:** رویدادهای بالینی لازم/ممنوع، emergency evidence، assignment و حداقل داده مجاز را تأیید کند؛ تأیید Audit جایگزین مجوز بازشدن `ClinicalGuard` نیست.
4. **Legal/Privacy:** مبنای نگهداری، حذف، pseudonymization، WORM/legal hold، حقوق افراد، data residency و vendor contract را بررسی کند.
5. **مالک محصول/مالی:** معنای عملیاتی eventها، workflowها و قواعد رسید/refund/manager action را تأیید کند.
6. پس از تصمیمات، implementation plan نسخه‌دار با migration plan، threat model، tests و rollback/no-data-loss criteria تهیه شود. اجرای آن نیازمند اجازهٔ جداگانه و Gate review جدید است.

## 10. وضعیت Gate و محدودیت اجرا

- همه معماری‌ها، fail-closed policy، roles، key lifecycle و deletion handling در این بسته **PROPOSED/OPEN** هستند؛ هیچ گزینه‌ای APPROVED نشده است.
- AUD-AC-01 تا AUD-AC-12 چک‌لیست‌های آینده‌اند و وضعیتشان اولیه **OPEN** است؛ هیچ test runtime اجرا/قبول نشده است.
- فعلی `clinical.access_log.record_id` همچنان cascade دارد؛ این بسته آن را تغییر نمی‌دهد. migrationهای down و cascadeهای دیگر نیز رفع نشده‌اند.
- `ClinicalGuard` باید unconditional deny-by-default بماند؛ هیچ قابلیت بالینی یا Audit service فعال نشده است.
- Phase 0 **BLOCKED**؛ Phase 1 شروع نشده؛ هیچ کد/SQL/schema/migration/تنظیم، سرویس یا dependency تغییر/نصب نشده؛ Commit/Push/Deploy انجام نشده.

## 11. سابقه تکمیل تصمیم‌ها

**هیچ سطری در این جدول با این سند تکمیل یا تأیید نشده است.** مسئولان پس از بررسی می‌توانند ثبت کنند:

| ID تصمیم | نتیجه نهایی | نام مسئول | تاریخ | وضعیت | توضیحات/مدرک/نسخه |
|---|---|---|---|---|---|
| __________________ | __________________ | __________________ | __________ | __________ | __________________ |
