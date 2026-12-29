import { beforeEach, describe, expect, it } from 'vitest';
import type { StateStorage } from 'zustand/middleware';
import { createSampleData } from './sampleData';
import { createBudgetStore, sanitize, seedOnFirstRun, STORAGE_KEY } from './store';
import { summarizeMonth } from './reports';

const memory = (): StateStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
};

let ids = 0;
const make = (storage = memory()) => ({
  storage,
  store: createBudgetStore({ storage, newId: () => `id-${++ids}` }),
});

describe('store', () => {
  beforeEach(() => (ids = 0));

  it('adds, updates and deletes transactions, and persists them', () => {
    const { storage, store } = make();
    const id = store
      .getState()
      .addTransaction({ kind: 'expense', amount: 500, categoryId: 'food', date: '2026-12-29', note: '' });
    store.getState().updateTransaction(id, {
      kind: 'expense',
      amount: 700,
      categoryId: 'food',
      date: '2026-12-29',
      note: 'x',
    });
    expect(store.getState().transactions).toEqual([
      { id, kind: 'expense', amount: 700, categoryId: 'food', date: '2026-12-29', note: 'x' },
    ]);
    expect(JSON.parse(storage.data.get(STORAGE_KEY)!).state.transactions).toHaveLength(1);
    store.getState().deleteTransaction(id);
    expect(store.getState().transactions).toEqual([]);
  });

  it('sets and removes budgets', () => {
    const { store } = make();
    store.getState().setBudget('food', 50000);
    store.getState().setBudget('transport', 9000);
    store.getState().setBudget('food', null);
    expect(store.getState().budgets).toEqual({ transport: 9000 });
  });

  it('records goal contributions', () => {
    const { store } = make();
    const id = store.getState().addGoal({ name: 'Trip', target: 100000, deadline: null });
    store.getState().contribute(id, 2500, '2026-12-29');
    expect(store.getState().goals[0]!.contributions).toEqual([
      { id: expect.any(String), amount: 2500, date: '2026-12-29' },
    ]);
  });

  it('seeds sample data once, and clearing keeps settings and never re-seeds', () => {
    const { store } = make();
    store.getState().updateSettings({ currency: 'ILS', locale: 'ar' });
    seedOnFirstRun(store, '2026-12-29');
    expect(store.getState()).toMatchObject({ isSample: true, seeded: true });
    expect(store.getState().transactions.length).toBeGreaterThan(50);
    store.getState().clearData();
    seedOnFirstRun(store, '2026-12-29');
    expect(store.getState()).toMatchObject({
      transactions: [],
      isSample: false,
      settings: { currency: 'ILS', locale: 'ar' },
    });
  });

  it('restores from storage and drops invalid records', async () => {
    const storage = memory();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: {
          transactions: [
            { id: 'a', kind: 'expense', amount: 100, categoryId: 'food', date: '2026-12-01', note: 'ok' },
            { id: 'b', kind: 'expense', amount: -5, categoryId: 'food', date: '2026-12-01' },
            { id: 'c', kind: 'expense', amount: 100, categoryId: 'nope', date: '2026-12-01' },
          ],
          budgets: { food: 100, salary: 100, transport: 'x' },
          settings: { currency: 'XXX', locale: 'ar', theme: 'dark' },
          seeded: true,
        },
      }),
    );
    const store = createBudgetStore({ storage });
    await store.persist.rehydrate();
    expect(store.getState().transactions.map((t) => t.id)).toEqual(['a']);
    expect(store.getState().budgets).toEqual({ food: 100 });
    expect(store.getState().settings).toEqual({ currency: 'USD', locale: 'ar', theme: 'dark' });
  });

  it('sanitize tolerates garbage', () => expect(sanitize('nope')).toEqual({}));
});

describe('sample data', () => {
  it('is deterministic for a given day', () =>
    expect(createSampleData('2026-12-29', 'en')).toEqual(createSampleData('2026-12-29', 'en')));
  it('never goes past today and earns more than it spends', () => {
    const { transactions } = createSampleData('2026-12-29', 'en');
    expect(transactions.every((t) => t.date <= '2026-12-29')).toBe(true);
    for (const month of ['2026-08', '2026-09', '2026-10', '2026-11']) {
      const s = summarizeMonth(transactions, month);
      expect(s.net, month).toBeGreaterThan(0);
    }
  });
  it('works on the first of the month', () => {
    const { transactions } = createSampleData('2027-01-01', 'ar');
    expect(transactions.filter((t) => t.date.startsWith('2027-01')).length).toBeGreaterThan(0);
    expect(transactions.every((t) => t.date <= '2027-01-01')).toBe(true);
  });
});
