import { describe, expect, it } from 'vitest';
import { validateAmount, validateGoal, validateTransaction } from './validation';

const draft = {
  kind: 'expense' as const,
  amount: '12.5',
  categoryId: 'food',
  date: '2026-12-29',
  note: '  Lunch ',
};

describe('validateTransaction', () => {
  it('parses a valid draft and trims the note', () =>
    expect(validateTransaction(draft)).toEqual({
      ok: true,
      value: { kind: 'expense', amount: 1250, categoryId: 'food', date: '2026-12-29', note: 'Lunch' },
    }));
  it('returns i18n keys per field', () => {
    const r = validateTransaction({
      ...draft,
      amount: '0',
      categoryId: 'salary',
      date: '2026-02-31',
      note: 'x'.repeat(121),
    });
    expect(r).toEqual({
      ok: false,
      errors: {
        amount: 'error.amount',
        categoryId: 'error.category',
        date: 'error.date',
        note: 'error.note',
      },
    });
  });
});

describe('validateGoal', () => {
  it('allows no deadline', () =>
    expect(validateGoal({ name: ' Trip ', target: '2000', deadline: '' })).toEqual({
      ok: true,
      value: { name: 'Trip', target: 200000, deadline: null },
    }));
  it('needs a name and a target', () =>
    expect(validateGoal({ name: ' ', target: 'x', deadline: 'soon' })).toEqual({
      ok: false,
      errors: { name: 'error.name', target: 'error.amount', deadline: 'error.date' },
    }));
});

it('validates a bare amount', () => {
  expect(validateAmount('٥٠')).toEqual({ ok: true, value: 5000 });
  expect(validateAmount('')).toMatchObject({ ok: false });
});
