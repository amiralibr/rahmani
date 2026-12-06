# ممیزی معماری Audit و تضمین حفظ گزارش‌های حسابرسی

**وضعیت:** بازبینی ایستا و مستنداتی، ۲۰۲۶-۱۱-۱۹. هیچ تست runtime، SQL، migration، schema، کد، تنظیم یا قابلیت اجرایی در این بازبینی تغییر داده نشد. این سند ارزیابی طراحی فعلی است، نه گواهی امنیتی و نه تصویب یک راهکار نهایی.

## 1. دامنه و روش

به‌صورت read-only، migrationها و مسیرهای مرتبط در `apps/api/src/`، Guard بالینی، trigger تاریخچه تماس، مسیرهای پذیرش/مالی/حضور، و سند `docs/security-fa.md` مرور شدند. شناسایی بر مبنای متن کد/migrationهای موجود در checkout است؛ دیتابیس runtime برای تطبیق schema اعمال‌شده بررسی نشد. وجود migration در مخزن به‌تنهایی اثبات نمی‌کند در یک محیط خاص اجرا شده است.

در این سند «Audit» به دو دسته تفکیک می‌شود:
1. **Audit/access/security event**: ثبت actor/action/resource/time و رویدادهای دسترسی/اختیار.
2. **Operational history/financial evidence**: تاریخچه وضعیت تماس، حضور، جابه‌جایی و رسیدهای مالی. این‌ها مفیدند اما جایگزین audit جامع دسترسی/مدیریت نیستند.

## 2. یافته‌های قطعی از کد و migrationهای موجود

### 2.1 جداول، رابطه‌ها و FKهای مستقیم audit/history

| جدول | فیلدهای ثبت‌شده/هدف | روابط حذف | قابلیت حذف/تغییر قابل مشاهده |
|---|---|---|---|
| `clinical.access_log` | identity، `record_id`، `slot_id`، `actor`، `action` از `create/list/read`، زمان | `record_id → clinical.records(id) ON DELETE CASCADE`; `actor → staff_accounts(id)` بدون clause صریح (رفتار پیش‌فرض FK در PostgreSQL، جلوگیری از حذف والد مرجع‌دار تا رفع وابستگی)؛ `slot_id` در این DDL بدون FK | INSERT در handlerهای create/list/read؛ endpoint خواندن log، UPDATE/DELETE لاگ دیده نشد. FK cascade و migration down می‌توانند ردیف‌های log را حذف کنند. |
| `contact_status_events` (در migrationها نام دقیق) | event id، request id، kind، previous/status، timestamp؛ trigger برای create و تغییر status | `request_id → contact_requests(id) ON DELETE CASCADE` | trigger روی INSERT و UPDATE status؛ `PATCH /api/v1/reception/:id` با `set_config('rahmani.actor',...)` در transaction برای تغییر وضعیت؛ `GET /api/v1/reception/:id/history` برای خواندن حداکثر ۵۰ مورد. درج عمومی/ baseline actor می‌تواند NULL باشد؛ تغییر status توسط پذیرش attribution می‌گیرد. حذف parent، eventها را cascade می‌کند؛ migration down جدول/trigger را حذف می‌کند. |
| `attendance_events` | `slot_id`, revision, status, actor, recorded_at؛ نسخه‌های وضعیت حضور | FK به appointment slot و staff بدون clause صریح؛ default NO ACTION/RESTRICT در حذف مرجع‌دار | PATCH مسیر `/api/v1/reception/sessions/:id` ردیف revision جدید می‌افزاید؛ UPDATE/DELETE event در handler دیده نشد؛ migration down جدول را DROP می‌کند. |
| `session_moves` | جابه‌جایی، quote، مبدأ/مقصد slot، actor، time | FKهای `quote_id`, `from_slot`, `to_slot`, `actor` بدون clause صریح؛ حذف والدِ مرجع‌دار به‌طور پیش‌فرض رد می‌شود | مسیر پذیرش `PATCH /api/v1/reception/sessions/:id/move` INSERT می‌کند؛ migration down جدول را DROP می‌کند. |

### 2.2 سوابق مالی/عملیاتی audit-like

جداول `cancellation_reviews`, `refund_receipts`, `refund_inquiries`, `inquiry_replies` شواهد گردش مالی‌اند اما event log عمومی و immutable نیستند. زنجیره‌های cascade صریح:

