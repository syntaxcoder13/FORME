export interface DayHours {
  closed?: boolean;
  openMinutes: number;
  closeMinutes: number;
}

export interface TimeWindow {
  startMinutes: number;
  endMinutes: number;
}

// Centralized demonstration studio schedule. Replace with live backend hours before launch.
export const SALON_TIMEZONE = "Asia/Kolkata";
export const BOOKING_HORIZON_DAYS = 60;
export const SLOT_INTERVAL_MINUTES = 30;

// 0 = Sunday ... 6 = Saturday
export const WEEKLY_HOURS: Record<number, DayHours> = {
  0: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  1: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  2: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  3: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  4: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  5: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
  6: { openMinutes: 10 * 60, closeMinutes: 20 * 60 },
};

// Sample daily midday breaks per artist (minutes from midnight).
export const ARTIST_BREAKS: Record<string, TimeWindow[]> = {
  marco: [{ startMinutes: 13 * 60 + 30, endMinutes: 14 * 60 }],
  leo: [{ startMinutes: 14 * 60, endMinutes: 14 * 60 + 30 }],
  sofia: [{ startMinutes: 13 * 60 + 30, endMinutes: 14 * 60 }],
  noah: [{ startMinutes: 14 * 60, endMinutes: 14 * 60 + 30 }],
};

export function formatISODate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function parseISODate(date: string): { year: number; monthIndex: number; day: number } {
  const [y, m, d] = date.split("-").map(Number);
  return { year: y, monthIndex: m - 1, day: d };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, monthIndex: number): number {
  const table = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return table[monthIndex];
}

// Returns 0 = Sunday ... 6 = Saturday independent of host timezone.
export function weekdayOfISO(date: string): number {
  const { year, monthIndex, day } = parseISODate(date);
  return new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
}

// Monday-first index (0 = Mon ... 6 = Sun).
export function mondayIndexOfISO(date: string): number {
  return (weekdayOfISO(date) + 6) % 7;
}

export function addDaysISO(date: string, delta: number): string {
  const { year, monthIndex, day } = parseISODate(date);
  const dt = new Date(Date.UTC(year, monthIndex, day + delta));
  return formatISODate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

export function getSalonNow(timezone = SALON_TIMEZONE, now = new Date()): {
  today: string;
  minutesNow: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? "00";
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return {
    today: `${get("year")}-${get("month")}-${get("day")}`,
    minutesNow: hour * 60 + minute,
  };
}

export function isDateBookable(date: string, today: string, horizonDays = BOOKING_HORIZON_DAYS): boolean {
  const maxDate = addDaysISO(today, horizonDays);
  if (date < today || date > maxDate) return false;
  const hours = WEEKLY_HOURS[weekdayOfISO(date)];
  return Boolean(hours && !hours.closed);
}

export function formatMinutes12h(minutes: number): string {
  const wrapped = ((minutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(wrapped / 60);
  const min = wrapped % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(min).padStart(2, "0")} ${period}`;
}

export function formatReadableDate(date: string): string {
  const { year, monthIndex, day } = parseISODate(date);
  const dt = new Date(Date.UTC(year, monthIndex, day));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function buildMonthLabel(year: number, monthIndex: number): string {
  const dt = new Date(Date.UTC(year, monthIndex, 1));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(dt);
}

export function toStartTimeISO(date: string, startMinutes: number, timezone = SALON_TIMEZONE): string {
  const h = String(Math.floor(startMinutes / 60)).padStart(2, "0");
  const m = String(startMinutes % 60).padStart(2, "0");
  // Asia/Kolkata is fixed UTC+05:30 with no DST.
  const offset = timezone === "Asia/Kolkata" ? "+05:30" : "Z";
  return `${date}T${h}:${m}:00${offset}`;
}
