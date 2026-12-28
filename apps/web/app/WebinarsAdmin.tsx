'use client';
import WebinarStampUploader from './WebinarStampUploader';
import { JalaliDateInput } from './JalaliCalendar';
import { useEffect, useState } from 'react';

type WebinarRow = {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  speaker_fa: string;
  speaker_en: string;
  organization_name: string;
  starts_at: string;
  allow_guest?: boolean;
  duration_minutes: number;
  capacity: number;
  fee_irr: number;
  access_code: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  allow_certificates: boolean;
  mute_on_entry: boolean;
  allow_participant_chat?: boolean;
  allow_participant_mic?: boolean;
  allow_participant_cam?: boolean;
  registered_count: number;
  attended_count: number;
  materials_count: number;
  open_questions_count: number;
};

type RegRow = {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  organization: string;
  join_code: string;
  payment_status: 'free' | 'org_code' | 'pending' | 'paid';
  attended: boolean;
  joined_at: string | null;
  join_count: number;
  certificate_code: string;
};

type MatRow = {
  id: string;
  title: string;
  original_name: string;
  size_bytes: number;
  is_public: boolean;
};

type QRow = {
  id: string;
  author_name: string;
  question_text: string;
  answer_text: string;
  is_answered: boolean;
};

export default function WebinarsAdmin({
  en,
  request,
  run,
  busy,
}: {
  en: boolean;
  request: (path: string, opts?: RequestInit) => Promise<any>;
  run: (f: () => Promise<void>) => Promise<void>;
  busy: boolean;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [items, setItems] = useState<WebinarRow[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [details, setDetails] = useState<{
    webinar: WebinarRow;
    registrations: RegRow[];
    materials: MatRow[];
    questions: QRow[];
  } | null>(null);
  const [hostLink, setHostLink] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadPublic, setUploadPublic] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Create form state
  const [copiedSlug, setCopiedSlug] = useState('');
  const [titleFa, setTitleFa] = useState('');
  const [speakerFa, setSpeakerFa] = useState('دکتر ابوالفضل رحمانی بادی');
  const [orgName, setOrgName] = useState('');
  const [descFa, setDescFa] = useState('');
  const [startsAt, setStartsAt] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400_000 + 210 * 60_000);
    return d.toISOString().slice(0, 16);
  });
  const [allowGuest, setAllowGuest] = useState(false);
  const [muteOnEntry, setMuteOnEntry] = useState(true);
  const [allowChat, setAllowChat] = useState(true);
  const [allowMic, setAllowMic] = useState(true);
  const [allowCam, setAllowCam] = useState(true);
  const [duration, setDuration] = useState(90);
  const [capacity, setCapacity] = useState(45);
  const [feeIrr, setFeeIrr] = useState(0);
  const [accessCode, setAccessCode] = useState('');

  async function loadAll() {
    const d = await request('/api/v1/manager/webinars');
    setItems(Array.isArray(d.items) ? d.items : []);
  }

  async function loadDetails(id: string) {
    setActiveId(id);
    setHostLink('');
    const d = await request(`/api/v1/manager/webinars/${id}/details`);
    setDetails(d);
  }

  useEffect(() => {
    void run(loadAll);
  }, []);

  async function createWebinar(e: React.FormEvent) {
    e.preventDefault();
    await run(async () => {
      await request('/api/v1/manager/webinars', {
        method: 'POST',
        body: JSON.stringify({
          title_fa: titleFa,
          speaker_fa: speakerFa,
          organization_name: orgName,
          description_fa: descFa,
          starts_at: (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startsAt) ? new Date(`${startsAt}:00+03:30`) : new Date(startsAt)).toISOString(),
          duration_minutes: Number(duration),
          capacity: Number(capacity),
          fee_irr: Number(feeIrr),
          access_code: accessCode,
          allow_certificates: true,
          mute_on_entry: muteOnEntry,
          allow_participant_chat: allowChat,
          allow_participant_mic: allowMic,
          allow_participant_cam: allowCam,
          allow_guest: Number(feeIrr) > 0 ? false : allowGuest,
        }),
      });
      setTitleFa('');
      setDescFa('');
      setOrgName('');
      setAccessCode('');
      setAllowGuest(false);
      await loadAll();
    });
  }

  async function toggleGuest(w: WebinarRow) {
    if (w.fee_irr > 0) return;
    await run(async () => {
      await request(`/api/v1/manager/webinars/${w.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ allow_guest: !w.allow_guest }),
      });
      await loadAll();
      if (activeId === w.id) await loadDetails(w.id);
    });
  }

  async function launchHostRoom(id: string) {
    await run(async () => {
      const d = await request(`/api/v1/manager/webinars/${id}/host-enter`, {
        method: 'POST',
        body: JSON.stringify({ go_live: true }),
      });
      setHostLink(d.url);
      window.open(d.url, '_blank', 'noopener,noreferrer');
      await loadAll();
      if (activeId === id) await loadDetails(id);
    });
  }

  async function uploadMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!activeId || !uploadFile) return;
    setUploadStatus(t('در حال بارگذاری فایل…', 'Uploading…'));
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      if (uploadTitle.trim()) fd.append('title', uploadTitle.trim());
      fd.append('is_public', uploadPublic ? 'true' : 'false');
      const r = await fetch(`/api/v1/manager/webinars/${activeId}/materials`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Upload failed');
      setUploadFile(null);
      setUploadTitle('');
      setUploadStatus(t('فایل با موفقیت بارگذاری شد.', 'File uploaded.'));
      await loadDetails(activeId);
      await loadAll();
    } catch (err: any) {
      setUploadStatus(err?.message || t('خطا در بارگذاری فایل', 'Upload error'));
    }
  }

  return (
    <section className="sp-card">
      <WebinarStampUploader en={en} request={request} />
      <div className="sp-card-head">
        <div>
          <h3>{t('مدیریت وبینارها، کارگاه‌های آنلاین و جلسات مدارس', 'Webinars, Online Workshops & School Sessions')}</h3>
          <p>
            {t(
              'اتصال مستقیم به اتاق امن meet.saba-aramesh.ir (تا ۴۰–۵۰ نفر روی سرور فعلی)؛ همراه با بارگذاری پاورپوینت/PDF/تصویر، حضوروغیاب اکسل و گواهی حضور. متن انگلیسی خودکار ترجمه می‌شود.',
              'Connected to meet.saba-aramesh.ir (ideal for up to 40–50 attendees on this server) with PPTX/PDF/Image handouts, Excel attendance export, and certificates.',
            )}
          </p>
        </div>
        <div className="actions">
          <a className="outline" href={en ? '/en/webinars/' : '/webinars/'} target="_blank" rel="noopener noreferrer">
            {t('مشاهده صفحه عمومی وبینارها', 'View public page')}
          </a>
          <button type="button" className="outline" disabled={busy} onClick={() => void run(loadAll)}>
            {t('به‌روزرسانی', 'Refresh')}
          </button>
        </div>
      </div>

      <details className="desk-item">
        <summary>{t('ایجاد وبینار یا کارگاه آنلاین جدید', 'Create new webinar / workshop')}</summary>
        <form className="sp-settings-grid" onSubmit={createWebinar} style={{ marginTop: 12 }}>
          <label>
            {t('عنوان وبینار (فارسی — انگلیسی خودکار پر می‌شود) *', 'Title (FA — EN auto-translated) *')}
            <input required value={titleFa} onChange={(e) => setTitleFa(e.target.value)} maxLength={180} />
          </label>
          <label>
            {t('مدرس / ارائه‌دهنده', 'Speaker')}
            <input value={speakerFa} onChange={(e) => setSpeakerFa(e.target.value)} maxLength={120} />
          </label>
          <label>
            {t('نام مدرسه یا سازمان همکار (اختیاری)', 'School / Organization (optional)')}
            <input value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={120} />
          </label>
          <label>
            {t('تاریخ و ساعت شروع (تقویم شمسی)', 'Start date & time')}
            <JalaliDateInput en={en} mode="datetime" required value={startsAt} onChange={setStartsAt} />
          </label>
          <label>
            {t('مدت جلسه (دقیقه)', 'Duration (min)')}
            <input type="number" min={15} max={480} dir="ltr" value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
          </label>
          <label>
            {t('ظرفیت (پیشنهاد سرور فعلی: تا ۵۰ نفر)', 'Capacity (recommended: up to 50)')}
            <input type="number" min={2} max={500} dir="ltr" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
          </label>
          <label>
            {t('هزینه ثبت‌نام (ریال — صفر = رایگان)', 'Fee (IRR — 0 for free)')}
            <input type="number" min={0} step={100000} dir="ltr" value={feeIrr} onChange={(e) => { const v = Number(e.target.value); setFeeIrr(v); if (v > 0) setAllowGuest(false); }} />
          </label>
          <label>
            {t('کد اختصاصی مدرسه/سازمان (فقط برای وبینار رایگان مدارس — برای وبینار پولی خالی بگذارید)', 'School access code (free school webinars only)')}
            <input dir="ltr" placeholder="SCHOOL1405" value={accessCode} onChange={(e) => setAccessCode(e.target.value)} maxLength={32} />
          </label>
          <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 16, padding: '10px 12px', background: '#f4f8fb', border: '1px solid #d5e3ee', borderRadius: 10 }}>
            <strong style={{ width: '100%', fontSize: 13, color: '#0d3a5c' }}>
              {t('تنظیمات دسترسی شرکت‌کنندگان در اتاق وبینار:', 'Participant room access controls:')}
            </strong>
            <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={muteOnEntry} onChange={(e) => setMuteOnEntry(e.target.checked)} style={{ width: 'auto' }} />
              <span>{t('ورود با میکروفن و دوربین بسته', 'Join muted')}</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={allowChat} onChange={(e) => setAllowChat(e.target.checked)} style={{ width: 'auto' }} />
              <span>{t('چت اتاق برای شرکت‌کنندگان باز باشد', 'Allow participant chat')}</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={allowMic} onChange={(e) => setAllowMic(e.target.checked)} style={{ width: 'auto' }} />
              <span>{t('میکروفن برای شرکت‌کنندگان فعال باشد', 'Allow participant microphone')}</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={allowCam} onChange={(e) => setAllowCam(e.target.checked)} style={{ width: 'auto' }} />
              <span>{t('دوربین برای شرکت‌کنندگان فعال باشد', 'Allow participant camera')}</span>
            </label>
          </div>
          <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={feeIrr > 0 ? false : allowGuest}
              disabled={feeIrr > 0}
              onChange={(e) => setAllowGuest(e.target.checked)}
              style={{ width: 'auto' }}
            />
            <span style={feeIrr > 0 ? { opacity: 0.6 } : undefined}>
              {feeIrr > 0
                ? t(
                    'ورود میهمان برای وبینارهای پولی به‌صورت خودکار غیرفعال است',
                    'Guest entry is automatically disabled for paid webinars',
                  )
                : t(
                    'اجازهٔ ورود میهمان (اختیاری — فقط برای وبینارهای رایگان)',
                    'Allow optional guest entry (free webinars only)',
                  )}
            </span>
          </label>
          <label style={{ gridColumn: '1 / -1' }}>
            {t('توضیحات و سرفصل‌های وبینار', 'Description & syllabus')}
            <textarea rows={3} value={descFa} onChange={(e) => setDescFa(e.target.value)} maxLength={3500} />
          </label>
          <div>
            <button type="submit" className="solid" disabled={busy}>
              {t('ثبت و انتشار وبینار', 'Create & publish webinar')}
            </button>
          </div>
        </form>
      </details>

      <div className="pro-table-wrap" style={{ marginTop: 14 }}>
        <table>
          <thead>
            <tr>
              <th>{t('عنوان وبینار', 'Webinar')}</th>
              <th>{t('زمان برگزاری', 'Schedule')}</th>
              <th>{t('وضعیت', 'Status')}</th>
              <th>{t('ثبت‌نام / حضور', 'Reg / Attended')}</th>
              <th>{t('کد مدرسه', 'School Code')}</th>
              <th>{t('عملیات', 'Actions')}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>{t('هنوز وبیناری ایجاد نشده است.', 'No webinars created yet.')}</td>
              </tr>
            ) : (
              items.map((w) => (
                <tr key={w.id}>
                  <td>
                    <strong>{en ? w.title_en || w.title_fa : w.title_fa}</strong>
                    {w.organization_name && <div><small>{w.organization_name}</small></div>}
                  </td>
                  <td>
                    {new Date(w.starts_at).toLocaleString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext', {
                      timeZone: 'Asia/Tehran',
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td>{w.status}</td>
                  <td>
                    <bdi>{w.registered_count}/{w.capacity}</bdi> · {t('حاضر:', 'Att:')} <bdi>{w.attended_count}</bdi>
                  </td>
                  <td><bdi>{w.access_code || '—'}</bdi></td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="outline"
                        onClick={() => {
                          const link = `${location.origin}/webinars/?slug=${encodeURIComponent(w.slug)}${w.access_code ? '&code=' + encodeURIComponent(w.access_code) : ''}`;
                          void navigator.clipboard?.writeText(link);
                          setCopiedSlug(w.slug);
                          setTimeout(() => setCopiedSlug((cur) => (cur === w.slug ? '' : cur)), 2500);
                        }}
                      >
                        {copiedSlug === w.slug ? t('لینک کپی شد ✓', 'Link copied ✓') : t('کپی لینک ورود سریع', 'Copy quick link')}
                      </button>
                      <button type="button" className="solid" disabled={busy} onClick={() => void launchHostRoom(w.id)}>
                        {t('ورود برگزارکننده (شروع و ضبط)', 'Enter as Host (Record)')}
                      </button>
                    <button
                      type="button"
                      className="outline"
                      disabled={busy || w.fee_irr > 0}
                      onClick={() => void toggleGuest(w)}
                      title={
                        w.fee_irr > 0
                          ? t('ورود میهمان فقط برای وبینارهای رایگان فعال می‌شود', 'Guest entry is only available for free webinars')
                          : t('با فعال کردن این گزینه، کاربران بدون ثبت‌نام فقط با نوشتن نام وارد وبینار می‌شوند', 'Toggle direct guest entry without registration')
                      }
                      style={
                        w.fee_irr > 0
                          ? { background: '#f1f3f5', borderColor: '#cbd5e1', color: '#64748b', cursor: 'not-allowed' }
                          : w.allow_guest
                            ? { background: '#e5f7ed', borderColor: '#1e824c', color: '#145a34', fontWeight: 700 }
                            : { background: '#fff8ec', borderColor: '#d9a441', color: '#7a5209', fontWeight: 600 }
                      }
                    >
                      {w.fee_irr > 0
                        ? t('وبینار پولی (بدون میهمان)', 'Paid (No Guest)')
                        : w.allow_guest
                          ? t('ورود میهمان: فعال ✓', 'Guest Entry: ON ✓')
                          : t('فعال‌سازی ورود میهمان', 'Enable Guest Entry')}
                    </button>
                    <button
                      type="button"
                      className="outline"
                      disabled={busy}
                      onClick={() => {
                        const url = `${window.location.origin}/webinars/?slug=${encodeURIComponent(w.slug)}`;
                        void navigator.clipboard?.writeText(url);
                        window.alert(t(`لینک مستقیم وبینار کپی شد:
${url}`, `Webinar link copied:
${url}`));
                      }}
                    >
                      {t('کپی لینک وبینار', 'Copy Link')}
                    </button>
                      <button type="button" className="outline" disabled={busy} onClick={() => void run(() => loadDetails(w.id))}>
                        {t('مدیریت و فایل‌ها', 'Manage & Files')}
                      </button>
                      <a className="outline" href={`/api/v1/manager/webinars/${w.id}/attendance.csv`}>
                        {t('اکسل حضوروغیاب', 'Attendance CSV')}
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {details && (
        <div className="desk-item" style={{ marginTop: 16 }}>
          <div className="sp-card-head">
            <div>
              <h4>{details.webinar.title_fa}</h4>
              <p>
                {t('لینک مستقیم صفحه عمومی:', 'Public link:')}{' '}
                <a href={`/webinars/?slug=${encodeURIComponent(details.webinar.slug)}`} target="_blank" rel="noopener noreferrer" dir="ltr">
                  /webinars/?slug={details.webinar.slug}
                </a>
              </p>
            </div>
            <div className="actions">
              {(['scheduled', 'live', 'completed', 'cancelled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={details.webinar.status === st ? 'solid' : 'outline'}
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await request(`/api/v1/manager/webinars/${details.webinar.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: st }),
                      });
                      await loadAll();
                      await loadDetails(details.webinar.id);
                    })
                  }
                >
                  {({ scheduled: t('زمان‌بندی‌شده', 'Scheduled'), live: t('زنده', 'Live'), completed: t('پایان‌یافته', 'Completed'), cancelled: t('لغوشده', 'Cancelled') })[st]}
                </button>
              ))}
              <button
                type="button"
                className="outline"
                disabled={busy}
                onClick={() => {
                  if (!window.confirm(t('این وبینار و فایل‌هایش حذف شوند؟', 'Delete this webinar?'))) return;
                  void run(async () => {
                    await request(`/api/v1/manager/webinars/${details.webinar.id}`, { method: 'DELETE' });
                    setDetails(null);
                    setActiveId('');
                    await loadAll();
                  });
                }}
              >
                {t('حذف وبینار', 'Delete')}
              </button>
            </div>
          </div>

          {hostLink && (
            <p className="wbn-alert ok">
              {t('لینک ورود مدیر اتاق (با مجوز Moderator و اشتراک‌گذاری اسلاید):', 'Host room link:')}{' '}
              <a href={hostLink} target="_blank" rel="noopener noreferrer" dir="ltr">
                {t('باز کردن اتاق مدرس', 'Open Host Room')}
              </a>
            </p>
          )}

          <div style={{ marginTop: 12, padding: '12px 14px', background: '#f4f8fb', border: '1px solid #d2e2ee', borderRadius: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <strong style={{ color: '#0d3a5c', fontSize: 14 }}>
                {t('مدیریت دسترسی شرکت‌کنندگان (چت، میکروفن، دوربین)', 'Participant Room Permissions (Chat, Mic, Camera)')}
              </strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="outline"
                  disabled={busy}
                  style={{ background: '#fff1f0', borderColor: '#d64545', color: '#9c1c12', fontWeight: 700, fontSize: 12 }}
                  onClick={() =>
                    void run(async () => {
                      await request(`/api/v1/manager/webinars/${details.webinar.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ allow_participant_chat: false, allow_participant_mic: false, allow_participant_cam: false, mute_on_entry: true }),
                      });
                      await loadAll();
                      await loadDetails(details.webinar.id);
                    })
                  }
                >
                  {t('بستن یکجای چت، میکروفن و دوربین مخاطبان', 'Lock Chat, Mic & Camera')}
                </button>
                <button
                  type="button"
                  className="outline"
                  disabled={busy}
                  style={{ background: '#eaf7f0', borderColor: '#1f8f5b', color: '#115a37', fontWeight: 700, fontSize: 12 }}
                  onClick={() =>
                    void run(async () => {
                      await request(`/api/v1/manager/webinars/${details.webinar.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ allow_participant_chat: true, allow_participant_mic: true, allow_participant_cam: true }),
                      });
                      await loadAll();
                      await loadDetails(details.webinar.id);
                    })
                  }
                >
                  {t('باز کردن همه دسترسی‌ها', 'Unlock All')}
                </button>
              </div>
            </div>
            <p style={{ margin: '0 0 8px', fontSize: 12.5, color: '#456073' }}>
              {t('نکته: پس از تغییر هر گزینه، شرکت‌کنندگانی که جدید وارد اتاق می‌شوند (یا صفحه اتاق را رفرش کنند) با دسترسی جدید وارد می‌شوند.', 'Note: Changes take effect immediately for new entrants (or when existing attendees refresh).')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {[
                { key: 'allow_participant_chat', labelFa: 'چت شرکت‌کنندگان', labelEn: 'Participant Chat', val: details.webinar.allow_participant_chat !== false },
                { key: 'allow_participant_mic', labelFa: 'میکروفن شرکت‌کنندگان', labelEn: 'Participant Mic', val: details.webinar.allow_participant_mic !== false },
                { key: 'allow_participant_cam', labelFa: 'دوربین شرکت‌کنندگان', labelEn: 'Participant Camera', val: details.webinar.allow_participant_cam !== false },
                { key: 'mute_on_entry', labelFa: 'ورود در حالت سکوت', labelEn: 'Mute on Entry', val: Boolean(details.webinar.mute_on_entry) },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="outline"
                  disabled={busy}
                  style={item.val ? { background: '#e6f6ee', borderColor: '#218c58', color: '#125434', fontWeight: 700 } : { background: '#fff4f2', borderColor: '#d96b52', color: '#8a2c17' }}
                  onClick={() =>
                    void run(async () => {
                      await request(`/api/v1/manager/webinars/${details.webinar.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ [item.key]: !item.val }),
                      });
                      await loadAll();
                      await loadDetails(details.webinar.id);
                    })
                  }
                >
                  {t(item.labelFa, item.labelEn)}: {item.val ? t('باز / فعال ✓', 'ON ✓') : t('بسته / غیرفعال ✕', 'OFF ✕')}
                </button>
              ))}
            </div>
            <details style={{ marginTop: 10, fontSize: 13, color: '#2b4a62' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
                {t('راهنمای ذخیره فایل ضبط‌شده و مدیریت لحظه‌ای داخل سالن وبینار', 'Guide: Where recordings are saved & live moderation inside the room')}
              </summary>
              <ul style={{ margin: '8px 0 0', paddingInlineStart: 20, lineHeight: 1.85 }}>
                <li>
                  <strong>{t('محل ذخیره فایل ضبط وبینار:', 'Where recorded webinar files are saved:')}</strong>{' '}
                  {t('ضبط وبینار از طریق مرورگر دسکتاپ مدرس (کروم یا اج) انجام می‌شود. به محض زدن دکمه «توقف ضبط (Stop Recording)»، فایل ویدئویی با فرمت webm به‌صورت خودکار توسط مرورگر دانلود شده و در پوشه Downloads (دانلودها) کامپیوتر شما ذخیره می‌شود.', 'Local recording runs in the host desktop browser (Chrome/Edge). As soon as you click Stop Recording, the browser automatically downloads the .webm video file into your computer Downloads folder.')}
                </li>
                <li>
                  <strong>{t('بستن یا باز کردن لحظه‌ای میکروفن و دوربین داخل جلسه:', 'Live moderation inside the room:')}</strong>{' '}
                  {t('در نوار پایین سالن وبینار روی آیکون «شرکت‌کنندگان (Participants)» کلیک کنید؛ سپس دکمه «بستن صدای همه (Mute Everyone)» یا آیکون سه‌نقطه (...) پایین لیست را بزنید تا از بخش Moderation اجازه باز کردن میکروفن یا دوربین را به‌صورت لحظه‌ای برای همه قفل یا باز کنید. برای بستن کامل چت یا میکروفن پیش از ورود، از دکمه‌های بالا استفاده کنید.', 'Inside the room, open the Participants pane at the bottom bar to Mute Everyone or click the three dots (...) -> Moderation to lock/unlock participant audio and video live. Use the toggles above to enable/disable chat, mic, or camera before participants join.')}
                </li>
              </ul>
            </details>
          </div>

          {/* Upload PPTX / PDF / Image */}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #d9e4ec' }}>
            <h5>{t('بارگذاری پاورپوینت (PPT/PPTX)، فایل PDF یا تصویر برای وبینار', 'Upload PowerPoint (PPT/PPTX), PDF or Images')}</h5>
            <form onSubmit={uploadMaterial} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                placeholder={t('عنوان نمایشی فایل (مثلاً اسلاید جلسه اول)', 'Display title')}
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                style={{ minWidth: 220 }}
              />
              <input
                type="file"
                accept=".pdf,.ppt,.pptx,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={uploadPublic} onChange={(e) => setUploadPublic(e.target.checked)} />
                {t('دانلود عمومی بدون کد ورود', 'Public download')}
              </label>
              <button type="submit" className="solid" disabled={!uploadFile}>
                {t('بارگذاری فایل', 'Upload')}
              </button>
            </form>
            {uploadStatus && <p><small>{uploadStatus}</small></p>}
            {details.materials.length > 0 && (
              <ul style={{ marginTop: 8 }}>
                {details.materials.map((m) => (
                  <li key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                    <span>
                      <strong>{m.title}</strong> ({m.original_name}) — {m.is_public ? t('عمومی', 'Public') : t('ثبت‌نام‌کنندگان', 'Registrants')}
                    </span>
                    <button
                      type="button"
                      className="outline"
                      onClick={() =>
                        void run(async () => {
                          await request(`/api/v1/manager/webinars/${details.webinar.id}/materials/${m.id}`, { method: 'DELETE' });
                          await loadDetails(details.webinar.id);
                        })
                      }
                    >
                      {t('حذف', 'Remove')}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Registrations & Attendance */}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #d9e4ec' }}>
            <h5>{t('فهرست ثبت‌نام‌کنندگان و حضوروغیاب', 'Registrations & Attendance')} ({details.registrations.length})</h5>
            <div className="pro-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('نام', 'Name')}</th>
                    <th>{t('موبایل', 'Phone')}</th>
                    <th>{t('مدرسه/سازمان', 'Org')}</th>
                    <th>{t('کد ورود', 'Join Code')}</th>
                    <th>{t('وضعیت مالی', 'Payment')}</th>
                    <th>{t('حضور', 'Attendance')}</th>
                    <th>{t('تغییر وضعیت', 'Controls')}</th>
                  </tr>
                </thead>
                <tbody>
                  {details.registrations.map((r) => (
                    <tr key={r.id}>
                      <td>{r.full_name}</td>
                      <td><bdi>{r.phone}</bdi></td>
                      <td>{r.organization || '—'}</td>
                      <td><strong dir="ltr">{r.join_code}</strong></td>
                      <td>{r.payment_status}</td>
                      <td>{r.attended ? t('حاضر', 'Present') : t('غایب', 'Absent')}</td>
                      <td>
                        <div className="actions">
                          {r.payment_status === 'pending' && (
                            <button
                              type="button"
                              className="solid"
                              onClick={() =>
                                void run(async () => {
                                  await request(`/api/v1/manager/webinars/${details.webinar.id}/registrations/${r.id}`, {
                                    method: 'PATCH',
                                    body: JSON.stringify({ payment_status: 'paid' }),
                                  });
                                  await loadDetails(details.webinar.id);
                                })
                              }
                            >
                              {t('تأیید پرداخت', 'Confirm Paid')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="outline"
                            onClick={() =>
                              void run(async () => {
                                await request(`/api/v1/manager/webinars/${details.webinar.id}/registrations/${r.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ attended: !r.attended }),
                                });
                                await loadDetails(details.webinar.id);
                                await loadAll();
                              })
                            }
                          >
                            {r.attended ? t('ثبت غیبت', 'Mark Absent') : t('ثبت حضور', 'Mark Present')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Q&A Replies */}
          {details.questions.length > 0 && (
            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #d9e4ec' }}>
              <h5>{t('پرسش‌های شرکت‌کنندگان', 'Participant Q&A')} ({details.questions.length})</h5>
              {details.questions.map((q) => (
                <div key={q.id} className="desk-item" style={{ marginTop: 8 }}>
                  <strong>{q.author_name}:</strong> {q.question_text}
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <input
                      style={{ flex: 1 }}
                      placeholder={t('پاسخ مدرس را بنویسید…', 'Type reply…')}
                      value={replyDrafts[q.id] ?? q.answer_text}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="solid"
                      onClick={() =>
                        void run(async () => {
                          await request(`/api/v1/manager/webinars/${details.webinar.id}/questions/${q.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ answer_text: replyDrafts[q.id] ?? q.answer_text, is_answered: true }),
                          });
                          await loadDetails(details.webinar.id);
                        })
                      }
                    >
                      {t('ثبت پاسخ', 'Save reply')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