- `cancellation_reviews.quote_id → cancellation_requests.quote_id ON DELETE CASCADE`.
- `refund_receipts.quote_id → cancellation_reviews.quote_id ON DELETE CASCADE`.
- `refund_inquiries.quote_id → refund_receipts.quote_id ON DELETE CASCADE`.
- `inquiry_replies.quote_id → refund_inquiries.quote_id ON DELETE CASCADE`.

بنابراین حذف ردیف والد در ابتدای زنجیره می‌تواند receipt/approval/inquiry/reply وابسته را هم حذف کند. فیلدهای تصمیم/نتیجه در `cancellation_reviews` قابل UPDATE هستند؛ receipt بعد از ثبت در این مسیرها INSERT می‌شود، ولی API حذف/بازنویسی مستقیم receipt در موارد مرورشده دیده نشد. Migration `down` هر جدول را DROP می‌کند. جزئیات مجوزهای مالی در سطح route guard پذیرش/شرایط جداگانه است و این‌ها تضمین append-only یا non-repudiation ایجاد نمی‌کنند.

### 2.3 سایر ON DELETE و رفتار حذف بررسی‌شده

در migrations دیگر، `ON DELETE CASCADE` شامل `client_sessions → client_accounts`, `staff_sessions → staff_accounts`, `academy_enrolments → client_accounts`, `academy_results → academy_enrolments`, `saved_courses → client_accounts` و داده‌های وابستهٔ مالی/بازپرداخت بالاست. این‌ها عمدتاً session، عضویت یا child business data هستند، نه audit event table؛ با این حال حذف کاربر می‌تواند sessionها/سوابق وابسته را حذف کند و در طراحی نگهداری داده باید صریحاً تفکیک شود.

برای سایر FKهای صریح بدون action (مانند `clinical.records.slot_id ON DELETE RESTRICT`, `clinical.records.professional_id → staff_accounts`, `attendance_events`, `session_moves`) رفتار عادی PostgreSQL مانع حذف والد در صورت وجود child است (NO ACTION پیش‌فرض، با constraint check). `ON DELETE SET NULL` در منابع مرورشده پیدا نشد. این نتیجه فقط جست‌وجوی migrations فعلی است؛ schema زنده/خارج repo بررسی نشده.

در `clinical.access_log`, حذف رکورد بالینی cascade می‌کند audit همان رکورد را حذف کند. حذف slot با وجود clinical record به علت `ON DELETE RESTRICT` متوقف می‌شود؛ حذف متخصص/staff مرجع‌دار به علت FK پیش‌فرض باید متوقف شود، مگر حذف/تغییر schema یا مسیر دیگری ابتدا رابطه را بردارد. actor FK لاگ نیز حذف کاربر ثبت‌کننده را در حالت عادی محدود می‌کند، اما این به معنی تضمین کلی immutability نیست. `slot_id` لاگ FK ندارد، پس ممکن است orphan شود اگر slot حذف شود؛ این orphan شدن خود log را پاک نمی‌کند، اما linkage/معنا را ناقص می‌کند.

### 2.4 مسیرهای API و مجوزهای تغییر/حذف

