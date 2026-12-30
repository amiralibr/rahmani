'use client';
import { useState } from 'react';

type Props = {
  en: boolean;
  busy: boolean;
  run: (f: () => Promise<void>) => Promise<void>;
  request: (path: string, opts?: RequestInit) => Promise<any>;
};

export default function SpecialistOwnProfileCard({ en, busy, run, request }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [notice, setNotice] = useState('');
  const [err, setErr] = useState('');
  const [ver, setVer] = useState(0);

  async function load() {
    setErr('');
    try {
      const d = await request('/api/v1/specialist/profile');
      setProfile(d?.found ? d.profile : null);
      setLoaded(true);
      setVer((v) => v + 1);
    } catch (e: any) {
      setErr(String(e?.message || e));
    }
  }

  async function onUploadPhoto(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const inp = formEl.elements.namedItem('photo') as HTMLInputElement | null;
    const file = inp?.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErr(t('حجم تصویر رسمی باید حداکثر ۵ مگابایت باشد.', 'Portrait photo must be 5 MB or smaller.'));
      return;
    }
    setErr('');
    setNotice('');
    const fd = new FormData();
    fd.append('photo', file, file.name);
    await run(async () => {
      await request('/api/v1/specialist/profile/photo', { method: 'POST', body: fd });
      formEl.reset();
      await load();
      setNotice(t('تصویر رسمی شما با موفقیت ثبت شد و در صفحهٔ معرفی متخصصان نمایش داده می‌شود.', 'Your official portrait photo has been saved and published.'));
    });
  }

  return (
    <details className="desk-item" open onToggle={(e) => { if (e.currentTarget.open && !loaded) void run(load); }}>
      <summary>{t('پروفایل عمومی و تصویر رسمی من', 'My public profile & official portrait')}</summary>
      {!loaded && (
        <button type="button" className="outline" disabled={busy} onClick={() => void run(load)}>
          {t('بارگذاری پروفایل من', 'Load my profile')}
        </button>
      )}
      {err && <p role="alert" style={{ color: '#b42318', fontWeight: 700 }}>{err}</p>}
      {notice && <p role="status" style={{ color: '#0f7a49', fontWeight: 700 }}>{notice}</p>}
      {loaded && !profile && (
        <p>{t('هنوز پروفایل عمومی به حساب شما متصل نشده است. لطفاً با مدیریت تماس بگیرید.', 'No public specialist profile is linked to your account yet.')}</p>
      )}
      {profile && (
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', padding: 12, borderRadius: 12, background: '#f5fafc', border: '1px solid #cde0e8' }}>
            {profile.has_photo ? (
              <img
                src={`/api/v1/specialist/profile/photo?v=${ver}-${encodeURIComponent(profile.updated_at || '')}`}
                alt={profile.full_name}
                style={{ width: 92, height: 92, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center 20%', border: '2px solid #0f6b6e' }}
              />
            ) : (
              <div style={{ width: 92, height: 92, borderRadius: '50%', background: '#e2eef4', color: '#3b5c70', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, textAlign: 'center', padding: 6 }}>
                {t('بدون تصویر رسمی', 'No portrait')}
              </div>
            )}
            <div style={{ flex: 1, minWidth: 220 }}>
              <strong style={{ display: 'block', color: '#0d3a5c', marginBottom: 6 }}>{profile.full_name}</strong>
              <form onSubmit={(e) => void onUploadPhoto(e)} encType="multipart/form-data" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
                <button type="submit" className="solid" disabled={busy}>
                  {profile.has_photo ? t('تغییر تصویر رسمی', 'Replace portrait') : t('بارگذاری تصویر رسمی', 'Upload portrait')}
                </button>
                {profile.has_photo && (
                  <button
                    type="button"
                    className="outline"
                    disabled={busy}
                    onClick={() => {
                      if (!window.confirm(t('تصویر رسمی فعلی حذف شود؟', 'Remove current portrait photo?'))) return;
                      void run(async () => {
                        await request('/api/v1/specialist/profile/photo', { method: 'DELETE' });
                        await load();
                        setNotice(t('تصویر رسمی حذف شد.', 'Portrait photo removed.'));
                      });
                    }}
                  >
                    {t('حذف تصویر', 'Remove')}
                  </button>
                )}
              </form>
              <small style={{ color: '#4d6575', display: 'block', marginTop: 4 }}>
                {t('فرمت JPG، PNG یا WebP با پس‌زمینه ساده و حداکثر حجم ۵ مگابایت.', 'JPG, PNG or WebP portrait with clean background (max 5 MB).')}
              </small>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErr('');
              setNotice('');
              const fd = new FormData(e.currentTarget);
              void run(async () => {
                await request('/api/v1/specialist/profile', {
                  method: 'PATCH',
                  body: JSON.stringify({
                    bio_fa: String(fd.get('bio_fa') || ''),
                    education_fa: String(fd.get('education_fa') || ''),
                    approaches_fa: String(fd.get('approaches_fa') || ''),
                    languages: String(fd.get('languages') || 'fa'),
                    intro_video_url: String(fd.get('intro_video_url') || ''),
                  }),
                });
                await load();
                setNotice(t('اطلاعات معرفی پروفایل ذخیره شد.', 'Profile details saved.'));
              });
            }}
            style={{ display: 'grid', gap: 10 }}
          >
            <div className="mgr-grid-2">
              <label>{t('معرفی و بیوگرافی کوتاه', 'Short biography')}<textarea name="bio_fa" rows={2} maxLength={3000} defaultValue={profile.bio_fa || ''} /></label>
              <label>{t('سوابق تحصیلی', 'Education')}<textarea name="education_fa" rows={2} maxLength={1000} defaultValue={profile.education_fa || ''} /></label>
              <label>{t('رویکردهای درمانی', 'Therapeutic approaches')}<input name="approaches_fa" maxLength={1000} defaultValue={profile.approaches_fa || ''} /></label>
              <label>{t('زبان‌ها (مثلاً fa,en)', 'Languages')}<input name="languages" dir="ltr" maxLength={120} defaultValue={profile.languages || 'fa'} /></label>
              <label>{t('لینک ویدئوی معرفی (اختیاری، https)', 'Intro video URL (optional)')}<input name="intro_video_url" type="url" dir="ltr" maxLength={500} defaultValue={profile.intro_video_url || ''} /></label>
            </div>
            <div>
              <button type="submit" className="outline" disabled={busy}>{t('ذخیرهٔ اطلاعات معرفی', 'Save intro details')}</button>
            </div>
          </form>
        </div>
      )}
    </details>
  );
}
