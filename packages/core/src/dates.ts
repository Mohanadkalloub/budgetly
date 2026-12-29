import { intlLocale } from './money';
import type { IsoDate, Locale, MonthKey } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Today in the device's own calendar (not UTC), so a late-evening entry lands on the right day. */
export function todayIso(now: Date = new Date()): IsoDate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const isIsoDate = (value: unknown): value is IsoDate =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.UTC(+value.slice(0, 4), +value.slice(5, 7) - 1, +value.slice(8, 10))) &&
  +value.slice(5, 7) >= 1 &&
  +value.slice(5, 7) <= 12 &&
  +value.slice(8, 10) >= 1 &&
  +value.slice(8, 10) <= daysInMonth(value.slice(0, 7));

export const monthOf = (date: IsoDate): MonthKey => date.slice(0, 7);

export function addMonths(month: MonthKey, delta: number): MonthKey {
  const index = +month.slice(0, 4) * 12 + (+month.slice(5, 7) - 1) + delta;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

/** Whole months from `from` to `to` (negative when `to` is earlier). */
export const monthsBetween = (from: MonthKey, to: MonthKey) =>
  (+to.slice(0, 4) - +from.slice(0, 4)) * 12 + (+to.slice(5, 7) - +from.slice(5, 7));

export function daysInMonth(month: MonthKey): number {
  return new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
}

/** Calendar maths in UTC: dates have no time, so the device's zone must not shift them. */
const toUtc = (date: IsoDate) =>
  new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)));

export function addDays(date: IsoDate, delta: number): IsoDate {
  const d = toUtc(date);
  d.setUTCDate(d.getUTCDate() + delta);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();
function dateFormatter(locale: Locale, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let f = dateFormatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: 'UTC' });
    dateFormatters.set(key, f);
  }
  return f;
}

/** `December 2026` / `ديسمبر 2026`. */
export const formatMonth = (month: MonthKey, locale: Locale) =>
  dateFormatter(locale, { month: 'long', year: 'numeric' }).format(toUtc(`${month}-01`));

/** `Dec` / `ديسمبر`, for chart labels. */
export const formatMonthShort = (month: MonthKey, locale: Locale) =>
  dateFormatter(locale, { month: 'short' }).format(toUtc(`${month}-01`));

/** `Tue, Dec 29` / `الثلاثاء، 29 ديسمبر`. */
export const formatDay = (date: IsoDate, locale: Locale) =>
  dateFormatter(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(toUtc(date));

/** `Mar 2027`, for goal deadlines. */
export const formatShortDate = (date: IsoDate, locale: Locale) =>
  dateFormatter(locale, { month: 'short', day: 'numeric', year: 'numeric' }).format(toUtc(date));
