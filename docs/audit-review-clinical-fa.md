# بسته بازبینی معماری Audit — مسئول بالینی

**وضعیت:** برای نظرخواهی بالینی؛ Audit proposal **PROPOSED — NOT APPROVED** و مجوز استفاده/فعال‌سازی نیست. `ClinicalGuard` باید deny-by-default بماند.

## 1. هدف بررسی

تعیین حداقل رویدادهای بالینی، شیوهٔ ثبت مشاهده و تغییر گزارش، emergency workflow، انتقال assignment، علت/اقدامات و سطح دسترسی به Audit؛ ارزیابی fail-closed از نظر ایمنی و continuity مراقبت. امضای این سند به‌تنهایی مجوز بازکردن Guard نیست.

## 2. فایل‌های مرتبط و کفایت

| فایل | دلیل انتخاب | کفایت/محدودیت |
|---|---|---|
| `docs/clinical-access-policy-proposal-fa.md` | تصمیم‌های CURRENT، تصمیم‌های تاریخی SUPERSEDED و موارد clinical OPEN | محتوای خلاصه آرشیوی و full-record scope مدیر اصلی OPEN؛ approval نهایی نشده |
| `docs/audit-final-architecture-proposal-fa.md` | event taxonomy پیشنهادی، emergency/assignment، outage policy، pseudonymization | طراحی پیشنهادی؛ endpoint/event coverage اجرا نشده |
| `docs/audit-architecture-review-fa.md` | `clinical.access_log`, FK cascade, controller routes و Guard فعلی | read-only repo review؛ runtime schema/logging اثبات نشده |
| `docs/audit-approval-package-fa.md` | fail-closed proposal، AUD-AC-01..12، فرم امضا | OPEN و بدون sign-off |
| `docs/prd-final-fa.md` و `docs/product-decision-history-fa.md` | نیازمندی محصول و current/superseded access/retention | نیازمندی محصول، نه approval بالینی |
| `docs/api-fa.md`, `docs/admin-guide-fa.md` | مسیرها/توصیف workflow بالینی | **INSUFFICIENT/بخشی ناسازگار با وضعیت فعلی**؛ بیان specialist access را توصیف می‌کند، در حالی که Guard جاری unconditional 403 است |
| `docs/security-fa.md` | ادعای رمزنگاری و audit | **INSUFFICIENT** برای تصویب clinical; ادعای access log کامل نیازمند تطبیق با Audit review |
| `سایت روانشناسی دکتر رحمانی.docx` | مرجع داخلی محصول/معماری که در README به بخش‌هایی ارجاع داده شده | Sensitive؛ ضمیمه یا محتوای بالینی/شناسایی‌کننده از آن کپی نشده؛ در صورت نیاز مالک سند نسخه مجاز/redacted بدهد |

## 3. پرسش‌های تخصصی بالینی

1. برای پرونده، کدام eventها لازم‌اند: read/list, denied read, create, amendment, export, archive/restore, deletion request/outcome؟ آیا مشاهدهٔ metadata با مشاهده متن تفاوت دارد؟
2. چه حداقل contextی برای هر read لازم است، بدون ثبت متن یادداشت/تشخیص/خلاصه در Audit Store؟
3. emergency access فقط برای دکتر رحمانی و سوپروایزر ارشد طبق تصمیم CURRENT است؛ reason code، resource scope، مدت، ثبت اقدامات و post-review چه چیزی باید شامل شود؟ هیچ نقش تاریخی مدیر کلینیک در سیاست جاری مجاز نیست.
4. پس از انتقال مراجع، چه eventها و evidenceهایی ثابت کنند assignment قبلی فوراً revoke شده و session/cache access باقی نمانده؟ چه actorی assignment را ایجاد/تأیید می‌کند؟
5. برای پروندهٔ چندمتخصصی/coverage چه مجوزهای مجزا و چه eventها لازم‌اند؟ این موضوع OPEN است.
6. خلاصه آرشیوی چه محتوایی داشته باشد؟ گروه‌های مجاز مشاهده فعلاً مدیر اصلی، سوپروایزر و متخصص همان مراجع‌اند؛ محتوای خلاصه OPEN است و «وضعیت اختلال و روند درمان» تأیید مستند ندارد.
7. مدیر اصلی طبق سطح دسترسی مصوب دسترسی دارد، اما full-record scope و CRUD دقیق OPEN است؛ چه سطحی از access مطابق ضرورت بالینی است؟
8. اگر Audit Store در دسترس نباشد، کدام عملیات حساس باید fail-closed باشد؟ آیا تأخیر دسترسی در وضعیت emergency از نظر ایمنی قابل قبول است؟ چه مسیر استثنای مستقلی، اگر لازم، نیازمند approval است؟
9. چه دسترسی‌ای برای clinical auditor لازم است و آیا auditor باید محتوای پرونده را اصلاً ببیند؟
10. چه قواعد زمانی/قانونی برای retention، حذف، amendment و legal hold باید در workflow رعایت شود؟

## 4. ریسک‌ها و موارد باز

- `clinical.access_log.record_id ON DELETE CASCADE` می‌تواند audit وابسته را حذف کند؛ migration downها نیز مخرب‌اند.
- مسیرهای فعلی فقط create/list/read تعریف کرده‌اند و Guard همه را می‌بندد؛ emergency/assignment/amendment audit در source یافت نشده.
- دسترسی مثبت و آزمون clinical مثبت اجرا نشده‌اند و تا approvals باید همین‌طور بمانند.
- Fail-closed در outage پیشنهادی است؛ balance میان ایمنی، تداوم درمان، خطر disclosure بدون audit و escalation workflow نیازمند تصمیم بالینی/امنیتی است.
- محتوای خلاصه و full-record scope مدیر اصلی بازند؛ privacy/legal retention و حذف نیز مستقل نیازمند بررسی‌اند.
- `api-fa.md`, `admin-guide-fa.md` و `security-fa.md` را برای تصمیم بالینی کافی/مرجع اجرایی ندانید تا با کد فعلی تطبیق داده شوند.

## 5. محل ثبت نظر و تأیید

ثبت در `docs/audit-approval-package-fa.md`, به‌ویژه `AP-02`, `AP-04`, `AP-07`, `AUD-AC-01`, `AUD-AC-04`, `AUD-AC-05`, `AUD-AC-09` و فرم‌های privacy/deletion. سیاست دسترسی کلینیکی نیز در `docs/clinical-access-policy-proposal-fa.md` پس از approval مکتوب به‌روزرسانی شود؛ تا آن زمان status را OPEN نگه دارید.

## 6. فرم تأیید مسئول بالینی

- نام مسئول: ____________________
- سمت/حوزه/دامنه اختیار بالینی: ____________________
- تاریخ بررسی: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- دامنه بررسی‌شده (eventها/roleها/حالات): ____________________
- شرایط، ملاحظات ایمنی، موارد خارج از دامنه: ____________________
- مرجع تصمیم/نسخهٔ policy: ____________________
- تاریخ بازنگری بعدی: ____________________

**تأیید بالینی خالی است و هیچ دسترسی بالینی فعال نشده است.** `ClinicalGuard` deny-by-default؛ Phase 0 BLOCKED.
