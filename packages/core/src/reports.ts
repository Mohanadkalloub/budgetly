import { addMonths, monthOf, monthsBetween } from './dates';
import type { Cents, IsoDate, MonthKey, SavingsGoal, Transaction, TransactionKind } from './types';

export interface MonthSummary {
  income: Cents;
  expense: Cents;
  net: Cents;
  /** Share of income kept (net / income); `null` when there was no income. */
  savingsRate: number | null;
  count: number;
}

const inMonth = (month: MonthKey) => (t: Transaction) => monthOf(t.date) === month;

export function summarizeMonth(transactions: readonly Transaction[], month: MonthKey): MonthSummary {
  let income = 0;
  let expense = 0;
  let count = 0;
  for (const t of transactions) {
    if (monthOf(t.date) !== month) continue;
    count++;
    if (t.kind === 'income') income += t.amount;
    else expense += t.amount;
  }
  const net = income - expense;
  return { income, expense, net, savingsRate: income > 0 ? net / income : null, count };
}

export interface CategoryTotal {
  categoryId: string;
  amount: Cents;
  /** 0..1 of the month's total for this kind. */
  share: number;
}

/** Totals per category for one month, largest first. */
export function totalsByCategory(
  transactions: readonly Transaction[],
  month: MonthKey,
  kind: TransactionKind = 'expense',
): CategoryTotal[] {
  const totals = new Map<string, Cents>();
  for (const t of transactions) {
    if (t.kind !== kind || monthOf(t.date) !== month) continue;
    totals.set(t.categoryId, (totals.get(t.categoryId) ?? 0) + t.amount);
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0);
  return [...totals]
    .map(([categoryId, amount]) => ({ categoryId, amount, share: sum ? amount / sum : 0 }))
    .sort((a, b) => b.amount - a.amount || a.categoryId.localeCompare(b.categoryId));
}

export type BudgetStatus = 'ok' | 'warning' | 'over';

/** Spending at or above this share of a budget shows as a warning. */
export const BUDGET_WARNING_RATIO = 0.8;

export interface BudgetProgress {
  categoryId: string;
  limit: Cents;
  spent: Cents;
  /** Negative when over budget. */
  remaining: Cents;
  ratio: number;
  status: BudgetStatus;
}

export const budgetStatusOf = (spent: Cents, limit: Cents): BudgetStatus =>
  spent > limit ? 'over' : spent >= limit * BUDGET_WARNING_RATIO ? 'warning' : 'ok';

/** Progress of every budgeted category this month; the most at-risk first. */
export function budgetProgress(
  budgets: Readonly<Record<string, Cents>>,
  transactions: readonly Transaction[],
  month: MonthKey,
): BudgetProgress[] {
  const spentBy = new Map(totalsByCategory(transactions, month).map((c) => [c.categoryId, c.amount]));
  return Object.entries(budgets)
    .map(([categoryId, limit]) => {
      const spent = spentBy.get(categoryId) ?? 0;
      return {
        categoryId,
        limit,
        spent,
        remaining: limit - spent,
        ratio: limit > 0 ? spent / limit : 0,
        status: budgetStatusOf(spent, limit),
      };
    })
    .sort((a, b) => b.ratio - a.ratio || a.categoryId.localeCompare(b.categoryId));
}

export function budgetTotals(progress: readonly BudgetProgress[]) {
  const limit = progress.reduce((a, p) => a + p.limit, 0);
  const spent = progress.reduce((a, p) => a + p.spent, 0);
  return { limit, spent, remaining: limit - spent, ratio: limit ? spent / limit : 0 };
}

export interface MonthTrend {
  month: MonthKey;
  income: Cents;
  expense: Cents;
}

