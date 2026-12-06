# گردش کارها، مدل داده مفهومی و API سطح طراحی

**حالت:** نیازمندی/طراحی مفهومی؛ APIها endpoint پیاده‌شده نیستند. شرح پرداخت/پرونده تا تأییدهای لازم قابل اجرا نیست. وابسته به `prd-final-fa.md` و `product-panels-fa.md`.

## 1. مدل داده مفهومی

موجودیت‌ها/روابط پیشنهادی (طرح فنی، نه schema قطعی):

- `User` 1—N `RoleAssignment`; `Role` N—N `Permission` از طریق `RolePermission`; `ResponsibilityGrant` و `Delegation` با scope، زمان اعتبار و ثبت‌کننده. کاربر چندنقشی.
- `Branch` 1—N `ServiceAvailability/Appointment`; شعب زیر مدیریت مرکزی‌اند. `Service` 1—N `ServiceForm`, `TariffVersion`; تعرفه روی خدمت سازمانی است و به متخصص/شعبه وابسته نیست.
- `SpecialistProfile` 1—N `Credential`, `Employment/Contract`, `Specialty`; `CredentialReview` دارای تصمیم/تأییدکننده/تاریخ؛ انقضای مدرک به‌تنهایی انتشار را خاموش نمی‌کند. `PublicProfile` فقط پس از تأیید دکتر رحمانی.
- `Client` 1—1 یا 1—N `ClinicalCase` (کاردینالیتی نهایی OPEN); `Consent` برای قوانین، privacy notice و guardian; `SpecialistAssignment` تاریخچه‌دار و فعال/غیرفعال، مبدأ تغییر و فاعل.
- `ClinicalRecord` نسخه‌ناپذیر از نظر overwrite؛ `RecordAmendment` append-only، به گزارش اصلی/نسخه و نویسنده وصل؛ `ArchiveSummary` زمان/مبدأ و ACL جدا؛ `EmergencyAccessEvent` علت، مجوزدهنده، actor، زمان آغاز/پایان و گزارش اقدامات؛ `AuditEvent` append-only.
- `AvailabilityRule`, `TimeOff`, `Holiday`, `Capacity`; `BookingHold` با انقضای ۳۰ دقیقه; `Appointment`، `AppointmentStatusEvent`, `RecurringSeries`, `TransferRequest`, `Attendance/SessionOutcome`.
- `Invoice`, `Payment`, `PaymentAttempt`, `POSSettlement/Match`, `RefundRequest`, `RefundApproval`, `RefundExecution` (دستی), `AccountCredit`, `Discount/Coupon`, `Package`, `InstallmentPlan`, `SpecialistSettlement` (بدون محاسبه سهم داخل سامانه؛ وضعیت/پیگیری مدیریتی با تاخیر ۷۲ ساعت).
- `NotificationTemplate`, `Notification`, `DeliveryAttempt`; `ContactRequest`, `SupportConversation`, `Complaint`, `PrivacyIncident` و تاریخچه رسیدگی.
- `Review`, `ReviewModeration`; `Course`, `Module`, `LearningAsset`, `Instructor`, `InstructorCredentialReview`, `Enrollment`, `LiveClass`, `Attendance`, `Participation`, `QuestionBank`, `Question`, `ExamAttempt`, `Assignment`, `Submission`, `Certificate` با شماره یکتا و `CertificateVerification`.
- `Article`, `Category`, `Author`, `Page`, `MediaAsset`, `SiteLocale`, `Publication`; `ReportDefinition/ExportJob` با scope دسترسی؛ داده گزارش باید از منابع مجاز مشتق شود.

روابط حساس باید FK و audit داشته باشند؛ فایل‌ها/مدارک با ACL، اسکن و retention جدا. اطلاعات بالینی نباید در اعلان‌ها، گزارش‌های عمومی، log فنی یا URL افشا شود (پیشنهاد فنی).

## 2. گردش‌های مرحله‌ای

