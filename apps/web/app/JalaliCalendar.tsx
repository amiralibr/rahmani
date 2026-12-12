'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FA_LOCALE,
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  JALALI_WEEKDAYS_SHORT,
  isoDateFromJalali,
  jalaaliMonthLength,
  jalaliWeekdayIndex,
  pad2,
  parseIsoDate,
  parseIsoDateTime,
  slotDateKeyInTz,
  tehranTodayIso,
  toFaDigits,
  toGregorian,
  toJalaali,
  todayJalali,
} from './jalali';
import { formatFee } from './fees';
import { locationLabel } from './Branches';
import type { Slot } from './SlotEditor';

export type JalaliDateInputProps = {
  en: boolean;
  mode?: 'date' | 'datetime' | 'time';
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (val: string) => void;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  max?: string;
};

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);
const ChevronLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES_STEP = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function JalaliDateInput({
  en,
  mode = 'date',
  name,
  value,
  defaultValue = '',
  onChange,
  required = false,
  disabled = false,
  placeholder,
  max,
}: JalaliDateInputProps) {
  const controlled = value !== undefined;
  const [innerVal, setInnerVal] = useState<string>(defaultValue);
  const currentVal = controlled ? value! : innerVal;
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; mobile: boolean }>({ top: 80, left: 16, mobile: false });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const todayJ = useMemo(() => todayJalali(), []);
  const todayIso = useMemo(() => tehranTodayIso(), []);
  const resolvedMax = useMemo(() => (max === 'today' ? todayIso : max || ''), [max, todayIso]);
  const maxJ = useMemo(() => {
    const p = parseIsoDate(resolvedMax);
    return p ? toJalaali(p.gy, p.gm, p.gd) : null;
  }, [resolvedMax]);
  const years = useMemo(() => {
    const topY = maxJ ? maxJ.jy : todayJ.jy + 10;
    const arr: number[] = [];
    for (let y = topY; y >= 1300; y -= 1) arr.push(y);
    return arr;
  }, [todayJ.jy, maxJ]);

  const parsedDate = useMemo(() => {
    const p = mode === 'datetime' ? parseIsoDateTime(currentVal) : parseIsoDate(currentVal);
    if (!p) return null;
    const j = toJalaali(p.gy, p.gm, p.gd);
    return {
      ...j,
      hh: 'hh' in p ? (p as { hh: number }).hh : 9,
      mm: 'mm' in p ? (p as { mm: number }).mm : 0,
    };
  }, [currentVal, mode]);

  const [viewY, setViewY] = useState<number>(parsedDate?.jy || todayJ.jy);
  const [viewM, setViewM] = useState<number>(parsedDate?.jm || todayJ.jm);
  const [selH, setSelH] = useState<number>(parsedDate?.hh ?? 9);
  const [selMin, setSelMin] = useState<number>(parsedDate?.mm ?? 0);

  useEffect(() => {
    if (parsedDate) {
      setViewY(parsedDate.jy);
      setViewM(parsedDate.jm);
      if (mode === 'datetime') {
        setSelH(parsedDate.hh);
        setSelMin(parsedDate.mm);
      }
    }
  }, [parsedDate?.jy, parsedDate?.jm, parsedDate?.hh, parsedDate?.mm, mode]);

  // Support native form.reset() for uncontrolled inputs
  useEffect(() => {
    const form = triggerRef.current?.closest('form');
    if (!form || controlled) return;
    const onReset = () => {
      setInnerVal(defaultValue);
      setOpen(false);
    };
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, [controlled, defaultValue]);

  const emit = (next: string) => {
    if (!controlled) setInnerVal(next);
    onChange?.(next);
  };

  const updatePos = () => {
    if (typeof window === 'undefined' || !triggerRef.current) return;
    const mobile = window.innerWidth <= 640;
    if (mobile) {
      setPos({ top: 0, left: 0, mobile: true });
      return;
    }
    const r = triggerRef.current.getBoundingClientRect();
    const popW = 320;
    const popH = mode === 'datetime' ? 430 : 350;
    let left = r.right - popW;
    if (left < 12) left = 12;
    if (left + popW > window.innerWidth - 12) left = window.innerWidth - popW - 12;
    let top = r.bottom + 8;
    if (top + popH > window.innerHeight - 12) {
      top = Math.max(12, r.top - popH - 8);
    }
    setPos({ top, left, mobile: false });
  };

  useEffect(() => {
    if (!open || en || mode === 'time') return;
    updatePos();
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (popRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => updatePos();
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [open, en, mode]);

  const displayLabel = useMemo(() => {
    if (!parsedDate) return '';
    const wd = JALALI_WEEKDAYS[jalaliWeekdayIndex(parsedDate.jy, parsedDate.jm, parsedDate.jd)];
    const dStr = `${wd} ${toFaDigits(parsedDate.jd)} ${JALALI_MONTHS[parsedDate.jm - 1]} ${toFaDigits(parsedDate.jy)}`;
    if (mode === 'datetime') {
      return `${dStr} — ساعت ${toFaDigits(pad2(parsedDate.hh))}:${toFaDigits(pad2(parsedDate.mm))}`;
    }
    return dStr;
  }, [parsedDate, mode]);

  // English mode: keep native Gregorian inputs
  if (en) {
    const inputType = mode === 'datetime' ? 'datetime-local' : mode === 'time' ? 'time' : 'date';
    return (
      <input
        type={inputType}
        name={name}
        dir="ltr"
        required={required}
        disabled={disabled}
        max={resolvedMax ? (mode === 'datetime' ? `${resolvedMax}T23:59` : resolvedMax) : undefined}
        {...(controlled ? { value: currentVal } : { defaultValue })}
        onChange={(e) => emit(e.target.value)}
      />
    );
  }

  // Persian 24-hour time-only picker
  if (mode === 'time') {
    const mTime = /^(\d{2}):(\d{2})$/.exec(currentVal);
    const curH = mTime ? Number(mTime[1]) : -1;
    const curM = mTime ? Number(mTime[2]) : 0;
    const setTimeParts = (h: number, m: number) => {
      if (h < 0) emit('');
      else emit(`${pad2(h)}:${pad2(m)}`);
    };
    return (
      <div className="jp-time-inline" onClick={(e) => e.stopPropagation()}>
        <select
          aria-label="ساعت"
          className="jp-time-select"
          disabled={disabled}
          value={curH >= 0 ? String(curH) : ''}
          onChange={(e) => {
            const v = e.target.value;
            setTimeParts(v === '' ? -1 : Number(v), curM);
          }}
        >
          <option value="">ساعت</option>
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {toFaDigits(pad2(h))}
            </option>
          ))}
        </select>
        <span className="jp-time-sep">:</span>
        <select
          aria-label="دقیقه"
          className="jp-time-select"
          disabled={disabled || curH < 0}
          value={String(curM)}
          onChange={(e) => setTimeParts(curH >= 0 ? curH : 9, Number(e.target.value))}
        >
          {Array.from(new Set([...MINUTES_STEP, curM])).sort((a, b) => a - b).map((m) => (
            <option key={m} value={m}>
              {toFaDigits(pad2(m))}
            </option>
          ))}
        </select>
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          className="jp-hidden-input"
          name={name}
          value={currentVal}
          required={required}
          onChange={() => {}}
        />
      </div>
    );
  }

  const monthDays = jalaaliMonthLength(viewY, viewM);
  const firstCol = jalaliWeekdayIndex(viewY, viewM, 1);

  const canNextMonth = !maxJ || viewY < maxJ.jy || (viewY === maxJ.jy && viewM < maxJ.jm);

  const shiftMonth = (delta: number) => {
    let nm = viewM + delta;
    let ny = viewY;
    if (nm < 1) { nm = 12; ny -= 1; }
    else if (nm > 12) { nm = 1; ny += 1; }
    if (maxJ && (ny > maxJ.jy || (ny === maxJ.jy && nm > maxJ.jm))) return;
    setViewY(ny);
    setViewM(nm);
  };

  const pickDay = (d: number) => {
    const isoDate = isoDateFromJalali(viewY, viewM, d);
    if (resolvedMax && isoDate > resolvedMax) return;
    if (mode === 'datetime') {
      emit(`${isoDate}T${pad2(selH)}:${pad2(selMin)}`);
    } else {
      emit(isoDate);
      setOpen(false);
    }
  };

  const pickTime = (h: number, m: number) => {
    setSelH(h);
    setSelMin(m);
    const baseIso = parsedDate ? isoDateFromJalali(parsedDate.jy, parsedDate.jm, parsedDate.jd) : todayIso;
    emit(`${baseIso}T${pad2(h)}:${pad2(m)}`);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstCol; i += 1) cells.push(null);
  for (let d = 1; d <= monthDays; d += 1) cells.push(d);

  const popover =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div className={pos.mobile ? 'jp-backdrop' : 'jp-portal-root'} onMouseDown={(e) => { if (pos.mobile && e.target === e.currentTarget) setOpen(false); }}>
            <div
              ref={popRef}
              className={`jp-popover ${pos.mobile ? 'is-mobile' : ''}`}
              dir="rtl"
              lang="fa"
              style={pos.mobile ? undefined : { top: `${pos.top}px`, left: `${pos.left}px` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="jp-head" dir="ltr">
                <button type="button" className="jp-nav" aria-label="ماه قبل" title="ماه قبل" onClick={(e) => { e.preventDefault(); shiftMonth(-1); }}><ChevronLeft /></button>
                <div className="jp-ym" dir="rtl">
                  <select aria-label="انتخاب ماه" value={viewM} onChange={(e) => setViewM(Number(e.target.value))}>
                    {JALALI_MONTHS.map((label, idx) => {
                      const mDisabled = Boolean(maxJ && viewY === maxJ.jy && idx + 1 > maxJ.jm);
                      return <option key={label} value={idx + 1} disabled={mDisabled}>{label}</option>;
                    })}
                  </select>
                  <select aria-label="انتخاب سال" value={viewY} onChange={(e) => {
                    const ny = Number(e.target.value);
                    setViewY(ny);
                    if (maxJ && ny === maxJ.jy && viewM > maxJ.jm) setViewM(maxJ.jm);
                  }}>
                    {years.map((y) => (
                      <option key={y} value={y}>{toFaDigits(y)}</option>
                    ))}
                  </select>
                </div>
                <button type="button" className="jp-nav" aria-label="ماه بعد" title="ماه بعد" disabled={!canNextMonth} onClick={(e) => { e.preventDefault(); shiftMonth(1); }}><ChevronRight /></button>
              </div>

              <div className="jp-weekdays">
                {JALALI_WEEKDAYS_SHORT.map((w, idx) => (
                  <span key={w} className={idx === 6 ? 'is-fri' : ''}>{w}</span>
                ))}
              </div>

              <div className="jp-grid">
                {cells.map((d, idx) => {
                  if (d === null) return <span key={`e-${idx}`} className="jp-empty" />;
                  const cellIso = isoDateFromJalali(viewY, viewM, d);
                  const isFutureBlocked = Boolean(resolvedMax && cellIso > resolvedMax);
                  const isToday = viewY === todayJ.jy && viewM === todayJ.jm && d === todayJ.jd;
                  const isSel = parsedDate && viewY === parsedDate.jy && viewM === parsedDate.jm && d === parsedDate.jd;
                  const isFri = idx % 7 === 6;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={isFutureBlocked}
                      className={`jp-day ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''} ${isFri ? 'is-fri' : ''} ${isFutureBlocked ? 'is-disabled' : ''}`}
                      onClick={(e) => { e.preventDefault(); pickDay(d); }}
                    >
                      {toFaDigits(d)}
                    </button>
                  );
                })}
              </div>

              {mode === 'datetime' && (
                <div className="jp-time-box">
                  <span className="jp-time-label">ساعت (به وقت تهران):</span>
                  <div className="jp-time-controls">
                    <select aria-label="دقیقه" value={selMin} onChange={(e) => pickTime(selH, Number(e.target.value))}>
                      {Array.from(new Set([...MINUTES_STEP, selMin])).sort((a, b) => a - b).map((m) => (
                        <option key={m} value={m}>{toFaDigits(pad2(m))}</option>
                      ))}
                    </select>
                    <span className="jp-time-colon">:</span>
                    <select aria-label="ساعت" value={selH} onChange={(e) => pickTime(Number(e.target.value), selMin)}>
                      {HOURS.map((h) => (
                        <option key={h} value={h}>{toFaDigits(pad2(h))}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="jp-foot">
                <button
                  type="button"
                  className="jp-foot-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    setViewY(todayJ.jy);
                    setViewM(todayJ.jm);
                    if (mode === 'datetime') emit(`${todayIso}T${pad2(selH)}:${pad2(selMin)}`);
                    else { emit(todayIso); setOpen(false); }
                  }}
                >
                  امروز
                </button>
                <div className="jp-foot-actions">
                  {!required && currentVal && (
                    <button type="button" className="jp-foot-btn is-muted" onClick={(e) => { e.preventDefault(); emit(''); setOpen(false); }}>
                      پاک کردن
                    </button>
                  )}
                  <button type="button" className="jp-foot-btn is-primary" onClick={(e) => { e.preventDefault(); setOpen(false); }}>
                    تأیید
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="jp-wrap">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={`jp-trigger ${currentVal ? 'has-value' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) setOpen((v) => !v);
        }}
      >
        <span className="jp-trigger-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="3" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </span>
        <span className="jp-trigger-text">
          {displayLabel || placeholder || (mode === 'datetime' ? 'انتخاب تاریخ و ساعت شمسی…' : 'انتخاب تاریخ شمسی…')}
        </span>
        <span className="jp-trigger-caret" aria-hidden="true">▾</span>
      </button>
      <input
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        className="jp-hidden-input"
        name={name}
        value={currentVal}
        required={required}
        onChange={() => {}}
      />
      {popover}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BookingCalendar: Full polished monthly calendar for /profile/#calendar
// ---------------------------------------------------------------------------
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const EN_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function BookingCalendar({
  en,
  slots,
  selectedSlotId,
  onSelectSlot,
}: {
  en: boolean;
  slots: Slot[];
  selectedSlotId: string;
  onSelectSlot: (slotId: string) => void;
}) {
  const locale = en ? 'en-GB' : FA_LOCALE;
  const todayIso = useMemo(() => tehranTodayIso(), []);
  const todayG = useMemo(() => parseIsoDate(todayIso)!, [todayIso]);
  const todayJ = useMemo(() => toJalaali(todayG.gy, todayG.gm, todayG.gd), [todayG]);

  const byDate = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const s of slots) {
      const tz = s.branch?.timezone || 'Asia/Tehran';
      const key = slotDateKeyInTz(s.starts_at, tz);
      const list = map.get(key) || [];
      list.push(s);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
    }
    return map;
  }, [slots]);

  const sortedDateKeys = useMemo(() => Array.from(byDate.keys()).sort(), [byDate]);
  const firstKey = sortedDateKeys[0] || todayIso;

  const [selectedDayKey, setSelectedDayKey] = useState<string>(firstKey);
  const [viewY, setViewY] = useState<number>(() => {
    const p = parseIsoDate(firstKey) || todayG;
    return en ? p.gy : toJalaali(p.gy, p.gm, p.gd).jy;
  });
  const [viewM, setViewM] = useState<number>(() => {
    const p = parseIsoDate(firstKey) || todayG;
    return en ? p.gm : toJalaali(p.gy, p.gm, p.gd).jm;
  });

  useEffect(() => {
    const nextKey = sortedDateKeys[0] || todayIso;
    setSelectedDayKey(nextKey);
    const p = parseIsoDate(nextKey) || todayG;
    if (en) {
      setViewY(p.gy);
      setViewM(p.gm);
    } else {
      const j = toJalaali(p.gy, p.gm, p.gd);
      setViewY(j.jy);
      setViewM(j.jm);
    }
  }, [firstKey, en, todayIso, todayG]);

  const fmtClock = (iso: string, tz = 'Asia/Tehran') => {
    try {
      const out = new Intl.DateTimeFormat(locale, {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(new Date(iso));
      return en ? out : toFaDigits(out);
    } catch {
      return '';
    }
  };

  const shiftMonth = (delta: number) => {
    let nm = viewM + delta;
    let ny = viewY;
    if (nm < 1) { nm = 12; ny -= 1; }
    else if (nm > 12) { nm = 1; ny += 1; }
    setViewY(ny);
    setViewM(nm);
  };

  const goToday = () => {
    if (en) {
      setViewY(todayG.gy);
      setViewM(todayG.gm);
    } else {
      setViewY(todayJ.jy);
      setViewM(todayJ.jm);
    }
    if (byDate.has(todayIso)) setSelectedDayKey(todayIso);
  };

  const cells = useMemo(() => {
    const out: ({ key: string; dayNum: number; isFri: boolean } | null)[] = [];
    if (!en) {
      const len = jalaaliMonthLength(viewY, viewM);
      const offset = jalaliWeekdayIndex(viewY, viewM, 1);
      for (let i = 0; i < offset; i += 1) out.push(null);
      for (let d = 1; d <= len; d += 1) {
        const key = isoDateFromJalali(viewY, viewM, d);
        out.push({ key, dayNum: d, isFri: (offset + d - 1) % 7 === 6 });
      }
    } else {
      const len = new Date(Date.UTC(viewY, viewM, 0)).getUTCDate();
      const firstDow = new Date(Date.UTC(viewY, viewM - 1, 1)).getUTCDay();
      const offset = (firstDow + 6) % 7; // Mon=0
      for (let i = 0; i < offset; i += 1) out.push(null);
      for (let d = 1; d <= len; d += 1) {
        const key = `${viewY}-${pad2(viewM)}-${pad2(d)}`;
        out.push({ key, dayNum: d, isFri: false });
      }
    }
    return out;
  }, [en, viewY, viewM]);

  const daySlots = byDate.get(selectedDayKey) || [];

  const selectedDayTitle = useMemo(() => {
    const p = parseIsoDate(selectedDayKey);
    if (!p) return '';
    if (en) {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'UTC',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(Date.UTC(p.gy, p.gm - 1, p.gd)));
    }
    const j = toJalaali(p.gy, p.gm, p.gd);
    const wd = JALALI_WEEKDAYS[jalaliWeekdayIndex(j.jy, j.jm, j.jd)];
    return `${wd} ${toFaDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]} ${toFaDigits(j.jy)}`;
  }, [selectedDayKey, en]);

  return (
    <div className="saba-bcal" dir={en ? 'ltr' : 'rtl'}>
      <div className="saba-bcal-card">
        <div className="saba-bcal-head">
          <div className="saba-bcal-title-wrap">
            <strong className="saba-bcal-month">
              {en ? `${EN_MONTHS[viewM - 1]} ${viewY}` : `${JALALI_MONTHS[viewM - 1]} ${toFaDigits(viewY)}`}
            </strong>
            <span className="saba-bcal-sub">
              {en ? 'Tehran local calendar' : 'تقویم رسمی هجری شمسی · به وقت تهران'}
            </span>
          </div>
          <div className="saba-bcal-controls" dir="ltr">
            <button type="button" className="saba-bcal-nav" aria-label={en ? 'Previous month' : 'ماه قبل'} title={en ? 'Previous month' : 'ماه قبل'} onClick={() => shiftMonth(-1)}>
              <ChevronLeft />
            </button>
            <button type="button" className="saba-bcal-today" onClick={goToday}>
              {en ? 'Today' : 'امروز'}
            </button>
            <button type="button" className="saba-bcal-nav" aria-label={en ? 'Next month' : 'ماه بعد'} title={en ? 'Next month' : 'ماه بعد'} onClick={() => shiftMonth(1)}>
              <ChevronRight />
            </button>
          </div>
        </div>

        <div className="saba-bcal-weekdays">
          {(en ? EN_WEEKDAYS : JALALI_WEEKDAYS).map((w, i) => (
            <span key={w} className={!en && i === 6 ? 'is-fri' : ''}>
              <span className="bcal-wd-full">{w}</span>
              <span className="bcal-wd-short">{en ? w.slice(0, 2) : JALALI_WEEKDAYS_SHORT[i]}</span>
            </span>
          ))}
        </div>

        <div className="saba-bcal-grid">
          {cells.map((c, idx) => {
            if (!c) return <span key={`b-${idx}`} className="saba-bcal-empty" />;
            const count = byDate.get(c.key)?.length || 0;
            const hasSlots = count > 0;
            const isToday = c.key === todayIso;
            const isSelected = c.key === selectedDayKey && hasSlots;
            return (
              <button
                key={c.key}
                type="button"
                disabled={!hasSlots}
                className={`saba-bcal-day ${hasSlots ? 'has-slots' : 'is-disabled'} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${c.isFri ? 'is-fri' : ''}`}
                onClick={() => {
                  setSelectedDayKey(c.key);
                  onSelectSlot('');
                }}
              >
                <span className="saba-bcal-num">{en ? c.dayNum : toFaDigits(c.dayNum)}</span>
                {hasSlots && (
                  <span className="saba-bcal-badge">
                    {en ? `${count}` : `${toFaDigits(count)} نوبت`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="saba-bcal-legend">
          <span><i className="leg-dot is-open" />{en ? 'Available' : 'دارای وقت آزاد'}</span>
          <span><i className="leg-dot is-sel" />{en ? 'Selected day' : 'روز انتخاب‌شده'}</span>
          <span><i className="leg-dot is-today" />{en ? 'Today' : 'امروز'}</span>
        </div>
      </div>

      {daySlots.length > 0 && (
        <div className="saba-bcal-slots">
          <div className="saba-bcal-slots-head">
            <span className="eyebrow">{en ? 'Available start times' : 'ساعت‌های آزاد روز انتخاب‌شده'}</span>
            <h3>{selectedDayTitle}</h3>
          </div>
          <div className="saba-bcal-slot-grid">
            {daySlots.map((s) => {
              const tz = s.branch?.timezone || 'Asia/Tehran';
              const active = s.id === selectedSlotId;
              const startClk = fmtClock(s.starts_at, tz);
              const endClk = fmtClock(s.ends_at, tz);
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  className={`saba-slot-pill ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectSlot(s.id)}
                >
                  <span className="saba-slot-clock">
                    {en ? `${startClk} – ${endClk}` : `ساعت ${startClk} تا ${endClk}`}
                  </span>
                  <span className="saba-slot-meta">
                    {s.mode === 'online' ? (en ? 'Online' : 'آنلاین') : (en ? 'In person' : 'حضوری')}
                    {s.fee_irr ? ` · ${formatFee(s.fee_irr, en)}` : ''}
                  </span>
                  {s.branch && (
                    <span className="saba-slot-branch">{locationLabel(s.branch, en)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
