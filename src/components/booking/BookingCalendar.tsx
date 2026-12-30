"use client";

import { useMemo, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDaysISO,
  BOOKING_HORIZON_DAYS,
  buildMonthLabel,
  daysInMonth,
  formatISODate,
  getSalonNow,
  isDateBookable,
  mondayIndexOfISO,
  parseISODate,
  SALON_TIMEZONE,
} from "@/lib/booking/businessHours";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function subscribeNoop() {
  return () => {};
}

export function BookingCalendar({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}) {
  // Hydration-safe dynamic salon date (never hardcoded month/year).
  const today = useSyncExternalStore(
    subscribeNoop,
    () => getSalonNow(SALON_TIMEZONE).today,
    () => null,
  );

  const [monthOffset, setMonthOffset] = useState(0);

  const viewMonth = useMemo(() => {
    const base = today ? parseISODate(today) : { year: 2026, monthIndex: 0, day: 1 };
    const total = base.year * 12 + base.monthIndex + monthOffset;
    return {
      year: Math.floor(total / 12),
      monthIndex: ((total % 12) + 12) % 12,
    };
  }, [today, monthOffset]);

  const maxDate = today ? addDaysISO(today, BOOKING_HORIZON_DAYS) : null;
  const maxMonthParts = maxDate ? parseISODate(maxDate) : null;
  const canPrev = monthOffset > 0;
  const canNext = maxMonthParts
    ? viewMonth.year * 12 + viewMonth.monthIndex < maxMonthParts.year * 12 + maxMonthParts.monthIndex
    : false;

  const cells = useMemo(() => {
    const count = daysInMonth(viewMonth.year, viewMonth.monthIndex);
    const firstIso = formatISODate(viewMonth.year, viewMonth.monthIndex, 1);
    const leadingBlanks = mondayIndexOfISO(firstIso);
    const list: Array<{ iso: string; day: number; bookable: boolean } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) list.push(null);
    for (let day = 1; day <= count; day++) {
      const iso = formatISODate(viewMonth.year, viewMonth.monthIndex, day);
      const bookable = today ? isDateBookable(iso, today, BOOKING_HORIZON_DAYS) : false;
      list.push({ iso, day, bookable });
    }
    return list;
  }, [viewMonth, today]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, iso: string) {
    const deltas: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const delta = deltas[event.key];
    if (delta === undefined || !today) return;
    event.preventDefault();
    const candidate = addDaysISO(iso, delta);
    if (!isDateBookable(candidate, today, BOOKING_HORIZON_DAYS)) return;
    const { year, monthIndex } = parseISODate(candidate);
    const base = parseISODate(today);
    const nextOffset = (year - base.year) * 12 + (monthIndex - base.monthIndex);
    if (nextOffset !== monthOffset) setMonthOffset(nextOffset);
    onSelectDate(candidate);
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>(`[data-cal-date="${candidate}"]`)?.focus();
    });
  }

  return (
    <div className="bk-calendar" aria-label="Choose a date">
      <div className="bk-cal-head">
        <button
          type="button"
          className="bk-cal-nav"
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => setMonthOffset(m => Math.max(0, m - 1))}
        >
          <ChevronLeft size={18} aria-hidden />
        </button>
        <span className="bk-cal-month" aria-live="polite">
          {today ? buildMonthLabel(viewMonth.year, viewMonth.monthIndex) : "Loading calendar…"}
        </span>
        <button
          type="button"
          className="bk-cal-nav"
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => setMonthOffset(m => m + 1)}
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>

      <div className="bk-cal-weekdays" aria-hidden="true">
        {WEEKDAYS.map(day => <span key={day}>{day}</span>)}
      </div>

      <div className="bk-cal-grid" role="grid" aria-label="Dates">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`blank-${idx}`} className="bk-cal-blank" aria-hidden="true" />;
          const isSelected = selectedDate === cell.iso;
          const isToday = today === cell.iso;
          return (
            <button
              key={cell.iso}
              type="button"
              data-cal-date={cell.iso}
              className="bk-cal-day"
              data-selected={isSelected || undefined}
              data-today={isToday || undefined}
              aria-pressed={isSelected}
              aria-label={`${cell.iso}${isToday ? " (Today)" : ""}${cell.bookable ? "" : " (Unavailable)"}`}
              disabled={!cell.bookable}
              onClick={() => onSelectDate(cell.iso)}
              onKeyDown={e => handleKey(e, cell.iso)}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
      <p className="bk-cal-note">Timezone: {SALON_TIMEZONE} · Up to {BOOKING_HORIZON_DAYS} days ahead</p>
    </div>
  );
}
