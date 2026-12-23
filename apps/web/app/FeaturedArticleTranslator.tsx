'use client';
import { useEffect, useState } from 'react';

type FeaturedRow = {
  id: string;
  slug: string;
  status: string;
  title_fa: string;
  title_en: string;
  summary_fa: string;
  metadata_json?: {
    source_url?: string;
    source_type?: string;
    original_title?: string;
    source_handle?: string;
  };
  created_at?: string;
};

export default function FeaturedArticleTranslator({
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
  const [mode, setMode] = useState<'url' | 'pdf'>('url');
  const [urlInput, setUrlInput] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfSourceUrl, setPdfSourceUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [publishNow, setPublishNow] = useState(true);
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [createdUrl, setCreatedUrl] = useState('');
  const [createdTitle, setCreatedTitle] = useState('');

  const [items, setItems] = useState<FeaturedRow[]>([]);
  const [cfgUrl, setCfgUrl] = useState('');
  const [cfgModel, setCfgModel] = useState('');
  const [cfgKey, setCfgKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [builtinReady, setBuiltinReady] = useState(true);
  const [cfgMsg, setCfgMsg] = useState('');

  async function loadAll() {
    try {
      const [listRes, cfgRes] = await Promise.all([
        request('/api/v1/manager/featured-articles/list'),
        request('/api/v1/manager/featured-articles/settings'),
      ]);
      setItems(Array.isArray(listRes?.items) ? listRes.items : []);
      if (cfgRes) {
        setCfgUrl(cfgRes.url || '');
        setCfgModel(cfgRes.model || '');
        setHasKey(Boolean(cfgRes.has_key));
        setBuiltinReady(Boolean(cfgRes.builtin_ai_ready));
      }
    } catch {}
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function runTranslation(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setCreatedUrl('');
    setCreatedTitle('');
    setWorking(true);
    try {
      let prep: any;
      if (mode === 'url') {
        if (!urlInput.trim()) throw new Error(t('لینک مقاله را وارد کنید.', 'Please enter the article URL.'));
        setProgress(t('۱/۳ — در حال دریافت و استخراج متن مقاله از لینک…', '1/3 — Fetching & extracting article text…'));
        prep = await request('/api/v1/manager/featured-articles/prepare-url', {
          method: 'POST',
          body: JSON.stringify({ url: urlInput.trim() }),
        });
      } else {
        if (!pdfFile) throw new Error(t('فایل PDF مقاله را انتخاب کنید.', 'Please choose a PDF file.'));
        setProgress(t('۱/۳ — در حال بارگذاری و استخراج متن از فایل PDF…', '1/3 — Uploading & extracting text from PDF…'));
        const fd = new FormData();
        fd.append('file', pdfFile);
        if (pdfSourceUrl.trim()) fd.append('source_url', pdfSourceUrl.trim());
        const r = await fetch('/api/v1/manager/featured-articles/prepare-pdf', {
          method: 'POST',
          credentials: 'include',
          body: fd,
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.message || t('خطا در خواندن PDF', 'Failed to read PDF'));
        prep = d;
      }

      const total = Number(prep.total_parts || 0);
      for (let i = 0; i < total; i++) {
        setProgress(
          t(
            `۲/۳ — در حال ترجمهٔ تخصصی بخش ${i + 1} از ${total} («${String(prep.original_title || '').slice(0, 60)}»)…`,
            `2/3 — Translating section ${i + 1} of ${total}…`,
          ),
        );
        await request('/api/v1/manager/featured-articles/translate-part', {
          method: 'POST',
          body: JSON.stringify({ job_id: prep.job_id, index: i }),
        });
      }

      setProgress(t('۳/۳ — در حال نهایی‌سازی عنوان، ذخیره‌سازی و انتشار در بخش «مقالات اصلی و برتر»…', '3/3 — Saving & publishing…'));
      const fin = await request('/api/v1/manager/featured-articles/finalize', {
        method: 'POST',
        body: JSON.stringify({
          job_id: prep.job_id,
          publish: publishNow,
          ...(customTitle.trim() ? { title_fa: customTitle.trim() } : {}),
        }),
      });

      setProgress(
        publishNow
          ? t('مقاله با موفقیت ترجمه و در بخش «مقالات اصلی و برتر» سایت منتشر شد!', 'Article translated and published!')
          : t('مقاله با موفقیت ترجمه و به عنوان پیش‌نویس ذخیره شد.', 'Article translated and saved as draft.'),
      );
      setCreatedUrl(fin.public_url || '/journal/');
      setCreatedTitle(fin.article?.title_fa || '');
      setUrlInput('');
      setPdfFile(null);
      setPdfSourceUrl('');
      setCustomTitle('');
      await loadAll();
    } catch (err: any) {
      setError(err?.message || t('خطا در ترجمه مقاله', 'Translation failed'));
      setProgress('');
    } finally {
      setWorking(false);
    }
  }

  async function saveTranslatorCfg(e: React.FormEvent) {
    e.preventDefault();
    setCfgMsg('');
    await run(async () => {
      const r = await request('/api/v1/manager/featured-articles/settings', {
        method: 'POST',
        body: JSON.stringify({ url: cfgUrl.trim(), model: cfgModel.trim(), ...(cfgKey.trim() ? { key: cfgKey.trim() } : {}) }),
      });
      setHasKey(Boolean(r?.has_key));
      setCfgKey('');
      setCfgMsg(t('تنظیمات سرویس ترجمه ذخیره شد.', 'Translator settings saved.'));
    });
  }

  return (
    <section className="sp-card" style={{ border: '2px solid #1b5e8a', background: 'linear-gradient(180deg,#f6fbff 0%,#ffffff 100%)' }}>
      <div className="sp-card-head">
        <div>
          <h3>{t('مقالات اصلی و برتر — مترجم و منتشرکننده خودکار (لینک یا PDF)', 'Top & Featured Articles — Auto-Translator (URL or PDF)')}</h3>
          <p>
            {t(
              'لینک مقالهٔ انگلیسی (یا فایل PDF مقاله) را وارد کنید تا سامانه به‌صورت خودکار متن را با کیفیت تخصصی روان‌شناسی به فارسی روان ترجمه کرده و مستقیم در بخش «مقالات اصلی و برتر» مجله منتشر کند.',
              'Paste an English article URL or upload a PDF to automatically translate into academic Persian and publish in Featured Articles.',
            )}
          </p>
        </div>
        <div className="actions">
          <a className="outline" href={en ? '/en/journal/' : '/journal/'} target="_blank" rel="noopener noreferrer">
            {t('مشاهده در صفحه مجله', 'View on Journal')}
          </a>
          <button type="button" className="outline" disabled={busy || working} onClick={() => void loadAll()}>
            {t('به‌روزرسانی', 'Refresh')}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button type="button" className={mode === 'url' ? 'solid' : 'outline'} disabled={working} onClick={() => setMode('url')}>
          {t('ترجمه از لینک مقاله (URL)', 'Translate from Article URL')}
        </button>
        <button type="button" className={mode === 'pdf' ? 'solid' : 'outline'} disabled={working} onClick={() => setMode('pdf')}>
          {t('ترجمه از فایل PDF مقاله', 'Translate from PDF File')}
        </button>
      </div>

      <form onSubmit={runTranslation} className="sp-settings-grid">
        {mode === 'url' ? (
          <label style={{ gridColumn: '1 / -1' }}>
            {t('لینک مقاله به زبان اصلی (وب یا لینک مستقیم PDF) *', 'Original Article URL (Web or PDF) *')}
            <input
              type="url"
              dir="ltr"
              required
              disabled={working}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.apa.org/monitor/... or https://pubmed.ncbi.nlm.nih.gov/..."
            />
          </label>
        ) : (
          <>
            <label>
              {t('فایل PDF مقاله (حداکثر ۲۰ مگابایت) *', 'Article PDF file (max 20 MB) *')}
              <input
                type="file"
                accept="application/pdf,.pdf"
                required
                disabled={working}
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              />
            </label>
            <label>
              {t('لینک منبع اصلی (اختیاری — برای درج رفرنس)', 'Original Source URL (optional)')}
              <input
                type="url"
                dir="ltr"
                disabled={working}
                value={pdfSourceUrl}
                onChange={(e) => setPdfSourceUrl(e.target.value)}
                placeholder="https://doi.org/..."
              />
            </label>
          </>
        )}

        <label style={{ gridColumn: '1 / -1' }}>
          {t('عنوان فارسی دلخواه (اختیاری — در صورت خالی بودن خودکار ترجمه می‌شود)', 'Custom Persian Title (optional — auto-translated if blank)')}
          <input
            disabled={working}
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            maxLength={190}
            placeholder={t('خالی بگذارید تا عنوان مقاله خودکار ترجمه شود', 'Leave blank to auto-translate')}
          />
        </label>

        <label style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={publishNow} disabled={working} onChange={(e) => setPublishNow(e.target.checked)} style={{ width: 'auto' }} />
          <span>{t('انتشار مستقیم و فوری در بخش «مقالات اصلی و برتر» سایت (تیک نزنید = ذخیره به عنوان پیش‌نویس)', 'Publish immediately in Top & Featured Articles (uncheck = save as draft)')}</span>
        </label>

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="submit" className="solid" disabled={working} style={{ background: '#0f7a49', borderColor: '#0f7a49' }}>
            {working ? t('در حال ترجمهٔ تخصصی… لطفاً صفحه را نبندید', 'Translating… please wait') : t('ترجمه و ثبت مقاله در سایت', 'Translate & Save Article')}
          </button>
          <small style={{ color: '#48657a' }}>
            {hasKey && cfgUrl
              ? t(`موتور فعال: API سفارشی (${cfgModel})`, `Engine: Custom API (${cfgModel})`)
              : builtinReady
                ? t('موتور فعال: هوش مصنوعی یکپارچهٔ سایت (آماده و بدون نیاز به کلید)', 'Engine: Built-in Site AI (ready)')
                : t('لطفاً در تنظیمات پایین کلید سرویس ترجمه را وارد کنید.', 'Configure API key below.')}
          </small>
        </div>
      </form>

      {progress && (
        <div role="status" style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: '#edf8f2', border: '1px solid #b3dfc6', color: '#115a37', fontWeight: 600 }}>
          {progress}
          {createdUrl && (
            <div style={{ marginTop: 6 }}>
              <a href={createdUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                {t(`مشاهده مقاله منتشرشده: ${createdTitle || createdUrl}`, `Open article: ${createdTitle || createdUrl}`)}
              </a>
            </div>
          )}
        </div>
      )}
      {error && (
        <div role="alert" style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: '#fff1f0', border: '1px solid #f5b5ae', color: '#9c1c12' }}>
          {error}
        </div>
      )}

      <details style={{ marginTop: 14, padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #dce6ee' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
          {t('تنظیمات پیشرفته سرویس ترجمه (اختیاری — سازگار با OpenAI / OpenRouter / Avalanche)', 'Advanced Translator API Settings (Optional — OpenAI-compatible)')}
        </summary>
        <p style={{ fontSize: 12, color: '#536d80', margin: '8px 0' }}>
          {t(
            'به صورت پیش‌فرض از هوش مصنوعی خود سایت استفاده می‌شود. اگر کلید اختصاصی (مانند OpenAI، DeepSeek یا OpenRouter) دارید می‌توانید اینجا وارد کنید تا ترجمه‌ها از آن انجام شود.',
            'Built-in AI is used by default. Optionally specify a custom OpenAI-compatible chat/completions endpoint.',
          )}
        </p>
        <form onSubmit={saveTranslatorCfg} className="sp-settings-grid">
          <label>
            {t('آدرس API (مسیر کامل chat/completions)', 'API URL (chat/completions)')}
            <input dir="ltr" value={cfgUrl} onChange={(e) => setCfgUrl(e.target.value)} placeholder="https://api.openai.com/v1/chat/completions" />
          </label>
          <label>
            {t('نام مدل', 'Model name')}
            <input dir="ltr" value={cfgModel} onChange={(e) => setCfgModel(e.target.value)} placeholder="gpt-4o-mini" />
          </label>
          <label>
            {t(hasKey ? 'کلید API جدید (کلید فعلی ذخیره شده است)' : 'کلید API', hasKey ? 'New API key (saved)' : 'API key')}
            <input type="password" dir="ltr" value={cfgKey} onChange={(e) => setCfgKey(e.target.value)} placeholder="sk-..." />
          </label>
          <div style={{ display: 'flex', alignItems: 'end', gap: 8 }}>
            <button type="submit" className="outline" disabled={busy}>{t('ذخیره تنظیمات', 'Save settings')}</button>
            {hasKey && (
              <button
                type="button"
                className="outline"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await request('/api/v1/manager/featured-articles/settings', {
                      method: 'POST',
                      body: JSON.stringify({ url: '', model: '', clear_key: true }),
                    });
                    setCfgUrl('');
                    setCfgModel('');
                    setHasKey(false);
                    setCfgMsg(t('بازگشت به هوش مصنوعی پیش‌فرض سایت انجام شد.', 'Reverted to built-in AI.'));
                  })
                }
              >
                {t('استفاده از پیش‌فرض سایت', 'Use built-in AI')}
              </button>
            )}
          </div>
        </form>
        {cfgMsg && <p style={{ color: '#0f7a49', fontSize: 13, marginTop: 8 }}>{cfgMsg}</p>}
      </details>

      {items.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h4 style={{ margin: '0 0 8px' }}>{t(`مقالات اصلی و برتر ثبت‌شده (${items.length})`, `Featured & Top Articles (${items.length})`)}</h4>
          <div className="pro-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('عنوان مقاله', 'Title')}</th>
                  <th>{t('منبع', 'Source')}</th>
                  <th>{t('وضعیت', 'Status')}</th>
                  <th>{t('عملیات', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <strong>{it.title_fa}</strong>
                      {it.metadata_json?.original_title && <div style={{ fontSize: 12, color: '#587185' }} dir="ltr">{it.metadata_json.original_title}</div>}
                    </td>
                    <td>
                      {it.metadata_json?.source_url ? (
                        <a href={it.metadata_json.source_url} target="_blank" rel="noopener noreferrer" dir="ltr">
                          {it.metadata_json.source_handle || t('لینک منبع', 'Source')}
                        </a>
                      ) : (
                        <span>{t('فایل PDF', 'PDF')}</span>
                      )}
                    </td>
                    <td>{it.status === 'published' ? t('منتشرشده ✓', 'Published ✓') : it.status === 'draft' ? t('پیش‌نویس', 'Draft') : t('بایگانی', 'Archived')}</td>
                    <td>
                      <div className="actions">
                        {it.status === 'published' && (
                          <a className="outline" href={`/journal/${it.slug}/`} target="_blank" rel="noopener noreferrer">
                            {t('مشاهده', 'View')}
                          </a>
                        )}
                        <button
                          type="button"
                          className="outline"
                          disabled={busy}
                          onClick={() =>
                            void run(async () => {
                              await request(`/api/v1/manager/featured-articles/${it.id}/status`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status: it.status === 'published' ? 'draft' : 'published' }),
                              });
                              await loadAll();
                            })
                          }
                        >
                          {it.status === 'published' ? t('تبدیل به پیش‌نویس', 'Unpublish') : t('انتشار در سایت', 'Publish')}
                        </button>
                        <button
                          type="button"
                          className="outline"
                          style={{ borderColor: '#b91c1c', color: '#b91c1c' }}
                          disabled={busy}
                          onClick={() => {
                            if (!window.confirm(t('این مقاله برای همیشه حذف شود؟', 'Delete permanently?'))) return;
                            void run(async () => {
                              await request(`/api/v1/manager/featured-articles/${it.id}`, { method: 'DELETE' });
                              await loadAll();
                            });
                          }}
                        >
                          {t('حذف', 'Delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