- **بالینی:** controller دارای `@UseGuards(ClinicalGuard)` است؛ Guard فعلی به‌صورت unconditional `ForbiddenException` پرتاب می‌کند. پس در وضعیت کد مشاهده‌شده هیچ endpoint بالینی از Guard عبور نمی‌کند. مسیرهای handler تعریف‌شده POST/GET records فقط در صورت آینده بازشدن Guard می‌توانند access log با `create/list/read` درج کنند. endpointی برای دسترسی emergency، تغییر assignment، انتقال پرونده، حذف یا ویرایش audit در controller مشاهده نشد.
- **تماس:** `contact_status_events` با trigger روی status ثبت می‌شود؛ تغییر status از مسیر پذیرش انجام می‌شود. لاگ جامع مشاهده/جست‌وجوی تماس یا تغییرات دیگر contact data دیده نشد. حذف مستقیم parent از API مرورشده دیده نشد؛ خود FK چنین حذفی را در DB ممکن می‌سازد و cascade خواهد کرد.
- **حضور:** پذیرش می‌تواند PATCH وضعیت کند؛ ثبت revision جدید است، نه update event قبلی. حذف event endpointی دیده نشد.
- **انتقال نوبت:** مسیر پذیرش PATCH move، `session_moves` را insert می‌کند؛ مسیر حذف event دیده نشد.
- **مالی:** مسیرهای پذیرش `PATCH` برای آغاز/نتیجه/تأیید refund، رسید، inquiry و reply دارند. بخشی از ردیف‌های workflow به‌روزرسانی می‌شوند؛ این‌ها تاریخچه immutable هر تغییر را ثبت نمی‌کنند و FK cascade آن‌ها را حذف‌پذیر می‌کند.
- **مدیریت/تنظیمات:** `PATCH /api/v1/site/settings` مدیر می‌تواند setting را upsert یا با مقدار خالی DELETE کند؛ audit event مجزای تغییر تنظیمات در منبع مرورشده دیده نشد. غیرفعال‌کردن staff sessionها را حذف می‌کند؛ رویداد audit برای تغییر نقش/مجوز/غیرفعال‌سازی در این جست‌وجو مشاهده نشد. تغییر user roleها/مسئولیت‌ها در PRD هدف محصول است، اما پیاده‌سازی audit آن اثبات نشده.
- در controllerها/routeهای مرورشده API عمومی برای DELETE/UPDATE روی `clinical.access_log` یا `contact_status_events` دیده نشد. `feedback.status` با `PATCH /api/v1/reception/feedback/:id` مستقیماً UPDATE می‌شود و event history مجزای مشاهده‌شده ندارد؛ تغییر تنظیمات سایت نیز upsert/delete می‌شود بدون event audit مجزا در source مرورشده. نبود endpoint به‌تنهایی در برابر SQL مستقیم، DB owner/superuser، migration، backup restore یا compromise برنامه تضمین ایجاد نمی‌کند.

## 3. پوشش رویدادهای موردنیاز در برابر وضعیت مشاهده‌شده

| رویداد | پوشش موجود در source | نتیجه |
|---|---|---|
| مشاهده پرونده | handler بالینی تلاش می‌کند `read` را ثبت کند؛ Guard اجازه اجرا نمی‌دهد | اجرای runtime/تکمیل موفق log اثبات نشده؛ تنها طراحی مسیر دیده شده |
| فهرست پرونده | handler بالینی `list` می‌نویسد | Guard بسته؛ coverage فقط طرح handler |
| ایجاد گزارش بالینی | handler `create` می‌نویسد | Guard بسته؛ دسترسی deny-by-default |
| دسترسی اضطراری/علت/اقدامات | جدول/endpoint event مربوطه دیده نشد | پوشش ندارد؛ نیاز طراحی/approval پیش از activation |
| تغییر/لغو assignment و revoke قبلی | audit رویداد assignment دیده نشد | پوشش ندارد در source مرورشده؛ revoke logic هم در Guard پیاده نیست |
| انتقال نوبت | `session_moves` actor/time/source/target را ثبت می‌کند | operational event، نه audit جامع؛ حذف با DROP و default FK constraints؛ رویداد assignment مراجع نیست |
| حضور | `attendance_events` revision/actor/time دارد | event-style history؛ tamper/deletion hardening ندارد |
| تغییر وضعیت contact | trigger رویداد baseline/create/change می‌سازد | حذف parent باعث CASCADE؛ actor attribution در مسیر trigger باید در DB فعلی/نسخه migration بررسی شود |
| تغییرات مالی/refund | workflow state و receipt ثبت می‌شود | بعضی stateها mutable؛ CASCADE در زنجیره؛ نه immutable full audit |
| عملیات مدیریتی/نقش‌ها/شعب/CMS/settings | event log جامع در source مرورشده پیدا نشد | پوشش اثبات نشده/به‌نظر ناقص |

## 4. حذف والد، ناقص‌شدن یا حذف Audit