### 2.1 رزرو، نگه‌داری و پرداخت
1. مراجع خدمت/فرمت/شعبه/متخصص/زمان را انتخاب می‌کند یا پیشنهاد متخصص را می‌بیند؛ معیار پیشنهاد باید شفاف و تصویب شود.
2. سامانه ظرفیت را با تراکنش بررسی می‌کند، هزینه و سیاست لغو/جابجایی را پیش از تأیید نمایش می‌دهد.
3. ایجاد `BookingHold` اتمیک به مدت ۳۰ دقیقه؛ hold ظرفیت را قفل می‌کند و چند hold متعارض مجاز نیست.
4. آنلاین: ایجاد تلاش پرداخت با idempotency؛ نتیجه فقط پس از verify سمت سرور پذیرفته شود. کارت‌خوان: پذیرش/مالی مبلغ و مرجع واقعی را ثبت و با booking تطبیق می‌دهد؛ هیچ پردازش خودکار جعلی.
5. پرداخت موفق، رزرو را اتمیک به paid/confirmed تبدیل و پیامک/ایمیل می‌فرستد؛ شکست، قابل retry و اطلاع‌رسانی است؛ انقضای hold ظرفیت را آزاد می‌کند.
6. درخواست دستی پذیرش/مدیریت با actor و منبع پرداخت/معافیت ثبت می‌شود. جلوگیری از دو رزرو هم‌زمان در تمام مسیرها یکسان است.

### 2.2 لغو، جابه‌جایی و refund
1. ثبت درخواست لغو/جابجایی، طرف درخواست‌کننده و زمان جلسه ثبت می‌شود.
2. لغو مراجع ≥۴۸ ساعت: استحقاق ۱۰۰٪؛ کمتر از ۴۸ ساعت: کسر ۵۰٪؛ عدم حضور: صفر؛ لغو متخصص/مؤسسه: ۱۰۰٪.
3. جابه‌جایی کمتر از ۴۸ ساعت مانند لغو دیرهنگام محاسبه می‌شود. چگونگی تخصیص مبلغ کسرشده به اعتبار/هزینه و مالیات/کارمزد OPEN؛ نرخ ۵۰٪ قطعی است.
4. سیستم مبلغ استحقاقی و دلیل را پیش‌نمایش می‌دهد؛ refund درخواست/صف می‌سازد، اما خودکار به درگاه نمی‌فرستد.
5. دکتر رحمانی یا مدیر مالی دارای تفویض ثبت‌شده تأیید می‌کند. اجرا توسط مدیریت به‌صورت دستی و با مرجع تراکنش/تطبیق ثبت می‌شود.
6. رسیدها، علت، approver، operator، وضعیت و اعلان ثبت می‌شود؛ duplicate/refund بیشتر از استحقاق مسدود است.

### 2.3 تسویه متخصص
1. ثبت جلسه/پرداخت و زمان eligible.
2. پس از ۷۲ ساعت، صف مدیریتی تسویه نشان می‌دهد؛ مبدأ دقیق شمارش و اختلافات OPEN.
3. مدیریت تسویه را بیرون یا در روال مالی مورد تأیید انجام می‌دهد و وضعیت/مرجع را ثبت می‌کند؛ نرم‌افزار سهم متخصص/مؤسسه را محاسبه نمی‌کند.

### 2.4 پرونده، انتقال و اضطرار
1. مراجع پیش از استفاده قوانین و اطلاعیه privacy را می‌پذیرد؛ برای صغیر رضایت ولی/سرپرست ثبت می‌شود.
2. پرونده فقط با assignment معتبر به متخصص مجاز متصل می‌شود. تعریف actorهای assignment و چندمتخصصی OPEN.
3. دسترسی متخصص server-side به assignment فعال محدود است؛ تغییر assignment در تراکنش دسترسی قدیمی را فوراً باطل می‌کند، جلسه/token/cache قدیمی هم نباید دسترسی را حفظ کند.
4. گزارش هر جلسه immutable؛ اصلاح با amendment پیوندی و ممیزی‌شده.
5. اضطرار: فقط Dr Rahmani یا سوپروایزر ارشد می‌تواند درخواست دسترسی را آغاز کند؛ علت اجباری، اقدامات ثبت می‌شوند، هر عملیات به audit غیرقابل‌حذف متصل. دامنه/زمان/بازبینی نهایی نیازمند تأیید بالینی/امنیتی است؛ تا آن زمان خاموش.
6. نیازمندی محصول: حدود ۲–۳ سال از آخرین جلسه، اصل خلاصه کوتاه آرشیو شود؛ فقط مدیر اصلی، سوپروایزر و متخصص همان مراجع آن را ببینند. محتوای خلاصه OPEN است (عبارت «وضعیت اختلال و روند درمان» تأیید مستند ندارد). جزئیات حقوقی/اجرایی retention/deletion نیازمند approval است؛ داده واقعی در Phase 0 ممنوع.

