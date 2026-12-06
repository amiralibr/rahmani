# بسته بازبینی معماری Audit — مالک محصول

**وضعیت:** برای تأیید محدودهٔ محصول؛ معماری Audit و fail-closed **PROPOSED — NOT APPROVED**. این سند decision request است، نه ثبت تصمیم انجام‌شده.

## 1. هدف بررسی

تأیید اینکه Audit چه عملیات/رویدادهایی باید ثبت کند، چه اشخاصی به گزارش دسترسی دارند، گزارش‌گیری/نگهداری چه دامنه‌ای دارد، و چگونه نیازمندی «گزارش‌های حسابرسی غیرقابل‌حذف» از پیشنهادهای فنی جدا می‌شود. تأیید محصول جای approvalهای Security/DBA/Clinical/Legal نیست.

## 2. فایل‌های مرتبط و کفایت

| فایل | دلیل انتخاب | کفایت/محدودیت |
|---|---|---|
| `docs/prd-final-fa.md` | requirementهای جامع و شناسه‌های محصول | baseline بر پاسخ‌های قابل مشاهده؛ متن مستقل پاسخ‌های ۱–۸۲ در workspace نیست، تطبیق کامل ادعا نشده |
| `docs/product-acceptance-trace-fa.md` | اتصال تصمیم‌ها به requirement/test criteria | معیارها عمدتاً طراحی‌اند؛ runtime PASS نیستند |
| `docs/product-decision-history-fa.md` | تفکیک CURRENT و SUPERSEDED | تاریخچه، نه approval اجرایی/تخصصی |
| `docs/product-panels-fa.md` | نقش‌ها و دیدن گزارش‌ها | RBAC فعلی را ثابت نمی‌کند؛ scopeهای حساس OPEN |
| `docs/audit-final-architecture-proposal-fa.md` | event domains و مدل پیشنهادی | گزینهٔ فنی مصوب نیست |
| `docs/audit-approval-package-fa.md` | فرم sign-off و AUD-AC-01..12 | فرم‌ها خالی‌اند |
| `docs/phase0-final-readiness-report-fa.md` | blockers و شرط Gate | وضعیت پروژه را ثبت می‌کند؛ تأیید محصول جدید محسوب نمی‌شود |
| `README.md` و `docs/api-fa.md` | workflow/product and route summaries | **INSUFFICIENT/بعضاً قدیمی** نسبت به سیاست بالینی و Audit فعلی |
| `سایت روانشناسی دکتر رحمانی.docx` | مرجع داخلی requirements/architecture طبق ارجاع README | Sensitive؛ برای این بسته کپی/ضمیمه نشده؛ ارجاع یا نسخه redacted مجاز را از مالک سند بگیرید |

## 3. پرسش‌های مالک محصول

1. آیا دامنه رویدادها باید عملیات مدیریتی، مالی، آموزشی و بالینی را شامل شود؟ برای هر دسته چه eventی الزام محصول است؟
2. آیا capture تمام readها، یا فقط مشاهده/تغییرهای مهم، لازم است؟ سیاست eventهای denied/failed چیست؟ این معیار باید با Clinical و Security هماهنگ شود.
3. چه نقش‌هایی گزارش Audit را می‌بینند؟ مدیر اصلی دسترسی نامحدود ندارد؛ scope باید صریحاً با Security/Clinical تعیین شود.
4. آیا export/search گزارش Audit مجاز است؟ کدام roleها، برای چه هدفی و با چه approval/ثبت دسترسی؟
5. محصول چه retention goal و reporting needs دارد؟ مدت/مبنای قانونی را Legal/Privacy تعیین کند؛ مالک محصول به‌تنهایی آن را تصویب نمی‌کند.
6. هنگام قطعی Audit Store، چه workflowهایی باید متوقف شوند؟ Fail-closed فقط پیشنهاد است و Security/Clinical/DBA باید safety/availability را تأیید کنند.
7. چه معیار پذیرشی نشان می‌دهد «غیرقابل‌حذف» بودن نیاز محصول برآورده شده؟ آیا تعریف باید شامل حذف توسط administrator، migration و backup operator باشد؟ trust boundary را Security تعیین کند.
8. آیا رویداد correction/deletion/legal hold باید در UI یا گزارش محصولی دیده شود؟ بدون افشای غیرضروری داده فردی.
9. آیا پاسخ‌های مستقل ۱–۸۲ قابل ارائه‌اند تا traceability کامل شود؟ محتوای مستقل آن‌ها در workspace فعلی نیست.
10. آیا تعارض‌های تاریخی/current در `product-decision-history-fa.md` با آخرین تصمیم محصول تطبیق دارند؟ تغییر فقط با ثبت تصمیم مکتوب انجام شود.

## 4. ریسک‌ها و موارد باز

- محصول الزام Audit غیرقابل‌حذف دارد، ولی پیاده‌سازی فعلی CASCADE، migration downها و DB privileged access را حذف نمی‌کند.
- coverage کامل مدیریتی/مالی/آموزشی/بالینی اثبات نشده؛ بعضی stateها mutable هستند.
- گزارش‌ها و export ممکن است خودشان داده حساس باشند؛ scope/approval هنوز باز.
- fail-closed policy می‌تواند دسترسی‌های حساس را در outage متوقف کند؛ approval محصولی به‌تنهایی برای safety/security کافی نیست.
- retention/deletion و rights باید با Privacy/Legal تعیین شود؛ داده Word یا اطلاعات شخصی نباید در بسته‌های توزیعی کپی شود.
- همهٔ معماری‌ها PROPOSED؛ هیچ AUD-AC item به‌واسطهٔ این review PASS نمی‌شود.

## 5. محل ثبت نظر و تأیید

در `docs/audit-approval-package-fa.md`، `AP-01`, `AP-02`, `AP-04`, `AP-07`, `AP-10`, `AP-11` و relevant `AUD-AC-01`, `04`, `09`, `12` را بررسی کنید. نیازمندی قطعی محصول را در PRD/history ثبت کنید؛ جزئیات فنی یا حقوقی را به مسئول مربوطه ارجاع دهید.

## 6. فرم تأیید مالک محصول

- نام مسئول: ____________________
- سمت/دامنه اختیار: ____________________
- تاریخ بررسی: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- دامنه رویدادهای محصولی مورد تصویب: ____________________
- نقش‌های مجاز گزارش‌گیری/export و هدف: ____________________
- شرایط/موارد باز ارجاع‌شده به Security, Clinical, Legal, DBA: ____________________
- مرجع تصمیم و نسخهٔ نیازمندی: ____________________

**هیچ تصمیم/تأیید مالک محصول در این فرم ثبت نشده است.** Phase 0 BLOCKED و Phase 1 آغاز نشده است.
