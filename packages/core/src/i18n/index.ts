import { intlLocale } from '../money';
import type { Locale } from '../types';
import { ar, en, type MessageKey } from './messages';

export { ar, en, type MessageKey } from './messages';

export const LOCALES: readonly Locale[] = ['en', 'ar'];

export const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'ar';

export const directionOf = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr');

/** Each language's own name, for the language switcher. */
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', ar: 'العربية' };

const dictionaries: Record<Locale, Record<MessageKey, string>> = { en, ar };

export type Params = Record<string, string | number>;

/** Looks up a message and fills `{placeholders}`. Unknown placeholders are left visible, never dropped. */
export function translate(locale: Locale, key: MessageKey, params?: Params): string {
  const template: string = dictionaries[locale][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export type Translate = (key: MessageKey, params?: Params) => string;

export const translator =
  (locale: Locale): Translate =>
  (key, params) =>
    translate(locale, key, params);

/** `0.237` → `24%` / `24٪`. */
export const formatPercent = (ratio: number, locale: Locale) =>
  new Intl.NumberFormat(intlLocale(locale), { style: 'percent', maximumFractionDigits: 0 }).format(ratio);

export const categoryLabel = (locale: Locale, categoryId: string) =>
  translate(locale, `category.${categoryId}` as MessageKey);
