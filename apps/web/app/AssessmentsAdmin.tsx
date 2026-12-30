'use client';
import Bi from './Bi';
import { JalaliDateInput } from './JalaliCalendar';
import React, { useEffect, useState } from 'react';
import AssessmentReport from './AssessmentReport';

type Test = {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  version_label?: string;
  instructions_fa?: string;
  instructions_en?: string;
  is_paid: boolean;
  price_irr: number;
  course_slug?: string | null;
  status: string;
};
type CourseOpt = { slug: string; title_fa: string; title_en: string; status: string };
type Group = {
  id: string;
  test_id: string;
  title: string;
  access_code: string;
  max_participants: number;
  participant_count: number;
  expires_at: string | null;
  is_active: boolean;
  is_paid_by_org: boolean;
  slug: string;
};

function toSlug(v: string) {
  return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
}

function normalizeEditableSchema(raw: any) {
  if (!raw) return null;
  const forms = Array.isArray(raw.forms)
    ? raw.forms.map((x: any) => (typeof x === 'string' ? { key: x, label: x } : x))
    : [];
  const ageGroups = Array.isArray(raw.ageGroups)
    ? raw.ageGroups.map((x: any) => (typeof x === 'string' ? { key: String(x), label: String(x) } : { ...x, key: String(x.key) }))
    : [];
  let questions: any[] = [];
  if (Array.isArray(raw.questions)) {
    questions = raw.questions.map((q: any) => ({ ...q, options: Array.isArray(q.options) ? q.options.map((o: any) => ({ ...o })) : [] }));
  } else if (raw.questions && typeof raw.questions === 'object') {
    for (const [f, groups] of Object.entries(raw.questions) as any) {
      for (const [ag, items] of Object.entries(groups || {}) as any) {
        (items || []).forEach((q: any, i: number) => {
          questions.push({
            id: `${f}-${ag}-${i + 1}`,
            form: f,
            ageGroup: String(ag),
            subscale: q.s,
            text_fa: q.t,
            options: (raw.likert || []).map((o: any) => ({ ...o })),
          });
        });
      }
    }
  }
  return { ...raw, forms, ageGroups, questions };
}

