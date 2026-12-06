# بسته بازبینی معماری Audit — DBA / Platform

**وضعیت:** برای نظرخواهی؛ معماری Audit Store مستقل + append-only + hash chain + WORM **PROPOSED — NOT APPROVED**. هیچ زیرساخت/DB/migration اجرا یا تغییر نکرده است.

## 1. هدف بررسی

ارزیابی امکان‌پذیری DB/topology، نقش‌های مجوزی، FK/cascade، durability، migration و recovery؛ تعیین محدودیت‌های backup، RPO/RTO و رفتار outage. این سند schema/DDL اجرایی نیست.

## 2. فایل‌های مرتبط و کفایت

| فایل | دلیل انتخاب | کفایت/محدودیت |
|---|---|---|
| `docs/audit-final-architecture-proposal-fa.md` | Audit Store، event model، ingest/outbox، migration stages، backup/restore | طرح مفهومی؛ vendor/size/SLA و topology باز |
| `docs/audit-architecture-review-fa.md` | FKها، cascadeها، migration downs و routeهای فعلی | static repo review؛ schema واقعی/privileges runtime بررسی نشده |
| `docs/audit-approval-package-fa.md` | role split، کلید، restore و AUD-AC checklist | proposal؛ فیلدهای تصویب خالی |
| `docs/vps-backup-fa.md` | پشتیبان رمز‌شده، انتقال offsite، تمرین بازیابی | دربارهٔ DB عملیاتی PostgreSQL 17؛ Audit Store/WORM مستقل را پوشش نمی‌دهد؛ schedule/retention و RPO/RTO کامل مصوب نیست |
| `compose.yaml` | استقرار فعلی web + PostgreSQL 17 و volume پایدار | Audit Store جدا/شبکه داخلی immutability ندارد؛ Compose runtime در Phase 0 NOT RUN |
| `Dockerfile` | image برنامه و user `node` | Audit service/DB roles/KMS/WORM را تعریف نمی‌کند |
| `docs/phase0-final-readiness-report-fa.md` | DB/Compose/backup blockerها و نسخه‌های آزموده | فقط نتایج ثبت‌شده و scope-limited؛ نه Audit Store DR proof |
| `README.md` | runbook سطح پروژه/Compose و ارجاع بکاپ | متن توصیفی؛ اجرای Compose/DR در اینجا اثبات نمی‌شود |

سند Word دارای اطلاعات پروژه‌ای حساس است؛ در این بسته کپی نشده. اگر ساختار هدف از آن لازم است، از مالک سند نسخهٔ redacted و مجاز درخواست شود.

## 3. پرسش‌های تخصصی DBA/Platform

1. آیا Audit Store، ingestion و WORM باید در failure domain/credential domain جدا باشند؟ topology و مرز شبکه چیست؟
2. کدام datastore/technology و partitioning/sequence model با throughput/retention هدف سازگار است؟ اعداد ظرفیت/هزینه هنوز نداریم؛ چه load profile لازم است؟
3. چگونه DB owner، migration role، runtime writer، read-only auditor، backup/recovery identity و platform admin از هم جدا و کنترل شوند؟
4. آیا actor/resource refs بدون FK به business row ثبت شوند؟ با legacy cascadeها و orphan linkage چه lifecycle تعیین شود؟
5. آیا outbox لازم است؟ transaction ordering، retry، idempotency، duplicate، gap detection و reconciliation چگونه ضمانت می‌شود؟
6. چه عملیات‌هایی هنگام Audit Store outage fail-closed شوند؟ queue/outbox local buffer قابل قبول است؟ quota و replay window چقدر باشد؟
7. RPO/RTO برای ingest/read/restore چقدر باید باشد؟ چه replication، backup encryption، offsite/WORM copy و retention برقرار شود؟
8. چطور checkpoint/chain head، public verification keys و sequence cursor در backup ثبت و پس از restore بررسی شوند؟
9. `down()` migrationهای فعلی و destructive DDL چگونه مهار شوند؟ rollback برای Audit باید forward-fix باشد یا چه مسیر approved recovery دارد؟
10. چگونه تضمین شود migration/import legacy logs، count/hash/provenance و gaps را حفظ کند، بدون وانمود به تاریخچهٔ کامل؟
11. Docker Compose در میزبان مجاز چه acceptance evidence/inspect لازم دارد؟ (فعلی Compose NOT RUN؛ نصب Docker در این کار ممنوع.)

## 4. ریسک‌ها و موارد باز

- `clinical.access_log` به parent clinical record با cascade متصل است؛ `contact_status_events` و refund chain هم cascade دارند.
- `attendance_events`, `session_moves` و `clinical.access_log` migrations down قابل DROP دارند؛ audit guarantees در برابر owner/migration اثبات نشده.
- DB واقعی/نسخهٔ اعمال‌شده، grants، role ownership، schema drift، replication و backupهای واقعی این بسته بررسی نشده.
- `docs/vps-backup-fa.md` تمرین‌های توصیفی و نسخه‌محور دارد؛ تضمین Audit Store restore، WORM, RPO/RTO یا DR واقعی نیست.
- `compose.yaml` یک DB دارد؛ معماری مستقل نیازمند capacity/operability/design review؛ vendor/provider و هزینه نامعلوم.
- Fail-closed، transactional outbox، technology، retention و migration plan **پیشنهادی/باز** هستند.

## 5. محل ثبت نظر و تأیید

در `docs/audit-approval-package-fa.md`، `AP-01`, `AP-03`, `AP-05`, `AP-06`, `AP-08`, `AP-09`, `AUD-AC-02`, `03`, `05`, `06`, `07`, `08`, `10`, `11` را بررسی و برای هر مورد شواهد/پیش‌شرط را وارد کنید. هیچ آزمون جدیدی با این بسته اجرا نشده.

## 6. فرم تأیید DBA/Platform

- نام مسئول: ____________________
- سمت/دامنه اختیار: ____________________
- تاریخ بررسی: ____________________
- نتیجه: `OPEN / APPROVED / APPROVED WITH CONDITIONS / REJECTED / DEFERRED` — ____________________
- topology/DB target/نسخه مورد بررسی: ____________________
- توضیحات، شروط، RPO/RTO یا ریسک پذیرفته‌شده: ____________________
- مرجع ثبت/تیکت/امضا در سامانه سازمانی: ____________________

**تأیید DBA/Platform در این بسته ثبت نشده است.** Phase 0 BLOCKED باقی می‌ماند.
