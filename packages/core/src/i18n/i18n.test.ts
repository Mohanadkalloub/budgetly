import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../categories';
import { ar, categoryLabel, directionOf, en, formatPercent, translate } from './index';

describe('messages', () => {
  it('Arabic has every English key, and nothing extra', () =>
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort()));
  it('keeps the same placeholders in both languages', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      const names = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(names(ar[key]), key).toEqual(names(en[key]));
    }
  });
  it('labels every category', () => {
    for (const c of CATEGORIES) expect(categoryLabel('ar', c.id)).not.toBe(`category.${c.id}`);
  });
});

it('fills placeholders and leaves unknown ones visible', () => {
  expect(translate('en', 'budget.spentOf', { spent: '$5', limit: '$10' })).toBe('$5 of $10');
  expect(translate('en', 'budget.spentOf', { spent: '$5' })).toBe('$5 of {limit}');
});

it('knows text direction', () => {
  expect(directionOf('ar')).toBe('rtl');
  expect(directionOf('en')).toBe('ltr');
});

it('formats percentages', () => expect(formatPercent(0.237, 'en')).toBe('24%'));
