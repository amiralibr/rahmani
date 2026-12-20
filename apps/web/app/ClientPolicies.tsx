import Foot from './Foot';
import SiteHeader from './SiteHeader';
import { CLINIC } from './clinic-info';

export default function ClientPolicies({ en, kind }: { en: boolean; kind: 'terms' | 'privacy' }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const home = en ? '/en/' : '/';
  const title =
    kind === 'terms'
      ? t('قوانین و مقررات', 'Terms and Conditions')
      : t('اطلاعیهٔ محرمانگی و حریم خصوصی', 'Privacy Notice');

  return (
    <>
      <SiteHeader en={en} switchHref={home + (kind === 'terms' ? 'terms/' : 'privacy/')} minimal />
      <main id="main" className="wrap article-page" style={{ maxWidth: 920, paddingBlock: '36px 56px' }}>
        <h1>{title}</h1>

        {kind === 'terms' ? (
          en ? (
            <div style={{ display: 'grid', gap: 20, lineHeight: 1.9 }}>
              <p>
                Using the website <strong>saba-aramesh.ir</strong> and registering for or purchasing counseling sessions,
                psychological assessments, live webinars, or academy courses constitutes acceptance of these Terms and
                Conditions, drafted in accordance with the Electronic Commerce Law of the Islamic Republic of Iran
                (including Articles 33, 37, and 38).
              </p>

              <section>
                <h2>1. Provider Identity & Official Contact Information (Article 33)</h2>
                <ul>
                  <li><strong>Business Name:</strong> Aramesh Badsaba Educational Psychology & Academic Services Institute (Reg. No. 54346)</li>
                  <li><strong>License Holder & Director:</strong> Dr. Abolfazl Rahmani Badi</li>
                  <li><strong>Official Address:</strong> {CLINIC.addressEn} · Postal Code: {CLINIC.postalEn}</li>
                  <li><strong>Landline:</strong> <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a> · <strong>Reception Mobile:</strong> <a dir="ltr" href={'tel:' + CLINIC.mobileTel}>{CLINIC.mobile}</a></li>
                  <li><strong>Official Email:</strong> <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a></li>
                </ul>
              </section>

              <section>
                <h2>2. Scope & Specifications of Services (Article 33-a)</h2>
                <ul>
                  <li>In-person and online psychological, family, couples, educational, and child/adolescent counseling sessions (30 to 90 minutes as stated on each slot).</li>
                  <li>Standardized online psychological assessments with instant digital scoring and PDF report generation.</li>
                  <li>Live online webinars and workshops with downloadable handouts and official attendance certificates.</li>
                  <li>Educational academy courses delivered online through the user portal.</li>
                </ul>
              </section>

              <section>
                <h2>3. Pricing Transparency & Offer Validity (Article 33-d & e)</h2>
                <p>
                  All service fees are clearly displayed in Iranian Rials (and Tomans where shown) prior to order confirmation
                  and bank gateway redirection. There are no hidden fees or shipping charges. Selected appointment slots are
                  temporarily held for 30 minutes to complete checkout, during which the stated fee remains fixed.
                </p>
              </section>

              <section>
                <h2>4. Booking, Payment & Service Delivery (Article 33-f)</h2>
                <p>
                  Payments are processed through authorized Iranian banking gateways (Shaparak/ZarinPal) or directly with
                  reception. Upon verified payment, an electronic receipt and tracking code are issued immediately via the
                  client portal and email. Online services (session links, webinar access, test results, course lessons) are
                  activated immediately; in-person sessions are held at the official clinic address above.
                </p>
              </section>

              <section>
                <h2>5. Right of Withdrawal, Cancellation & Refund Policy (Articles 37 & 38)</h2>
                <ul>
                  <li>
                    <strong>7-Business-Day Right of Withdrawal (Article 37):</strong> In distance transactions, clients have at
                    least 7 business days from contract conclusion to withdraw without penalty or needing to state a reason,
                    provided service execution or digital content delivery has not already been initiated/completed with the
                    client&apos;s consent (Article 38 exceptions for delivered services and consumed digital content).
                  </li>
                  <li>
                    <strong>Appointment & Webinar Cancellations:</strong> If a session or webinar is cancelled by the institute,
                    or cancelled by the client prior to service delivery within the announced notice window (at least 24 hours
                    before the scheduled time), 100% of the paid amount is refunded promptly (within 72 business hours) to the
                    payer&apos;s bank account, or rescheduled at no extra cost upon request.
                  </li>
                  <li>
                    <strong>Failed Banking Transactions:</strong> If funds are deducted without order confirmation, the banking
                    network typically reverses the amount within 72 business hours; otherwise, contact <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a> or <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a> with your tracking code.
                  </li>
                </ul>
              </section>

              <section>
                <h2>6. Confidentiality, Clinical Limits & Support</h2>
                <p>
                  Client records are kept strictly confidential within legal and safety limits. Online booking is not an
                  emergency medical or psychiatric service. Guardian consent is required for clients under 18. Complaints and
                  support requests can be submitted anytime via <a href="/en/contact/">Contact Us</a>, landline <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a>, or <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a>.
                </p>
              </section>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 20, lineHeight: 2 }}>
              <p>
                استفاده از سامانه اینترنتی <strong>مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا</strong> به نشانی{' '}
                <strong dir="ltr">saba-aramesh.ir</strong> و ثبت‌نام، رزرو نوبت یا خرید هر یک از خدمات مشاوره، آزمون‌های
                روان‌شناختی، وبینارها و دوره‌های آموزشی آکادمی، به منزله آگاهی و پذیرش کامل این «قوانین و مقررات» است.
                کلیه مفاد این صفحه منطبق با قوانین جمهوری اسلامی ایران، به‌ویژه <strong>قانون تجارت الکترونیکی (از جمله مواد ۳۳، ۳۷ و ۳۸)</strong> تدوین شده است.
              </p>

              <section>
                <h2>۱. هویت ارائه‌دهنده خدمات، نام تجاری و اطلاعات تماس (بندهای «ب» و «ج» ماده ۳۳ قانون تجارت الکترونیکی)</h2>
                <ul>
                  <li><strong>نام کسب‌وکار:</strong> مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا (شماره ثبت ۵۴۳۴۶)</li>
                  <li><strong>صاحب امتیاز و مدیر مسئول:</strong> دکتر ابوالفضل رحمانی بادی</li>
                  <li><strong>نشانی دقیق مرکز:</strong> {CLINIC.addressFa}</li>
                  <li><strong>کدپستی:</strong> {CLINIC.postalFa}</li>
                  <li><strong>تلفن ثابت:</strong> <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a></li>
                  <li><strong>تلفن همراه و پذیرش:</strong> <a dir="ltr" href={'tel:' + CLINIC.mobileTel}>{CLINIC.mobile}</a></li>
                  <li><strong>پست الکترونیکی رسمی:</strong> <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a></li>
                  <li><strong>نشانی وب‌سایت رسمی:</strong> <a dir="ltr" href="https://saba-aramesh.ir">https://saba-aramesh.ir</a></li>
                </ul>
              </section>

              <section>
                <h2>۲. مشخصات فنی و ویژگی‌های کاربردی خدمات (بند «الف» ماده ۳۳ قانون تجارت الکترونیکی)</h2>
                <ul>
                  <li><strong>جلسات مشاوره و روان‌شناسی (حضوری و آنلاین):</strong> شامل مشاوره فردی، زوج‌درمانی، مشاوره خانواده و کودک و نوجوان با مدت‌زمان مشخص (۳۰، ۴۵، ۶۰ یا ۹۰ دقیقه مطابق اطلاعات درج‌شده روی هر زمان در تقویم نوبت‌دهی).</li>
                  <li><strong>آزمون‌های روان‌شناختی آنلاین:</strong> اجرای استاندارد آزمون‌های غربالگری، استعدادسنجی، شخصیت و تحصیلی با محاسبه خودکار نمرات، نمودار تحلیلی و امکان دریافت گزارش PDF.</li>
                  <li><strong>وبینارها و کارگاه‌های آنلاین:</strong> برگزاری زنده در بستر اختصاصی ویدیوکنفرانس مؤسسه همراه با امکان دسترسی به جزوه‌ها، اسلایدها و صدور گواهی رسمی حضور (برای شرکت‌کنندگان حاضر).</li>
                  <li><strong>دوره‌های آموزشی آکادمی:</strong> دسترسی آنلاین به محتوای آموزشی، جلسات ضبط‌شده یا زنده و گواهی پایان دوره پس از تکمیل مراحل آموزشی.</li>
                </ul>
              </section>

              <section>
                <h2>۳. شفافیت تعرفه‌ها، هزینه‌ها و مدت اعتبار پیشنهاد (بندهای «د» و «هـ» ماده ۳۳ قانون تجارت الکترونیکی)</h2>
                <ul>
                  <li>تعرفه دقیق تمامی خدمات (جلسات مشاوره، آزمون‌های غیررایگان، وبینارها و دوره‌های آموزشی) پیش از ثبت نهایی سفارش و انتقال به درگاه بانکی، به‌صورت شفاف و صریح (به ریال و معادل تومان) به کاربر نمایش داده می‌شود.</li>
                  <li>کلیه خدمات این سامانه به‌صورت حضوری یا الکترونیکی ارائه می‌شوند و هیچ‌گونه هزینه ارسال پستی یا هزینه پنهان خارج از مبلغ نمایش‌داده‌شده در پیش‌فاکتور بر عهده کاربر نخواهد بود.</li>
                  <li>در فرایند رزرو نوبت مشاوره، زمان انتخابی به‌مدت <strong>۳۰ دقیقه</strong> به‌صورت موقت برای مراجع نگهداری (Hold) می‌شود و مبلغ اعلام‌شده تا پایان این بازه زمانی معتبر و ثابت است.</li>
                </ul>
              </section>

              <section>
                <h2>۴. فرایند ثبت سفارش، نحوه پرداخت و تحویل/اجرای خدمت (بند «و» ماده ۳۳ قانون تجارت الکترونیکی)</h2>
                <ul>
                  <li>پرداخت هزینه‌ها به‌صورت آنلاین از طریق درگاه رسمی و امن بانکی (شاپرک / زرین‌پال) یا با هماهنگی مستقیم واحد پذیرش انجام می‌شود.</li>
                  <li>بلافاصله پس از تأیید پرداخت، رسید الکترونیکی و شناسه پیگیری در پنل کاربری نمایش داده شده و از طریق ایمیل یا پیامک به کاربر اطلاع‌رسانی می‌گردد.</li>
                  <li><strong>نحوه و زمان تحویل خدمت:</strong> دسترسی به آزمون‌های آنلاین، گزارش PDF، محتوای آکادمی و لینک ورود به وبینار بلافاصله پس از تأیید پرداخت فعال می‌شود. جلسات مشاوره حضوری در تاریخ و ساعت رزروشده در نشانی رسمی کلینیک و جلسات آنلاین در بستر ویدیوکنفرانس اختصاصی مؤسسه برگزار می‌گردند.</li>
                  <li>صرف انتخاب زمان یا نگهداری موقت وقت (پیش از پرداخت و تأیید نهایی) به منزله قطعی شدن نوبت نیست؛ نوبت پس از تکمیل پرداخت و صدور تأییدیه رسمی قطعی می‌شود.</li>
                </ul>
              </section>

              <section>
                <h2>۵. حق انصراف (ماده ۳۷ و ۳۸ قانون تجارت الکترونیکی)، شرایط لغو، جابه‌جایی و عودت وجه</h2>
                <ul>
                  <li>
                    <strong>حق انصراف ۷ روز کاری (موضوع ماده ۳۷ قانون تجارت الکترونیکی):</strong> در هر معامله از راه دور، مصرف‌کننده از زمان انعقاد قرارداد (ثبت و پرداخت سفارش خدمت) حداقل <strong>۷ روز کاری</strong> فرصت دارد بدون تحمل هیچ‌گونه جریمه و بدون نیاز به ارائه دلیل از خرید خود انصراف دهد و عین مبلغ پرداختی در اسرع وقت به وی مسترد شود؛ مشروط بر آنکه اجرای خدمت با رضایت کاربر پیش از پایان این مهلت آغاز یا تحویل/مصرف نشده باشد (مطابق مستثنیات ماده ۳۸ قانون تجارت الکترونیکی در خصوص خدمات ارائه‌شده و محتوای دیجیتال تحویل‌داده‌شده).
                  </li>
                  <li>
                    <strong>لغو و عودت وجه جلسات مشاوره:</strong> در صورت لغو جلسه از سوی مؤسسه یا متخصص، <strong>۱۰۰٪ مبلغ پرداختی</strong> به انتخاب مراجع عودت داده می‌شود یا جلسه بدون هزینه اضافه به زمان دیگری منتقل می‌گردد. در صورت درخواست لغو یا جابه‌جایی از سوی مراجع از طریق پنل کاربری پیش از موعد مقرر (حداقل ۲۴ تا ۴۸ ساعت پیش از شروع جلسه)، هماهنگی لازم جهت جابه‌جایی رایگان یا استرداد وجه مطابق ضوابط شفاف اعلام‌شده انجام می‌گیرد.
                  </li>
                  <li>
                    <strong>لغو وبینارها، دوره‌ها و آزمون‌های آنلاین:</strong> پیش از برگزاری وبینار یا پیش از شروع دسترسی به محتوای دوره/آزمون، امکان انصراف و دریافت کامل وجه برقرار است. در صورت عدم برگزاری وبینار یا بروز اختلال فنی از سمت سامانه که مانع دریافت خدمت شود، کل مبلغ پرداختی به کاربر مسترد می‌گردد.
                  </li>
                  <li>
                    <strong>زمان و روش عودت وجه:</strong> پس از ثبت و تأیید درخواست انصراف یا لغو، عین مبلغ دریافتی بدون مطالبه هیچ‌گونه وجه اضافه، در اسرع وقت و <strong>حداکثر ظرف ۷۲ ساعت کاری</strong> به شماره حساب / شبای بانکی پرداخت‌کننده واریز و شناسه پیگیری بانکی به کاربر اعلام می‌شود.
                  </li>
                  <li>
                    <strong>پیگیری تراکنش‌های ناموفق:</strong> چنانچه مبلغ از حساب بانکی کاربر کسر شود اما سفارش در سامانه ثبت نگردد، وجه به‌طور خودکار توسط شبکه بانکی (حداکثر تا ۷۲ ساعت کاری) به حساب برمی‌گردد؛ در صورت عدم بازگشت، کاربر می‌تواند از طریق تلفن ثابت <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a> یا ایمیل <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a> موضوع را پیگیری کند.
                  </li>
                </ul>
              </section>

              <section>
                <h2>۶. محرمانگی، محدودیت‌های بالینی، رضایت ولی و رسیدگی به شکایات</h2>
                <ul>
                  <li>کلیه اطلاعات هویتی، نوبت‌ها و نتایج ارزیابی‌های مراجعان محرمانه تلقی شده و جز در موارد الزامی قانون یا حفظ ایمنی اشخاص، در اختیار اشخاص ثالث قرار نمی‌گیرد. جزئیات کامل در صفحه <a href="/privacy/">اطلاعیهٔ محرمانگی و حریم خصوصی</a> درج شده است.</li>
                  <li>خدمات نوبت‌دهی و ارزیابی آنلاین جایگزین خدمات اورژانس پزشکی یا فوریت‌های روان‌پزشکی نیست؛ در شرایط خطر فوری، تماس با مراکز اورژانس ضروری است.</li>
                  <li>ارائه خدمات مشاوره و ارزیابی برای افراد زیر ۱۸ سال منوط به ثبت و تأیید رضایت‌نامه ولی یا سرپرست قانونی است.</li>
                  <li>کاربران می‌توانند هرگونه سؤال، درخواست پشتیبانی، لغو یا شکایت خود را از طریق صفحه <a href="/contact/">تماس با ما و ثبت شکایت</a>، تلفن ثابت <a dir="ltr" href={'tel:' + CLINIC.landlineTel}>{CLINIC.landline}</a>، تلفن پذیرش <a dir="ltr" href={'tel:' + CLINIC.mobileTel}>{CLINIC.mobile}</a> و ایمیل رسمی <a dir="ltr" href={'mailto:' + CLINIC.email}>{CLINIC.email}</a> ثبت و با کد پیگیری دنبال کنند.</li>
                </ul>
              </section>
            </div>
          )
        ) : (
          <div style={{ display: 'grid', gap: 16, lineHeight: 1.95 }}>
            <p>
              {t(
                'برای ارائه و مدیریت خدمات مشاوره، آزمون‌های روان‌شناختی، وبینارها و دوره‌های آموزشی، اطلاعات حساب کاربری، تماس و در صورت لزوم مشخصات ولی/سرپرست قانونی ثبت می‌شود. مدارک و داده‌ها صرفاً برای هدف اعلام‌شده و توسط کارکنان مجاز قابل دسترسی هستند.',
                'Account, contact, appointment, and guardian details (when applicable) are used strictly to provide and administer services. Records are restricted to authorised staff and used only for the stated purposes.',
              )}
            </p>
            <p>
              {t(
                'مؤسسه آرامش بادصبا اطلاعات مراجعان را عمومی نمایش نمی‌دهد و مطابق الزامات قانونی و امنیتی از آن‌ها محافظت می‌کند. محرمانگی صرفاً در مواردی که قانون یا حفظ ایمنی اشخاص ایجاب کند ممکن است محدود شود. برای درخواست دسترسی، اصلاح یا حذف اطلاعات خود می‌توانید از طریق ایمیل info@saba-aramesh.ir یا تلفن ثابت 021-44893005 اقدام نمایید.',
                'Aramesh Badsaba Institute does not publish personal records and safeguards them under applicable legal and security requirements. Confidentiality may be limited only where required by law or safety. Contact info@saba-aramesh.ir or 021-44893005 to request access or correction.',
              )}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
          <a className="solid" href={home + 'contact/'}>
            {t('تماس با ما و ثبت شکایت', 'Contact & Complaints')}
          </a>
          <a className="outline" href={home + 'privacy/'}>
            {t('اطلاعیهٔ محرمانگی', 'Privacy Notice')}
          </a>
          <a className="outline" href={home + 'account/'}>
            {t('بازگشت به پنل مراجع', 'Return to Client Area')}
          </a>
        </div>
      </main>
      <Foot en={en} />
    </>
  );
}
