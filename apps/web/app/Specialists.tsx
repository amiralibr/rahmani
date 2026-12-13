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
    ];
    const selected = docs.filter((pair): pair is [string, File] => Boolean(pair[1] && pair[1].size > 0));
    upload.append('doc_types', JSON.stringify(selected.map(([kind]) => kind)));
    for (const [, file] of selected) {
      upload.append('files', file, file.name);
    }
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
                          src={`/api/v1/specialists/public/${item.id}/photo`}
                          alt={item.full_name}
                          className="sp-pro-avatar"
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
                  <input name="phone" required maxLength={32} dir="ltr" placeholder="09..." />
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

              <div className="sp-submit-row">
                <button type="submit" className="solid" disabled={sending}>
                  {sending ? t('در حال ارسال…', 'Submitting…') : t('ثبت درخواست همکاری', 'Submit application')}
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
