import { describe, expect, it } from 'vitest';
import { addDays, addMonths, daysInMonth, formatMonth, isIsoDate, monthsBetween, todayIso } from './dates';

describe('months', () => {
  it('adds across year boundaries', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-03', -14)).toBe('2025-01');
  });
  it('counts months between', () => {
    expect(monthsBetween('2026-11', '2027-02')).toBe(3);
    expect(monthsBetween('2027-02', '2026-11')).toBe(-3);
  });
  it('knows month lengths, leap years included', () => {
    expect(daysInMonth('2028-02')).toBe(29);
    expect(daysInMonth('2027-02')).toBe(28);
    expect(daysInMonth('2026-12')).toBe(31);
  });
});

describe('days', () => {
  it('adds days across months', () => expect(addDays('2026-12-30', 3)).toBe('2027-01-02'));
  it('uses the local calendar day', () =>
    expect(todayIso(new Date(2026, 11, 29, 23, 59))).toBe('2026-12-29'));
  it.each([
    ['2026-12-29', true],
    ['2026-02-30', false],
    ['2026-13-01', false],
    ['26-12-29', false],
    [42, false],
  ])('isIsoDate(%j) = %s', (v, ok) => expect(isIsoDate(v)).toBe(ok));
});

it('formats months in both languages', () => {
  expect(formatMonth('2026-12', 'en')).toBe('December 2026');
  expect(formatMonth('2026-12', 'ar')).toContain('2026');
});
