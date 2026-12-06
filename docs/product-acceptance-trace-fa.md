# معیارهای پذیرش، آزمون طراحی و ردیابی تصمیم‌های محصول

این فهرست آزمون‌های پذیرش آتی را تعریف می‌کند؛ **هیچ‌کدام در این اقدام اجرا نشده‌اند**. ردیابی بر مبنای دستورهای قابل مشاهده و اسناد workspace است؛ متن مستقل پاسخ‌های ۱ تا ۸۲ در workspace موجود نیست، بنابراین تطبیق کامل با آن مجموعه ادعا نمی‌شود. هر تست با داده مصنوعی و محیط مجاز انجام شود. آزمون دسترسی بالینی/پرداخت واقعی تا approval و بازشدن gate ممنوع است. شناسه‌ها به بندهای `docs/prd-final-fa.md` وصل‌اند؛ ماتریس کامل نقش در `product-panels-fa.md`.

## 1. معیارهای پذیرش قابل آزمایش

| ID/trace | اولویت/وضعیت تصمیم | معیار پذیرش پیشنهادی | نقش‌های اصلی | وضعیت فعلی |
|---|---|---|---|---|
| ORG-001..008 | P0/P1 CONFIRMED | حساب چندنقشی؛ scope با least privilege؛ شعب متمرکز؛ مجوز اختصاصی؛ پنل scope؛ مدرس بدون CMS مستقل | همه | مشخصات ثبت؛ پیاده‌سازی/آزمون آینده |
| SVC-001..005 | P0/P1 CONFIRMED | قیمت واحد خدمت در specialist/branch؛ modality حضوری/آنلاین/تلفنی، گروه/کارگاه؛ فرم متصل؛ گزارش غیرقابل overwrite و amendment قابل ردیابی؛ outcome خارج سامانه/لغو/no-show | مدیر، متخصص، مراجع | مشخصات ثبت |
| BOOK-001 | P0 CONFIRMED | دو درخواست هم‌زمان برای ظرفیت واحد فقط یکی را رزرو کند؛ یک مراجع چند slot آینده معتبر بگیرد | مراجع، پذیرش | مشخصات؛ نیازمند تست رقابت |
| BOOK-002 | P0 CONFIRMED | hold برابر ۳۰ دقیقه؛ قبل expiry ظرفیت قفل؛ بعد expiry آزاد؛ پرداخت موفق منجر به confirmed خودکار؛ webhook تکراری رزرو تکراری نسازد | مراجع، مالی | مشخصات؛ provider واقعی آزمون نشود |
| BOOK-003..007 | P0/P1 CONFIRMED | رزرو دستی actor ثبت کند؛ تقویم مرخصی/تعطیلی را لحاظ کند؛ recurring؛ انتقال با هماهنگی؛ status history شامل همه حالت‌های مقرر | پذیرش، متخصص، مدیر | مشخصات ثبت |
| FIN-001 | P0 CONFIRMED | لغو دقیقاً ۴۸ ساعت یا بیشتر: استحقاق کامل؛ نمایش محاسبه قبل از تأیید | مراجع، مالی | مشخصات؛ آزمون مصنوعی آتی |
| FIN-002 | P0 CONFIRMED | کمتر از ۴۸ ساعت: استحقاق بازپرداخت ۵۰٪ قیمت مبنا؛ مورد مرزی دقیقاً ۴۸ ساعت از قاعده کامل استفاده کند | مراجع، مالی | مشخصات |
| FIN-003 | P0 CONFIRMED | no-show منجر به بازپرداخت صفر شود | پذیرش، مدیر، مالی | مشخصات |
| FIN-004 | P0 CONFIRMED | لغو specialist/organization منجر به ۱۰۰٪ استحقاق شود | مدیر، مالی | مشخصات |
| FIN-005..006 | P0 CONFIRMED | جابه‌جایی <48h با قاعده لغو دیرهنگام محاسبه شود؛ قبل تأیید رزرو متن سیاست نمایش و پذیرش ثبت شود | مراجع | مشخصات |
| FIN-007..014 | P0/P1 CONFIRMED | پرداخت آنلاین verified؛ کارت‌خوان با مرجع و تطبیق؛ تخفیف/اعتبار/بسته/قسط؛ سهم محاسبه نمی‌شود؛ تسویه پس از ۷۲h؛ refund manual و دارای approver مجاز؛ فاکتور/رسید و Excel/PDF | مدیر مالی، مدیر، پذیرش | جزئیات provider/۷۲h OPEN؛ هیچ مسیر واقعی در این کار فعال نیست |
| CLI-001..002 | P0 CONFIRMED | فرم اولیه فقط فیلدهای مصوب؛ صغیر بدون رضایت ثبت‌شده قابل استفاده از خدمات نیست | مراجع، پذیرش | رضایت حقوقی/فنی OPEN |
| CLI-003..005 | P0 CONFIRMED + content OPEN | نگهداری حدود ۲–۳ سال از آخرین جلسه؛ اصل خلاصه و ACL آن مطابق نقش‌های مصرح؛ محتوای summary OPEN و عبارت «وضعیت اختلال و روند درمان» تأیید مستند ندارد؛ متخصص غیرassigned denied؛ پس از انتقال دسترسی قبلی فوراً revoke | مدیر اصلی، سوپروایزر، متخصص | نیازمند approval policy؛ اجرای واقعی ممنوع تا approval |
| CLI-006 | P0 CONFIRMED | emergency فقط Dr Rahmani/Senior Supervisor؛ علت اجباری و گزارش اقدامات؛ actor غیرمجاز 403 | دو نقش مجاز | specification ثبت؛ امنیت/بالینی باید workflow را approve کند؛ خاموش |
| CLI-007..011 | P0 CONFIRMED/OPEN | مراجع ابزار self-service پرونده ندارد؛ consent پیش از سرویس؛ شکایت قابل پیگیری؛ audit از role عادی قابل delete/update نیست؛ retention/deletion legal review جدا | مراجع، مدیر، امنیت | privacy/legal OPEN |
| HR-001..006 | P1 CONFIRMED | پروفایل شامل فیلدها؛ درخواست همکاری/مدارک؛ تأیید Dr Rahmani شرط listing؛ انقضا به‌تنهایی listing را خاموش نکند؛ پنل متخصص scopeدار | متخصص، مدیر، مراجع | مشخصات ثبت |
| COM-001..006 | P1 CONFIRMED/OPEN | کانال SMS/email رویدادهای مقرر؛ یادآوری ۱ روز قبل؛ گروهی/داخل پنل؛ support/chat/call؛ video داخلی فقط پس از ارزیابی امنیت/پایداری، در غیر اینصورت خارجی | مراجع، مدیر | provider/معیار video OPEN |
| REV-001 | P1 CONFIRMED | فقط پس از جلسه؛ pending تا moderation؛ متخصص reply ندارد؛ مدیر می‌تواند hide/delete بدون دلیل اجباری | مراجع، مدیر، متخصص | مشخصات ثبت |
| EDU-001..006 | P1 CONFIRMED | نوع asset/deliveryها؛ حضور/مشارکت؛ شماره گواهی یکتا و verify؛ manager approval؛ مدرس CMS ندارد؛ دانشجو سوابق خودش؛ آزمون timed/auto-grade | مدیر آموزش، مدرس، دانشجو | مشخصات ثبت |
| WEB-001..004 | P1 CONFIRMED/OPEN | تمام صفحات؛ زبان دوم selectable و تمام پنل‌ها قابل ترجمه؛ CMS بدون deploy کد برای متن/تصویر/بنر؛ لوگوی رسمی؛ مقالات taxonomy/author/publish | مدیر، ناشناس | زبان دقیق OPEN |
| RPT-001..003 | P0/P1 CONFIRMED | گزارش‌ها و فیلترها؛ Excel/PDF؛ مدیر فقط scope مجاز؛ audit غیرقابل‌حذف | مدیران | دامنه event بالینی OPEN |
| UX-001..003 | P0/P1 CONFIRMED | responsive موبایل/desktop؛ mobile/password/recovery؛ دسترس‌پذیری نقش‌محور؛ بدون geo/language restriction | همه | معیار NFR عددی OPEN |