1. **حذف clinical record:** به‌طور قطعی `ON DELETE CASCADE` در FK `access_log.record_id` همه logهای دارای `record_id` را حذف می‌کند. این ریسک ساختاری مستقیم و ناسازگار با خواستهٔ «audit غیرقابل‌حذف» است.
2. **حذف client/staff:** برای `clinical.access_log.actor` و `clinical.records.professional_id` FK بدون cascade وجود دارد؛ در schema تعریف‌شده حذف staff مرجع‌دار باید fail شود تا رابطه حل شود. اما soft deletion/حذف حساب/پاک‌کردن یا anonymization، DB ownership و سایر schemaها هنوز باید بررسی شود. `staff_sessions` به cascade حذف می‌شود اما sessionها operational tokens نه audit.
3. **حذف slot:** `clinical.records.slot_id ON DELETE RESTRICT` مانع حذف slot دارای record است. `access_log.slot_id` FK ندارد؛ در حذف slot بدون record، logهای `list` می‌توانند با slot_id باقی بمانند ولی بدون referential integrity.
4. **حذف contact request:** cascade صریح، تمام `contact_status_events` را حذف می‌کند؛ در نتیجه تاریخچه status immutable نیست.
5. **حذف payment/cancellation والد:** زنجیره‌های cascade در refund workflow receipt/inquiry/replies را می‌توانند حذف کنند.
6. **Migration rollback/drop schema یا دسترسی مستقیم DB:** چند migration در `down()` جداول event/audit-like را DROP می‌کنند؛ تضمین غیرقابل‌حذف در برابر operator، migration، owner/superuser یا restore وجود ندارد.
7. **SET NULL:** در سورس بررسی‌شده پیدا نشد؛ هیچ ادعایی درباره schema زنده فراتر از repo نیست.

## 5. تمایز تضمین‌ها

- **ثبت (logging):** رویداد وارد storage می‌شود. به‌تنهایی نمی‌گوید log کامل است، دوام دارد یا کسی نتواند تغییر دهد.
- **جلوگیری از حذف:** کنترل می‌کند بعضی actorها/APIها نتوانند event را پاک کنند. RBAC/API guard مفید است اما DB owner، cascade، migration و backup restore را متوقف نمی‌کند.
- **جلوگیری از دستکاری:** مانع UPDATE/overwrite یا تغییر گذشته می‌شود. append-only SQL grant/trigger و تفکیک نقش‌ها سطحی از کنترل‌اند؛ مدیر پایگاه‌داده یا مالک زیرساخت ممکن است آن‌ها را دور بزند.
- **تشخیص دستکاری (tamper-evidence):** امکان کشف alteration/deletion/reordering را فراهم می‌کند؛ hash chain/HMAC/signature مفید است، اما اگر کلید و log تحت کنترل همان مهاجم باشند می‌تواند بازسازی شود. نیازمند key custody و verification مستقل است.
- **دوام/مقاومت حذف:** replica/WORM/object-lock یا ارسال خارج از trust boundary حذف محلی را دشوار می‌کند؛ خودش completeness، confidentiality، دسترس‌پذیری یا صحت business event را ثابت نمی‌کند.
- **ممیزی قابل اتکا** ترکیبی از event coverage، هویت actor، clock/time, resource/action/result, integrity, retention, monitoring، دسترسی محدود، export/restore tests و پاسخ incident است؛ هیچ مکانیزم منفردی همه این تضمین‌ها را نمی‌دهد.

## 6. گزینه‌های فنی برای بررسی (هیچ‌کدام مصوب نیست)

| گزینه | مزیت | محدودیت/ریسک | سؤال تصمیم/تأیید |
|---|---|---|---|
| FK log به business row + حذف با CASCADE | پاکسازی ساده، referential integrity | دقیقاً log را همراه parent حذف می‌کند؛ برای audit غیرقابل‌حذف نامناسب | آیا audit باید مستقل از lifecycle پرونده باشد؟ پاسخ محصول: بله، گزارش‌ها غیرقابل‌حذف‌اند؛ شکل فنی نیازمند security approval |
| Actor/resource snapshot در event؛ FK اختیاری/بدون cascade؛ tombstone/anonymization | حفظ رویداد حتی پس از حذف/ناشناس‌سازی حساب؛ linkage با شناسه snapshot | خطر داده شخصی اضافه، orphan references، retention conflict؛ snapshot باید حداقلی باشد | چه شناسه‌ای مجاز است؟ چه مدت؟ legal/privacy review |
| جدول append-only در DB جدا با grants محدود و منع UPDATE/DELETE، trigger دفاعی | کم‌هزینه‌تر و نزدیک معماری فعلی؛ مسیر API را می‌توان INSERT-only کرد | DB owner/superuser و migration می‌توانند دور بزنند؛ trigger خودش admin-proof نیست | نقش‌های DB، migration credential و کنترل عملیاتی چگونه جدا می‌شوند؟ |
| Audit store مستقل با write-only ingestion service و read-only auditor | مرز دسترسی مستقل‌تر؛ blast radius کمتر | پیچیدگی/availability/consistency و عملیات؛ queue failure/replay/order/idempotency | threat model، failure policy و owner |
| Export به storage WORM/object lock با retention policy | مقاومت حذف خارج DB و evidence ثانوی | تأخیر/هزینه، erasure/privacy conflicts، key/provider dependency، completeness | jurisdiction/vendor/retention و legal hold |
| Hash chain/HMAC/signature + verification دوره‌ای مستقل | تشخیص حذف/تغییر/reorder در scope زنجیره | تضمین پیشگیری نمی‌دهد؛ key compromise و truncation/anchor مسئله است | key custody، external anchoring و alert owner |
| ترکیب DB append-only + export WORM + independent verification | defense-in-depth، تفکیک prevention/detection | هزینه و operational burden؛ هنوز نیازمند policy/monitoring و بازیابی | معیار پذیرش و recovery drills |

