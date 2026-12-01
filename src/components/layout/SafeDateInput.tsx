import React, { useEffect, useState } from 'react';
import { Calendar, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (iso: string) => void;
  optional?: boolean;
  ariaLabel?: string;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getDaysInMonth(year: number, month: number): number {
  const safeYear = year >= 1900 && year <= 2099 ? year : 2024;
  const safeMonth = Math.min(12, Math.max(1, month));
  return new Date(safeYear, safeMonth, 0).getDate();
}

function parseIso(iso: string): { y: string; m: string; d: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return { y: '', m: '', d: '' };
  return { y: match[1], m: match[2], d: match[3] };
}

export const SafeDateInput: React.FC<Props> = ({ value, onChange, optional = false, ariaLabel }) => {
  const parsed = parseIso(value);
  const [month, setMonth] = useState(parsed.m);
  const [day, setDay] = useState(parsed.d);
  const [year, setYear] = useState(parsed.y);

  useEffect(() => {
    const next = parseIso(value);
    setMonth(next.m);
    setDay(next.d);
    setYear(next.y);
  }, [value]);

  const commitIfValid = (mStr: string, dStr: string, yStr: string) => {
    if (!mStr && !dStr && !yStr) {
      if (optional) onChange('');
      return;
    }
    if (!mStr || yStr.length !== 4) return;
    const yNum = Math.min(2099, Math.max(1900, Number(yStr) || new Date().getFullYear()));
    const mNum = Math.min(12, Math.max(1, Number(mStr) || 1));
    const maxDay = getDaysInMonth(yNum, mNum);
    const rawDay = Number(dStr) || 1;
    const clampedDay = Math.min(maxDay, Math.max(1, rawDay));
    const clampedDayStr = String(clampedDay).padStart(2, '0');
    const clampedYearStr = String(yNum);
    const clampedMonthStr = String(mNum).padStart(2, '0');

    setDay(clampedDayStr);
    setYear(clampedYearStr);
    setMonth(clampedMonthStr);
    onChange(`${clampedYearStr}-${clampedMonthStr}-${clampedDayStr}`);
  };

  const handleMonthChange = (nextMonth: string) => {
    setMonth(nextMonth);
    if (!nextMonth) {
      if (optional) {
        setDay('');
        setYear('');
        onChange('');
      }
      return;
    }
    const yStr = year.length === 4 ? year : String(new Date().getFullYear());
    if (year.length !== 4) setYear(yStr);
    const dStr = day || '01';
    commitIfValid(nextMonth, dStr, yStr);
  };

  const handleDayChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (!digits) {
      setDay('');
      return;
    }
    const mNum = Number(month) || 1;
    const yNum = year.length === 4 ? Number(year) : new Date().getFullYear();
    const maxDay = getDaysInMonth(yNum, mNum);
    const num = Number(digits);

    if (num > maxDay) {
      const clamped = String(maxDay).padStart(2, '0');
      setDay(clamped);
      if (month && year.length === 4) commitIfValid(month, clamped, year);
      return;
    }
    setDay(digits);
    if (digits.length === 2 && month && year.length === 4) {
      commitIfValid(month, digits, year);
    }
  };

  const handleYearChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setYear(digits);
    if (digits.length === 4 && month) {
      commitIfValid(month, day || '01', digits);
    }
  };

  return (
    <div
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 rounded-xl border border-[var(--border-token)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs"
    >
      <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
      <select
        aria-label="Month"
        value={month}
        onChange={(e) => handleMonthChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent py-0.5 text-xs font-medium outline-none"
      >
        <option value="">Month</option>
        {MONTHS.map((label, idx) => {
          const val = String(idx + 1).padStart(2, '0');
          return (
            <option key={val} value={val}>
              {label}
            </option>
          );
        })}
      </select>

      <input
        aria-label="Day"
        inputMode="numeric"
        maxLength={2}
        placeholder="DD"
        value={day}
        onChange={(e) => handleDayChange(e.target.value)}
        onBlur={() => {
          if (day && month && year.length === 4) commitIfValid(month, day, year);
        }}
        className="w-9 rounded-lg border border-[var(--border-token)] bg-[var(--bg-primary)] py-1 text-center text-xs font-semibold outline-none"
      />

      <input
        aria-label="Year"
        inputMode="numeric"
        maxLength={4}
        placeholder="YYYY"
        value={year}
        onChange={(e) => handleYearChange(e.target.value)}
        onBlur={() => {
          if (year && month) commitIfValid(month, day || '01', year.padStart(4, '0'));
        }}
        className="w-14 rounded-lg border border-[var(--border-token)] bg-[var(--bg-primary)] py-1 text-center text-xs font-semibold outline-none"
      />

      {optional && (month || day || year) && (
        <button
          type="button"
          aria-label="Clear date"
          onClick={() => {
            setMonth('');
            setDay('');
            setYear('');
            onChange('');
          }}
          className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};
