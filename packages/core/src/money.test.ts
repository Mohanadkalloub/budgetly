import { describe, expect, it } from 'vitest';
import { centsToInput, formatMoney, normalizeDigits, parseAmount } from './money';

describe('parseAmount', () => {
  it.each([
    ['12', 1200],
    ['12.5', 1250],
    ['12.05', 1205],
    ['1,250.75', 125075],
    [' 3 ', 300],
    ['٣٥٠', 35000], // Arabic-Indic digits from an Arabic keyboard
    ['١٢٫٥', 1250], // Arabic decimal separator
    ['۴۵', 4500], // Persian digits
  ])('%s → %i cents', (input, cents) => expect(parseAmount(input)).toBe(cents));

  it.each(['', '0', '0.00', '-5', 'abc', '1.234', '1e5', '12.', '.5', '99999999999'])('rejects %j', (input) =>
    expect(parseAmount(input)).toBeNull(),
  );
});

describe('formatMoney', () => {
  it('drops decimals for whole amounts and keeps two otherwise', () => {
    expect(formatMoney(125000, 'USD', 'en')).toBe('$1,250');
    expect(formatMoney(1250, 'USD', 'en')).toBe('$12.50');
  });
  it('signs positive amounts on request', () =>
    expect(formatMoney(500, 'USD', 'en', { signed: true })).toBe('+$5'));
  it('formats Arabic with Latin digits', () => {
    const text = formatMoney(125000, 'ILS', 'ar');
    expect(text).toMatch(/1,250|1٬250/);
    expect(text).not.toMatch(/[٠-٩]/);
  });
  it('has a compact form for axes', () =>
    expect(formatMoney(1_250_00, 'USD', 'en', { compact: true })).toBe('$1.3K'));
});

it('round-trips cents to an editable string', () => {
  expect(centsToInput(125000)).toBe('1250');
  expect(centsToInput(1250)).toBe('12.5');
  expect(centsToInput(1205)).toBe('12.05');
  for (const c of [1, 99, 100, 1205, 999999]) expect(parseAmount(centsToInput(c))).toBe(c);
});

it('normalizes mixed digits and separators', () => expect(normalizeDigits('١,٢٣٤٫٥')).toBe('1234.5'));
