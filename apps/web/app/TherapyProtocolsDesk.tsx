'use client';
import Bi from './Bi';
import React, { useState } from 'react';

type Props = {
  en: boolean;
  busy: boolean;
  run: (f: () => Promise<void>) => Promise<void>;
  request: (path: string, opts?: RequestInit) => Promise<any>;
};

export default function TherapyProtocolsDesk({ en, busy, run, request }: Props) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const [protocols, setProtocols] = useState<Record<string, any>>({});
  const [clients, setClients] = useState<{ id: string; label: string }[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [activeKey, setActiveKey] = useState<string>('CBT');
  const [sessionNum, setSessionNum] = useState<number>(1);
  const [clientId, setClientId] = useState<string>('');
  const [clientRef, setClientRef] = useState<string>('');
  const [status, setStatus] = useState<string>('completed');
  const [homeworkStatus, setHomeworkStatus] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [filterProto, setFilterProto] = useState<string>('ALL');
  const [savedMsg, setSavedMsg] = useState<string>('');
  const [loaded, setLoaded] = useState<boolean>(false);
  const [aiBusy, setAiBusy] = useState<boolean>(false);
  const [usedHwIdx, setUsedHwIdx] = useState<number | null>(null);
  const [aiProto, setAiProto] = useState<{
    session_summary: string;
    homework_ideas: string[];
    next_session_checklist: string[];
    clinical_cautions: string;
    ai_powered: boolean;
  } | null>(null);

  async function runProtocolAssist() {
    setAiBusy(true);
    try {
      const d = await request('/api/v1/ai/protocol-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          protocol_key: activeKey,
          session_number: sessionNum,
          status,
          homework_status: homeworkStatus,
          notes,
          lang: en ? 'en' : 'fa',
        }),
      });
      setAiProto(d);
    } finally {
      setAiBusy(false);
    }
  }

  async function loadAll() {
    const [cat, lg] = await Promise.all([
      request('/api/v1/specialist/protocols' + (en ? '?lang=en' : '')),
      request('/api/v1/specialist/protocols/logs'),
    ]);
    if (cat?.protocols) setProtocols(cat.protocols);
    if (Array.isArray(cat?.clients)) setClients(cat.clients);
    if (Array.isArray(lg)) setLogs(lg);
    setLoaded(true);
  }

  async function saveLog(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg('');
    const chosenClient = clients.find((c) => c.id === clientId);
    const refText = (clientRef || chosenClient?.label || '').trim();
    if (!refText) {
      setSavedMsg(t('لطفاً مراجع را انتخاب کنید یا نام/کد مراجع را بنویسید.', 'Please select a client or enter a client reference.'));
      return;
    }
    await run(async () => {
      await request('/api/v1/specialist/protocols/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId || undefined,
          client_ref: refText,
          protocol_key: activeKey,
          session_number: sessionNum,
          status,
          homework_status: homeworkStatus,
          notes,
        }),
      });
      setNotes('');
      setHomeworkStatus('');
      setSavedMsg(t('گزارش اجرای جلسه با موفقیت در پرونده ذخیره شد.', 'Protocol session log saved securely.'));
      const lg = await request('/api/v1/specialist/protocols/logs');
      if (Array.isArray(lg)) setLogs(lg);
    });
  }

  async function deleteLog(id: string) {
    await run(async () => {
      await request('/api/v1/specialist/protocols/logs/' + id, { method: 'DELETE' });
      setLogs((prev) => prev.filter((x) => x.id !== id));
    });
  }

  const protoKeys = Object.keys(protocols);
  const activeProto = protocols[activeKey];
  const activeSession = activeProto?.items?.find((it: any) => Number(it.n) === Number(sessionNum)) || activeProto?.items?.[0];
  const shownLogs = logs.filter((l) => filterProto === 'ALL' || l.protocol_key === filterProto);

  return (
    <details
      className="desk-item"
      onToggle={(e) => {
        if (e.currentTarget.open && !loaded) void run(loadAll);
      }}
    >
      <summary>{t('پروتکل‌های درمانی بالینی (CBT، EMDR، ACT، DBT، PTSD)', 'Clinical Therapy Protocols (CBT, EMDR, ACT, DBT, PTSD)')}</summary>
      <p>
        {t(
          'راهنمای ساختاریافتهٔ جلسه‌به‌جلسه ۵ رویکرد درمانی به همراه ثبت امن گزارش اجرای جلسات در دیتابیس کلینیک.',
          'Structured session-by-session reference for 5 evidence-based approaches with secure session logging.'
        )}
      </p>

      {protoKeys.length > 0 && (
        <>
          <div className="saba-cat-pills" style={{ marginBottom: 12 }}>
            {protoKeys.map((k) => {
              const p = protocols[k];
              const isOn = activeKey === k;
              return (
                <button
                  key={k}
                  type="button"
                  className={'saba-cat-pill' + (isOn ? ' active' : '')}
                  style={isOn ? { background: p.color, borderColor: p.color } : undefined}
                  onClick={() => {
                    setActiveKey(k);
                    setSessionNum(1);
                    setSavedMsg('');
                  }}
                >
                  <Bi name={p.icon} /> {p.id} · {p.sessions} {t('جلسه', 'sessions')}
                </button>
              );
            })}
          </div>

          {activeProto && (
            <div
              style={{
                background: '#f8fbfd',
                border: '1px solid #d5e3ec',
                borderTop: `4px solid ${activeProto.color}`,
                borderRadius: 14,
                padding: 16,
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <strong style={{ fontSize: '1.05rem', color: '#0d3a5c' }}>
                  <Bi name={activeProto.icon} /> {en ? activeProto.en : `${activeProto.name} (${activeProto.en})`}
                </strong>
                <span className="saba-ver-pill">
                  {activeProto.sessions} {t('جلسه', 'sessions')} · {activeProto.dur}
                </span>
              </div>
              <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: '#455a66' }}>{activeProto.ov}</p>
              <small style={{ color: '#5c7280' }}>
                {t('حوزه‌های کاربرد:', 'Indications:')} {activeProto.dis}
              </small>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0' }}>
                {(activeProto.items || []).map((it: any) => (
                  <button
                    key={it.n}
                    type="button"
                    className={Number(sessionNum) === Number(it.n) ? 'solid' : 'outline'}
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => setSessionNum(Number(it.n))}
                  >
                    {t(`جلسه ${it.n}`, `S${it.n}`)}
                  </button>
                ))}
              </div>

              {activeSession && (
                <div style={{ background: '#fff', border: '1px solid #dfe9f0', borderRadius: 12, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                    <h4 style={{ margin: 0, color: activeProto.color }}>
                      {t(`جلسه ${activeSession.n}`, `Session ${activeSession.n}`)}: {activeSession.t}
                    </h4>
                    <span className="saba-tag-chip">{activeSession.ph}</span>
                  </div>

                  {Array.isArray(activeSession.obj) && activeSession.obj.length > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <strong>{t('اهداف جلسه:', 'Objectives:')}</strong>
                      <ul style={{ margin: '4px 0 0', paddingInlineStart: 20 }}>
                        {activeSession.obj.map((o: string, i: number) => (
                          <li key={i}>{o}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeSession.proc && (
                    <div style={{ marginBottom: 10 }}>
                      <strong>{t('گام‌های اجرایی و تکنیک‌ها:', 'Procedure & techniques:')}</strong>
                      <p style={{ whiteSpace: 'pre-line', margin: '4px 0 0', fontSize: '0.88rem', lineHeight: 1.8 }}>
                        {activeSession.proc}
                      </p>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 8 }}>
                    {activeSession.tools && (
                      <div style={{ background: '#f4f8fb', borderRadius: 8, padding: 10, fontSize: '0.85rem' }}>
                        <strong>{t('ابزارها و مقیاس‌ها:', 'Tools & scales:')}</strong>
                        <div>{activeSession.tools}</div>
                      </div>
                    )}
                    {activeSession.hw && (
                      <div style={{ background: '#f2fbf6', borderRadius: 8, padding: 10, fontSize: '0.85rem' }}>
                        <strong>{t('تکلیف خانگی:', 'Homework:')}</strong>
                        <div>{activeSession.hw}</div>
                      </div>
                    )}
                    {activeSession.note && (
                      <div style={{ background: '#fffaf0', borderRadius: 8, padding: 10, fontSize: '0.85rem' }}>
                        <strong>{t('نکته بالینی درمانگر:', 'Clinician note:')}</strong>
                        <div>{activeSession.note}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={saveLog} className="desk-item" style={{ background: '#fff' }}>
            <h4 style={{ margin: '0 0 10px', color: '#0d3a5c' }}>
              {t(`ثبت گزارش اجرای جلسه ${sessionNum} (${activeKey})`, `Record Session ${sessionNum} (${activeKey})`)}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
              {clients.length > 0 && (
                <label>
                  {t('انتخاب از مراجعان من', 'Select my client')}
                  <select
                    value={clientId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setClientId(val);
                      const found = clients.find((c) => c.id === val);
                      if (found) setClientRef(found.label);
                    }}
                  >
                    <option value="">{t('— انتخاب یا ورود دستی —', '— Select or type manually —')}</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                {t('نام یا کد مراجع *', 'Client name / ref *')}
                <input
                  value={clientRef}
                  onChange={(e) => setClientRef(e.target.value)}
                  placeholder={t('نام یا شناسه مراجع', 'Client name or ID')}
                  required
                />
              </label>
              <label>
                {t('وضعیت جلسه', 'Session status')}
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="completed">{t('برگزار و تکمیل شد', 'Completed')}</option>
                  <option value="planned">{t('برنامه‌ریزی برای جلسه بعد', 'Planned')}</option>
                  <option value="skipped">{t('مرور / عبور شد', 'Skipped')}</option>
                </select>
              </label>
              <label>
                {t('وضعیت تکلیف خانگی', 'Homework feedback')}
                <input
                  value={homeworkStatus}
                  onChange={(e) => setHomeworkStatus(e.target.value)}
                  placeholder={t('مثال: انجام کامل برگه افکار', 'e.g. Thought record completed')}
                />
              </label>
            </div>
            <label style={{ display: 'block', marginTop: 10 }}>
              {t('یادداشت بالینی اجرای پروتکل', 'Session clinical notes')}
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('مشاهدات جلسه، پاسخ مراجع به تکنیک و برنامه جلسه آینده…', 'Observations, client response, and next steps…')}
              />
            </label>
            {savedMsg && <p style={{ color: '#1f7a4c', fontWeight: 600, marginTop: 8 }}>{savedMsg}</p>}
            <button type="submit" className="solid" disabled={busy} style={{ marginTop: 8 }}>
              {t('ذخیره گزارش جلسه در پرونده', 'Save protocol log')}
            </button>
          </form>

          <div className="ai-proto-box">
            <div className="ai-proto-head">
              <div className="ai-proto-title">
                <span className="ai-insight-icon is-sm" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                    <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
                  </svg>
                </span>
                <div>
                  <strong>{t('دستیار هوشمند پروتکل درمانی', 'Smart Clinical Protocol Assistant')}</strong>
                  <p>
                    {t(
                      'تولید خلاصه ساختاری جلسه، پیشنهاد تکلیف خانگی و چک‌لیست جلسه بعد (بدون ارسال نام یا کد مراجع)',
                      'Generates session summary, homework ideas, and next-session checklist (strictly de-identified)',
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="ai-cta-btn is-sm"
                disabled={aiBusy || busy}
                onClick={() => {
                  setUsedHwIdx(null);
                  void runProtocolAssist();
                }}
              >
                {aiBusy ? t('در حال آماده‌سازی…', 'Generating…') : t('دریافت پیشنهاد هوشمند جلسه', 'Generate Assistant')}
              </button>
            </div>
            {aiProto && (
              <div className="ai-proto-body">
                <div className="ai-proto-summary">
                  <strong>{t('خلاصه ساختاری جلسه:', 'Structured summary:')}</strong> {aiProto.session_summary}
                </div>
                <div className="ai-proto-cols">
                  <div className="ai-proto-col">
                    <h5>{t('پیشنهاد تکلیف خانگی', 'Homework ideas')}</h5>
                    <ul>
                      {aiProto.homework_ideas.map((h, i) => (
                        <li key={i}>
                          <span>{h}</span>
                          <button
                            type="button"
                            className={'ai-use-pill' + (usedHwIdx === i ? ' is-used' : '')}
                            onClick={() => {
                              setHomeworkStatus(h);
                              setUsedHwIdx(i);
                            }}
                          >
                            {usedHwIdx === i ? t('درج شد ✓', 'Applied ✓') : t('درج در تکلیف', 'Use')}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="ai-proto-col">
                    <h5>{t('چک‌لیست جلسه بعد', 'Next-session checklist')}</h5>
                    <ol>
                      {aiProto.next_session_checklist.map((c, i) => <li key={i}>{c}</li>)}
                    </ol>
                  </div>
                </div>
                {aiProto.clinical_cautions && (
                  <div className="ai-proto-caution">
                    <strong>{t('نکته بالینی و ایمنی:', 'Clinical safety note:')}</strong> {aiProto.clinical_cautions}
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <strong>{t(`سوابق ثبت‌شده پروتکل‌های من (${shownLogs.length})`, `My recorded protocol logs (${shownLogs.length})`)}</strong>
              <select value={filterProto} onChange={(e) => setFilterProto(e.target.value)}>
                <option value="ALL">{t('همه رویکردها', 'All approaches')}</option>
                {protoKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            {shownLogs.length === 0 ? (
              <p>{t('هنوز گزارشی ثبت نشده است.', 'No protocol session logs recorded yet.')}</p>
            ) : (
              shownLogs.map((l) => (
                <article key={l.id} className="desk-item" style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <strong>
                      {l.protocol_key} · {t(`جلسه ${l.session_number}`, `Session ${l.session_number}`)} — {l.client_ref}
                    </strong>
                    <small>
                      {new Date(l.created_at).toLocaleDateString(en ? 'en-GB' : 'fa-IR-u-ca-persian-nu-arabext')} · {l.status}
                    </small>
                  </div>
                  {l.homework_status && (
                    <div style={{ fontSize: '0.85rem', marginTop: 4 }}>
                      <strong>{t('تکلیف:', 'Homework:')}</strong> {l.homework_status}
                    </div>
                  )}
                  {l.notes && <p style={{ margin: '4px 0 6px', fontSize: '0.86rem' }}>{l.notes}</p>}
                  <button type="button" className="outline" disabled={busy} onClick={() => void deleteLog(l.id)} style={{ fontSize: 12, padding: '3px 10px' }}>
                    {t('حذف رکورد', 'Delete')}
                  </button>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </details>
  );
}
