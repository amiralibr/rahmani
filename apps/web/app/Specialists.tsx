'use client';
import {JalaliDateInput} from './JalaliCalendar';
import { useEffect, useMemo, useState } from 'react';
import Foot from './Foot';
import SiteHeader from './SiteHeader';

type Specialist = {
  id: string;
  full_name: string;
  specialty_fa: string;
  specialty_en: string;
  bio_fa?: string;
  bio_en?: string;
  education_fa?: string;
  education_en?: string;
  approaches_fa?: string;
  approaches_en?: string;
  languages?: string;
  intro_video_url?: string;
  license_number?: string;
  branch_name_fa?: string;
  branch_name_en?: string;
  has_photo?: boolean;
  updated_at?: string;
};

export default function Specialists({ en }: { en: boolean }) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const root = en ? '/en/' : '/';
  const [items, setItems] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const [photoPreview, setPhotoPreview] = useState('');
  const [agreement, setAgreement] = useState<{ version: string; sha256: string; title: string; intro: string; articles: Array<{ title: string; body: string }>; final_declaration: string } | null>(null);
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpResend, setOtpResend] = useState(0);
  const [otpMsg, setOtpMsg] = useState('');

  useEffect(() => {
    fetch('/api/v1/specialists/agreement', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.version) setAgreement(d); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (otpResend <= 0) return;
    const id = setTimeout(() => setOtpResend((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [otpResend]);

  async function requestSpecialistOtp() {
    setError('');
    setOtpMsg('');
    if (!agreementAccepted) {
      setError(t('ابتدا متن توافق‌نامه همکاری مستقل را مطالعه کرده و تیک پذیرش آن را فعال کنید.', 'Please read and accept the collaboration agreement first.'));
      return;
    }
    const cleanPhone = phoneInput.trim();
    if (!cleanPhone) {
      setError(t('لطفاً شماره موبایل خود را وارد کنید.', 'Please enter your mobile number.'));
      return;
    }
    setOtpBusy(true);
    try {
      const r = await fetch('/api/v1/specialists/applications/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone }),
        cache: 'no-store',
      });
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        const msg = Array.isArray(d?.message) ? d.message.join(' · ') : String(d?.message || '');
        throw new Error(msg || t('ارسال کد پیامکی انجام نشد.', 'Could not send SMS verification code.'));
      }
      setOtpSent(true);
      setOtpResend(60);
      setOtpMsg(t('کد تأیید ۶ رقمی به شماره موبایل شما پیامک شد. برای نهایی کردن پذیرش توافق‌نامه و ثبت درخواست، کد را وارد کنید.', 'A 6-digit verification code was sent to your mobile number. Enter it below to complete your application.'));
    } catch (err: any) {
      setError(err instanceof Error ? err.message : t('خطا در ارسال کد تأیید پیامکی.', 'SMS error.'));
    } finally {
      setOtpBusy(false);
    }
  }

  async function load() {
    setLoading(true);
    setListError(false);
    try {
      const r = await fetch('/api/v1/specialists/public', { cache: 'no-store' });
      if (!r.ok) throw new Error('public list unavailable');
      const data = await r.json();
      if (!Array.isArray(data)) throw new Error('Invalid specialist response');
      setItems(data.filter((x: Specialist) => Boolean(x.id && x.full_name)));
    } catch {
      setItems([]);
      setListError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [retry]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [
        item.full_name,
        item.specialty_fa,
        item.specialty_en,
        item.approaches_fa,
        item.approaches_en,
        item.branch_name_fa,
        item.branch_name_en,
        item.bio_fa,
        item.bio_en,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [items, query]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!agreementAccepted || !agreement?.version) {
      setError(t('بدون مطالعه و پذیرش «توافق‌نامه همکاری مستقل»، امکان ادامه و ثبت درخواست وجود ندارد.', 'You must accept the Independent Collaboration Agreement to proceed.'));
      return;
    }
    const cleanOtp = otpCode.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, '').trim();
    if (!/^[0-9]{6}$/.test(cleanOtp)) {
      setError(t('برای ثبت قانونی پذیرش توافق‌نامه، ابتدا کد تأیید پیامکی ۶ رقمی را دریافت و وارد کنید.', 'Please request and enter the 6-digit SMS verification code before submitting.'));
      return;
    }
    setSending(true);
    const form = e.currentTarget;
    const values = new FormData(form);
    const upload = new FormData();
    for (const key of [
      'full_name',
      'phone',
      'email',
      'specialty_fa',
      'specialty_en',
      'bio_fa',
      'bio_en',
      'license_number',
      'license_expires_at',
    ]) {
      const value = String(values.get(key) || '').trim();
      if (value) upload.append(key, value);
    }
    const docs: Array<[string, File | null]> = [
      ['resume', values.get('resume') as File | null],
      ['degree', values.get('degree') as File | null],
      ['license', values.get('license') as File | null],
      ['specialty_cert', values.get('specialty_cert') as File | null],
      ['photo', values.get('photo') as File | null],
    ];
    const selected = docs.filter((pair): pair is [string, File] => Boolean(pair[1] && pair[1].size > 0));
    upload.append('doc_types', JSON.stringify(selected.map(([kind]) => kind)));
    for (const [, file] of selected) {
      upload.append('files', file, file.name);
    }
    upload.append('agreement_accepted', 'true');
    upload.append('agreement_version', agreement.version);
    upload.append('otp_code', cleanOtp);
    try {
      const r = await fetch('/api/v1/specialists/applications', {
        method: 'POST',
        body: upload,
        cache: 'no-store',
      });
      if (!r.ok) {
        if (r.status === 413) {
          throw new Error(t('حجم کل فایل‌های انتخاب‌شده بیش از حد مجاز است. لطفاً فایل‌های کم‌حجم‌تر (حداکثر ۱۰ مگابایت برای هر فایل) انتخاب کنید.', 'Total upload size is too large. Keep each file under 10 MB.'));
        }
        const data = await r.json().catch(() => null);
        const rawMsg = Array.isArray(data?.message) ? data.message.join(' · ') : String(data?.message || '');
        const faMap: Record<string, string> = {
          'Upload resume, degree and license documents': 'لطفاً هر سه مدرک الزامی (رزومه، مدرک تحصیلی و پروانه تخصصی) را انتخاب کنید.',
          'Only PDF, JPEG, PNG or WebP files are allowed': 'فرمت یکی از فایل‌ها مجاز نیست. فقط فایل‌های PDF، JPG، PNG یا WebP پذیرفته می‌شوند.',
          'File size must be between 1 byte and 10 MB': 'حجم هر فایل باید حداکثر ۱۰ مگابایت باشد.',
          'email is invalid': 'نشانی ایمیل واردشده معتبر نیست.',
        };
        const msg = (!en && faMap[rawMsg]) ? faMap[rawMsg] : rawMsg;
        throw new Error(msg || t('ثبت درخواست انجام نشد. اطلاعات و فایل‌ها را بررسی کنید.', 'Submission failed. Check fields and files.'));
      }
      form.reset();
      setFileNames({});
      if (photoPreview) { URL.revokeObjectURL(photoPreview); setPhotoPreview(''); }
      setAgreementAccepted(false);
      setPhoneInput('');
      setOtpSent(false);
      setOtpCode('');
      setOtpMsg('');
      setNotice(
        t(
          'درخواست همکاری شما با موفقیت ثبت شد. مدارک به‌صورت محرمانه توسط مدیر علمی بررسی و نتیجه به شما اطلاع داده می‌شود.',
          'Your application has been submitted. Documents will be reviewed confidentially by the scientific director.'
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('خطا در ارسال درخواست. دوباره تلاش کنید.', 'Failed to submit application. Please try again.')
      );
    } finally {
      setSending(false);
    }
  }

  const docInputs: Array<[string, string, boolean]> = [
    ['resume', t('رزومه (ضروری)', 'Resume (required)'), true],
    ['degree', t('مدرک تحصیلی (ضروری)', 'Degree (required)'), true],
    ['license', t('پروانه تخصصی (ضروری)', 'Licence (required)'), true],
    ['specialty_cert', t('گواهی تخصص (اختیاری)', 'Specialty certificate (optional)'), false],
  ];

  return (
    <>
      <SiteHeader en={en} active="specialists" switchHref={root + 'specialists/'} />
      <main id="main" className="sp-pro">
        <section className="sp-hero">
          <div className="wrap sp-hero-grid">
            <div className="sp-hero-copy">
              <span className="sp-kicker">
                {t('تیم تخصصی  /  مؤسسه آرامش بادصبا', 'Specialist Team  /  Aramesh Badsaba Institute')}
              </span>
              <h1>{t('متخصصان تأییدشده و فرصت همکاری', 'Approved Specialists & Collaboration')}</h1>
              <p className="sp-hero-lead">
                {t(
                  'مشاوران و روان‌شناسان مؤسسه پس از بررسی مدارک، پروانهٔ فعالیت و تأیید علمی پذیرفته می‌شوند. می‌توانید سوابق، رویکردها و تقویم نوبت‌دهی هر متخصص را مشاهده کنید.',
                  'Every psychologist and counsellor is vetted for credentials and licensing before joining. Explore profiles, therapeutic approaches, and open appointment calendars.'
                )}
              </p>
              <div className="sp-hero-actions">
                <a className="solid" href="#approved-specialists">
                  {t('مشاهدهٔ متخصصان', 'Browse specialists')}
                </a>
                <a className="sp-ghost-btn" href="#apply-specialist">
                  {t('درخواست همکاری متخصصان', 'Apply as a specialist')}
                </a>
              </div>
            </div>
            <div className="sp-hero-stats">
              <div className="sp-stat-box">
                <strong>{loading ? '…' : items.length.toLocaleString(en ? 'en-US' : 'fa-IR-u-ca-persian-nu-arabext')}</strong>
                <span>{t('متخصص تأییدشده در سامانه', 'Approved specialists listed')}</span>
              </div>
              <div className="sp-stat-box">
                <strong>{t('حضوری و آنلاین', 'In-Person & Online')}</strong>
                <span>{t('رزرو مستقیم از تقویم هر مشاور', 'Direct booking from each calendar')}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap sp-section" aria-labelledby="approved-specialists">
          <div className="sp-section-head">
            <div>
              <span className="eyebrow">{t('کادر درمان و مشاوره', 'Clinical & Counselling Team')}</span>
              <h2 id="approved-specialists">{t('متخصصان تأییدشده', 'Approved specialists')}</h2>
            </div>
            {items.length > 0 && (
              <label className="sp-search-box">
                <span className="sr-only">{t('جست‌وجوی متخصص', 'Search specialists')}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('جست‌وجو بر اساس نام، تخصص یا رویکرد…', 'Search by name, specialty or approach…')}
                />
              </label>
            )}
          </div>

          {loading ? (
            <div className="sp-state-card" role="status" aria-live="polite">
              <p>{t('در حال دریافت فهرست متخصصان…', 'Loading the specialist list…')}</p>
            </div>
          ) : listError ? (
            <div className="sp-state-card is-error" role="alert">
              <p>
                {t(
                  'دریافت فهرست متخصصان ممکن نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید.',
                  'Could not load specialists. Check your connection and try again.'
                )}
              </p>
              <button type="button" className="outline" onClick={() => setRetry((n) => n + 1)}>
                {t('تلاش دوباره', 'Try again')}
              </button>
            </div>
          ) : filtered.length > 0 ? (
            <div className="sp-pro-grid">
              {filtered.map((item) => {
                const specialty = t(item.specialty_fa, item.specialty_en);
                const bio = t(item.bio_fa || '', item.bio_en || '');
                const education = en ? item.education_en || item.education_fa : item.education_fa || item.education_en;
                const approaches = en ? item.approaches_en || item.approaches_fa : item.approaches_fa || item.approaches_en;
                const branch = en ? item.branch_name_en || item.branch_name_fa : item.branch_name_fa || item.branch_name_en;
                const initial = (item.full_name || '?').trim().slice(0, 1);

                return (
                  <article className="sp-pro-card" key={item.id}>
                    <div className="sp-pro-card-top">
                      {item.has_photo ? (
                        <img
                          src={`/api/v1/specialists/public/${item.id}/photo?v=${encodeURIComponent(item.updated_at || '')}`}
                          alt={item.full_name}
                          className="sp-pro-avatar"
                          style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                        />
                      ) : (
                        <div className="sp-pro-avatar sp-pro-initials" aria-hidden="true">
                          {initial}
                        </div>
                      )}
                      <div className="sp-pro-identity">
                        <h3>{item.full_name}</h3>
                        <p className="sp-pro-specialty">{specialty}</p>
                        <div className="sp-pro-badges">
                          {item.license_number && (
                            <span className="sp-badge">
                              {t('پروانه: ', 'Licence: ')}
                              <bdi>{item.license_number}</bdi>
                            </span>
                          )}
                          {branch && <span className="sp-badge is-soft">{branch}</span>}
                          {item.languages && <span className="sp-badge is-soft">{item.languages}</span>}
                        </div>
                      </div>
                    </div>

                    {bio && <p className="sp-pro-bio">{bio}</p>}

                    {(education || approaches) && (
                      <dl className="sp-pro-meta">
                        {education && (
                          <div>
                            <dt>{t('تحصیلات', 'Education')}</dt>
                            <dd>{education}</dd>
                          </div>
                        )}
                        {approaches && (
                          <div>
                            <dt>{t('رویکردها', 'Approaches')}</dt>
                            <dd>{approaches}</dd>
                          </div>
                        )}
                      </dl>
                    )}

                    <div className="sp-pro-actions">
                      <a
                        className="solid"
                        href={`${root}profile/?specialist=${encodeURIComponent(item.id)}#calendar`}
                      >
                        {t('مشاهده پروفایل و تقویم رزرو', 'View profile & booking calendar')}
                      </a>
                      {item.intro_video_url && /^https:\/\//i.test(item.intro_video_url) && (
                        <a className="outline" href={item.intro_video_url} target="_blank" rel="noreferrer">
                          {t('ویدئوی معرفی', 'Intro video')}
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : items.length > 0 ? (
            <div className="sp-state-card" role="status">
              <p>{t('متخصصی با این عبارت پیدا نشد.', 'No specialists match your search.')}</p>
              <button type="button" className="outline" onClick={() => setQuery('')}>
                {t('نمایش همهٔ متخصصان', 'Show all specialists')}
              </button>
            </div>
          ) : (
            <div className="sp-state-card" role="status">
              <h3>{t('فهرست متخصصان در حال تکمیل است', 'Specialist directory is being updated')}</h3>
              <p>
                {t(
                  'در حال حاضر پروفایل عمومی متخصصان پس از تأیید نهایی در حال انتشار است. می‌توانید نوبت مشاوره را از تقویم مرکز رزرو کنید یا درخواست همکاری ثبت نمایید.',
                  'Verified specialist profiles are currently being published. You can check the main booking calendar or submit a specialist application below.'
                )}
              </p>
              <div className="sp-state-actions">
                <a className="solid" href={root + 'profile/#calendar'}>
                  {t('مشاهدهٔ تقویم نوبت‌دهی', 'View booking calendar')}
                </a>
                <a className="outline" href="#apply-specialist">
                  {t('ثبت درخواست همکاری', 'Apply to join')}
                </a>
              </div>
            </div>
          )}
        </section>

        <section className="wrap sp-section" aria-labelledby="apply-specialist">
          <div className="sp-apply-shell">
            <div className="sp-apply-intro">
              <span className="eyebrow">{t('جذب و ارزیابی صلاحیت', 'Specialist Onboarding')}</span>
              <h2 id="apply-specialist">{t('درخواست همکاری متخصصان', 'Apply to join our specialists')}</h2>
              <p>
                {t(
                  'اگر روان‌شناس یا مشاور دارای پروانهٔ معتبر هستید و مایل به همکاری حضوری یا آنلاین با مؤسسه آرامش بادصبا هستید، فرم زیر را تکمیل کنید.',
                  'If you are a licensed psychologist or counsellor interested in collaborating in person or online with Aramesh Badsaba Institute, complete the form below.'
                )}
              </p>
              <ul className="sp-apply-notes">
                <li>
                  {t(
                    'مدارک شما کاملاً محرمانه نگهداری می‌شود و فقط برای بررسی مدیر علمی قابل دسترس است.',
                    'Your documents are stored confidentially and accessible only to the scientific director.'
                  )}
                </li>
                <li>
                  {t(
                    'فرمت‌های مجاز: PDF، JPG، PNG یا WebP (حداکثر ۱۰ مگابایت برای هر فایل).',
                    'Accepted formats: PDF, JPG, PNG, or WebP (up to 10 MB per file).'
                  )}
                </li>
                <li>
                  {t(
                    'نمایش عمومی پروفایل تنها پس از بررسی و تأیید نهایی انجام می‌شود.',
                    'Profiles appear publicly only after full verification and approval.'
                  )}
                </li>
              </ul>
            </div>

            <form className="sp-apply-form" onSubmit={submit} encType="multipart/form-data">
              <div className="sp-form-grid">
                <label>
                  {t('نام و نام خانوادگی', 'Full name')}
                  <input name="full_name" required maxLength={160} placeholder={t('مثلاً: دکتر سارا محمدی', 'e.g. Dr. Sara Mohammadi')} />
                </label>
                <label>
                  {t('شماره تماس', 'Phone')}
                  <input name="phone" required maxLength={32} dir="ltr" placeholder="09123456789" value={phoneInput} onChange={(e) => { setPhoneInput(e.target.value); setOtpSent(false); setOtpCode(''); setOtpMsg(''); }} />
                </label>
                <label>
                  {t('ایمیل', 'Email')}
                  <input name="email" type="email" required maxLength={254} dir="ltr" placeholder="name@example.com" />
                </label>
                <label>
                  {t('شماره پروانه نظام روان‌شناسی', 'Licence number')}
                  <input name="license_number" required maxLength={120} dir="ltr" />
                </label>
                <label>
                  {t('تخصص (فارسی)', 'Specialty (Persian)')}
                  <input name="specialty_fa" required maxLength={200} placeholder={t('مثلاً: روان‌شناس تربیتی و مشاور تحصیلی', 'e.g. Educational Psychologist')} />
                </label>
                <label>
                  {t('تخصص به انگلیسی (اختیاری)', 'Specialty (English, optional)')}
                  <input name="specialty_en" maxLength={200} dir="ltr" placeholder="Educational Psychology" />
                </label>
                <label className="sp-col-full">
                  {t('تاریخ انقضای پروانه (اختیاری)', 'Licence expiry (optional)')}
                  <JalaliDateInput en={en} mode="date" name="license_expires_at"/>
                </label>
                <label className="sp-col-full">
                  {t('معرفی و سوابق (فارسی)', 'Biography (Persian)')}
                  <textarea name="bio_fa" rows={3} maxLength={4000} />
                </label>
                <label className="sp-col-full">
                  {t('معرفی و سوابق (انگلیسی)', 'Biography (English)')}
                  <textarea name="bio_en" rows={3} maxLength={4000} dir="ltr" />
                </label>
              </div>

              <div className="sp-docs-block">
                                <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 12, border: '1px dashed #6da4bd', background: '#f5fafd', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="" style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 20%', border: '2px solid #0f6b6e', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#e3eff5', color: '#395a6e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, textAlign: 'center', padding: 6, flexShrink: 0 }}>
                      {t('تصویر رسمی', 'Portrait')}
                    </div>
                  )}
                  <label className="sp-doc-field" style={{ flex: 1, minWidth: 230, margin: 0 }}>
                    <span>{t('تصویر رسمی پرسنلی متخصص (برای نمایش در پروفایل و صفحه معرفی — JPG/PNG/WebP)', 'Official Specialist Portrait Photo (for public profile — JPG/PNG/WebP)')}</span>
                    <input
                      type="file"
                      name="photo"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={(ev) => {
                        const input = ev.currentTarget;
                        const file = input.files?.[0];
                        if (photoPreview) URL.revokeObjectURL(photoPreview);
                        if (file && file.size > 5 * 1024 * 1024) {
                          input.value = '';
                          setPhotoPreview('');
                          setFileNames((prev) => ({ ...prev, photo: '' }));
                          setError(t('حجم تصویر رسمی باید حداکثر ۵ مگابایت باشد.', 'Portrait photo must be 5 MB or smaller.'));
                          return;
                        }
                        setError('');
                        if (file) {
                          setPhotoPreview(URL.createObjectURL(file));
                          setFileNames((prev) => ({ ...prev, photo: `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)` }));
                        } else {
                          setPhotoPreview('');
                          setFileNames((prev) => ({ ...prev, photo: '' }));
                        }
                      }}
                    />
                    <small role="status">{fileNames.photo || t('اختیاری · پس‌زمینه ساده، حداکثر ۵ مگابایت (بعداً از پنل متخصص هم قابل تغییر است)', 'Optional · max 5 MB (can also be updated later from specialist panel)')}</small>
                  </label>
                </div>
                <h3>{t('بارگذاری مدارک', 'Upload documents')}</h3>
                <div className="sp-docs-grid">
                  {docInputs.map(([name, label, required]) => (
                    <label key={name} className="sp-doc-field">
                      <span>{label}</span>
                      <input
                        type="file"
                        name={name}
                        required={required}
                        accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                        onChange={(ev) => {
                          const input = ev.currentTarget;
                          const file = input.files?.[0];
                          if (file && file.size > 10 * 1024 * 1024) {
                            input.value = '';
                            setFileNames((prev) => ({ ...prev, [name]: '' }));
                            setError(t('حجم هر فایل نباید بیشتر از ۱۰ مگابایت باشد.', 'Each file must be 10 MB or smaller.'));
                            return;
                          }
                          setError('');
                          const mb = file ? (file.size / (1024 * 1024)).toFixed(1) : '';
                          setFileNames((prev) => ({
                            ...prev,
                            [name]: file ? `${file.name} (${mb} MB)` : '',
                          }));
                        }}
                      />
                      <small role="status">
                        {fileNames[name] || t('فایلی انتخاب نشده · حداکثر ۱۰ مگابایت', 'No file selected · 10 MB max')}
                      </small>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <p className="sp-alert is-error" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="sp-alert is-ok" role="status">
                  {notice}
                </p>
              )}


              <div
                style={{
                  marginTop: 18,
                  padding: '16px 18px',
                  borderRadius: 14,
                  border: '2px solid #1b5e8a',
                  background: '#f7fbfe',
                  display: 'grid',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, color: '#0d3a5c', fontSize: 16 }}>
                    {agreement?.title || t('توافق‌نامه همکاری مستقل و پذیرش شرایط استفاده از سامانه تخصصی آرامش باد صبا', 'Independent Collaboration Agreement — Aramesh Badsaba')}
                  </h3>
                  {agreement?.version && (
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: '#e3f0fa', color: '#0d3a5c', fontWeight: 700 }} dir="ltr">
                      {t('نسخه', 'Version')}: {agreement.version}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 13.5, color: '#334e63', lineHeight: 1.8 }}>
                  {agreement?.intro || t('مطالعه و پذیرش این توافق‌نامه و تأیید آن با کد پیامکی، پیش‌شرط الزامی ثبت درخواست همکاری متخصصان است.', 'Reading and accepting this agreement with SMS verification is mandatory before submitting your application.')}
                </p>
                <div
                  style={{
                    maxHeight: 290,
                    overflowY: 'auto',
                    padding: '14px 16px',
                    borderRadius: 10,
                    background: '#ffffff',
                    border: '1px solid #cddfeb',
                    fontSize: 13.5,
                    lineHeight: 1.9,
                    color: '#1e3344',
                  }}
                >
                  {(agreement?.articles || []).map((art, idx) => (
                    <div key={idx} style={{ marginBottom: 14 }}>
                      <strong style={{ display: 'block', color: '#0d3a5c', marginBottom: 4 }}>{art.title}</strong>
                      {art.body.split('\n').map((line, li) => (
                        <p key={li} style={{ margin: '0 0 4px' }}>{line}</p>
                      ))}
                    </div>
                  ))}
                  <p style={{ margin: '10px 0 0', fontWeight: 700, color: '#0d3a5c' }}>
                    {t('نام سامانه: آرامش باد صبا', 'Platform: Aramesh Badsaba')}
                  </p>
                </div>

                <label
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: agreementAccepted ? '#eaf7f0' : '#fff8ec',
                    border: agreementAccepted ? '1px solid #27a96c' : '1px solid #e6c27a',
                    cursor: 'pointer',
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: '#102a43',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={agreementAccepted}
                    onChange={(e) => setAgreementAccepted(e.target.checked)}
                    style={{ width: 18, height: 18, marginTop: 3, flexShrink: 0 }}
                  />
                  <span>
                    {agreement?.final_declaration ||
                      'اینجانب با اطلاع از ماهیت همکاری مستقل، شرایط مالی، حدود مسئولیت‌ها و تعهدات حرفه‌ای، کلیه مفاد این توافق‌نامه را پذیرفته و صحت اطلاعات و مدارک بارگذاری‌شده را تأیید می‌کنم.'}
                  </span>
                </label>

                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: '#ffffff',
                    border: '1px solid #d5e4ee',
                    display: 'grid',
                    gap: 10,
                    opacity: agreementAccepted ? 1 : 0.65,
                  }}
                >
                  <strong style={{ fontSize: 14, color: '#0d3a5c' }}>
                    {t('تأیید هویت پیامکی برای امضای الکترونیکی توافق‌نامه (الزامی)', 'SMS Identity Verification for Agreement Acceptance (Required)')}
                  </strong>
                  <p style={{ margin: 0, fontSize: 12.5, color: '#4c6579' }}>
                    {t(
                      'مطابق قانون تجارت الکترونیکی، نسخه دقیق توافق‌نامه، تاریخ و ساعت پذیرش و شماره موبایل تأییدشده با پیامک به‌عنوان مستند قانونی ثبت می‌شود.',
                      'Agreement version, timestamp, and SMS-verified mobile number are recorded as electronic acceptance evidence.',
                    )}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="outline"
                      disabled={!agreementAccepted || otpBusy || otpResend > 0 || !phoneInput.trim()}
                      onClick={() => void requestSpecialistOtp()}
                    >
                      {otpBusy
                        ? t('در حال ارسال پیامک…', 'Sending SMS…')
                        : otpResend > 0
                          ? t(`ارسال مجدد پس از ${otpResend} ثانیه`, `Resend in ${otpResend}s`)
                          : otpSent
                            ? t('ارسال مجدد کد تأیید پیامکی', 'Resend SMS code')
                            : t('دریافت کد تأیید پیامکی', 'Send SMS verification code')}
                    </button>
                    {otpSent && (
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(0, 6))}
                        placeholder={t('کد ۶ رقمی پیامک', '6-digit SMS code')}
                        style={{ maxWidth: 190, textAlign: 'center', letterSpacing: 4, fontWeight: 700 }}
                        required
                      />
                    )}
                  </div>
                  {otpMsg && <small style={{ color: '#0f7a49', fontWeight: 600 }}>{otpMsg}</small>}
                </div>
              </div>

              <div className="sp-submit-row">
                <button
                  type="submit"
                  className="solid"
                  disabled={sending || !agreementAccepted || !otpSent || otpCode.trim().length < 6}
                  title={
                    !agreementAccepted
                      ? t('ابتدا توافق‌نامه همکاری را مطالعه و تیک پذیرش را بزنید', 'Accept the collaboration agreement first')
                      : !otpSent || otpCode.trim().length < 6
                        ? t('کد تأیید پیامکی ۶ رقمی را دریافت و وارد کنید', 'Verify your mobile number via SMS code')
                        : ''
                  }
                >
                  {sending ? t('در حال ارسال و ثبت قانونی…', 'Submitting…') : t('تأیید توافق‌نامه و ثبت نهایی درخواست همکاری', 'Accept Agreement & Submit Application')}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
      <Foot en={en} switchHref={root + 'specialists/'} />
    </>
  );
}