### 2.5 آموزش
1. مدیر آموزش دوره و محتوا (ویدئو/فایل/زنده/ترکیبی) و مدارک مدرس را بررسی و تأیید می‌کند؛ مدرس پنل CMS مستقل ندارد.
2. دوره رایگان/پولی منتشر و ثبت‌نام/پرداخت ثبت می‌شود.
3. دانشجو محتوا را می‌بیند، در کلاس زنده حاضر می‌شود؛ حضور/مشارکت event ثبت می‌شود.
4. آزمون زمان‌دار با بانک سؤال، attempt و grading خودکار؛ تکلیف و submission نگهداری می‌شود.
5. اتمام معیارهای دوره گواهی شماره‌یکتا صادر می‌کند؛ endpoint عمومی فقط اعتبار گواهی را با کمینه اطلاعات استعلام می‌کند.

## 3. API در سطح طراحی (نمونه نام‌گذاری؛ endpoint واقعی نیست)

تمام مسیرها نیازمند authentication/authorization و scope server-side هستند؛ هیچ endpoint بالینی تا approval و رفع gate فعال نشود.

- هویت: `POST /auth/register`, `/auth/login`, `/auth/recovery`, `/auth/logout`; `GET /me`, `/me/consents`; MFA/محدودسازی نرخ حسب risk assessment.
- سازمان/RBAC: `GET/POST /admin/users`, `/roles`, `/permissions`, `/responsibility-grants`, `/delegations`; `/branches`; mutationها با audit.
- خدمات: `GET/POST/PATCH /services`, `/service-forms`; عمومی‌کردن فقط فیلدهای مجاز.
- متخصص: `POST /specialist-applications`; `GET/PATCH /admin/specialists/{id}`; `/credentials/{id}/review`; `/public/specialists`; `GET/PATCH /specialist/me/availability`.
- رزرو: `GET /availability`; `POST /booking-holds` (۳۰min); `POST /holds/{id}/checkout`; `POST /payments/webhooks/{provider}` (verify+idempotency); `POST /appointments/manual`; `GET/PATCH /appointments/{id}`; `/cancel`, `/transfer`, `/attendance`.
- مالی: `/payments`, `/pos-payments`, `/pos-reconciliation`, `/refund-requests`, `/refund-approvals`, `/refund-executions`, `/invoices`, `/credits`, `/discounts`, `/packages`, `/installments`, `/settlements`; endpoint اجرای refund ممنوع برای نقش فاقد grant.
- بالینی (طراحی، خاموش تا approval): `/clinical/cases`, `/assignments`, `/records`, `/records/{id}/amendments`, `/archive-summaries`, `/emergency-access-requests`; همه access log و field-level policy لازم.
- ارتباط/پشتیبانی: `/notifications/preferences`, `/admin/broadcasts`, `/contact-requests`, `/support/conversations`, `/complaints`, `/privacy-incidents`.
- بازخورد: `/reviews`, `/admin/reviews/{id}/moderation`؛ متخصص reply ندارد.
- آکادمی: `/academy/courses`, `/enrollments`, `/live-classes`, `/attendance`, `/exams`, `/attempts`, `/assignments`, `/submissions`, `/certificates`, `/certificates/{number}/verify`.
- CMS: `/pages`, `/articles`, `/categories`, `/media`, `/locales`; publishing workflow manager/editor authorized.
- گزارش/ممیزی: `/reports/{type}?from&to&branch&specialist&service`, `/exports`; `/audit-events` read-only scoped, no update/delete API.

قراردادهای دقیق خطا، pagination، versioning، rate limiting، webhook signature، schema و retention باید در طراحی فنی مستقل تعیین شوند. نام هیچ provider فرض نشده است.
