'use client';
import { useEffect, useState } from 'react';

type SyncLog = {
  id: string;
  platform: 'telegram' | 'instagram' | 'poster';
  source_url: string;
  ocr_text: string;
  image_key: string;
  status: string;
  ai_used: boolean;
  created_at: string;
  cms_slug: string | null;
  cms_title_fa: string | null;
};

export default function SocialSyncAdmin({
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
  const [info, setInfo] = useState<{
    ocr_ready: boolean;
    webhook_secret_set: boolean;
    telegram_channel: string;
    instagram_page: string;
    items: SyncLog[];
  } | null>(null);
  const [platform, setPlatform] = useState<'instagram' | 'telegram' | 'poster'>('instagram');
  const [titleFa, setTitleFa] = useState('');
  const [caption, setCaption] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [pubStatus, setPubStatus] = useState<'published' | 'draft'>('published');
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');
  const [lastOcr, setLastOcr] = useState('');
  const [uploading, setUploading] = useState(false);

  async function load() {
    const d = await request('/api/v1/manager/social-sync/logs');
    setInfo(d);
  }

  useEffect(() => {
    void run(load);
  }, []);

  async function uploadPoster(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setMsg(t('در حال خواندن متن پوستر با OCR فارسی و ترجمه خودکار…', 'Running Persian OCR & auto-translation…'));
    setLastOcr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('platform', platform);
      fd.append('status', pubStatus);
      if (titleFa.trim()) fd.append('title_fa', titleFa.trim());
      if (caption.trim()) fd.append('caption', caption.trim());
      if (sourceUrl.trim()) fd.append('source_url', sourceUrl.trim());
      const r = await fetch('/api/v1/manager/social-sync/poster', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || 'Upload failed');
      setFile(null);
      setTitleFa('');
      setCaption('');
      setSourceUrl('');
      setLastOcr(d.ocr_text || '');
      setMsg(
        t(
          `پوستر با موفقیت خوانده و در بخش «اخبار و رویدادها» ثبت شد: /journal/${d.slug}/`,
          `Poster processed and published to News & Events: /en/journal/${d.slug}/`,
        ),
      );
      await load();
    } catch (err: any) {
      setMsg(err?.message || t('خطا در پردازش پوستر', 'Poster processing failed'));
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="sp-card">
      <div className="sp-card-head">
        <div>
          <h3>{t('اتصال تلگرام، اینستاگرام و خواندن خودکار پوسترها (OCR فارسی)', 'Telegram, Instagram & Poster OCR Auto-Publisher')}</h3>
          <p>
            {t(
              'پست‌های کانال تلگرام (@moshaveranirandrrahmani) خودکار از مسیر Cloudflare Worker منتشر می‌شوند؛ همچنین هر پوستر اینستاگرام (@dr.rahmani.psychologist) یا همایش را اینجا بارگذاری کنید تا متنش با OCR خوانده، دوزبانه و در اخبار سایت منتشر شود.',
              'Telegram channel posts (@moshaveranirandrrahmani) sync via Cloudflare Worker; upload any Instagram (@dr.rahmani.psychologist) or event poster here for automatic Persian OCR, translation, and SEO publishing.',
            )}
          </p>
        </div>
        <button type="button" className="outline" disabled={busy} onClick={() => void run(load)}>
          {t('به‌روزرسانی', 'Refresh')}
        </button>
      </div>

      {info && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, fontSize: 13 }}>
          <span className="wbn-badge live">
            {t('موتور OCR فارسی:', 'Persian OCR:')} {info.ocr_ready ? t('فعال (Tesseract)', 'Active (Tesseract)') : t('غیرفعال', 'Offline')}
          </span>
          <span className="wbn-badge scheduled">
            {t('وب‌هوک تلگرام:', 'Telegram Webhook:')} {info.webhook_secret_set ? t('آماده اتصال', 'Ready') : t('نیازمند کلید', 'Missing secret')}
          </span>
          <a className="outline" href={info.telegram_channel} target="_blank" rel="noopener noreferrer" dir="ltr">
            @moshaveranirandrrahmani
          </a>
          <a className="outline" href={info.instagram_page} target="_blank" rel="noopener noreferrer" dir="ltr">
            @dr.rahmani.psychologist
          </a>
        </div>
      )}

      <details className="desk-item" open>
        <summary>{t('ارسال پوستر اینستاگرام یا همایش (خواندن خودکار متن با OCR و انتشار در اخبار)', 'Import Instagram / Event Poster (Auto OCR + Publish)')}</summary>
        <form className="sp-settings-grid" onSubmit={uploadPoster} style={{ marginTop: 12 }}>
          <label>
            {t('تصویر پوستر (JPG / PNG / WebP) *', 'Poster image *')}
            <input type="file" required accept=".jpg,.jpeg,.png,.webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <label>
            {t('منبع انتشار', 'Source platform')}
            <select value={platform} onChange={(e) => setPlatform(e.target.value as any)}>
              <option value="instagram">{t('اینستاگرام (@dr.rahmani.psychologist)', 'Instagram (@dr.rahmani.psychologist)')}</option>
              <option value="telegram">{t('تلگرام (@moshaveranirandrrahmani)', 'Telegram (@moshaveranirandrrahmani)')}</option>
              <option value="poster">{t('پوستر همایش / کارگاه', 'Event Poster')}</option>
            </select>
          </label>
          <label>
            {t('عنوان دلخواه (خالی بگذارید تا خودکار از متن/پوستر ساخته شود)', 'Optional title (leave blank for auto OCR title)')}
            <input value={titleFa} onChange={(e) => setTitleFa(e.target.value)} maxLength={180} />
          </label>
          <label>
            {t('لینک پست اصلی (اختیاری)', 'Original post URL (optional)')}
            <input dir="ltr" placeholder="https://instagram.com/p/..." value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} />
          </label>
          <label>
            {t('وضعیت انتشار', 'Publish status')}
            <select value={pubStatus} onChange={(e) => setPubStatus(e.target.value as any)}>
              <option value="published">{t('انتشار مستقیم در سایت + سئوی گوگل', 'Publish live + SEO')}</option>
              <option value="draft">{t('ذخیره به‌عنوان پیش‌نویس برای بازبینی', 'Save as draft')}</option>
            </select>
          </label>
          <label style={{ gridColumn: '1 / -1' }}>
            {t('کپشن پست (اختیاری — اگر خالی باشد متن مستقیم از روی عکس پوستر خوانده می‌شود)', 'Post caption (optional — OCR reads poster text if blank)')}
            <textarea rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={10000} />
          </label>
          <div>
            <button type="submit" className="solid" disabled={uploading || !file}>
              {uploading ? t('در حال پردازش OCR…', 'Processing OCR…') : t('خواندن پوستر و انتشار در اخبار سایت', 'Scan Poster & Publish')}
            </button>
          </div>
        </form>
        {msg && <p className="wbn-alert ok" role="status">{msg}</p>}
        {lastOcr && (
          <div style={{ marginTop: 8, padding: 10, background: '#f5f9fc', borderRadius: 10, fontSize: 13 }}>
            <strong>{t('متن استخراج‌شده از پوستر (OCR):', 'Extracted OCR text:')}</strong>
            <p style={{ whiteSpace: 'pre-line', margin: '6px 0 0' }}>{lastOcr}</p>
          </div>
        )}
      </details>

      {info && info.items.length > 0 && (
        <div className="pro-table-wrap" style={{ marginTop: 14 }}>
          <table>
            <thead>
              <tr>
                <th>{t('منبع', 'Source')}</th>
                <th>{t('عنوان ثبت‌شده', 'Title')}</th>
                <th>{t('OCR / هوش مصنوعی', 'OCR / AI')}</th>
                <th>{t('تاریخ', 'Date')}</th>
                <th>{t('لینک در سایت', 'Link')}</th>
              </tr>
            </thead>
            <tbody>
              {info.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.platform}</td>
                  <td>{item.cms_title_fa || '—'}</td>
                  <td>{item.ai_used ? 'Gemini AI' : item.ocr_text ? `OCR (${item.ocr_text.length})` : t('کپشن', 'Caption')}</td>
                  <td>
                    {new Date(item.created_at).toLocaleString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext', {
                      timeZone: 'Asia/Tehran',
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td>
                    {item.cms_slug ? (
                      <a className="outline" href={(en ? '/en/journal/' : '/journal/') + item.cms_slug + '/'} target="_blank" rel="noopener noreferrer">
                        {t('مشاهده خبر', 'View')}
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
