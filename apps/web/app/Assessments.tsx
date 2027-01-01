'use client';
import Bi from './Bi';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import AssessmentReport from './AssessmentReport';
import SiteHeader from './SiteHeader';
import Foot from './Foot';

type Test = {
  id: string;
  slug: string;
  title_fa: string;
  title_en: string;
  description_fa: string;
  description_en: string;
  version_label?: string;
  instructions_fa?: string;
  instructions_en?: string;
  is_paid: boolean;
  price_irr: number;
  category?: string;
  age_label_fa?: string;
  age_label_en?: string;
  duration_min?: number;
  icon?: string;
  accent?: string;
  scoring_mode?: string;
  schema_json?: any;
};

function toLatinDigits(v: string) {
  return v.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

function flatten(raw: any) {
  if (!raw) return null;
  const forms = Array.isArray(raw.forms)
    ? raw.forms.map((x: any) => (typeof x === 'string' ? { key: x, label: x, label_en: x } : { key: x.key, label: x.label || x.key, label_en: x.label_en || x.label || x.key }))
    : [];
  const ages = Array.isArray(raw.ageGroups)
    ? raw.ageGroups.map((x: any) => (typeof x === 'string' ? { key: String(x), label: String(x), label_en: String(x) } : { key: String(x.key), label: x.label || String(x.key), label_en: x.label_en || x.label || String(x.key) }))
    : [];
  const questions: any[] = [];
  if (Array.isArray(raw.questions)) {
    questions.push(...raw.questions);
  } else {
    for (const [fKey, groups] of Object.entries(raw.questions || {}) as any) {
      for (const [aKey, items] of Object.entries(groups) as any) {
        (items || []).forEach((q: any, i: number) => {
          questions.push({ id: `${fKey}-${aKey}-${i + 1}`, form: fKey, ageGroup: String(aKey), subscale: q.s, text_fa: q.t, text_en: q.t_en || q.text_en, options: raw.likert });
        });
      }
    }
  }
  return {
    ...raw,
    forms,
    ageGroups: ages,
    questions,
    subscales: (raw.subscales || []).map((s: any) => ({ ...s, max: s.max || s.maxScore || 24 })),
  };
}

const COG_SYMBOLS: { key: string; color: string; label_fa: string; label_en: string }[] = [
  { key: 'star', color: '#d97706', label_fa: 'ستاره', label_en: 'Star' },
  { key: 'circle', color: '#2563eb', label_fa: 'دایره', label_en: 'Circle' },
  { key: 'triangle', color: '#16a34a', label_fa: 'مثلث', label_en: 'Triangle' },
  { key: 'square', color: '#dc2626', label_fa: 'مربع', label_en: 'Square' },
  { key: 'diamond', color: '#7c3aed', label_fa: 'لوزی', label_en: 'Diamond' },
  { key: 'heart', color: '#e11d48', label_fa: 'قلب', label_en: 'Heart' },
  { key: 'sun', color: '#ea580c', label_fa: 'خورشید', label_en: 'Sun' },
  { key: 'moon', color: '#0f766e', label_fa: 'ماه', label_en: 'Moon' },
];

function CogSymbol({ name, size = 28 }: { name: string; size?: number }) {
  const clean = String(name || 'star').replace(/^bi-/, '').replace(/-fill$/, '');
  const meta = COG_SYMBOLS.find((s) => s.key === clean) || COG_SYMBOLS[0];
  const c = meta.color;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} aria-hidden="true">
      {meta.key === 'star' && <polygon points="20,4 24.8,14.2 36,15.6 27.6,23.2 29.8,34.4 20,28.8 10.2,34.4 12.4,23.2 4,15.6 15.2,14.2" fill={c} />}
      {meta.key === 'circle' && <circle cx="20" cy="20" r="14" fill={c} />}
      {meta.key === 'triangle' && <polygon points="20,5 35,33 5,33" fill={c} />}
      {meta.key === 'square' && <rect x="7" y="7" width="26" height="26" rx="3" fill={c} />}
      {meta.key === 'diamond' && <polygon points="20,4 36,20 20,36 4,20" fill={c} />}
      {meta.key === 'heart' && <path d="M20 34s-12-7.6-12-16.5C8 12.2 12 8.5 16.2 8.5c2.4 0 3.8 1.3 3.8 2.8 0-1.5 1.4-2.8 3.8-2.8C28 8.5 32 12.2 32 17.5 32 26.4 20 34 20 34Z" fill={c} />}
      {meta.key === 'sun' && (
        <g fill={c} stroke={c} strokeWidth="2.4" strokeLinecap="round">
          <circle cx="20" cy="20" r="8" stroke="none" />
          <line x1="20" y1="4" x2="20" y2="8.5" /><line x1="20" y1="31.5" x2="20" y2="36" />
          <line x1="4" y1="20" x2="8.5" y2="20" /><line x1="31.5" y1="20" x2="36" y2="20" />
          <line x1="8.7" y1="8.7" x2="11.9" y2="11.9" /><line x1="28.1" y1="28.1" x2="31.3" y2="31.3" />
          <line x1="31.3" y1="8.7" x2="28.1" y2="11.9" /><line x1="11.9" y1="28.1" x2="8.7" y2="31.3" />
        </g>
      )}
      {meta.key === 'moon' && <path d="M26.5 29.5A12.5 12.5 0 0 1 15 9a13 13 0 1 0 16.5 19.5 12.4 12.4 0 0 1-5 1Z" fill={c} />}
    </svg>
  );
}