**هیچ گزینه‌ای در این سند به‌عنوان راهکار نهایی انتخاب نشده است.** تصمیم نیازمند threat model، risk acceptance، privacy/legal review، DB operations review و سناریوهای حذف/restore است.

## 7. اصلاحات ضروری پیش از فعال‌سازی بالینی

این‌ها gate/نیازمندی آینده‌اند، نه کار اجرایی این ممیزی:
1. طراحی رابطه audit با پرونده را طوری بازبینی کنید که حذف/آرشیو پرونده یا migration عادی audit را cascade/drop نکند؛ برای نیاز audit غیرقابل‌حذف، retention و legal erasure را جداگانه حل و تصویب کنید.
2. تعریف event taxonomy و coverage: read/list/create/amend, denied access, assignment create/change/revoke, emergency start/end/reason/actions, role/grant/delegation, export, admin operation; هر رویداد actor/time/action/resource/result و correlation context حداقلی.
3. الزام actor/resource snapshot و privacy-minimization؛ عدم ثبت متن بالینی/secrets/tokens. تعیین retention و deletion/tombstone policy برای audit.
4. دفاع DB/API: append-only grants, no delete/update endpoint, separation of duties, migration controls, backup permissions, alerting, independent read-only audit access. آزمون privilege matrix و deletion/cascade paths با data مصنوعی.
5. tamper-evidence/immutable external copy را با threat model/کلید و failure handling انتخاب کنید؛ هیچ claim «غیرقابل‌حذف مطلق» بدون بیان trust boundary نکنید.
6. تعریف عملیات report/archive/restore و اثبات audit completeness پس از backup/restore؛ monitor log write failures و fail-closed/fail-open behavior برای عملیات حساس.
7. تأیید کتبی clinical, security, privacy, legal و owner ثبت شود؛ تا آن زمان `ClinicalGuard` unconditional deny-by-default بماند.

## 8. دسته‌بندی نتیجه و وضعیت Phase 0

### قطعی از سورس مرورشده
- `ClinicalGuard` unconditional 403 است؛ مسیر بالینی فعلاً بسته است.
- `clinical.access_log.record_id` دارای `ON DELETE CASCADE` به clinical record است؛ حذف parent record می‌تواند audit مربوط را حذف کند.
- `contact_status_events` به contact request با cascade متصل است.
- refund workflow چند cascade دارد؛ بخشی از stateهای مالی قابل UPDATE هستند.
- audit رویداد emergency/assignment/admin در source مرورشده پیدا نشد؛ پوشش کامل ثابت نشده.
- در routeهای مرورشده endpoint مستقیم UPDATE/DELETE برای جدول clinical access log دیده نشد؛ این مانع حذف DB/migration/owner نیست.

### ریسک/نامعلوم
- schema واقعاً اعمال‌شده در DB، مجوزهای DB، روش حذف/غیرفعالسازی accounts، backup retention، operator access، log tampering خارج app، trigger integrity و audit completeness runtime بررسی نشده‌اند.
- `contact_status_events` attribution کامل actor را اثبات نمی‌کند؛ وضعیت دقیق actor_id به نسخه migration/runtime بستگی دارد.
- سند `docs/security-fa.md` ادعاهای وسیع‌تر درباره access logging دارد؛ این ممیزی کفایت یا انطباق آن ادعاها را تأیید نمی‌کند.

**Phase 0 = BLOCKED.** Compose runtime همچنان NOT RUN، egress host/provider-wide اثبات نشده، supply-chain PG17 review ناقص، approvals انسانی باقی‌اند. این اقدام هیچ تست runtime اجرا نکرد و هیچ فایل اجرایی تغییر نداد.
