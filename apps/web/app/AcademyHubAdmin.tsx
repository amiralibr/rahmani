'use client';
import { useEffect, useState } from 'react';

type Props = {
  en: boolean;
  busy: boolean;
  run: (f: () => Promise<void>) => Promise<void>;
  request: (path: string, opts?: RequestInit) => Promise<any>;
};

export default function AcademyHubAdmin({ en, busy, run, request }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [data, setData] = useState<any>(null);
  const [itemType, setItemType] = useState<'audio' | 'video' | 'pdf'>('audio');
  const [selCats, setSelCats] = useState<string[]>(['general_psych']);
  const [isPaid, setIsPaid] = useState(false);
  const [priceToman, setPriceToman] = useState('150000');
  const [filterType, setFilterType] = useState('all');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try { setData(await request('/api/v1/manager/academy-hub/items')); }
    catch (e: any) { setError(String(e?.message || e)); }
  }

  useEffect(() => { void run(load); }, []);

  function toggleCat(k: string) {
    setSelCats((prev) => prev.includes(k) ? (prev.length > 1 ? prev.filter((x) => x !== k) : prev) : [...prev, k]);
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(''); setError('');
    const formEl = e.currentTarget;
    const raw = new FormData(formEl);
    const fd = new FormData();
    fd.append('item_type', itemType);
    fd.append('title_fa', String(raw.get('title_fa') || '').trim());
    fd.append('title_en', String(raw.get('title_en') || '').trim());
    fd.append('summary_fa', String(raw.get('summary_fa') || '').trim());
    fd.append('description_fa', String(raw.get('description_fa') || '').trim());
    fd.append('instructor_fa', String(raw.get('instructor_fa') || 'دکتر ابوالفضل رحمانی بادی').trim());
    fd.append('duration_label', String(raw.get('duration_label') || '').trim());
    fd.append('external_url', String(raw.get('external_url') || '').trim());
    fd.append('categories', JSON.stringify(selCats));
    fd.append('is_paid', isPaid ? 'true' : 'false');
    fd.append('price_irr', isPaid ? String(Math.max(10000, Math.round((Number(priceToman) || 0) * 10))) : '0');
    fd.append('is_featured', raw.get('is_featured') ? 'true' : 'false');
    fd.append('status', String(raw.get('status') || 'published'));
    const mf = (formEl.elements.namedItem('media') as HTMLInputElement | null)?.files?.[0];
    const cf = (formEl.elements.namedItem('cover') as HTMLInputElement | null)?.files?.[0];
    const sf = (formEl.elements.namedItem('subtitle') as HTMLInputElement | null)?.files?.[0];
    if (mf) fd.append('media', mf, mf.name);
    if (cf) fd.append('cover', cf, cf.name);
    if (sf) fd.append('subtitle', sf, sf.name);

    await run(async () => {
      await request('/api/v1/manager/academy-hub/items', { method: 'POST', body: fd });
      formEl.reset();
      setIsPaid(false);
      setNotice(t('محتوای جدید با موفقیت در آکادمی آموزش ثبت و منتشر شد.', 'New academy item saved and published.'));
      await load();
    });
  }

  const cats: Array<{ key: string; fa: string; en: string }> = data?.categories || [];
  const items: any[] = (data?.items || []).filter((x: any) => filterType === 'all' || x.item_type === filterType);
  const typeLabel = (k: string) => ({ audio: t('رادیو آرامش (صوت)', 'Audio'), video: t('مدرسه تصویری (ویدئو)', 'Video'), pdf: t('کتابخانه علمی (PDF)', 'PDF') }[k] || k);

  return (
    <details className="desk-item" open>
      <summary>{t('آکادمی آموزش آرامش باد صبا (رادیو آرامش، مدرسه تصویری و کتابخانه PDF)', 'Academy Hub (Podcasts, Videos & PDF Library)')}</summary>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, margin: '8px 0 12px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 13 }}>
          <span>{t('کل آموزش‌ها:', 'Items:')} <b>{data?.stats?.total_items ?? 0}</b></span>
          <span>· {t('کل بازدید/پخش:', 'Views:')} <b>{data?.stats?.total_views ?? 0}</b></span>
          <span>· {t('فروش موفق:', 'Sales:')} <b>{data?.stats?.total_sales ?? 0}</b></span>
          <span>· {t('درآمد فروش:', 'Revenue:')} <b>{Math.round(Number(data?.stats?.total_revenue_irr || 0) / 10).toLocaleString('fa-IR')} {t('تومان', 'Toman')}</b></span>
        </div>
        <div className="actions" style={{ margin: 0 }}>
          <a className="outline" href={en ? '/en/academy/' : '/academy/'} target="_blank" rel="noreferrer">{t('مشاهده صفحه آکادمی ↗', 'Open Academy ↗')}</a>
          <button type="button" className="outline" disabled={busy} onClick={() => void run(load)}>{t('تازه‌سازی', 'Refresh')}</button>
        </div>
      </div>

      {error && <p role="alert" style={{ color: '#b42318', fontWeight: 700 }}>{error}</p>}
      {notice && <p role="status" style={{ color: '#0f7a49', fontWeight: 700 }}>{notice}</p>}

      <form onSubmit={(e) => void onCreate(e)} encType="multipart/form-data" style={{ padding: 14, borderRadius: 12, background: '#f5fafc', border: '1px solid #cde0e8', display: 'grid', gap: 12, marginBottom: 16 }}>
        <strong style={{ color: '#0d3a5c' }}>{t('+ افزودن پادکست، ویدئوی کوتاه آموزشی یا کاربرگ PDF جدید', '+ Add new Podcast, Short Video, or PDF Worksheet')}</strong>
        <div className="mgr-grid-2">
          <label>{t('نوع محتوا', 'Content type')}
            <select value={itemType} onChange={(e) => setItemType(e.target.value as any)}>
              <option value="audio">{t('ویس / پادکست تخصصی (رادیو آرامش — MP3/WAV/M4A)', 'Podcast / Audio')}</option>
              <option value="video">{t('ویدئوی کوتاه آموزشی (مدرسه تصویری — MP4/WebM یا لینک میزبانی)', 'Short Video')}</option>
              <option value="pdf">{t('کتابخانه علمی و کاربرگ آموزشی (PDF)', 'PDF Worksheet / Guide')}</option>
            </select>
          </label>
          <label>{t('عنوان فارسی آموزش *', 'Persian title *')}<input name="title_fa" required maxLength={180} placeholder={t('مثلاً: مدیریت اضطراب امتحان در نوجوانان', 'Title')} /></label>
          <label>{t('عنوان انگلیسی (اختیاری)', 'English title (optional)')}<input name="title_en" dir="ltr" maxLength={180} /></label>
          <label>{t('نام مدرس / ارائه‌دهنده', 'Instructor')}<input name="instructor_fa" defaultValue="دکتر ابوالفضل رحمانی بادی" maxLength={140} /></label>
          <label>{t('مدت زمان یا تعداد صفحه', 'Duration / Pages')}<input name="duration_label" maxLength={40} placeholder={itemType === 'pdf' ? t('مثلاً ۱۲ صفحه', '12 pages') : t('مثلاً ۱۲:۳۰ دقیقه', '12:30 min')} /></label>
          <label>{t('وضعیت انتشار', 'Status')}
            <select name="status" defaultValue="published">
              <option value="published">{t('منتشرشده در سایت', 'Published')}</option>
              <option value="draft">{t('پیش‌نویس (مخفی)', 'Draft')}</option>
            </select>
          </label>
        </div>

        <div className="mgr-grid-2">
          <label>{t('معرفی کوتاه (نمایش روی کارت)', 'Short summary')}<textarea name="summary_fa" rows={2} maxLength={500} /></label>
          <label>{t('توضیحات کامل و نکات کلیدی آموزش', 'Full description')}<textarea name="description_fa" rows={2} maxLength={4000} /></label>
        </div>

        <div>
          <span style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6 }}>{t('دسته‌بندی موضوعی (امکان انتخاب چند دسته):', 'Topic categories (multi-select):')}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {cats.map((c) => {
              const on = selCats.includes(c.key);
              return (
                <button key={c.key} type="button" onClick={() => toggleCat(c.key)} style={{ padding: '4px 10px', borderRadius: 99, border: on ? '2px solid #0f6b6e' : '1px solid #b9d1dc', background: on ? '#0f6b6e' : '#fff', color: on ? '#fff' : '#173447', fontSize: 12.5, cursor: 'pointer' }}>
                  {en ? c.en : c.fa}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mgr-grid-2">
          <label>
            {itemType === 'audio' ? t('بارگذاری فایل صوتی (MP3/WAV/M4A تا ۴۰ مگابایت)', 'Upload audio (up to 40MB)')
              : itemType === 'video' ? t('بارگذاری فایل ویدئو (MP4/WebM تا ۴۰ مگابایت)', 'Upload video (up to 40MB)')
              : t('بارگذاری فایل PDF (تا ۴۰ مگابایت)', 'Upload PDF (up to 40MB)')}
            <input name="media" type="file" accept={itemType === 'audio' ? 'audio/*,.mp3,.wav,.m4a,.ogg' : itemType === 'video' ? 'video/mp4,video/webm,.mp4,.webm' : 'application/pdf,.pdf'} />
          </label>
          <label>
            {t('یا لینک امن میزبانی ویدئو/فایل (اختیاری — مانند آپارات یا لینک مستقیم https)', 'Or external HTTPS host URL (e.g. Aparat / CDN)')}
            <input name="external_url" type="url" dir="ltr" placeholder="https://www.aparat.com/v/..." />
          </label>
          <label>{t('تصویر شاخص / جلد اختصاصی (اختیاری — JPG/PNG/WebP)', 'Cover thumbnail (optional)')}<input name="cover" type="file" accept="image/jpeg,image/png,image/webp" /></label>
          {itemType === 'video' && (
            <label>{t('فایل زیرنویس فارسی (اختیاری — VTT یا SRT)', 'Persian subtitle (.vtt / .srt)')}<input name="subtitle" type="file" accept=".vtt,.srt,text/vtt" /></label>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: '#fff', border: '1px solid #d5e5ee' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
            <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} />
            <strong>{t('محتوای ویژه (فروش آنلاین از طریق زرین‌پال)', 'Paid VIP product (ZarinPal)')}</strong>
          </label>
          {isPaid && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
              <span>{t('قیمت (تومان):', 'Price (Toman):')}</span>
              <input type="number" min={1000} step={1000} value={priceToman} onChange={(e) => setPriceToman(e.target.value)} style={{ width: 140 }} />
            </label>
          )}
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}>
            <input type="checkbox" name="is_featured" value="1" />
            <span>{t('نمایش در برگزیده‌ها', 'Featured')}</span>
          </label>
        </div>

        <div><button type="submit" className="solid" disabled={busy}>{t('ذخیره و انتشار در آکادمی', 'Publish to Academy')}</button></div>
      </form>

      <div className="actions" style={{ marginBottom: 10 }}>
        {(['all', 'audio', 'video', 'pdf'] as const).map((ft) => (
          <button key={ft} type="button" className={filterType === ft ? 'solid' : 'outline'} onClick={() => setFilterType(ft)}>
            {ft === 'all' ? t('همه محتواها', 'All') : typeLabel(ft)}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {items.map((it) => (
          <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '10px 12px', borderRadius: 10, border: '1px solid #d5e4ec', background: '#fff' }}>
            <div>
              <strong>{it.title_fa}</strong>
              <div style={{ fontSize: 12.5, color: '#456073', marginTop: 2 }}>
                {typeLabel(it.item_type)} · {it.instructor_fa}
                {it.duration_label ? ` · ${it.duration_label}` : ''}
                {' · '}
                <b style={{ color: it.is_paid ? '#b45309' : '#0f7a49' }}>
                  {it.is_paid ? `${Math.round(Number(it.price_irr || 0) / 10).toLocaleString('fa-IR')} تومان` : t('رایگان', 'Free')}
                </b>
                {' · '}{t('بازدید:', 'Views:')} {it.views_count}
                {it.is_paid ? ` · ${t('فروش:', 'Sales:')} ${it.sales_count || 0}` : ''}
              </div>
            </div>
            <div className="actions" style={{ margin: 0 }}>
              <button type="button" className="outline" disabled={busy} onClick={() => void run(async () => {
                await request(`/api/v1/manager/academy-hub/items/${it.id}`, { method: 'PATCH', body: JSON.stringify({ is_paid: !it.is_paid, price_irr: !it.is_paid ? Math.max(100000, Number(it.price_irr || 1500000)) : 0 }) });
                await load();
              })}>
                {it.is_paid ? t('تبدیل به رایگان', 'Make free') : t('تبدیل به ویژه (پولی)', 'Make paid')}
              </button>
              <button type="button" className="outline" disabled={busy} onClick={() => {
                if (!window.confirm(t(`آیا «${it.title_fa}» حذف شود؟`, `Delete "${it.title_fa}"?`))) return;
                void run(async () => { await request(`/api/v1/manager/academy-hub/items/${it.id}`, { method: 'DELETE' }); await load(); });
              }}>
                {t('حذف', 'Delete')}
              </button>
            </div>
          </div>
        ))}
        {!items.length && <p style={{ color: '#5b7282' }}>{t('هنوز محتوایی در این بخش ثبت نشده است.', 'No items yet.')}</p>}
      </div>
    </details>
  );
}