/** `count` months ending with `endMonth`, oldest first, including empty months. */
export function monthlyTrend(
  transactions: readonly Transaction[],
  endMonth: MonthKey,
  count: number,
): MonthTrend[] {
  const months = Array.from({ length: count }, (_, i) => addMonths(endMonth, i - count + 1));
  const rows = new Map(months.map((month) => [month, { month, income: 0, expense: 0 }]));
  for (const t of transactions) {
    const row = rows.get(monthOf(t.date));
    if (row) row[t.kind] += t.amount;
  }
  return months.map((m) => rows.get(m)!);
}

/** Relative change in spending vs the previous month; `null` when last month had none. */
export function expenseChange(transactions: readonly Transaction[], month: MonthKey): number | null {
  const now = summarizeMonth(transactions, month).expense;
  const before = summarizeMonth(transactions, addMonths(month, -1)).expense;
  return before > 0 ? (now - before) / before : null;
}

export interface DayGroup {
  date: IsoDate;
  items: Transaction[];
  /** Income minus expense for the day. */
  net: Cents;
}

/** Newest day first; within a day, the order they were added (latest first). */
export function groupByDay(transactions: readonly Transaction[]): DayGroup[] {
  const groups = new Map<IsoDate, Transaction[]>();
  for (const t of transactions) {
    const list = groups.get(t.date);
    if (list) list.push(t);
    else groups.set(t.date, [t]);
  }
  return [...groups]
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([date, items]) => ({
      date,
      items: [...items].reverse(),
      net: items.reduce((sum, t) => sum + (t.kind === 'income' ? t.amount : -t.amount), 0),
    }));
}

export interface TransactionFilter {
  month?: MonthKey;
  kind?: TransactionKind | 'all';
  categoryId?: string | null;
  /** Matches the note (case-insensitive). Category labels are matched by the UI, which knows the locale. */
  query?: string;
}

export function filterTransactions(
  transactions: readonly Transaction[],
  f: TransactionFilter,
): Transaction[] {
  const q = f.query?.trim().toLowerCase();
  return transactions.filter(
    (t) =>
      (!f.month || inMonth(f.month)(t)) &&
      (!f.kind || f.kind === 'all' || t.kind === f.kind) &&
      (!f.categoryId || t.categoryId === f.categoryId) &&
      (!q || t.note.toLowerCase().includes(q)),
  );
}

export type GoalStatus = 'done' | 'on_track' | 'behind' | 'overdue' | 'open';

export interface GoalProgress {
  saved: Cents;
  remaining: Cents;
  ratio: number;
  /** What to set aside each month (including this one) to hit the deadline; `null` without a deadline. */
  perMonth: Cents | null;
  monthsLeft: number | null;
  status: GoalStatus;
}

/**
 * "On track" means this month's contributions already cover this month's share of what's left.
 * It answers the question the user has: "have I done enough this month?"
 */
export function goalProgress(goal: SavingsGoal, today: IsoDate): GoalProgress {
  const saved = goal.contributions.reduce((a, c) => a + c.amount, 0);
  const remaining = Math.max(goal.target - saved, 0);
  const ratio = goal.target > 0 ? Math.min(saved / goal.target, 1) : 0;
  if (remaining === 0) return { saved, remaining, ratio, perMonth: 0, monthsLeft: 0, status: 'done' };
  if (!goal.deadline) return { saved, remaining, ratio, perMonth: null, monthsLeft: null, status: 'open' };
  if (goal.deadline < today)
    return { saved, remaining, ratio, perMonth: remaining, monthsLeft: 0, status: 'overdue' };

  const month = monthOf(today);
  const monthsLeft = monthsBetween(month, monthOf(goal.deadline)) + 1;
  const thisMonth = goal.contributions
    .filter((c) => monthOf(c.date) === month)
    .reduce((a, c) => a + c.amount, 0);
  const remainingBeforeThisMonth = remaining + thisMonth;
  const perMonth = Math.ceil(remainingBeforeThisMonth / monthsLeft);
  return {
    saved,
    remaining,
    ratio,
    perMonth,
    monthsLeft,
    status: thisMonth >= perMonth ? 'on_track' : 'behind',
  };
}
