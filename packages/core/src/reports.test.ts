import { describe, expect, it } from 'vitest';
import {
  budgetProgress,
  budgetTotals,
  expenseChange,
  filterTransactions,
  goalProgress,
  groupByDay,
  monthlyTrend,
  summarizeMonth,
  totalsByCategory,
} from './reports';
import type { SavingsGoal, Transaction } from './types';

let n = 0;
const tx = (
  kind: Transaction['kind'],
  amount: number,
  categoryId: string,
  date: string,
  note = '',
): Transaction => ({
  id: String(++n),
  kind,
  amount,
  categoryId,
  date,
  note,
});

const data = [
  tx('income', 300000, 'salary', '2026-12-01'),
  tx('expense', 100000, 'housing', '2026-12-02', 'Rent'),
  tx('expense', 20000, 'food', '2026-12-03', 'Groceries'),
  tx('expense', 30000, 'food', '2026-12-10', 'Dinner'),
  tx('expense', 5000, 'transport', '2026-12-10'),
  tx('expense', 80000, 'food', '2026-11-05'),
  tx('income', 300000, 'salary', '2026-11-01'),
];

describe('summarizeMonth', () => {
  it('totals one month only', () => {
    expect(summarizeMonth(data, '2026-12')).toEqual({
      income: 300000,
      expense: 155000,
      net: 145000,
      savingsRate: 145000 / 300000,
      count: 5,
    });
  });
  it('has no savings rate without income', () =>
    expect(summarizeMonth([], '2026-12').savingsRate).toBeNull());
});

it('groups spending by category, largest first, with shares', () => {
  const totals = totalsByCategory(data, '2026-12');
  expect(totals.map((t) => [t.categoryId, t.amount])).toEqual([
    ['housing', 100000],
    ['food', 50000],
    ['transport', 5000],
  ]);
  expect(totals.reduce((a, t) => a + t.share, 0)).toBeCloseTo(1);
});

describe('budgets', () => {
  const progress = budgetProgress(
    { food: 60000, transport: 5000, housing: 90000, health: 10000 },
    data,
    '2026-12',
  );
  const by = Object.fromEntries(progress.map((p) => [p.categoryId, p]));
  it('marks ok / warning (≥80%) / over', () => {
    expect(by.food).toMatchObject({ spent: 50000, remaining: 10000, status: 'warning' });
    expect(by.transport).toMatchObject({ spent: 5000, status: 'warning' });
    expect(by.housing).toMatchObject({ remaining: -10000, status: 'over' });
    expect(by.health).toMatchObject({ spent: 0, status: 'ok' });
  });
  it('sorts the most at-risk first', () => expect(progress[0]!.categoryId).toBe('housing'));
  it('totals', () => expect(budgetTotals(progress)).toMatchObject({ limit: 165000, spent: 155000 }));
});

it('builds a trend including empty months, oldest first', () => {
  expect(monthlyTrend(data, '2026-12', 3)).toEqual([
    { month: '2026-10', income: 0, expense: 0 },
    { month: '2026-11', income: 300000, expense: 80000 },
    { month: '2026-12', income: 300000, expense: 155000 },
  ]);
});

it('compares spending with last month', () => {
  expect(expenseChange(data, '2026-12')).toBeCloseTo(155000 / 80000 - 1);
  expect(expenseChange(data, '2026-11')).toBeNull();
});

it('groups by day, newest first, with the day net', () => {
  const days = groupByDay(data.filter((t) => t.date.startsWith('2026-12')));
  expect(days.map((d) => d.date)).toEqual(['2026-12-10', '2026-12-03', '2026-12-02', '2026-12-01']);
  expect(days[0]!.net).toBe(-35000);
});

it('filters by month, kind, category and note', () => {
  expect(filterTransactions(data, { month: '2026-12', kind: 'expense', categoryId: 'food' })).toHaveLength(2);
  expect(filterTransactions(data, { query: 'GROC' }).map((t) => t.note)).toEqual(['Groceries']);
  expect(filterTransactions(data, { kind: 'all' })).toHaveLength(data.length);
});

describe('goalProgress', () => {
  const goal = (contributions: [number, string][], deadline: string | null = '2027-03-31'): SavingsGoal => ({
    id: 'g',
    name: 'Laptop',
    target: 120000,
    deadline,
    contributions: contributions.map(([amount, date], i) => ({ id: String(i), amount, date })),
  });

  it('spreads what is left over the remaining months, this one included', () => {
    const p = goalProgress(goal([[40000, '2026-11-02']]), '2026-12-15');
    expect(p).toMatchObject({
      saved: 40000,
      remaining: 80000,
      monthsLeft: 4,
      perMonth: 20000,
      status: 'behind',
    });
  });
  it('is on track once this month is covered', () => {
    const p = goalProgress(
      goal([
        [40000, '2026-11-02'],
        [20000, '2026-12-01'],
      ]),
      '2026-12-15',
    );
    expect(p).toMatchObject({ perMonth: 20000, status: 'on_track' });
  });
  it('is done at the target, overdue past the deadline, open without one', () => {
    expect(goalProgress(goal([[120000, '2026-12-01']]), '2026-12-15').status).toBe('done');
    expect(goalProgress(goal([], '2026-11-30'), '2026-12-15').status).toBe('overdue');
    expect(goalProgress(goal([], null), '2026-12-15')).toMatchObject({ status: 'open', perMonth: null });
  });
});