## 2. ماتریس ردیابی تصمیم‌ها

| تصمیم/موضوع دریافت‌شده | الزام(ها) | سند تفصیلی |
|---|---|---|
| سازمان متمرکز، شعب، چندنقشی، نقش سفارشی، پنل مدیران | ORG-001..008 | PRD §3.1، RBAC/پنل |
| خدمت، تعرفه ثابت، modality، گزارش و اصلاحیه | SVC-001..005 | PRD §3.2، داده/گردش |
| رزرو چندگانه، hold 30min، پرداخت خودکار confirm، دستی، availability/recurring/transfer | BOOK-001..007 | PRD §3.3، data-api §2.1 |
| قواعد 48h/50%/no-show/لغو مؤسسه/جابجایی | FIN-001..006 | PRD §3.4، data-api §2.2 |
| پرداخت online/POS، تخفیف، بسته، قسط، بدون سهم، تسویه 72h، refund manual/approval | FIN-007..014 | PRD §3.4، data-api §2.2–2.3 |
| داده اولیه، صغیر، retention، summary ACL، assignment، emergency، consent، complaint، audit | CLI-001..012 | PRD §3.5، policy proposal، data-api §2.4 |
| profile، انتخاب/پیشنهاد، application، مدارک، approval، عدم توقف صرفاً به دلیل انقضا | HR-001..006 | PRD §3.6، پنل |
| SMS/email، رویدادها، یادآوری، broadcast، support/chat/call/video | COM-001..006 | PRD §3.7، open issues |
| rating/review moderation | REV-001 | PRD §3.8 |
| آموزش کامل، آزمون، حضور، گواهی | EDU-001..006 | PRD §3.8، data-api §2.5 |
| صفحات، دوزبانه، CMS، مقالات، لوگو | WEB-001..004 | PRD §3.8 |
| گزارش‌ها، فیلتر/export/audit | RPT-001..003 | PRD §3.9 |
| responsive، بدون اپ مستقل، auth و تجربه | UX-001..004 | PRD §3.9 |
| تصمیم‌های تاریخی Phase 0 و پاسخ‌های نهایی: access emergency کلینیک، manager access، retention، حذف، refund، آکادمی | SUPERSEDED/CURRENT در تاریخچه | `product-decision-history-fa.md`؛ تصمیم‌های قدیمی حذف نشده‌اند و وضعیت جاری صریح است |

## 3. روش اجرای تست آتی

هر آزمون باید requirement ID، نسخه برنامه/DB، نوع DB، داده synthetic، خروجی و scope ثبت کند. PGlite/native/Compose نتایج قابل تعمیم به هم نیستند. هیچ test run در این کار انجام نشده است؛ وضعیت موجود Phase 0 در readiness و gate review منبع حقیقت شواهد است.