export default function AssessmentsAdmin({
  en,
  request,
  run,
  busy,
}: {
  en: boolean;
  request: (p: string, o?: RequestInit) => Promise<any>;
  run: (f: () => Promise<void>) => Promise<void>;
  busy: boolean;
}) {
  const t = (a: string, b: string) => (en ? b : a);
  const loc = en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext';
  const api = '/api/v1/manager/assessments';
  const statusLabel = (s: string) =>
    ({ draft: t('پیش‌نویس', 'Draft'), published: t('منتشرشده', 'Published'), archived: t('بایگانی‌شده', 'Archived') }[s] || s);

  const [tab, setTab] = useState('tests');
  const [tests, setTests] = useState<Test[]>([]);
  const [courses, setCourses] = useState<CourseOpt[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState('');
  const [raw, setRaw] = useState('');
  const [testId, setTest] = useState('');
  const [groupId, setGroup] = useState('');
  const [form, setForm] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [downloading, setDownloading] = useState('');
  const [impTitleFa, setImpTitleFa] = useState('');
  const [impTitleEn, setImpTitleEn] = useState('');
  const [impDescFa, setImpDescFa] = useState('');
  const [impDescEn, setImpDescEn] = useState('');
  const [impInstFa, setImpInstFa] = useState('');
  const [impInstEn, setImpInstEn] = useState('');
  const [htmlBusy, setHtmlBusy] = useState(false);
  const [htmlInfo, setHtmlInfo] = useState('');
  const [htmlAudit, setHtmlAudit] = useState<any>(null);
  const [htmlErr, setHtmlErr] = useState('');
  const [htmlFileName, setHtmlFileName] = useState('');
  const [impSlug, setImpSlug] = useState('');
  const [impSlugManual, setImpSlugManual] = useState(false);

  // Visual Question Editor state
  const [editId, setEditId] = useState<string | null>(null);
  const [editSchema, setEditSchema] = useState<any>(null);
  const [editFormFilter, setEditFormFilter] = useState<string>('ALL');
  const [editSubFilter, setEditSubFilter] = useState<string>('ALL');
  const [editSearch, setEditSearch] = useState<string>('');
  const [newQText, setNewQText] = useState<string>('');
  const [newQForm, setNewQForm] = useState<string>('');
  const [newQAge, setNewQAge] = useState<string>('');
  const [newQSub, setNewQSub] = useState<string>('');

  async function loadTests() {
    const [ts, cs] = await Promise.all([request(api + '/tests'), request(api + '/courses').catch(() => [])]);
    if (Array.isArray(ts)) setTests(ts);
    if (Array.isArray(cs)) setCourses(cs);
  }
  async function loadGroups() {
    setGroups(await request(api + '/groups' + (testId ? '?test_id=' + testId : '')));
  }
  async function loadRows() {
    const p = new URLSearchParams();
    if (testId) p.set('test_id', testId);
    if (groupId) p.set('group_id', groupId);
    if (form) p.set('form_type', form);
    if (from) p.set('from', new Date(from).toISOString());
    if (to) p.set('to', new Date(to).toISOString());
    setRows((await request(api + '/submissions?' + p)).items);
  }

  useEffect(() => {
    void loadTests();
  }, []);
  useEffect(() => {
    if (tab === 'groups') void loadGroups();
    if (tab === 'history') void loadRows();
  }, [tab]);

  async function openQuestionEditor(id: string) {
    if (editId === id) {
      setEditId(null);
      setEditSchema(null);
      return;
    }
    setErr('');
    setNotice('');
    await run(async () => {
      const data = await request(`${api}/tests/${id}/schema`);
      const norm = normalizeEditableSchema(data.schema_json);
      setEditId(id);
      setEditSchema(norm);
      setEditFormFilter('ALL');
      setEditSubFilter('ALL');
      setEditSearch('');
      setNewQForm(norm?.forms?.[0]?.key || 'self');
      setNewQAge(norm?.ageGroups?.[0]?.key || 'default');
      setNewQSub(norm?.subscales?.[0]?.key || '');
    });
  }

  function updateQText(qId: string, val: string) {
    setEditSchema((prev: any) => ({
      ...prev,
      questions: prev.questions.map((q: any) => (q.id === qId ? { ...q, text_fa: val } : q)),
    }));
  }

  function updateQOption(qId: string, optIdx: number, label: string) {
    setEditSchema((prev: any) => ({
      ...prev,
      questions: prev.questions.map((q: any) =>
        q.id === qId
          ? { ...q, options: q.options.map((o: any, i: number) => (i === optIdx ? { ...o, label } : o)) }
          : q
      ),
    }));
  }

  function deleteQ(qId: string) {
    setEditSchema((prev: any) => ({
      ...prev,
      questions: prev.questions.filter((q: any) => q.id !== qId),
    }));
  }

  function addNewQ() {
    if (!editSchema || !newQText.trim()) return;
    const sample = editSchema.questions.find((q: any) => q.form === newQForm && q.subscale === newQSub) || editSchema.questions[0];
    const opts = sample?.options?.length
      ? sample.options.map((o: any) => ({ ...o }))
      : [
          { value: 0, label: 'هرگز' },
          { value: 1, label: 'گاهی' },
          { value: 2, label: 'اغلب' },
          { value: 3, label: 'همیشه' },
        ];
    const id = `custom-${Date.now().toString(36)}`;
    setEditSchema((prev: any) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          id,
          form: newQForm || prev.forms?.[0]?.key || 'self',
          ageGroup: newQAge || prev.ageGroups?.[0]?.key || 'default',
          subscale: newQSub || prev.subscales?.[0]?.key || 'general',
          text_fa: newQText.trim(),
          options: opts,
        },
      ],
    }));
    setNewQText('');
  }

  async function saveQuestionEditor() {
    if (!editId || !editSchema) return;
    setErr('');
    setNotice('');
    await run(async () => {
      const res = await request(`${api}/tests/${editId}/schema`, {
        method: 'PATCH',
        body: JSON.stringify({ schema_json: editSchema }),
      });
      setNotice(
        t(
          `تغییرات سؤالات با موفقیت ذخیره شد (${res.questionCount} سؤال).`,
          `Questions saved (${res.questionCount} items).`
        )
      );
    });
  }

  async function parseHtmlFile(file: File) {
    setErr('');
    setNotice('');
    setHtmlInfo('');
    setHtmlAudit(null);
    setHtmlErr('');
    setHtmlFileName(file.name);
    if (file.size > 5_800_000) {
      const msg = t('حداکثر حجم فایل HTML برای استخراج هوشمند ۵.۸ مگابایت است.', 'HTML file limit is 5.8 MB.');
      setHtmlErr(msg);
      setErr(msg);
      return;
    }
    setHtmlBusy(true);
    try {
      const html = await file.text();
      const res = await request(api + '/tests/parse-html', {
        method: 'POST',
        body: JSON.stringify({ html, filename: file.name }),
      });
      setImpTitleFa(res.title_fa || '');
      setImpTitleEn(res.title_en || '');
      setImpSlug(res.slug || toSlug(res.title_en || ''));
      setImpSlugManual(false);
      setImpDescFa(res.description_fa || '');
      setImpDescEn(res.description_en || '');
      setImpInstFa(res.instructions_fa || '');
      setImpInstEn(res.instructions_en || '');
      setRaw(JSON.stringify(res.schema_json, null, 2));
      setHtmlAudit({ stats: res.stats || {}, sample: (res.schema_json?.questions || []).slice(0, 10) });
      setHtmlInfo(
        t(
          `فایل HTML با موفقیت استخراج شد (${res.stats?.extractor === 'local' ? 'پارسر مستقیم' : res.stats?.extractor === 'vm' ? 'موتور AST/VM عمیق' : res.stats?.extractor === 'chromium' ? 'مرورگر ایزوله (Wizard/DOM)' : res.stats?.extractor === 'hybrid' ? 'ترکیبی هوشمند' : 'هوش مصنوعی Gemini'}): ${res.stats?.questions || 0} سؤال در ${res.stats?.subscales || 0} خرده‌مقیاس${res.stats?.recommendations ? ` + ${res.stats.recommendations} بسته توصیه` : ''}${res.stats?.bilingual ? ' (دوزبانه FA+EN)' : ' (نسخه فارسی آماده ذخیره)'}. اکنون وضعیت را روی «منتشرشده» بگذارید و دکمه «اعتبارسنجی و ذخیره آزمون» را بزنید.`,
          `HTML extracted (${res.stats?.extractor || 'universal'}): ${res.stats?.questions || 0} questions across ${res.stats?.subscales || 0} subscales${res.stats?.bilingual ? ' (FA+EN)' : ''}. Set status to Published and click "Validate and save".`,
        ),
      );
    } catch (x: any) {
      const msg = x?.message || t('استخراج فایل HTML ناموفق بود.', 'HTML extraction failed.');
      setHtmlErr(msg);
      setErr(msg);
    } finally {
      setHtmlBusy(false);
    }
  }

  async function importJson(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    setNotice('');
    try {
      const fd = new FormData(e.currentTarget);
      let schema: any;
      try {
        schema = JSON.parse(raw);
      } catch {
        throw Error(t('ساختار فایل JSON آزمون قابل‌خواندن نیست.', 'Invalid JSON syntax.'));
      }
      await request(api + '/tests/import', {
        method: 'POST',
        body: JSON.stringify({
          slug: impSlug.trim() || toSlug(impTitleEn),
          title_fa: impTitleFa.trim() || String(fd.get('title_fa')),
          title_en: impTitleEn.trim(),
          description_fa: impDescFa || String(fd.get('description_fa') || ''),
          description_en: impDescEn || String(fd.get('description_en') || ''),
          version_label: String(fd.get('version_label') || '1.0'),
          instructions_fa: impInstFa || String(fd.get('instructions_fa') || ''),
          instructions_en: impInstEn || String(fd.get('instructions_en') || ''),
          is_paid: fd.get('is_paid') === 'on',
          price_irr: Number(fd.get('price_irr') || 0),
          course_slug: String(fd.get('course_slug') || '') || null,
          status: String(fd.get('status')),
          schema_json: schema,
        }),
      });
      await loadTests();
      e.currentTarget.reset();
      setRaw('');
      setImpTitleFa('');
      setImpTitleEn('');
      setImpDescFa('');
      setImpDescEn('');
      setImpInstFa('');
      setImpInstEn('');
      setHtmlInfo('');
      setHtmlErr('');
      setHtmlFileName('');
      setImpSlug('');
      setImpSlugManual(false);
      setNotice(t('آزمون ذخیره شد.', 'Assessment saved.'));
    } catch (x: any) {
      setErr(x?.message || t('ورودی نامعتبر است', 'Invalid input'));
    }
  }

  async function createGroup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr('');
    setNotice('');
    const f = new FormData(e.currentTarget);
    try {
      await request(api + '/groups', {
        method: 'POST',
        body: JSON.stringify({
          test_id: f.get('test_id'),
          title: f.get('title'),
          access_code: String(f.get('access_code') || '').trim() || undefined,
          max_participants: Number(f.get('max')),
          expires_at: f.get('expires') ? new Date(String(f.get('expires'))).toISOString() : null,
          is_active: true,
          is_paid_by_org: f.get('org') === 'on',
        }),
      });
      await loadGroups();
      e.currentTarget.reset();
      setNotice(t('گروه آزمون ساخته شد.', 'Assessment group created.'));
    } catch (x: any) {
      setErr(x?.message || 'Invalid input');
    }
  }

  async function downloadGroup(id: string, ext: 'xlsx' | 'pdf') {
    setErr('');
    setDownloading(id + ext);
    try {
      const file = await request(`${api}/groups/${id}/export.${ext}`);
      const url = URL.createObjectURL(file.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.filename || `assessment-group-${id}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (x: any) {
      setErr(x?.message || t('دانلود انجام نشد.', 'Download failed.'));
    } finally {
      setDownloading('');
    }
  }

  const tabs = [
    ['tests', t('آزمون‌ها، قیمت، اتصال به دوره و ویرایش سؤالات', 'Tests, pricing, courses & questions')],
    ['groups', t('آزمون‌های گروهی (مدرسه/سازمان)', 'Group assessments')],
    ['history', t('سوابق نتایج', 'Results history')],
  ];

  const editedQuestions =
    editSchema?.questions?.filter((q: any) => {
      if (editFormFilter !== 'ALL' && q.form !== editFormFilter) return false;
      if (editSubFilter !== 'ALL' && q.subscale !== editSubFilter) return false;
      if (editSearch.trim() && !String(q.text_fa || '').includes(editSearch.trim())) return false;
      return true;
    }) || [];

  return (
    <details className="desk-item">
      <summary>{t('مدیریت آزمون‌های روان‌شناختی', 'Psychological assessment management')}</summary>
      <nav className="desk-tabs">
        {tabs.map(([key, label]) => (
          <button
            type="button"
            key={key}
            aria-pressed={tab === key}
            onClick={() => {
              setTab(key);
              setErr('');
              setNotice('');
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      {err && <p role="alert">{err}</p>}
      {notice && (
        <p role="status" className="mgr-status-ok">
          {notice}
        </p>
      )}

      {tab === 'tests' && (
        <>
          <h3>{t('فهرست آزمون‌های موجود', 'Existing assessments')} ({tests.length})</h3>
          {tests.map((x) => (
            <article className="desk-item" key={x.id}>
              <b>{en ? x.title_en : x.title_fa}</b>
              <p>
                <code>{x.slug}</code> · {statusLabel(x.status)} ·{' '}
                {x.is_paid
                  ? `${Number(x.price_irr).toLocaleString(loc)} ${t('ریال', 'IRR')} (${Math.round(Number(x.price_irr) / 10).toLocaleString(loc)} ${t('تومان', 'Toman')})`
                  : t('رایگان', 'Free')}
                {x.course_slug ? ` · ${courses.find((c) => c.slug === x.course_slug)?.title_fa || x.course_slug}` : ''}
              </p>

              <div className="mgr-grid-2">
                <label>
                  {t('عنوان فارسی', 'Persian title')}
                  <input
                    value={x.title_fa}
                    onChange={(e) => setTests((a) => a.map((y) => (y.id === x.id ? { ...y, title_fa: e.target.value } : y)))}
                  />
                </label>
                <label>
                  {t('وضعیت انتشار', 'Status')}
                  <select
                    value={x.status}
                    onChange={(e) =>
                      void run(async () => {
                        await request(`${api}/tests/${x.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) });
                        await loadTests();
                      })
                    }
                  >
                    <option value="draft">{statusLabel('draft')}</option>
                    <option value="published">{statusLabel('published')}</option>
                    <option value="archived">{statusLabel('archived')}</option>
                  </select>
                </label>
                <label>
                  {t('نوع دسترسی و قیمت (ریال — صفر = رایگان)', 'Price (IRR — 0 = Free)')}
                  <input
                    type="number"
                    dir="ltr"
                    min="0"
                    step="10000"
                    value={x.price_irr}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setTests((a) => a.map((y) => (y.id === x.id ? { ...y, price_irr: val, is_paid: val > 0 } : y)));
                    }}
                  />
                </label>
                <label>
                  {t('اتصال به دوره آکادمی (اختیاری)', 'Linked Academy course (optional)')}
                  <select
                    value={x.course_slug || ''}
                    onChange={(e) =>
                      setTests((a) => a.map((y) => (y.id === x.id ? { ...y, course_slug: e.target.value || null } : y)))
                    }
                  >
                    <option value="">{t('— آزمون عمومی (متصل به دوره نیست) —', '— Public (no course link) —')}</option>
                    {courses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {en ? c.title_en : c.title_fa} ({c.slug})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('نسخه آزمون', 'Version')}
                  <input
                    dir="ltr"
                    maxLength={40}
                    value={x.version_label || '1.0'}
                    onChange={(e) => setTests((a) => a.map((y) => (y.id === x.id ? { ...y, version_label: e.target.value } : y)))}
                  />
                </label>
                <label>
                  {t('دستورالعمل اجرا (فارسی)', 'Instructions (FA)')}
                  <textarea
                    rows={2}
                    maxLength={3000}
                    value={x.instructions_fa || ''}
                    onChange={(e) => setTests((a) => a.map((y) => (y.id === x.id ? { ...y, instructions_fa: e.target.value } : y)))}
                  />
                </label>
              </div>

              <div className="actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <button
                  type="button"
                  className="solid"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const v = tests.find((y) => y.id === x.id)!;
                      const price = Math.max(0, Math.round(Number(v.price_irr) || 0));
                      await request(`${api}/tests/${x.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                          title_fa: v.title_fa,
                          is_paid: price > 0,
                          price_irr: price,
                          course_slug: v.course_slug || null,
                          version_label: v.version_label || '1.0',
                          instructions_fa: v.instructions_fa || '',
                          instructions_en: v.instructions_en || '',
                        }),
                      });
                      setNotice(t('تنظیمات آزمون، قیمت و اتصال به دوره ذخیره شد.', 'Assessment settings saved.'));
                      await loadTests();
                    })
                  }
                >
                  {t('ذخیره تنظیمات و قیمت', 'Save settings & pricing')}
                </button>
                <button type="button" className="outline" disabled={busy} onClick={() => void openQuestionEditor(x.id)}>
                  {editId === x.id ? t('بستن ویرایشگر سؤالات', 'Close question editor') : <><Bi name="bi-pencil-square" /> {t('ویرایش سؤالات و گزینه‌ها', 'Edit questions & options')}</>}
                </button>
              </div>

              {editId === x.id && editSchema && (
                <div style={{ marginTop: 14, padding: 14, background: '#f6fafd', border: '1px solid #c9dce8', borderRadius: 12 }}>
                  <h4 style={{ margin: '0 0 10px', color: '#0d3a5c' }}>
                    {t(`ویرایشگر گرافیکی سؤالات (${editSchema.questions.length} سؤال)`, `Question Editor (${editSchema.questions.length} items)`)}
                  </h4>
                  <div className="mgr-grid-2" style={{ marginBottom: 10 }}>
                    <label>
                      {t('فیلتر فرم', 'Form filter')}
                      <select value={editFormFilter} onChange={(e) => setEditFormFilter(e.target.value)}>
                        <option value="ALL">{t('همه فرم‌ها', 'All forms')}</option>
                        {(editSchema.forms || []).map((f: any) => (
                          <option key={f.key} value={f.key}>
                            {f.label || f.key}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t('فیلتر خرده‌مقیاس', 'Subscale filter')}
                      <select value={editSubFilter} onChange={(e) => setEditSubFilter(e.target.value)}>
                        <option value="ALL">{t('همه خرده‌مقیاس‌ها', 'All subscales')}</option>
                        {(editSchema.subscales || []).map((s: any) => (
                          <option key={s.key} value={s.key}>
                            {s.name || s.key}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t('جستجو در متن سؤال', 'Search question text')}
                      <input value={editSearch} onChange={(e) => setEditSearch(e.target.value)} placeholder={t('بخشی از متن سؤال…', 'Type to search…')} />
                    </label>
                  </div>

                  <div style={{ maxHeight: 420, overflowY: 'auto', display: 'grid', gap: 10, padding: '4px 2px' }}>
                    {editedQuestions.slice(0, 60).map((q: any, idx: number) => (
                      <div key={q.id} style={{ background: '#fff', border: '1px solid #d9e5ee', borderRadius: 10, padding: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                          <small style={{ color: '#4d6573' }}>
                            #{idx + 1} · <code>{q.form}</code> · <code>{q.subscale}</code>
                          </small>
                          <button type="button" className="outline" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => deleteQ(q.id)}>
                            {t('حذف سؤال', 'Delete')}
                          </button>
                        </div>
                        <input
                          value={q.text_fa || ''}
                          onChange={(e) => updateQText(q.id, e.target.value)}
                          style={{ width: '100%', marginBottom: 6 }}
                        />
                        {q.qType === 'number' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
                            <span>{t('سقف عدد مجاز (از ۰ تا):', 'Max allowed number (0 to):')}</span>
                            <input
                              type="number"
                              min={1}
                              max={100000}
                              dir="ltr"
                              value={Number(q.maxVal ?? 100)}
                              onChange={(e) => {
                                const mv = Math.max(1, Number(e.target.value) || 1);
                                setEditSchema((prev: any) => ({
                                  ...prev,
                                  questions: prev.questions.map((it: any) => (it.id === q.id ? { ...it, maxVal: mv } : it)),
                                }));
                              }}
                              style={{ width: 110, fontSize: 12, padding: '4px 6px' }}
                            />
                          </div>
                        ) : Array.isArray(q.options) && q.options.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {q.options.map((o: any, oi: number) => (
                              <input
                                key={oi}
                                value={o.label || ''}
                                onChange={(e) => updateQOption(q.id, oi, e.target.value)}
                                style={{ width: 120, fontSize: 12, padding: '4px 6px' }}
                                title={`${t('امتیاز', 'Value')}: ${o.value}`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    {editedQuestions.length > 60 && (
                      <p style={{ fontSize: 12, color: '#5c7280' }}>
                        {t(
                          `نمایش ۶۰ سؤال اول از ${editedQuestions.length} سؤال. برای دسترسی به بقیه، فیلتر فرم، خرده‌مقیاس یا کادر جستجو را استفاده کنید.`,
                          `Showing first 60 of ${editedQuestions.length} items. Use filters or search to narrow down.`
                        )}
                      </p>
                    )}
                  </div>

                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed #c8dae6' }}>
                    <strong style={{ display: 'block', marginBottom: 6 }}>{t('+ افزودن سؤال جدید به این آزمون', '+ Add new question')}</strong>
                    <div className="mgr-grid-2">
                      <label>
                        {t('فرم', 'Form')}
                        <select value={newQForm} onChange={(e) => setNewQForm(e.target.value)}>
                          {(editSchema.forms || []).map((f: any) => (
                            <option key={f.key} value={f.key}>
                              {f.label || f.key}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {t('خرده‌مقیاس', 'Subscale')}
                        <select value={newQSub} onChange={(e) => setNewQSub(e.target.value)}>
                          {(editSchema.subscales || []).map((s: any) => (
                            <option key={s.key} value={s.key}>
                              {s.name || s.key}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                      <input
                        style={{ flex: 1 }}
                        value={newQText}
                        onChange={(e) => setNewQText(e.target.value)}
                        placeholder={t('متن سؤال جدید را بنویسید…', 'Enter new question text…')}
                      />
                      <button type="button" className="outline" onClick={addNewQ}>
                        {t('افزودن به لیست', 'Add item')}
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                    <button type="button" className="solid" disabled={busy} onClick={() => void saveQuestionEditor()}>
                      {<><Bi name="bi-floppy" /> {t('ذخیره نهایی تغییرات سؤالات', 'Save all question changes')}</>}
                    </button>
                    {notice && <span style={{ color: '#0f7a49', fontSize: 13, fontWeight: 700 }}>{notice}</span>}
                    {err && <span style={{ color: '#b91c1c', fontSize: 13, fontWeight: 700 }}>{err}</span>}
                  </div>
                </div>
              )}
            </article>
          ))}

          <details className="desk-item">
            <summary>{t('+ افزودن آزمون جدید (فایل HTML یا JSON استاندارد)', '+ Import new assessment (HTML or standard JSON)')}</summary>
            <div style={{ margin: '12px 0 18px', padding: '14px 16px', borderRadius: 12, border: '1px solid #b9d7cc', background: '#f2faf7' }}>
              <strong style={{ display: 'block', marginBottom: 6, color: '#173f36' }}>
                {t('بارگذاری مستقیم فایل HTML آزمون (تبدیل هوشمند و دوزبانه‌سازی خودکار فارسی و انگلیسی)', 'Direct HTML Assessment Upload (Smart Bilingual FA + EN Conversion)')}
              </strong>
              <p style={{ margin: '0 0 10px', fontSize: 13, lineHeight: 1.75, color: '#39554e' }}>
                {t(
                  'اگر آزمون را با فرمت HTML ساخته‌اید، فایل .html را اینجا انتخاب کنید. سامانه به‌صورت خودکار سؤالات، گزینه‌ها، خرده‌مقیاس‌ها و کلید نمره‌دهی را استخراج و به هر دو زبان فارسی و انگلیسی تبدیل می‌کند تا خروجی فردی (PDF/ایمیل) و گروهی (PDF و Excel مدارس) روی آن فعال شود.',
                  'Upload a standalone .html test file. The system extracts questions, options, subscales, and scoring logic into both Persian and English so individual PDF and group PDF/Excel exports work automatically.',
                )}
              </p>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <input
                  type="file"
                  accept=".html,.htm,text/html"
                  disabled={htmlBusy || busy}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) await parseHtmlFile(f);
                  }}
                />
                {htmlBusy && (
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1b5e8a' }}>
                    {t('در حال تحلیل فایل HTML و ترجمه فارسی/انگلیسی… لطفاً چند لحظه صبر کنید.', 'Extracting HTML & translating FA/EN… please wait.')}
                  </span>
                )}
              </label>
              {htmlFileName && (
                <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#173f36', fontWeight: 600 }}>
                  {t('فایل انتخاب‌شده:', 'Selected file:')} <span dir="ltr">{htmlFileName}</span>
                </p>
              )}
              {htmlErr && (
                <p role="alert" style={{ margin: '10px 0 0', padding: '10px 12px', borderRadius: 8, background: '#fdeeee', border: '1px solid #f2b4b4', color: '#8f1f1f', fontSize: 13, lineHeight: 1.7 }}>
                  {htmlErr}
                </p>
              )}
              {htmlInfo && (
                <p role="status" style={{ margin: '10px 0 0', padding: '10px 12px', borderRadius: 8, background: '#e6f6ee', color: '#155738', fontSize: 13, lineHeight: 1.7 }}>
                  {htmlInfo}
                </p>
              )}
            </div>
            <form onSubmit={importJson}>
              <div className="mgr-grid-2">
                <label>
                  {t('عنوان فارسی', 'Persian title')}
                  <input name="title_fa" required maxLength={200} value={impTitleFa} onChange={(e) => setImpTitleFa(e.target.value)} />
                </label>
                <label>
                  {t('عنوان انگلیسی', 'English title')}
                  <input
                    name="title_en"
                    dir="ltr"
                    required
                    maxLength={200}
                    value={impTitleEn}
                    onChange={(e) => {
                      setImpTitleEn(e.target.value);
                      if (!impSlugManual) setImpSlug(toSlug(e.target.value));
                    }}
                  />
                </label>
                <label>
                  {t('شناسه لاتین (تولید خودکار)', 'Slug (auto-generated)')}
                  <input
                    name="slug"
                    dir="ltr"
                    required
                    pattern="[a-z0-9][a-z0-9-]{2,100}"
                    value={impSlug}
                    onChange={(e) => {
                      setImpSlug(e.target.value);
                      setImpSlugManual(true);
                    }}
                  />
                </label>
                <label>
                  {t('اتصال به دوره آکادمی (اختیاری)', 'Linked course (optional)')}
                  <select name="course_slug">
                    <option value="">{t('— آزمون عمومی —', '— Public —')}</option>
                    {courses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {en ? c.title_en : c.title_fa}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('نسخه و اعتبار آزمون', 'Version / validity label')}
                  <input name="version_label" defaultValue="1.0" maxLength={40} dir="ltr" />
                </label>
                <label>
                  {t('توضیح فارسی', 'Persian description')}
                  <textarea name="description_fa" maxLength={2000} value={impDescFa} onChange={(e) => setImpDescFa(e.target.value)} />
                </label>
                <label>
                  {t('توضیح انگلیسی', 'English description')}
                  <textarea name="description_en" dir="ltr" maxLength={2000} value={impDescEn} onChange={(e) => setImpDescEn(e.target.value)} />
                </label>
                <label>
                  {t('دستورالعمل اجرا (فارسی)', 'Execution instructions (FA)')}
                  <textarea name="instructions_fa" rows={2} maxLength={3000} value={impInstFa} onChange={(e) => setImpInstFa(e.target.value)} />
                </label>
                <label>
                  {t('دستورالعمل اجرا (انگلیسی)', 'Execution instructions (EN)')}
                  <textarea name="instructions_en" dir="ltr" rows={2} maxLength={3000} value={impInstEn} onChange={(e) => setImpInstEn(e.target.value)} />
                </label>
                <label className="mgr-check-row">
                  <input type="checkbox" name="is_paid" />
                  {t('آزمون پولی است', 'Paid assessment')}
                </label>
                <label>
                  {t('قیمت (ریال)', 'Price (IRR)')}
                  <input name="price_irr" type="number" dir="ltr" min="0" step="1" defaultValue="0" />
                </label>
                <label>
                  {t('وضعیت', 'Status')}
                  <select name="status">
                    <option value="draft">{statusLabel('draft')}</option>
                    <option value="published">{statusLabel('published')}</option>
                    <option value="archived">{statusLabel('archived')}</option>
                  </select>
                </label>
                <label>
                  {t('انتخاب فایل JSON آزمون', 'JSON file')}
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 2_500_000) {
                          setErr(t('حداکثر اندازه فایل ۲.۵ مگابایت است.', 'JSON file limit is 2.5 MB.'));
                          return;
                        }
                        setRaw(await file.text());
                      }
                    }}
                  />
                </label>
              </div>
              <label>
                {t('یا متن JSON استاندارد', 'Or standard JSON text')}
                <textarea dir="ltr" value={raw} onChange={(e) => setRaw(e.target.value)} rows={6} required />
              </label>
              <button disabled={busy} className="solid">
                {t('اعتبارسنجی و ذخیره آزمون', 'Validate and save')}
              </button>
            </form>
          </details>
        </>
      )}

      {tab === 'groups' && (
        <>
          <form onSubmit={createGroup} className="desk-item">
            <h3>{t('ساخت گروه آزمون (مدرسه / سازمان)', 'Create group')}</h3>
            <div className="mgr-grid-2">
              <label>
                {t('انتخاب آزمون', 'Assessment')}
                <select name="test_id" required>
                  {tests.map((x) => (
                    <option key={x.id} value={x.id}>
                      {en ? x.title_en : x.title_fa}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('عنوان مدرسه یا گروه', 'School/group title')}
                <input name="title" required maxLength={200} placeholder={t('مثلاً: دبیرستان مهر — پایه نهم', 'e.g. Mehr High School — Grade 9')} />
              </label>
              <label>
                {t('رمز یکسان گروهی (دلخواه — اختیاری)', 'Shared group password (custom — optional)')}
                <input name="access_code" dir="ltr" maxLength={40} placeholder={t('مثلاً: MEHR1405 (خالی = تولید کد کوتاه خودکار)', 'e.g. MEHR1405 (blank = auto 6-char code)')} />
              </label>
              <label>
                {t('حداکثر تعداد شرکت‌کنندگان', 'Participant limit')}
                <input name="max" type="number" dir="ltr" min="1" max="100000" required />
              </label>
              <label>
                {t('تاریخ انقضا (اختیاری)', 'Expiry (optional)')}
                <JalaliDateInput en={en} mode="datetime" name="expires" />
              </label>
            </div>
            <label className="mgr-check-row">
              <input type="checkbox" name="org" />
              {t('پرداخت سازمانی (شرکت‌کنندگان بدون پرداخت وارد شوند)', 'Organization paid')}
            </label>
            <button disabled={busy} className="solid">
              {t('ساخت گروه', 'Create group')}
            </button>
          </form>
          {groups.map((g) => (
            <article className="desk-item" key={g.id}>
              <b>{g.title}</b>
              <p>
                {t('ظرفیت مصرف‌شده', 'Capacity')}: {g.participant_count} / {g.max_participants} · {t('کد ورود: ', 'Code: ')}
                <code>{g.access_code}</code> · {g.is_active ? t('فعال', 'Active') : t('غیرفعال', 'Inactive')}
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="outline"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${location.origin}/assessments/?code=${encodeURIComponent(g.access_code)}`);
                    setNotice(t('لینک آزمون گروهی کپی شد.', 'Group assessment link copied.'));
                  }}
                >
                  {t('کپی لینک آزمون گروهی', 'Copy group assessment link')}
                </button>
                <button
                  type="button"
                  className="outline"
                  onClick={() => {
                    const link = `${location.origin}/assessments/?code=${encodeURIComponent(g.access_code)}`;
                    const txt = `آزمون گروهی «${g.title}» — مؤسسه آرامش بادصبا\nرمز یکسان ورود: ${g.access_code}\nلینک مستقیم ورود: ${link}`;
                    void navigator.clipboard?.writeText(txt);
                    setNotice(t('متن دعوت (لینک + رمز یکسان) کپی شد.', 'Invite message (link + shared code) copied.'));
                  }}
                >
                  {t('کپی متن دعوت (لینک + رمز)', 'Copy invite (link + code)')}
                </button>
                <button
                  type="button"
                  className="outline"
                  onClick={() =>
                    void run(async () => {
                      await request(`${api}/groups/${g.id}`, { method: 'PATCH', body: JSON.stringify({ is_active: !g.is_active }) });
                      await loadGroups();
                    })
                  }
                >
                  {g.is_active ? t('غیرفعال‌سازی', 'Deactivate') : t('فعال‌سازی', 'Activate')}
                </button>
                <button
                  type="button"
                  className="outline"
                  disabled={busy || downloading === g.id + 'xlsx'}
                  onClick={() => void run(() => downloadGroup(g.id, 'xlsx'))}
                >
                  {downloading === g.id + 'xlsx' ? t('در حال دریافت…', 'Downloading…') : t('اکسل تجمیعی گروهی (.xlsx)', 'Aggregated group Excel (.xlsx)')}
                </button>
                <button
                  type="button"
                  className="outline"
                  disabled={busy || downloading === g.id + 'pdf'}
                  onClick={() => void run(() => downloadGroup(g.id, 'pdf'))}
                >
                  {downloading === g.id + 'pdf' ? t('در حال دریافت…', 'Downloading…') : t('گزارش تحلیلی گروهی (.pdf)', 'Group analytical report (.pdf)')}
                </button>
              </div>
            </article>
          ))}
        </>
      )}

      {tab === 'history' && (
        <>
          <div className="desk-tabs">
            <select value={testId} onChange={(e) => setTest(e.target.value)}>
              <option value="">{t('همه آزمون‌ها', 'All tests')}</option>
              {tests.map((x) => (
                <option key={x.id} value={x.id}>
                  {en ? x.title_en : x.title_fa}
                </option>
              ))}
            </select>
            <select value={groupId} onChange={(e) => setGroup(e.target.value)}>
              <option value="">{t('همه گروه‌ها', 'All groups')}</option>
              {groups.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
            <label>
              {t('از تاریخ', 'From')}
              <JalaliDateInput en={en} mode="date" value={from} onChange={setFrom} />
            </label>
            <label>
              {t('تا تاریخ', 'To')}
              <JalaliDateInput en={en} mode="date" value={to} onChange={setTo} />
            </label>
            <button type="button" className="outline" onClick={() => void run(loadRows)}>
              {t('اعمال فیلتر', 'Filter')}
            </button>
          </div>
          <div className="pro-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('آزمون', 'Test')}</th>
                  <th>{t('آزمودنی', 'Participant')}</th>
                  <th>{t('گروه', 'Group')}</th>
                  <th>{t('فرم', 'Form')}</th>
                  <th>{t('تاریخ', 'Date')}</th>
                  <th>{t('نتیجه', 'Scores')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <tr key={x.id}>
                    <td>{x.title_fa}</td>
                    <td>{x.respondent_meta?.child_name || x.respondent_meta?.name || '—'}</td>
                    <td>{x.group_title || '—'}</td>
                    <td>{x.form_type}</td>
                    <td>{new Date(x.created_at).toLocaleString(loc, { timeZone: 'Asia/Tehran' })}</td>
                    <td>
                      <button type="button" className="outline" onClick={() => setSelected(selected?.id === x.id ? null : x)}>
                        {selected?.id === x.id ? t('بستن نتیجه', 'Hide result') : t('نمایش نتیجه و PDF', 'View result & PDF')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected && (
            <AssessmentReport
              schema={{ ...(selected.schema_json || {}), title_fa: selected.title_fa, title_en: selected.title_en }}
              result={{
                subscales: selected.scores_json,
                recommendations: selected.recommendations_json,
                total: selected.total || selected.scores_json?.total || { hp: 0, level: '—' },
                extras: selected.scores_json?.extras || {},
              }}
              meta={selected.respondent_meta}
              form={selected.form_type}
              age={selected.age_group}
              en={en}
              createdAt={selected.created_at}
              submissionId={selected.id}
            />
          )}
        </>
      )}
    </details>
  );
}
