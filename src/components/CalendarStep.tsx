import { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import { formatIsoDate } from '../data/templates';

interface CalendarStepProps {
  selectedDates: string[];
  onToggleDate: (isoDate: string) => void;
  onRemoveDate: (isoDate: string) => void;
  onClearAll: () => void;
  onProcessWithDates: () => void;
  onGenerateWithoutDates: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function CalendarStep({
  selectedDates,
  onToggleDate,
  onRemoveDate,
  onClearAll,
  onProcessWithDates,
  onGenerateWithoutDates,
}: CalendarStepProps) {
  const today = useMemo(() => new Date(), []);
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState<number>(() => today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => today.getMonth());

  const selectedSet = useMemo(() => new Set(selectedDates), [selectedDates]);
  const sortedDates = useMemo(() => [...selectedDates].sort(), [selectedDates]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#E2E8F0] sm:text-2xl">
          Select Absent Dates
        </h2>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Tap one or more dates on the calendar to include in your application, or skip dates if not needed.
        </p>
      </div>

      {/* Calendar Panel */}
      <div className="liquid-glass-subtle rounded-[24px] p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100/90 text-slate-700 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-indigo-50 hover:text-[#4F46E5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 text-base font-semibold text-[#0F172A] dark:text-[#E2E8F0] sm:text-lg">
            <CalendarDays className="h-4 w-4 text-[#4F46E5] dark:text-indigo-400" />
            <span>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
          </div>

          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100/90 text-slate-700 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-indigo-50 hover:text-[#4F46E5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-white/10 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-200"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#64748B] dark:text-slate-400">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return <div key={`empty-${idx}`} className="h-11" />;
            }

            const isSelected = selectedSet.has(cell.iso);
            const isToday = cell.iso === todayIso;

            return (
              <div key={cell.iso} className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onToggleDate(cell.iso!)}
                  aria-pressed={isSelected}
                  aria-label={`Select ${formatIsoDate(cell.iso, 'en')}`}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A] ${
                    isSelected
                      ? 'bg-[#4F46E5] text-white shadow-sm hover:bg-indigo-700 active:scale-95'
                      : isToday
                        ? 'ring-2 ring-[#4F46E5] text-[#4F46E5] hover:bg-indigo-50/80 dark:text-indigo-300 dark:hover:bg-indigo-500/15'
                        : 'text-[#0F172A] hover:bg-slate-200/70 active:scale-95 dark:text-[#E2E8F0] dark:hover:bg-white/10'
                  }`}
                >
                  {cell.day}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Dates Chips */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0]">
            Marked Dates{' '}
            <span className="tabular-nums text-[#64748B] dark:text-slate-400">
              ({sortedDates.length})
            </span>
          </span>
          {sortedDates.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#F43F5E] transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E] dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        {sortedDates.length === 0 ? (
          <p className="rounded-2xl bg-slate-100/70 px-4 py-3 text-sm text-[#64748B] dark:bg-white/5 dark:text-slate-400">
            No dates selected yet. Tap dates above to mark them.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {sortedDates.map((iso) => (
              <div
                key={iso}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 py-1 pl-3.5 pr-1.5 text-xs font-medium text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200 sm:text-sm"
              >
                <span className="tabular-nums">{formatIsoDate(iso, 'en')}</span>
                <button
                  type="button"
                  onClick={() => onRemoveDate(iso)}
                  aria-label={`Remove ${formatIsoDate(iso, 'en')}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#F43F5E] transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F5E] dark:hover:bg-rose-500/20"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Actions */}
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onGenerateWithoutDates}
          className="inline-flex min-h-[46px] items-center justify-center rounded-2xl bg-indigo-50 px-5 py-2.5 text-sm font-semibold text-[#4F46E5] whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
        >
          Generate without dates
        </button>

        <button
          type="button"
          disabled={sortedDates.length === 0}
          onClick={onProcessWithDates}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#4F46E5] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F1A]"
        >
          <span>Process</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
