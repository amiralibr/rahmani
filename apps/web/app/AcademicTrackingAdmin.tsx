'use client';

import { useEffect, useState } from 'react';

type Props = {
  en: boolean;
  isManager: boolean;
  busy: boolean;
  run: (f: () => Promise<void>) => Promise<void>;
  request: (path: string, opts?: RequestInit) => Promise<any>;
};

function MiniRadar({ scores }: { scores: number[] }) {
  const poly = (sc: number[]) =>
    [[0, -1], [1, 0], [0, 1], [-1, 0]]
      .map(([dx, dy], i) => `${(150 + dx * (Number(sc[i] ?? 0) * 0.9)).toFixed(1)},${(120 + dy * (Number(sc[i] ?? 0) * 0.9)).toFixed(1)}`)
      .join(' ');
  return (
    <svg viewBox="0 0 300 240" style={{ width: '100%', maxWidth: 240, display: 'block', margin: '0 auto', direction: 'ltr' }}>
      {[25, 50, 75, 100].map((g) => <polygon key={g} points={poly([g, g, g, g])} fill="none" stroke="#9ab" strokeWidth="0.7" />)}
      <polygon points={poly(scores)} fill="rgba(15,107,110,0.32)" stroke="#0f6b6e" strokeWidth="2.2" />
      {[[150, 18], [268, 124], [150, 232], [32, 124]].map(([x, y], i) => (
        <text key={i} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0d3a5c">{i + 1}</text>
      ))}
    </svg>
  );
}

