import type { Cents, Locale } from './types';

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'ILS', 'JOD', 'AED', 'SAR', 'EGP'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const isCurrency = (value: unknown): value is Currency =>
  typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);

/** Largest amount a single entry may hold (1 billion). Guards against pasted garbage. */
export const MAX_AMOUNT: Cents = 1_000_000_000_00;

/**
 * Intl tag for a UI locale. Arabic keeps Latin digits (`nu-latn`): it is what most users in the region
 * type, and it keeps amounts in charts and lists easy to compare.
 */
export const intlLocale = (locale: Locale) => (locale === 'ar' ? 'ar-u-nu-latn' : 'en-US');

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(locale: Locale, currency: string, fraction: 0 | 2, compact: boolean) {
  const key = `${locale}|${currency}|${fraction}|${compact}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(intlLocale(locale), {
      style: 'currency',
      currency,
      minimumFractionDigits: compact ? 0 : fraction,
      maximumFractionDigits: compact ? 1 : fraction,
      ...(compact ? { notation: 'compact' as const } : {}),
    });
    formatters.set(key, f);
  }
  return f;
}

export interface FormatMoneyOptions {
  /** Short form for chart axes: `$1.2K`. */
  compact?: boolean;
  /** Prefix positive values with `+` (for income rows). */
  signed?: boolean;
}

/** Whole amounts render without decimals (`$1,250`), others with two (`$12.50`). */
export function formatMoney(
  amount: Cents,
  currency: string,
  locale: Locale,
  { compact = false, signed = false }: FormatMoneyOptions = {},
): string {
  const fraction = amount % 100 === 0 ? 0 : 2;
  const text = formatter(locale, currency, fraction, compact).format(amount / 100);
  return signed && amount > 0 ? `+${text}` : text;
}

const ARABIC_INDIC = /[\u0660-\u0669]/g;
const EXTENDED_ARABIC_INDIC = /[\u06F0-\u06F9]/g;

/** Turns any digits a phone keyboard may produce (Arabic-Indic, Persian) into ASCII. */
export function normalizeDigits(text: string): string {
  return text
    .replace(ARABIC_INDIC, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(EXTENDED_ARABIC_INDIC, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, '.') // Arabic decimal separator
    .replace(/[\u066C,\s]/g, ''); // Arabic thousands separator, commas, spaces
}

/**
 * Parses what a user typed into an amount field. Returns cents, or `null` when the text isn't a positive
 * amount with at most two decimals. Never throws: invalid input is a form state, not an error.
 */
export function parseAmount(text: string): Cents | null {
  const clean = normalizeDigits(text.trim());
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const [whole = '0', fraction = ''] = clean.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return cents > 0 && cents <= MAX_AMOUNT ? cents : null;
}

/** Cents back to an editable string: `1250` → `"12.5"`, `120000` → `"1200"`. */
export function centsToInput(amount: Cents): string {
  return amount % 100 === 0 ? String(amount / 100) : (amount / 100).toFixed(2).replace(/0$/, '');
}