function DigitSpanGame({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const isBackward = String(q.id || '').includes('backward');
  const maxVal = Number(q.maxVal ?? (isBackward ? 4 : 5));
  const rawSeqs: string[] = Array.isArray(q.sequences) && q.sequences.length
    ? q.sequences
    : isBackward
      ? ['۲-۵', '۹-۴-۱', '۷-۲-۸-۳', '۵-۱-۹-۴-۶']
      : ['۵-۸', '۶-۲-۹', '۴-۷-۱-۸', '۹-۳-۵-۲-۷', '۲-۸-۴-۹-۶-۱'];

  const sequences = rawSeqs.map((s) =>
    toLatinDigits(String(s))
      .split(/[^0-9]+/)
      .filter(Boolean),
  );

  const toFa = (s: string) =>
    en ? s : s.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

  const [stageIdx, setStageIdx] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'done'>('idle');
  const [activePos, setActivePos] = useState(-1);
  const [visibleDigit, setVisibleDigit] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [bestPassed, setBestPassed] = useState<number>(value ?? 0);
  const [peekExaminer, setPeekExaminer] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clearTimers() {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  function playStage(idx: number) {
    clearTimers();
    const digits = sequences[idx] || [];
    setStageIdx(idx);
    setTyped('');
    setFeedback(null);
    setPhase('showing');
    setActivePos(-1);
    setVisibleDigit(null);

    const stepMs = 1150;
    const showMs = 880;
    digits.forEach((d, i) => {
      const tShow = setTimeout(() => {
        setActivePos(i);
        setVisibleDigit(d);
      }, 300 + i * stepMs);
      const tHide = setTimeout(() => {
        setVisibleDigit(null);
      }, 300 + i * stepMs + showMs);
      timersRef.current.push(tShow, tHide);
    });

    const tEnd = setTimeout(() => {
      setActivePos(-1);
      setVisibleDigit(null);
      setPhase('input');
    }, 300 + digits.length * stepMs + 150);
    timersRef.current.push(tEnd);
  }

  function handleResult(passed: boolean) {
    const seq = sequences[stageIdx] || [];
    const expected = isBackward ? [...seq].reverse().join('') : seq.join('');
    if (passed) {
      const nextScore = Math.min(maxVal, Math.max(bestPassed, stageIdx + 1));
      setBestPassed(nextScore);
      onChange(nextScore);
      if (stageIdx + 1 < sequences.length) {
        setFeedback({
          ok: true,
          msg: en
            ? `Correct! Moving to level ${stageIdx + 2} (${sequences[stageIdx + 1].length} digits).`
            : `آفرین! پاسخ درست بود. آماده مرحله ${toFa(String(stageIdx + 2))} (${toFa(String(sequences[stageIdx + 1].length))} رقم).`,
        });
        setStageIdx(stageIdx + 1);
        setTyped('');
        setPhase('idle');
      } else {
        setFeedback({
          ok: true,
          msg: en
            ? `All levels completed! Score recorded: ${nextScore}/${maxVal}.`
            : `همه مراحل با موفقیت انجام شد! نمره ثبت‌شده: ${toFa(String(nextScore))} از ${toFa(String(maxVal))}.`,
        });
        setPhase('done');
      }
    } else {
      const finalScore = Math.min(maxVal, bestPassed);
      onChange(finalScore);
      setFeedback({
        ok: false,
        msg: en
          ? `Incorrect (expected: ${expected}). Recorded highest level: ${finalScore}/${maxVal}.`
          : `پاسخ نادرست بود (ترتیب صحیح: ${toFa(expected.split('').join(' - '))}). بالاترین مرحله صحیح ثبت شد: ${toFa(String(finalScore))} از ${toFa(String(maxVal))}.`,
      });
      setPhase('done');
    }
  }

  function checkTypedAnswer() {
    const seq = sequences[stageIdx] || [];
    const expected = isBackward ? [...seq].reverse().join('') : seq.join('');
    const cleaned = toLatinDigits(typed).replace(/[^0-9]/g, '');
    if (!cleaned) return;
    handleResult(cleaned === expected);
  }

  function resetAll() {
    clearTimers();
    setStageIdx(0);
    setBestPassed(0);
    setTyped('');
    setFeedback(null);
    setPhase('idle');
    setVisibleDigit(null);
    setActivePos(-1);
    onChange(0);
  }

  const currentSeq = sequences[stageIdx] || [];

  return (
    <div className="saba-span-box">
      <div className="saba-span-header">
        <strong style={{ color: '#0d3a5c' }}>
          {en
            ? `${isBackward ? 'Backward' : 'Forward'} Digit Span — Level ${stageIdx + 1}/${sequences.length} (${currentSeq.length} digits)`
            : `${isBackward ? 'فراخوانی معکوس ارقام' : 'فراخوانی مستقیم ارقام'} — مرحله ${toFa(String(stageIdx + 1))} از ${toFa(String(sequences.length))} (${toFa(String(currentSeq.length))} رقم)`}
        </strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {value !== undefined && (
            <span style={{ background: '#e3f5ea', color: '#1f6f4a', padding: '3px 10px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
              {en ? `Recorded: ${value}/${maxVal}` : `نمره ثبت‌شده: ${toFa(String(value))} از ${toFa(String(maxVal))}`}
            </span>
          )}
          <button type="button" className="outline" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setPeekExaminer((p) => !p)}>
            {peekExaminer
              ? (en ? 'Hide sequence' : 'مخفی کردن رشته')
              : (en ? 'Examiner peek' : 'نمایش رشته برای آزمونگر')}
          </button>
        </div>
      </div>

      {peekExaminer && (
        <div className="saba-span-peek">
          <span>{en ? 'Current sequence:' : 'رشته این مرحله:'} </span>
          <strong dir="ltr" style={{ letterSpacing: 2 }}>{toFa(currentSeq.join(' - '))}</strong>
          {isBackward && (
            <span style={{ marginInlineStart: 12, color: '#0d3a5c' }}>
              ({en ? 'Reverse answer:' : 'پاسخ معکوس صحیح:'} <strong dir="ltr">{toFa([...currentSeq].reverse().join(' - '))}</strong>)
            </span>
          )}
        </div>
      )}

      <div className="saba-span-stage" aria-live="polite">
        {phase === 'showing' ? (
          <>
            <div className="saba-span-dots">
              {currentSeq.map((_, i) => (
                <span key={i} className={'saba-span-dot' + (i === activePos ? ' active' : i < activePos ? ' done' : '')} />
              ))}
            </div>
            <div className="saba-span-digit-wrap">
              {visibleDigit !== null ? (
                <span key={`${stageIdx}-${activePos}`} className="saba-span-digit">
                  {toFa(visibleDigit)}
                </span>
              ) : (
                <span className="saba-span-gap">•</span>
              )}
            </div>
            <small style={{ color: '#4d6575' }}>
              {en ? 'Watch the digits carefully…' : 'با دقت به ارقامی که یکی‌یکی نمایش داده می‌شوند نگاه کنید…'}
            </small>
          </>
        ) : phase === 'input' ? (
          <div style={{ width: '100%', maxWidth: 380, margin: '0 auto', textAlign: 'center' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 600, color: '#0d3a5c', fontSize: 14 }}>
              {isBackward
                ? (en ? 'Enter the digits in REVERSE order:' : 'ارقام دیده‌شده را به ترتیب «معکوس» (از آخر به اول) وارد کنید:')
                : (en ? 'Enter the digits in the EXACT order shown:' : 'ارقام دیده‌شده را به همان ترتیب نمایش وارد کنید:')}
            </p>
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  checkTypedAnswer();
                }
              }}
              placeholder={en ? 'e.g. 58' : 'مثلاً 58'}
              style={{ textAlign: 'center', fontSize: 22, letterSpacing: 6, fontWeight: 700, padding: '8px 12px', width: '100%', maxWidth: 240, margin: '0 auto 10px', display: 'block' }}
            />
            <div className="saba-span-keypad" dir="ltr">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                <button
                  key={d}
                  type="button"
                  className="saba-span-key"
                  onClick={() => setTyped((prev) => prev + d)}
                >
                  {toFa(d)}
                </button>
              ))}
              <button type="button" className="saba-span-key clear" onClick={() => setTyped((prev) => prev.slice(0, -1))}>
                ⌫
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <button type="button" className="solid" onClick={checkTypedAnswer} disabled={!typed.trim()}>
                {en ? 'Check answer' : 'بررسی پاسخ'}
              </button>
              <button type="button" className="outline" onClick={() => playStage(stageIdx)}>
                {en ? 'Replay digits' : 'پخش مجدد'}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8, paddingTop: 8, borderTop: '1px dashed #cddce6' }}>
              <small style={{ width: '100%', color: '#5b7282' }}>
                {en ? 'Or examiner direct scoring:' : 'یا ثبت مستقیم توسط آزمونگر (در پاسخ شفاهی):'}
              </small>
              <button type="button" className="outline" style={{ borderColor: '#16a34a', color: '#15803d' }} onClick={() => handleResult(true)}>
                {en ? 'Correct (Next level)' : 'پاسخ شفاهی صحیح بود'}
              </button>
              <button type="button" className="outline" style={{ borderColor: '#dc2626', color: '#b91c1c' }} onClick={() => handleResult(false)}>
                {en ? 'Incorrect (Stop)' : 'پاسخ شفاهی نادرست بود'}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: '0 0 10px', color: '#334e60', fontSize: 14 }}>
              {phase === 'done'
                ? (en ? 'Task finished. You can restart or adjust the score below.' : 'این بخش به پایان رسید. می‌توانید مجدداً اجرا کنید یا نمره را پایین تنظیم کنید.')
                : (en
                    ? `Press Start to display ${currentSeq.length} digits one by one.`
                    : `دکمه شروع را بزنید تا ${toFa(String(currentSeq.length))} رقم یکی‌یکی روی صفحه نمایش داده شوند.`)}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              {phase !== 'done' && (
                <button type="button" className="solid" onClick={() => playStage(stageIdx)}>
                  {stageIdx === 0
                    ? (en ? 'Start digit animation' : 'شروع نمایش ارقام')
                    : (en ? `Play level ${stageIdx + 1}` : `پخش مرحله ${toFa(String(stageIdx + 1))}`)}
                </button>
              )}
              {(phase === 'done' || stageIdx > 0) && (
                <button type="button" className="outline" onClick={resetAll}>
                  {en ? 'Restart from level 1' : 'شروع مجدد از مرحله ۱'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {feedback && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: feedback.ok ? '#dcfce7' : '#fee2e2',
            color: feedback.ok ? '#166534' : '#991b1b',
          }}
        >
          {feedback.msg}
        </div>
      )}

      <div className="saba-span-manual">
        <span style={{ fontSize: 13, color: '#4d6575' }}>
          {en ? `Direct score selection (0–${maxVal}):` : `انتخاب مستقیم نمره (۰ تا ${toFa(String(maxVal))}):`}
        </span>
        <div className="saba-span-score-row">
          {Array.from({ length: maxVal + 1 }, (_, n) => (
            <button
              key={n}
              type="button"
              className={'saba-span-score-btn' + (Number(value) === n ? ' active' : '')}
              onClick={() => {
                setBestPassed(n);
                onChange(n);
              }}
            >
              {toFa(String(n))}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function MatrixShape({ shape, color, scale, px = 54 }: { shape: string; color: string; scale: number; px?: number }) {
  const size = scale === 1 ? 26 : scale === 2 ? 46 : 68;
  const half = 50 - size / 2;
  return (
    <svg width={px} height={px} viewBox="0 0 100 100" style={{ display: 'block', margin: '0 auto', flexShrink: 0 }} aria-hidden="true">
      {shape === 'circle' && <circle cx="50" cy="50" r={size / 2} fill={color} />}
      {shape === 'square' && <rect x={half} y={half} width={size} height={size} rx="4" fill={color} />}
      {shape === 'triangle' && (
        <polygon points={`50,${50 - size * 0.55} ${50 - size * 0.58},${50 + size * 0.48} ${50 + size * 0.58},${50 + size * 0.48}`} fill={color} />
      )}
      {shape === 'diamond' && (
        <polygon points={`50,${50 - size * 0.56} ${50 + size * 0.56},50 50,${50 + size * 0.56} ${50 - size * 0.56},50`} fill={color} />
      )}
    </svg>
  );
}

function MatrixPatternQuestion({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const patterns: Record<string, number[]> = {
    'matrix-1': [3, 2, 0],
    'matrix-2': [1, 0, 3],
    'matrix-3': [1, 2, 0],
    'matrix-4': [1, 2, 3, 0],
    'matrix-5': [3, 0, 1],
    'matrix-6': [1, 2, 3, 1, 2, 0],
  };
  const fallback = Number(q.correctValue) === 1 ? [3, 2, 0] : Number(q.correctValue) === 2 ? [1, 0, 3] : [1, 2, 0];
  const seq = patterns[q.id] || fallback;
  const shape = q.shape || 'circle';
  const color = q.color || '#1B5E8A';

  return (
    <div style={{ marginTop: 10 }}>
      <div className="saba-matrix-pattern" aria-label={t('الگوی دیداری', 'Visual pattern')}>
        {seq.map((sz, i) => (
          <React.Fragment key={i}>
            <div className={'saba-matrix-slot' + (sz === 0 ? ' missing' : '')}>
              {sz === 0 ? (
                value ? (
                  <MatrixShape shape={shape} color={color} scale={Number(value)} px={50} />
                ) : (
                  <span style={{ fontSize: 24, fontWeight: 800, color: '#0d3a5c' }}>؟</span>
                )
              ) : (
                <MatrixShape shape={shape} color={color} scale={sz} px={50} />
              )}
            </div>
            {i < seq.length - 1 && (
              <span className="saba-matrix-arrow" aria-hidden="true">{en ? '→' : '←'}</span>
            )}
          </React.Fragment>
        ))}
      </div>
      <div className="saba-matrix-row">
        {[1, 2, 3].map((sz) => {
          const selected = Number(value) === sz;
          return (
            <button
              type="button"
              key={sz}
              className={'saba-matrix-choice' + (selected ? ' active' : '')}
              onClick={() => onChange(sz)}
            >
              <MatrixShape shape={shape} color={color} scale={sz} px={52} />
              <span>{sz === 1 ? t('کوچک', 'Small') : sz === 2 ? t('متوسط', 'Medium') : t('بزرگ', 'Large')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RavenCellSvg({ cell }: { cell: [number, number, number] | null }) {
  if (!cell) {
    return (
      <svg viewBox="0 0 64 64" style={{ display: 'block', width: '100%', height: '100%' }}>
        <text x="32" y="44" fontSize="34" fontWeight="800" textAnchor="middle" fill="#0f6b6b">؟</text>
      </svg>
    );
  }
  const [s, n, f] = cell;
  const fl = ['#ffffff', '#9aa6c0', '#222233'][f] || '#ffffff';
  const xs = n === 0 ? [32] : n === 1 ? [20, 44] : [14, 32, 50];
  const r = n === 0 ? 14 : 9;
  return (
    <svg viewBox="0 0 64 64" style={{ display: 'block', width: '100%', height: '100%' }}>
      {xs.map((x, idx) =>
        s === 0 ? (
          <circle key={idx} cx={x} cy={32} r={r} fill={fl} stroke="#222233" strokeWidth="2" />
        ) : s === 1 ? (
          <rect key={idx} x={x - r} y={32 - r} width={2 * r} height={2 * r} fill={fl} stroke="#222233" strokeWidth="2" />
        ) : (
          <polygon
            key={idx}
            points={`${x},${32 - r} ${x + r},${32 + r} ${x - r},${32 + r}`}
            fill={fl}
            stroke="#222233"
            strokeWidth="2"
          />
        ),
      )}
    </svg>
  );
}

function RavenMatrixQuestion({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const t = (fa: string, eng: string) => (en ? eng : fa);
  const cells: Array<[number, number, number] | null> = Array.isArray(q.cells) ? q.cells : [];
  const opts: any[] = Array.isArray(q.options) ? q.options : [];
  return (
    <div style={{ marginTop: 10 }}>
      <div
        aria-label={t('ماتریس ۳ در ۳ استدلال تصویری', '3x3 visual reasoning matrix')}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 66px)',
          gap: 4,
          direction: 'ltr',
          margin: '8px auto 14px',
          width: 'max-content',
          padding: 8,
          background: '#f5f9fa',
          borderRadius: 12,
          border: '1px solid #cfe0e5',
        }}
      >
        {cells.map((cell, idx) => (
          <div
            key={idx}
            style={{
              width: 66,
              height: 66,
              border: cell ? '1px solid #8899aa' : '2px dashed #0f6b6b',
              borderRadius: 6,
              background: cell ? '#ffffff' : '#e8f3f3',
              overflow: 'hidden',
            }}
          >
            <RavenCellSvg cell={cell} />
          </div>
        ))}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(74px, 1fr))',
          gap: 8,
          direction: 'ltr',
          maxWidth: 500,
          margin: '0 auto',
        }}
      >
        {opts.map((o: any, idx: number) => {
          const val = Number(o.value);
          const selected = value !== undefined && Number(value) === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => onChange(val)}
              aria-pressed={selected}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: 6,
                borderRadius: 10,
                border: selected ? '2.5px solid #0f6b6b' : '1.5px solid #c5d4dc',
                background: selected ? '#e6f4f4' : '#ffffff',
                cursor: 'pointer',
                boxShadow: selected ? '0 0 0 3px rgba(15,107,107,0.16)' : 'none',
              }}
            >
              <div style={{ width: 56, height: 56 }}>
                <RavenCellSvg cell={o.cell || null} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: selected ? '#0f6b6b' : '#355060' }}>
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SpeedSymbolGame({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const pool = COG_SYMBOLS.map((s) => s.key);
  const duration = Number(q.durationSec || 60);
  const maxVal = Number(q.maxVal || 24);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(value !== undefined);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [targetSym, setTargetSym] = useState<string>(pool[0]);
  const [grid, setGrid] = useState<string[]>([]);
  const [tapped, setTapped] = useState<Record<number, 'hit' | 'miss'>>({});
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const scoreRef = useRef(0);

  function buildBoard(prevTarget?: string) {
    const candidates = pool.filter((s) => s !== prevTarget);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    const others = pool.filter((s) => s !== chosen);
    const targetCount = 6;
    const cells: string[] = [];
    for (let i = 0; i < targetCount; i++) cells.push(chosen);
    for (let i = targetCount; i < 24; i++) {
      cells.push(others[Math.floor(Math.random() * others.length)]);
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    setTargetSym(chosen);
    setGrid(cells);
    setTapped({});
  }

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          setFinished(true);
          onChange(Math.max(0, Math.min(maxVal, scoreRef.current)));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, maxVal, onChange]);

  function startRound() {
    setCorrect(0);
    setWrong(0);
    scoreRef.current = 0;
    onChange(0);
    buildBoard();
    setTimeLeft(duration);
    setFinished(false);
    setRunning(true);
  }

  function tapCell(idx: number) {
    if (!running || tapped[idx]) return;
    const hit = grid[idx] === targetSym;
    const nextCorrect = correct + (hit ? 1 : 0);
    const nextWrong = wrong + (!hit ? 1 : 0);
    const net = Math.max(0, Math.min(maxVal, nextCorrect - nextWrong));
    const nextTapped: Record<number, 'hit' | 'miss'> = { ...tapped, [idx]: hit ? 'hit' : 'miss' };
    setCorrect(nextCorrect);
    setWrong(nextWrong);
    scoreRef.current = net;
    setTapped(nextTapped);
    onChange(net);

    const remainingTargets = grid.some((s, i) => s === targetSym && !nextTapped[i]);
    if (!remainingTargets) {
      setTimeout(() => buildBoard(targetSym), 220);
    }
  }

  return (
    <div style={{ background: '#f4f9f8', border: '1px solid #cce0de', borderRadius: 12, padding: 14, marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <strong style={{ color: '#0d3a5c' }}>
          {en ? `Time left: ${timeLeft}s` : `زمان باقی‌مانده: ${timeLeft} ثانیه`}
        </strong>
        <span>
          {en ? `Correct: ${correct} | Errors: ${wrong}` : `درست: ${correct} | خطا: ${wrong}`}
        </span>
        {value !== undefined && (
          <span style={{ background: '#e3f5ea', color: '#1f6f4a', padding: '3px 10px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
            {en ? `Recorded score: ${value}/${maxVal}` : `نمره ثبت‌شده: ${value} از ${maxVal}`}
          </span>
        )}
      </div>
      {!running ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="solid" onClick={startRound}>
            {finished
              ? (en ? 'Play again (60s)' : 'اجرای مجدد بازی ۶۰ ثانیه‌ای')
              : (en ? 'Start 60s speed task' : 'شروع بازی ۶۰ ثانیه‌ای')}
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            {en ? `Or enter raw score (0–${maxVal}):` : `یا ثبت مستقیم نمره خام (۰ تا ${maxVal}):`}
            <input
              type="number"
              min={0}
              max={maxVal}
              value={value ?? ''}
              onChange={(e) => onChange(Math.max(0, Math.min(maxVal, Number(e.target.value) || 0)))}
              style={{ width: 76, padding: '4px 8px' }}
            />
          </label>
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', marginBottom: 12, fontSize: 15, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
            <span>{en ? 'Tap all matching symbols:' : 'همه نمادهای هم‌شکل با هدف را لمس کنید:'}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#fff', padding: '6px 14px', borderRadius: 10, border: '2px solid #0d3a5c', boxShadow: '0 2px 6px rgba(13,58,92,0.12)' }}>
              <CogSymbol name={targetSym} size={32} />
            </span>
          </div>
          <div className="saba-speed-grid">
            {grid.map((sym, idx) => {
              const st = tapped[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(st)}
                  onClick={() => tapCell(idx)}
                  className={'saba-speed-cell' + (st === 'hit' ? ' hit' : st === 'miss' ? ' miss' : '')}
                >
                  <CogSymbol name={sym} size={28} />
                </button>
              );
            })}
          </div>
          <div style={{ marginTop: 10, textAlign: 'end' }}>
            <button
              type="button"
              className="outline"
              onClick={() => {
                setRunning(false);
                setFinished(true);
                onChange(Math.max(0, Math.min(maxVal, scoreRef.current)));
              }}
            >
              {en ? 'Finish early' : 'پایان و ثبت نمره'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CancellationTaskGame({
  q,
  value,
  onChange,
  en,
}: {
  q: any;
  value: number | undefined;
  onChange: (v: number) => void;
  en: boolean;
}) {
  const maxVal = Number(q.maxVal || 20);
  const [open, setOpen] = useState(false);
  const [targetSym, setTargetSym] = useState('star');
  const [cells, setCells] = useState<string[]>([]);
  const [tapped, setTapped] = useState<Record<number, 'hit' | 'miss'>>({});
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);

  function startTask() {
    const pool = COG_SYMBOLS.map((s) => s.key);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter((s) => s !== chosen);
    const arr: string[] = [];
    for (let i = 0; i < maxVal; i++) arr.push(chosen);
    for (let i = maxVal; i < 60; i++) arr.push(others[Math.floor(Math.random() * others.length)]);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setTargetSym(chosen);
    setCells(arr);
    setTapped({});
    setHits(0);
    setMisses(0);
    setOpen(true);
    onChange(0);
  }

  function tap(idx: number) {
    if (tapped[idx]) return;
    const isHit = cells[idx] === targetSym;
    const nextHits = hits + (isHit ? 1 : 0);
    const nextMisses = misses + (!isHit ? 1 : 0);
    setTapped((prev) => ({ ...prev, [idx]: isHit ? 'hit' : 'miss' }));
    setHits(nextHits);
    setMisses(nextMisses);
    onChange(Math.min(maxVal, nextHits));
  }

  return (
    <div style={{ background: '#f6f9fc', border: '1px solid #d4e3ee', borderRadius: 12, padding: 12, marginTop: 8 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="outline" onClick={startTask}>
            {open
              ? (en ? 'Reset cancellation grid' : 'شروع مجدد جدول حذف علامت')
              : (en ? 'Open interactive cancellation task' : 'اجرای تعاملی آزمون حذف علامت')}
          </button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            {en ? `Score (0–${maxVal}):` : `تعداد درست (۰ تا ${maxVal}):`}
            <input
              type="number"
              min={0}
              max={maxVal}
              value={value ?? ''}
              onChange={(e) => {
                const v = e.target.value === '' ? undefined : Math.max(0, Math.min(maxVal, Number(e.target.value)));
                if (v !== undefined) onChange(v);
              }}
              style={{ width: 76, padding: '4px 8px' }}
            />
          </label>
        </div>
        {open && (
          <span style={{ fontSize: 13, fontWeight: 600, color: '#0d3a5c' }}>
            {en ? `Found: ${hits}/${maxVal} | Errors: ${misses}` : `یافت‌شده: ${hits} از ${maxVal} | خطا: ${misses}`}
          </span>
        )}
      </div>

      {open && (
        <div style={{ marginTop: 12 }}>
          <div style={{ textAlign: 'center', marginBottom: 10, fontSize: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
            <span>{en ? `Find all ${maxVal} targets:` : `همه ${maxVal} نماد هدف زیر را پیدا و لمس کنید:`}</span>
            <span style={{ display: 'inline-flex', background: '#fff', padding: '4px 10px', borderRadius: 8, border: '2px solid #0d3a5c' }}>
              <CogSymbol name={targetSym} size={26} />
            </span>
          </div>
          <div className="saba-cancel-grid">
            {cells.map((sym, idx) => {
              const st = tapped[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(st)}
                  onClick={() => tap(idx)}
                  className={'saba-speed-cell' + (st === 'hit' ? ' hit' : st === 'miss' ? ' miss' : '')}
                >
                  <CogSymbol name={sym} size={22} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Assessments({ en = false }: { en?: boolean }) {
  const [tests, setTests] = useState<Test[]>([]);
  const [item, setItem] = useState<Test | null>(null);
  const [code, setCode] = useState('');
  const [group, setGroup] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [form, setForm] = useState('');
  const [age, setAge] = useState('');
  const [pageIdx, setPageIdx] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [filter, setFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentBasis, setConsentBasis] = useState('self_screening');
  const t = (fa: string, eng: string) => (en ? eng : fa);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    fetch('/api/v1/assessments?lang=' + (en ? 'en' : 'fa'), { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (active && Array.isArray(data)) setTests(data);
        else if (active) throw Error();
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [en, retry]);

  useEffect(() => {
    if (typeof window === 'undefined' || !tests.length || item) return;
    const sp = new URLSearchParams(window.location.search);
    const qCode = sp.get('code');
    const qSlug = sp.get('slug');
    const qPay = sp.get('payment_id');
    const qPaid = sp.get('paid');
    if (qPaid === '0') setMessage(t('پرداخت آنلاین تکمیل نشد. می‌توانید دوباره تلاش کنید یا با کد گروهی وارد شوید.', 'Online payment was not completed. Please try again or use a group code.'));
    if (qCode) {
      setCode(qCode);
      void fetch('/api/v1/assessments/groups/lookup?code=' + encodeURIComponent(qCode))
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          const found = tests.find((x) => x.id === data.test_id) || ({ id: data.test_id, slug: data.slug, title_fa: data.title_fa, title_en: data.title_en, description_fa: '', description_en: '', is_paid: false, price_irr: 0 } as Test);
          void open(found, data);
        });
      return;
    }
    if (qSlug) {
      const found = tests.find((x) => x.slug === qSlug);
      if (found) void open(found, undefined, qPay || undefined);
    }
  }, [tests]);

  const open = async (x: Test, presetGroup?: any, presetPaymentId?: string) => {
    setMessage('');
    const qs = new URLSearchParams();
    if (presetGroup?.access_code) qs.set('groupCode', String(presetGroup.access_code));
    if (presetPaymentId) qs.set('paymentId', String(presetPaymentId));
    const r = await fetch('/api/v1/assessments/' + x.slug + (qs.toString() ? '?' + qs.toString() : ''), { credentials: 'include', cache: 'no-store' });
    if (!r.ok) {
      setMessage(t('بارگذاری آزمون ممکن نشد.', 'Could not load assessment.'));
      return;
    }
    const a = await r.json();
    const flat = flatten(a.schema_json);
    const defaultForm = flat?.forms?.[0]?.key || 'parent';
    const defaultAge = flat?.ageGroups?.[0]?.key || '1';
    let resolvedPay: string | null = presetPaymentId || null;
    if (a.is_paid && !presetGroup?.is_paid_by_org && !resolvedPay) {
      const pr = await fetch('/api/v1/assessments/' + x.slug + '/my-payment', { credentials: 'include', cache: 'no-store' }).catch(() => null);
      if (pr && pr.ok) {
        const pd = await pr.json().catch(() => null);
        if (pd?.payment_id) resolvedPay = pd.payment_id;
      }
    }
    setItem(a);
    setGroup(presetGroup || null);
    setPaymentId(resolvedPay);
    setForm(defaultForm);
    setAge(defaultAge);
    setPageIdx(0);
    setAnswers({});
    setResult(null);
    setSubmissionId(null);
    setConsentAccepted(false);
    setShowMissing(false);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function startCheckout() {
    if (!item) return;
    setPaying(true);
    setMessage('');
    try {
      const r = await fetch('/api/v1/assessments/' + item.slug + '/checkout', { method: 'POST', credentials: 'include' });
      const data = await r.json().catch(() => ({}));
      if (r.status === 401) {
        setMessage(t('ابتدا باید ثبت‌نام و پرداخت را انجام دهید تا آزمون برای شما فعال شود. برای پرداخت آنلاین، روی دکمهٔ «ورود / ثبت‌نام در حساب کاربری» کلیک کنید و سپس پرداخت را انجام دهید.', 'Please sign in or register first, then complete payment to unlock this assessment.'));
        return;
      }
      if (!r.ok) {
        setMessage(data.message || t('درگاه پرداخت آنلاین هنوز فعال نشده است. می‌توانید با کد گروهی وارد شوید.', 'Online payment gateway is not enabled yet. You can enter via a group code.'));
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.payment_id) {
        await open(item, group || undefined, data.payment_id);
        setMessage(t('پرداخت تأیید شد. اکنون می‌توانید آزمون را تکمیل و ثبت کنید.', 'Payment verified. You can now submit the assessment.'));
      }
    } catch {
      setMessage(t('خطا در اتصال به درگاه پرداخت.', 'Error connecting to payment gateway.'));
    } finally {
      setPaying(false);
    }
  }

  const schema = useMemo(() => flatten(item?.schema_json), [item]);
  const questions = useMemo(
    () => (schema?.questions || []).filter((q: any) => q.form === form && String(q.ageGroup) === String(age)),
    [schema, form, age]
  );

  // For talent_battery, subscales shown during answering match selected form/section
  const activeSubscales = useMemo(() => {
    const subs = schema?.subscales || [];
    if (schema?.scoringMode === 'talent_battery' && form !== 'full') {
      return subs.filter((s: any) => s.key === form);
    }
    return subs;
  }, [schema, form]);

  const pageSize = Number(schema?.pageSize || 20);
  const totalPages = Math.max(1, Math.ceil(questions.length / pageSize));
  const pagedQuestions = useMemo(
    () => questions.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize),
    [questions, pageIdx, pageSize]
  );

  const unanswered = useMemo(
    () => questions.filter((q: any) => answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === ''),
    [questions, answers]
  );
  const done = questions.length - unanswered.length;

  function jumpToFirstMissing() {
    const first = unanswered[0];
    if (!first) return;
    const idxInAll = questions.findIndex((q: any) => q.id === first.id);
    if (idxInAll >= 0) {
      const targetPage = Math.floor(idxInAll / pageSize);
      if (targetPage !== pageIdx) setPageIdx(targetPage);
    }
    setShowMissing(true);
    setTimeout(() => {
      const el = document.getElementById('q-' + first.id);
      if (el) {
        const det = el.closest('details');
        if (det) det.open = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    if (!String(meta.child_name || '').trim() || !String(meta.respondent_name || '').trim()) {
      if (pageIdx !== 0) setPageIdx(0);
      setMessage(
        t(
          'لطفاً نام آزمودنی / مراجع و نوع پاسخ‌دهنده / ارزیاب را در ابتدای صفحه اول انتخاب کنید.',
          'Please enter the participant name and select the respondent / assessor at the top of the first page.'
        )
      );
      setTimeout(() => {
        document.getElementById('respondent-fields-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return;
    }
    if (unanswered.length > 0) {
      setShowMissing(true);
      setMessage(
        t(
          `هنوز ${unanswered.length} سؤال بی‌پاسخ مانده است. به اولین سؤال بی‌پاسخ منتقل شدید.`,
          `${unanswered.length} question(s) are still unanswered. Jumped to the first missing item.`
        )
      );
      jumpToFirstMissing();
      return;
    }
    if (!consentAccepted) {
      if (pageIdx < totalPages - 1) setPageIdx(totalPages - 1);
      setMessage(
        t(
          'لطفاً تیک «رضایت آگاهانه» را در پایان آخرین صفحه فعال کنید.',
          'Please check the informed consent box at the end of the last page.'
        )
      );
      setTimeout(() => {
        document.getElementById('assessment-consent-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch('/api/v1/assessments/' + item?.slug + '/submit', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: en ? 'en' : 'fa',
          formType: form,
          ageGroup: age,
          answers,
          groupCode: group ? code : undefined,
          paymentId: paymentId || undefined,
          respondentMeta: {
            ...meta,
            age: meta.age ? toLatinDigits(String(meta.age)) : undefined,
            consent_accepted: consentAccepted,
            consent_basis: consentBasis,
            test_version: item?.version_label || '1.0',
          },
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const rawErr = Array.isArray(data.message) ? data.message.join(' · ') : String(data.message || '');
        const faErr = !en && /payment|unauthorized|forbidden|verified personal/i.test(rawErr)
          ? 'ابتدا باید ثبت‌نام و پرداخت را انجام دهید تا آزمون برای شما فعال شود.'
          : rawErr;
        setMessage(faErr || t('ثبت پاسخ‌ها ناموفق بود. لطفاً دوباره تلاش کنید.', 'Submission failed. Please try again.'));
        return;
      }
      setSubmissionId(data.id || null);
      setResult(data.result);
      setMessage('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setMessage(
        t(
          'خطا در ارتباط با سرور. اتصال اینترنت را بررسی و دوباره تلاش کنید.',
          'Network error. Please check your connection and try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  const categoryLabels: Record<string, [string, string]> = {
    all: ['همه دسته‌ها', 'All categories'],
    clinical: ['بالینی و شخصیت', 'Clinical & Personality'],
    child_teen: ['کودک و نوجوان', 'Child & Teen'],
    talent: ['استعداد و هدایت شغلی', 'Talent & Career'],
    cognitive: ['شناختی و هوش', 'Cognitive & IQ'],
    couple: ['زوجین و خانواده', 'Couples & Family'],
  };

  const filteredTests = tests.filter((x) => {
    const matchPrice = filter === 'all' || (filter === 'paid') === x.is_paid;
    const matchCat = catFilter === 'all' || (x.category || 'clinical') === catFilter;
    return matchPrice && matchCat;
  });

  return (
    <>
      <SiteHeader en={en} active="assessments" switchHref={(en ? '/' : '/en/') + 'assessments/'} />
      <main id="main" className="wrap assessments-page">
        <div className="saba-assess-hero">
          <span className="saba-assess-kicker">
            {t('مؤسسه روان‌شناسی آموزشی و خدمات تحصیلی آرامش بادصبا', 'Aramesh Badsaba Psychology & Educational Institute')}
          </span>
          <h1>{t('مرکز آزمون‌های روان‌شناختی و غربالگری', 'Psychological Assessments & Screening Center')}</h1>
          <p>
            {t(
              'ابزارهای ارزیابی و غربالگری روان‌شناختی با محاسبهٔ امن در سرور و گزارش تحلیلی و PDF رسمی. این ابزارها جایگزین تشخیص تخصصی روان‌شناس و روان‌پزشک نیستند.',
              'Structured screening instruments with server-side scoring, analytical reports, and official PDF export. Not a substitute for professional clinical diagnosis.'
            )}
          </p>
        </div>

        {!item ? (
          <>
            <div className="saba-assess-toolbar">
              <div className="saba-cat-pills" role="tablist" aria-label={t('دسته‌بندی آزمون‌ها', 'Assessment categories')}>
                {Object.entries(categoryLabels).map(([k, [faLbl, enLbl]]) => (
                  <button
                    key={k}
                    type="button"
                    className={'saba-cat-pill' + (catFilter === k ? ' active' : '')}
                    onClick={() => setCatFilter(k)}
                  >
                    {en ? enLbl : faLbl}
                  </button>
                ))}
              </div>
              <label className="saba-price-filter">
                <span>{t('نوع دسترسی:', 'Access:')}</span>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">{t('همه', 'All')}</option>
                  <option value="free">{t('رایگان', 'Free')}</option>
                  <option value="paid">{t('پولی', 'Paid')}</option>
                </select>
              </label>
            </div>

            <section className="saba-group-code-box">
              <div>
                <h2>{t('ورود با کد آزمون گروهی (مدارس و سازمان‌ها)', 'Join with Group Access Code')}</h2>
                <p>{t('اگر از مدرسه، مرکز یا مشاور خود کد گروهی دریافت کرده‌اید، اینجا وارد کنید.', 'Enter the group access code provided by your school or counselor.')}</p>
              </div>
              <div className="saba-group-code-form">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={t('کد گروهی را وارد کنید', 'Enter group code')}
                />
                <button
                  type="button"
                  className="outline"
                  onClick={async () => {
                    if (!code.trim()) {
                      setMessage(t('لطفاً کد گروهی را وارد کنید.', 'Please enter a group code.'));
                      return;
                    }
                    const r = await fetch('/api/v1/assessments/groups/lookup?code=' + encodeURIComponent(code.trim()));
                    if (r.ok) {
                      const data = await r.json();
                      const found = tests.find((x) => x.id === data.test_id) || { id: data.test_id, slug: data.slug, title_fa: data.title_fa, title_en: data.title_en, description_fa: '', description_en: '', is_paid: false, price_irr: 0 };
                      await open(found as Test, data);
                    } else {
                      setMessage(t('کد گروهی نامعتبر یا منقضی است.', 'Invalid or expired group code.'));
                    }
                  }}
                >
                  {t('ورود به گروه', 'Join group')}
                </button>
              </div>
            </section>

            {message && (
              <p className="saba-assess-alert" role="alert">
                {message}
              </p>
            )}

            <div className="saba-tests-grid">
              {filteredTests.map((x) => (
                <article
                  className="saba-test-card"
                  key={x.id}
                  style={{ '--card-accent': x.accent || '#1B5E8A' } as React.CSSProperties}
                >
                  <div className="saba-test-card-top">
                    <span className="saba-test-icon" aria-hidden="true">
                      <Bi name={x.icon || 'bi-clipboard2-pulse'} />
                    </span>
                    <span className={'saba-price-badge' + (x.is_paid ? ' paid' : ' free')}>
                      {x.is_paid
                        ? t(`${Number(x.price_irr || 0).toLocaleString('fa-IR')} ریال`, `${Number(x.price_irr || 0).toLocaleString()} IRR`)
                        : t('رایگان', 'Free')}
                    </span>
                  </div>
                  <h2>{en ? x.title_en : x.title_fa}</h2>
                  <p className="saba-test-desc">{en ? x.description_en : x.description_fa}</p>
                  <div className="saba-test-meta">
                    {(x.age_label_fa || x.age_label_en) && (
                      <span><Bi name="bi-person" /> {en ? x.age_label_en || x.age_label_fa : x.age_label_fa}</span>
                    )}
                    <span><Bi name="bi-clock" /> {t(`${x.duration_min || 10} دقیقه`, `~${x.duration_min || 10} min`)}</span>
                  </div>
                  <button type="button" className="solid saba-start-btn" onClick={() => open(x)}>
                    {t('شروع آزمون ←', 'Start assessment →')}
                  </button>
                </article>
              ))}
            </div>

            {!filteredTests.length && (
              <div className="empty-state" role={loading ? 'status' : failed ? 'alert' : 'status'}>
                <p>
                  {loading
                    ? t('در حال دریافت آزمون‌ها…', 'Loading assessments…')
                    : failed
                      ? t('دریافت آزمون‌ها ممکن نشد.', 'Assessments could not be loaded.')
                      : t('آزمونی با این فیلتر یافت نشد.', 'No assessments match this filter.')}
                </p>
                {failed && (
                  <button type="button" className="outline" onClick={() => setRetry((n) => n + 1)}>
                    {t('تلاش دوباره', 'Retry')}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="saba-runner-topbar assessment-no-print">
              <button
                type="button"
                className="outline"
                onClick={() => {
                  setItem(null);
                  setResult(null);
                  setSubmissionId(null);
                  setGroup(null);
                  setPageIdx(0);
                  setMessage('');
                }}
              >
                {t('← بازگشت به فهرست آزمون‌ها', '← Back to assessments')}
              </button>
              <span className="saba-ver-pill">
                {t('نسخه', 'v')} {item.version_label || '1.0'}
                {group?.title ? ` · ${group.title}` : ''}
              </span>
            </div>

            <h2 className="assessment-no-print saba-runner-title">{en ? item.title_en : item.title_fa}</h2>

            {(en ? item.instructions_en || item.instructions_fa : item.instructions_fa || item.instructions_en) && (
              <div className="saba-guide-banner assessment-no-print">
                <strong>{t('راهنما و دستورالعمل اجرا', 'Execution instructions')}</strong>
                <p>{en ? item.instructions_en || item.instructions_fa : item.instructions_fa || item.instructions_en}</p>
              </div>
            )}

            {result ? (
              <AssessmentReport
                schema={schema}
                result={result}
                meta={meta}
                form={form}
                age={age}
                en={en}
                submissionId={submissionId || undefined}
                paymentId={paymentId || undefined}
              />
            ) : (
              <>
              {(item.is_paid && !group?.is_paid_by_org && !paymentId) ? (
                <div className="saba-guide-banner" style={{ borderInlineStartColor: '#C8860A', background: '#fffaf0', padding: '18px 20px' }}>
                  <strong style={{ fontSize: 16, display: 'block', marginBottom: 8 }}>
                    <Bi name="bi-lock-fill" /> {t('آزمون تخصصی غیررایگان — ابتدا ثبت‌نام و پرداخت انجام دهید', 'Paid Assessment — Register & Pay to Unlock')}
                  </strong>
                  <p style={{ margin: '0 0 10px', lineHeight: 1.9 }}>
                    {t(
                      `هزینه این آزمون ${Math.round(Number(item.price_irr || 0) / 10).toLocaleString('fa-IR')} تومان (${Number(item.price_irr || 0).toLocaleString('fa-IR')} ریال) است. ابتدا باید ثبت‌نام و پرداخت را انجام دهید تا سؤالات آزمون برای شما فعال شود.`,
                      `This assessment costs ${Number(item.price_irr || 0).toLocaleString()} IRR. Please sign in and complete online payment first to unlock the questions.`
                    )}
                  </p>
                  {message && (
                    <div role="alert" style={{ margin: '10px 0 12px', padding: '10px 14px', borderRadius: 10, background: '#fdecec', border: '1px solid #f0b6b6', color: '#9f1d1d', fontWeight: 700, fontSize: 14, lineHeight: 1.8 }}>
                      {message}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                    <button type="button" className="solid" disabled={paying} onClick={startCheckout}>
                      {paying ? t('در حال انتقال به درگاه زرین‌پال…', 'Redirecting to payment gateway…') : t('پرداخت آنلاین و فعال‌سازی آزمون', 'Pay online & unlock assessment')}
                    </button>
                    <a className="outline" href={(en ? '/en' : '') + '/account/'}>
                      {t('ورود / ثبت‌نام در حساب کاربری', 'Sign in / Register')}
                    </a>
                  </div>
                  <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px dashed #e2cfa4', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, color: '#5c4920' }}>{t('کد گروهی یا سازمانی دارید؟', 'Have an organization/group code?')}</span>
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder={t('کد گروهی را وارد کنید', 'Enter group code')}
                      style={{ maxWidth: 200, padding: '6px 10px', borderRadius: 8, border: '1px solid #cbb687', background: '#fff' }}
                    />
                    <button
                      type="button"
                      className="outline"
                      onClick={async () => {
                        const clean = toLatinDigits(code).trim();
                        if (!clean) { setMessage(t('کد گروهی را وارد کنید.', 'Enter a group code.')); return; }
                        setMessage('');
                        const gr = await fetch('/api/v1/assessments/groups/lookup?code=' + encodeURIComponent(clean), { cache: 'no-store' });
                        if (!gr.ok) { setMessage(t('کد گروهی واردشده معتبر یا فعال نیست.', 'Group code is invalid or inactive.')); return; }
                        const gd = await gr.json();
                        await open(item, gd);
                      }}
                    >
                      {t('فعال‌سازی با کد گروهی', 'Unlock with code')}
                    </button>
                  </div>
                </div>
              ) : (
              <>
              {item.is_paid && paymentId && (
                <div className="saba-guide-banner" style={{ borderInlineStartColor: '#27A96C', background: '#eefaf3' }}>
                  <strong><Bi name="bi-check-circle-fill" /> {t('پرداخت شما تأیید شده است', 'Payment verified')}</strong>
                  <p>{t('پس از پاسخ‌دهی کامل به سؤالات، گزارش تحلیلی و فایل PDF رسمی برای شما صادر و ایمیل خواهد شد.', 'Complete the items below to generate and email your official PDF report.')}</p>
                </div>
              )}
              <form className="assessment-form saba-assess-form" onSubmit={submit} noValidate>
                {pageIdx === 0 && (
                  <>
                <div className="saba-selectors-grid">
                  {(schema?.forms?.length || 0) > 1 && (
                    <label>
                      <span>{t('نوع فرم / نسخه اجرا', 'Form / Edition')}</span>
                      <select
                        value={form}
                        onChange={(e) => {
                          setForm(e.target.value);
                          setAnswers({});
                          setPageIdx(0);
                          setShowMissing(false);
                          setMessage('');
                        }}
                      >
                        {(schema?.forms || []).map((f: any) => (
                          <option key={f.key} value={f.key}>
                            {en ? f.label_en || f.label : f.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {(schema?.ageGroups?.length || 0) > 1 && (
                    <label>
                      <span>{t('گروه سنی', 'Age group')}</span>
                      <select
                        value={age}
                        onChange={(e) => {
                          setAge(e.target.value);
                          setAnswers({});
                          setPageIdx(0);
                          setShowMissing(false);
                          setMessage('');
                        }}
                      >
                        {(schema?.ageGroups || []).map((a: any) => (
                          <option key={a.key} value={a.key}>
                            {en ? a.label_en || a.label : a.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <fieldset className="respondent-fields" id="respondent-fields-box">
                  <legend>{t('مشخصات آزمودنی و پاسخ‌دهنده', 'Participant and respondent details')}</legend>
                  <label>
                    {t('نام و نام خانوادگی آزمودنی *', 'Participant full name *')}
                    <input
                      value={meta.child_name || ''}
                      onChange={(e) => setMeta({ ...meta, child_name: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    {t('سن', 'Age')}
                    <input
                      type="text"
                      inputMode="numeric"
                      value={meta.age || ''}
                      onChange={(e) => setMeta({ ...meta, age: toLatinDigits(e.target.value).replace(/[^\d]/g, '').slice(0, 2) })}
                    />
                  </label>
                  <label>
                    {t('جنسیت', 'Gender')}
                    <select value={meta.gender || ''} onChange={(e) => setMeta({ ...meta, gender: e.target.value })}>
                      <option value="">{t('انتخاب', 'Select')}</option>
                      <option value="زن">{t('زن / دختر', 'Female')}</option>
                      <option value="مرد">{t('مرد / پسر', 'Male')}</option>
                    </select>
                  </label>
                  <label>
                    {t('پایه / تحصیلات', 'Grade / Education')}
                    <input value={meta.grade || ''} onChange={(e) => setMeta({ ...meta, grade: e.target.value })} />
                  </label>
                  <label>
                    {t('پاسخ‌دهنده / ارزیاب *', 'Respondent / Assessor *')}
                    <select
                      value={meta.respondent_name || ''}
                      onChange={(e) => setMeta({ ...meta, respondent_name: e.target.value })}
                      required
                    >
                      <option value="">{t('انتخاب کنید…', 'Select…')}</option>
                      <option value="خودش">{t('خودش', 'Self')}</option>
                      <option value="مادر">{t('مادر', 'Mother')}</option>
                      <option value="پدر">{t('پدر', 'Father')}</option>
                      <option value="معلم">{t('معلم', 'Teacher')}</option>
                      <option value="مراقب (مربی)">{t('مراقب (مربی)', 'Caregiver (Coach)')}</option>
                    </select>
                  </label>
                  <label>
                    {t('ایمیل جهت ارسال فایل PDF گزارش (اختیاری)', 'Email to receive PDF report (optional)')}
                    <input
                      type="email"
                      dir="ltr"
                      value={meta.email || ''}
                      onChange={(e) => setMeta({ ...meta, email: e.target.value })}
                      placeholder="name@example.com"
                    />
                  </label>
                  {schema?.supportsCoupleCode && (
                    <label>
                      {t('کد زوج (برای تطبیق دو نفر)', 'Couple code (for partner matching)')}
                      <input
                        value={meta.couple_code || ''}
                        onChange={(e) => setMeta({ ...meta, couple_code: e.target.value.trim() })}
                        placeholder={t('مثال: ZOWJ-1404', 'e.g. COUPLE-01')}
                      />
                    </label>
                  )}
                </fieldset>
                  </>
                )}

                <div className="saba-progress-card">
                  <div className="saba-progress-top">
                    <span>
                      {t(
                        `پاسخ‌داده‌شده: ${done} از ${questions.length} سؤال`,
                        `Answered: ${done} of ${questions.length} items`
                      )}
                    </span>
                    {totalPages > 1 && (
                      <span>
                        {t(`صفحه ${pageIdx + 1} از ${totalPages}`, `Page ${pageIdx + 1} of ${totalPages}`)}
                      </span>
                    )}
                  </div>
                  <div className="assessment-progress">
                    <progress value={done} max={questions.length || 1} />
                    <strong>{Math.round((done / Math.max(1, questions.length)) * 100)}{t('٪', '%')}</strong>
                  </div>
                </div>

                {pageIdx < totalPages - 1 && message && (
                  <div className="saba-assess-alert" role="alert">
                    {message}
                  </div>
                )}

                {activeSubscales.map((s: any) => {
                  const subPaged = pagedQuestions.filter((q: any) => q.subscale === s.key);
                  if (!subPaged.length) return null;
                  const subAll = questions.filter((q: any) => q.subscale === s.key);
                  const subDone = subAll.filter((q: any) => answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== '').length;

                  return (
                    <details className="desk-item saba-subscale-box" key={s.key} open>
                      <summary className="saba-subscale-summary">
                        <span>
                          {s.icon ? <><Bi name={s.icon} /> </> : null}
                          {en ? s.name_en || s.name : s.name}
                        </span>
                        <small className={subDone === subAll.length ? 'ok' : ''}>
                          {subDone}/{subAll.length}
                          {subDone === subAll.length ? <> <Bi name="bi-check2" /></> : null}
                        </small>
                      </summary>
                      {subPaged.map((q: any) => {
                        const qNumber = questions.findIndex((x: any) => x.id === q.id) + 1;
                        const isEmpty = answers[q.id] === undefined || answers[q.id] === null || answers[q.id] === '';
                        const missing = showMissing && isEmpty;

                        return (
                          <fieldset
                            id={'q-' + q.id}
                            className={'assessment-question' + (missing ? ' saba-q-missing' : '')}
                            key={q.id}
                          >
                            <legend>
                              {qNumber}. {en ? q.text_en || q.text_fa || q.id : q.text_fa || q.text_en || q.id}
                            </legend>

                            {q.qType === 'span' ? (
                              <DigitSpanGame
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.qType === 'speed_game' ? (
                              <SpeedSymbolGame
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.qType === 'matrix' ? (
                              <MatrixPatternQuestion
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.qType === 'raven_matrix' ? (
                              <RavenMatrixQuestion
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.id === 'att-hits' ? (
                              <CancellationTaskGame
                                q={q}
                                value={answers[q.id]}
                                onChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: v }))}
                                en={en}
                              />
                            ) : q.qType === 'number' ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                                <input
                                  type="number"
                                  min={0}
                                  max={Number(q.maxVal ?? 20)}
                                  value={answers[q.id] ?? ''}
                                  onChange={(e) => {
                                    const mx = Number(q.maxVal ?? 20);
                                    const val = e.target.value === '' ? undefined : Math.max(0, Math.min(mx, Number(e.target.value)));
                                    setAnswers((prev) => ({ ...prev, [q.id]: val }));
                                  }}
                                  style={{ maxWidth: 165 }}
                                />
                                <small>{t(`بازه مجاز: ۰ تا ${Number(q.maxVal ?? 20).toLocaleString('fa-IR')}`, `Range: 0–${q.maxVal ?? 20}`)}</small>
                              </div>
                            ) : (
                              <div
                                className="saba-likert-grid"
                                style={
                                  q.optionLayout === 'stack' || (q.options || []).some((o: any) => String(o.label || o.label_fa || '').length > 32)
                                    ? { display: 'grid', gridTemplateColumns: '1fr', gap: 8 }
                                    : undefined
                                }
                              >
                                {(q.options || []).map((o: any, oi: number) => {
                                  const checked = answers[q.id] !== undefined && Number(answers[q.id]) === Number(o.value);
                                  const isStack = q.optionLayout === 'stack' || String(o.label || o.label_fa || '').length > 32;
                                  return (
                                    <label
                                      key={`${q.id}-${oi}-${o.value}`}
                                      className={'saba-likert-pill' + (checked ? ' selected' : '')}
                                      style={isStack ? { justifyContent: 'flex-start', textAlign: 'start', padding: '10px 14px', lineHeight: 1.75 } : undefined}
                                    >
                                      <input
                                        type="radio"
                                        name={q.id}
                                        value={o.value}
                                        checked={checked}
                                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: Number(o.value) }))}
                                      />
                                      <span>{en ? o.label_en || o.label || o.label_fa || o.value : o.label || o.label_fa || o.label_en || o.value}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}
                          </fieldset>
                        );
                      })}
                    </details>
                  );
                })}

                {totalPages > 1 && (
                  <div className="saba-pagination-bar">
                    <button
                      type="button"
                      className="outline"
                      disabled={pageIdx === 0}
                      onClick={() => {
                        setPageIdx((p) => Math.max(0, p - 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                    >
                      {t('← صفحه قبل', '← Previous page')}
                    </button>
                    <span>
                      {t(`صفحه ${pageIdx + 1} از ${totalPages}`, `Page ${pageIdx + 1} of ${totalPages}`)}
                    </span>
                    <button
                      type="button"
                      className="outline"
                      disabled={pageIdx >= totalPages - 1}
                      onClick={() => {
                        setPageIdx((p) => Math.min(totalPages - 1, p + 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                    >
                      {t('صفحه بعد →', 'Next page →')}
                    </button>
                  </div>
                )}

                {pageIdx >= totalPages - 1 && (
                  <>
                <fieldset className="desk-item pro-consent-card" id="assessment-consent-box">
                  <legend>{t('رضایت آگاهانه و مبنای انجام ارزیابی', 'Informed consent & basis for assessment')}</legend>
                  <label>
                    {t('مبنای انجام آزمون', 'Purpose / basis')}
                    <select value={consentBasis} onChange={(e) => setConsentBasis(e.target.value)}>
                      <option value="self_screening">{t('غربالگری اولیه و آگاهی فردی/خانوادگی', 'Initial screening & personal/family insight')}</option>
                      <option value="specialist_referral">{t('به توصیهٔ متخصص مؤسسه', 'Recommended by an institute specialist')}</option>
                      <option value="school_group">{t('ارزیابی گروهی / مدرسه با مجوز', 'Authorized school / group assessment')}</option>
                    </select>
                  </label>
                  <label className="pro-consent-check">
                    <input type="checkbox" checked={consentAccepted} onChange={(e) => setConsentAccepted(e.target.checked)} />
                    <span>
                      {t(
                        'رضایت آگاهانه خود را برای ثبت پاسخ‌ها اعلام می‌کنم و می‌دانم نتیجهٔ خودکار این آزمون جایگزین تشخیص تخصصی روان‌شناس نیست.',
                        'I give informed consent to record these responses and understand that automated scoring is not a clinical diagnosis.'
                      )}
                    </span>
                  </label>
                </fieldset>

                <div className="saba-assess-submit-bar">
                  <div className="saba-assess-status-note">
                    <span>{t(`پاسخ‌داده‌شده: ${done} از ${questions.length}`, `Answered: ${done} of ${questions.length}`)}</span>
                    {unanswered.length > 0 && (
                      <button type="button" className="saba-jump-missing" onClick={jumpToFirstMissing}>
                        {t(`رفتن به اولین سؤال بی‌پاسخ (${unanswered.length} باقی‌مانده) ↑`, `Jump to first unanswered (${unanswered.length} left) ↑`)}
                      </button>
                    )}
                  </div>
                  {message && (
                    <div className="saba-assess-alert" role="alert">
                      {message}
                    </div>
                  )}
                  <button type="submit" className="solid" disabled={submitting || !questions.length}>
                    {submitting ? t('در حال ثبت و محاسبه نتیجه…', 'Submitting & scoring…') : t('ثبت و مشاهده نتیجه', 'Submit and view result')}
                  </button>
                </div>
                  </>
                )}
              </form>
              </>
              )}
              </>
            )}
          </>
        )}
      </main>
      <Foot en={en} />
    </>
  );
}