export default function AcademicTrackingAdmin({ en, isManager, busy, run, request }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const loc = en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext';

  const [data, setData] = useState<any>(null);
  const [stageFilter, setStageFilter] = useState('');
  const [feeToman, setFeeToman] = useState('350000');
  const [sharePct, setSharePct] = useState('60');
  const [lockDays, setLockDays] = useState('30');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function load(st = stageFilter) {
    setError('');
    try {
      if (isManager) {
        const q = st ? `?stage=${encodeURIComponent(st)}` : '';
        const d = await request(`/api/v1/manager/academic-tracking/overview${q}`);
        setData(d);
        if (d?.settings) {
          setFeeToman(String(Math.round(Number(d.settings.fee_irr || 0) / 10)));
          setSharePct(String(d.settings.specialist_share_pct ?? 60));
          setLockDays(String(d.settings.lock_days ?? 30));
        }
        const map: Record<string, string> = {};
        for (const ev of d?.evaluations || []) map[ev.id] = ev.specialist_note || '';
        setNotes(map);
      } else {
        const d = await request('/api/v1/specialist/academic-tracking/students');
        setData(d);
        const map: Record<string, string> = {};
        for (const s of d?.students || []) {
          for (const ev of s.evaluations || []) map[ev.id] = ev.specialist_note || '';
        }
        setNotes(map);
      }
    } catch (e: any) {
      setError(String(e?.message || e));
    }
  }

  useEffect(() => {
    void run(() => load());
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setNotice('');
    setError('');
    await run(async () => {
      const feeIrr = Math.max(0, Math.round(Number(feeToman) || 0) * 10);
      const pct = Math.max(0, Math.min(100, Math.round(Number(sharePct) || 0)));
      const days = Math.max(0, Math.min(90, Math.round(Number(lockDays) || 0)));
      await request('/api/v1/manager/academic-tracking/settings', {
        method: 'PATCH',
        body: JSON.stringify({ fee_irr: feeIrr, specialist_share_pct: pct, lock_days: days }),
      });
      setNotice(
        t(
          `تنظیمات ذخیره شد: تعرفه ${Math.round(feeIrr / 10).toLocaleString('fa-IR')} تومان · سهم متخصص ${pct}٪ · فاصله ارزیابی ${days} روز.`,
          `Saved: fee ${feeIrr} IRR, specialist share ${pct}%, interval ${days}d.`,
        ),
      );
      await load();
    });
  }

  async function downloadCsv() {
    setError('');
    try {
      const res = await request('/api/v1/manager/academic-tracking/export.xlsx');
      if (!res?.blob) throw new Error(t('خروجی اکسل آماده نشد.', 'CSV download failed.'));
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename || 'saba-academic-tracking-report.xlsx';
      document.body.append(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(String(e?.message || e));
    }
  }

  if (!isManager) {
    return (
      <details className="desk-item" onToggle={(e) => { if (e.currentTarget.open && !data) void run(() => load()); }}>
        <summary>{t('سامانه رصد تحصیلی دانش‌آموزان (کارتابل متخصص)', 'Student Academic Tracking (Specialist)')}</summary>
        <div className="actions" style={{ marginBottom: 10 }}>
          {data?.specialist && (
            <span>
              {t('کد متخصص شما:', 'Your Code:')} <strong dir="ltr">{data.specialist.code}</strong>
            </span>
          )}
          <button type="button" className="outline" disabled={busy} onClick={() => void run(() => load())}>
            {t('تازه‌سازی', 'Refresh')}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status" style={{ color: '#0f7a49', fontWeight: 700 }}>{notice}</p>}
        {(data?.students || []).map((st: any) => (
          <article key={st.id} className="desk-item">
            <strong>{st.full_name} (<bdi>{st.code}</bdi>) · <bdi>{st.mobile}</bdi></strong>
            {(st.evaluations || []).map((ev: any) => (
              <div key={ev.id} style={{ borderTop: '1px dashed #d3e1e8', marginTop: 8, paddingTop: 8 }}>
                <small>
                  {new Date(ev.created_at).toLocaleDateString(loc, { timeZone: 'Asia/Tehran' })} ·{' '}
                  {t('نمرات ۴ حوزه:', '4-domain scores:')}{' '}
                  {Array.isArray(ev.scores_json) ? ev.scores_json.join(' / ') : ''}
                </small>
                <textarea
                  rows={3}
                  value={notes[ev.id] ?? ''}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [ev.id]: e.target.value }))}
                  placeholder={t('تحلیل، برنامه تحصیلی و توصیه‌ها…', 'Specialist analysis & plan…')}
                />
                <button
                  type="button"
                  className="solid"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await request(`/api/v1/specialist/academic-tracking/evaluations/${ev.id}/note`, {
                        method: 'PATCH',
                        body: JSON.stringify({ note: notes[ev.id] || '' }),
                      });
                      setNotice(t('تحلیل ذخیره شد.', 'Analysis saved.'));
                      await load();
                    })
                  }
                >
                  {t('ذخیره تحلیل', 'Save analysis')}
                </button>
              </div>
            ))}
          </article>
        ))}
        {data && !(data.students || []).length && <p>{t('دانش‌آموزی به شما تخصیص داده نشده است.', 'No assigned students yet.')}</p>}
      </details>
    );
  }

  const stats = data?.stats;
  const approvedPros = (data?.specialists || []).filter((s: any) => s.is_approved);
  const stageLabel = (k: string) => {
    const f = (data?.stages || []).find((x: any) => x.key === k);
    return f ? (en ? f.en : f.fa) : k;
  };

  return (
    <section className="sp-card">
      <div className="sp-card-head">
        <div>
          <h3>{t('مدیریت سامانه رصد تحصیلی دانش‌آموزان', 'Academic Tracking Management')}</h3>
          <p>
            {t(
              'تنظیم تعرفه و درصد سهم متخصص، تأیید متخصصان، تخصیص دانش‌آموزان، ثبت تحلیل و خروجی اکسل/چاپ.',
              'Configure fees & specialist revenue share, approve specialists, assign students, and export reports.',
            )}
          </p>
        </div>
        <div className="actions">
          <a className="outline" href={en ? '/en/academic-tracking/' : '/academic-tracking/'} target="_blank" rel="noreferrer">
            {t('مشاهده صفحه عمومی رصد تحصیلی', 'Open Public Portal')}
          </a>
          <button type="button" className="outline" disabled={busy} onClick={() => void downloadCsv()}>
            {t('خروجی اکسل (XLSX)', 'Export Excel (XLSX)')}
          </button>
          <button type="button" className="outline" onClick={() => window.print()}>
            {t('چاپ / PDF گزارش', 'Print / PDF')}
          </button>
          <button type="button" className="outline" disabled={busy} onClick={() => void run(() => load())}>
            {t('تازه‌سازی', 'Refresh')}
          </button>
        </div>
      </div>

      {error && <p role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{error}</p>}
      {notice && <p role="status" style={{ color: '#0f7a49', fontWeight: 700 }}>{notice}</p>}

      {stats && (
        <div className="pro-kpi-grid" style={{ marginBottom: 14 }}>
          <article className="pro-kpi-card kpi-blue">
            <span className="kpi-label">{t('دانش‌آموزان ثبت‌نامی', 'Students')}</span>
            <strong className="kpi-value">{stats.student_count}</strong>
          </article>
          <article className="pro-kpi-card kpi-navy">
            <span className="kpi-label">{t('ارزیابی‌های ماهانه', 'Evaluations')}</span>
            <strong className="kpi-value">{stats.evaluation_count}</strong>
          </article>
          <article className="pro-kpi-card kpi-emerald">
            <span className="kpi-label">{t('درآمد تأییدشده (تومان)', 'Verified Revenue (Toman)')}</span>
            <strong className="kpi-value">{Math.round(stats.gross_irr / 10).toLocaleString(loc)}</strong>
            <small className="kpi-sub">{stats.paid_count} {t('پرداخت', 'payments')}</small>
          </article>
          <article className="pro-kpi-card kpi-amber">
            <span className="kpi-label">{t('سهم متخصصان / مؤسسه (تومان)', 'Specialists / Institute (Toman)')}</span>
            <strong className="kpi-value">{Math.round(stats.specialist_share_irr / 10).toLocaleString(loc)}</strong>
            <small className="kpi-sub">{t('مؤسسه:', 'Institute:')} {Math.round(stats.institute_share_irr / 10).toLocaleString(loc)}</small>
          </article>
        </div>
      )}

      <form onSubmit={(e) => void saveSettings(e)} className="desk-item" style={{ background: '#f5fafc' }}>
        <strong style={{ display: 'block', marginBottom: 8, color: '#0d3a5c' }}>
          {t('تنظیمات مالی و سهم متخصص (قابل تغییر در هر زمان)', 'Financial & Specialist Share Settings')}
        </strong>
        <div className="mgr-grid-2">
          <label>
            {t('تعرفه فعال‌سازی تحلیل ۳۰ روزه (تومان — صفر = رایگان)', '30-day analysis fee (Toman, 0 = free)')}
            <input type="number" min={0} max={50000000} dir="ltr" value={feeToman} onChange={(e) => setFeeToman(e.target.value)} required />
          </label>
          <label>
            {t('درصد سهم متخصص از هر پرداخت (۰ تا ۱۰۰٪)', 'Specialist revenue share % (0–100)')}
            <input type="number" min={0} max={100} dir="ltr" value={sharePct} onChange={(e) => setSharePct(e.target.value)} required />
          </label>
          <label>
            {t('فاصله قفل بین دو ارزیابی ماهانه (روز — پیش‌فرض ۳۰)', 'Interval lock between evaluations (days)')}
            <input type="number" min={0} max={90} dir="ltr" value={lockDays} onChange={(e) => setLockDays(e.target.value)} required />
          </label>
        </div>
        <button type="submit" className="solid" disabled={busy}>
          {t('ذخیره تنظیمات تعرفه و سهم متخصص', 'Save Fee & Share Settings')}
        </button>
      </form>

      {stats && data?.domains && (
        <div className="desk-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <strong>{t('میانگین گروهی ۴ حوزه (گزارش تجمیعی)', 'Group Averages Across 4 Domains')}</strong>
            <select
              value={stageFilter}
              onChange={(e) => {
                const v = e.target.value;
                setStageFilter(v);
                void run(() => load(v));
              }}
              style={{ maxWidth: 230 }}
            >
              <option value="">{t('همه دوره‌های تحصیلی', 'All stages')}</option>
              {(data.stages || []).map((st: any) => (
                <option key={st.key} value={st.key}>{en ? st.en : st.fa}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            {data.domains.map((d: any, i: number) => (
              <div key={d.key} style={{ background: '#f7fbfd', border: '1px solid #d5e5ed', borderRadius: 10, padding: 10 }}>
                <div style={{ fontSize: 13, marginBottom: 4 }}>{en ? d.en : d.fa}</div>
                <strong style={{ fontSize: 20, color: d.color }}>{stats.domain_averages?.[i] ?? 0}</strong>
                <small> / 100</small>
              </div>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(data?.stage_groups) && data.stage_groups.some((g: any) => g.student_count > 0) && (
        <div className="desk-item">
          <strong style={{ display: 'block', marginBottom: 6, color: '#0d3a5c' }}>
            {t('ارزیابی گروهی به تفکیک دوره (آخرین کارنامه هر دانش‌آموز)', 'Group Evaluation by Stage (Latest per Student)')}
          </strong>
          <small style={{ color: '#4c6475', display: 'block', marginBottom: 10 }}>
            {t('محورها: ۱. مهارت مطالعه · ۲. انگیزه و برنامه‌ریزی · ۳. آرامش و سلامت روان · ۴. محیط آموزشی و خانواده', 'Axes: 1. Study · 2. Motivation · 3. Calmness · 4. Environment')}
          </small>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
            {data.stage_groups.filter((g: any) => g.student_count > 0).map((g: any) => (
              <div key={g.stage} style={{ background: '#f7fbfd', border: '1px solid #cde0e8', borderRadius: 12, padding: 12, textAlign: 'center' }}>
                <strong style={{ color: '#0d3a5c', display: 'block', marginBottom: 4 }}>
                  {en ? g.en : g.fa} ({g.student_count} {t('نفر', 'students')})
                </strong>
                <MiniRadar scores={g.averages || [0, 0, 0, 0]} />
                <small style={{ color: '#3b5669' }}>
                  {t('میانگین‌ها:', 'Avgs:')} {(g.averages || []).join(' | ')}
                </small>
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="desk-item" open>
        <summary>{t(`متخصصان سامانه رصد (${(data?.specialists || []).length})`, `Specialists (${(data?.specialists || []).length})`)}</summary>
        <div className="pro-table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('کد', 'Code')}</th>
                <th>{t('نام', 'Name')}</th>
                <th>{t('شماره پروانه', 'Licence')}</th>
                <th>{t('دانش‌آموز', 'Students')}</th>
                <th>{t('سهم متخصص (تومان)', 'Share (Toman)')}</th>
                <th>{t('وضعیت', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              {(data?.specialists || []).map((sp: any) => (
                <tr key={sp.id}>
                  <td dir="ltr"><strong>{sp.code}</strong></td>
                  <td>{sp.full_name}</td>
                  <td dir="ltr">{sp.license_number || '—'}</td>
                  <td>{sp.student_count}</td>
                  <td>{Math.round(Number(sp.share_irr || 0) / 10).toLocaleString(loc)}</td>
                  <td>
                    <button
                      type="button"
                      className={sp.is_approved ? 'solid' : 'outline'}
                      disabled={busy}
                      onClick={() =>
                        void run(async () => {
                          await request(`/api/v1/manager/academic-tracking/specialists/${sp.id}/approval`, {
                            method: 'PATCH',
                            body: JSON.stringify({ is_approved: !sp.is_approved }),
                          });
                          await load();
                        })
                      }
                    >
                      {sp.is_approved ? t('تأییدشده ✓', 'Approved ✓') : t('تأیید متخصص', 'Approve')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="desk-item" open>
        <summary>{t(`دانش‌آموزان و تخصیص متخصص (${(data?.students || []).length})`, `Students & Assignment (${(data?.students || []).length})`)}</summary>
        <div className="pro-table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t('کد', 'Code')}</th>
                <th>{t('نام', 'Name')}</th>
                <th>{t('دوره', 'Stage')}</th>
                <th>{t('ارزیابی / پرداخت', 'Evals / Paid')}</th>
                <th>{t('متخصص راهنما', 'Specialist')}</th>
                <th>{t('اقدام', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {(data?.students || []).map((st: any) => (
                <tr key={st.id}>
                  <td dir="ltr"><strong>{st.code}</strong></td>
                  <td>{st.full_name}<br /><small dir="ltr">{st.mobile}</small></td>
                  <td>{stageLabel(st.stage)}</td>
                  <td>{st.eval_count} / {st.paid_count}</td>
                  <td>
                    <select
                      value={st.assigned_specialist_id || ''}
                      disabled={busy}
                      onChange={(e) => {
                        const spId = e.target.value || null;
                        void run(async () => {
                          await request(`/api/v1/manager/academic-tracking/students/${st.id}/assign`, {
                            method: 'PATCH',
                            body: JSON.stringify({ specialist_id: spId }),
                          });
                          setNotice(t('تخصیص متخصص به‌روزرسانی شد.', 'Assignment updated.'));
                          await load();
                        });
                      }}
                    >
                      <option value="">{t('— بدون متخصص —', '— Unassigned —')}</option>
                      {approvedPros.map((sp: any) => (
                        <option key={sp.id} value={sp.id}>{sp.full_name} ({sp.code})</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="outline"
                      disabled={busy}
                      onClick={() => {
                        if (!confirm(t('تحلیل ۳۰ روزه برای این دانش‌آموز به‌صورت دستی فعال شود؟', 'Manually unlock 30-day analysis for this student?'))) return;
                        void run(async () => {
                          await request(`/api/v1/manager/academic-tracking/students/${st.id}/manual-unlock`, { method: 'POST' });
                          setNotice(t('دسترسی تحلیل ۳۰ روزه برای دانش‌آموز فعال شد.', '30-day unlock granted.'));
                          await load();
                        });
                      }}
                    >
                      {t('باز کردن دستی ۳۰ روزه', 'Manual 30d unlock')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="desk-item">
        <summary>{t(`آخرین ارزیابی‌ها و ثبت تحلیل (${(data?.evaluations || []).length})`, `Recent Evaluations & Notes (${(data?.evaluations || []).length})`)}</summary>
        {(data?.evaluations || []).slice(0, 40).map((ev: any) => (
          <article key={ev.id} className="desk-item">
            <strong>
              {ev.student_name} (<bdi>{ev.student_code}</bdi>) · {stageLabel(ev.stage)} ·{' '}
              {new Date(ev.created_at).toLocaleDateString(loc, { timeZone: 'Asia/Tehran' })}
            </strong>
            <p style={{ fontSize: 13 }}>
              {t('نمرات ۴ حوزه:', '4-domain scores:')}{' '}
              {Array.isArray(ev.scores_json) ? ev.scores_json.join(' · ') : ''}
            </p>
            <textarea
              rows={3}
              value={notes[ev.id] ?? ''}
              onChange={(e) => setNotes((prev) => ({ ...prev, [ev.id]: e.target.value }))}
              placeholder={t('تحلیل و برنامه اختصاصی برای دانش‌آموز…', 'Specialist analysis & plan…')}
            />
            <button
              type="button"
              className="solid"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await request(`/api/v1/manager/academic-tracking/evaluations/${ev.id}/note`, {
                    method: 'PATCH',
                    body: JSON.stringify({ note: notes[ev.id] || '' }),
                  });
                  setNotice(t('تحلیل با موفقیت ذخیره شد.', 'Analysis saved.'));
                  await load();
                })
              }
            >
              {t('ذخیره تحلیل', 'Save analysis')}
            </button>
          </article>
        ))}
      </details>
    </section>
  );
}
