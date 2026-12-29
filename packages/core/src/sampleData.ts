import { addMonths, daysInMonth, monthOf } from './dates';
import { translate, type MessageKey } from './i18n';
import type { Cents, IsoDate, Locale, SavingsGoal, Transaction } from './types';

/** Small seeded PRNG (mulberry32): the same "today" always produces the same sample data. */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SampleData {
  transactions: Transaction[];
  budgets: Record<string, Cents>;
  goals: SavingsGoal[];
}

interface Recurring {
  day: number;
  categoryId: string;
  kind: 'expense' | 'income';
  amount: [number, number];
  note: MessageKey;
}

const MONTHLY: Recurring[] = [
  { day: 1, categoryId: 'salary', kind: 'income', amount: [4200, 4200], note: 'sampleNote.salary' },
  { day: 2, categoryId: 'housing', kind: 'expense', amount: [1100, 1100], note: 'sampleNote.rent' },
  { day: 5, categoryId: 'bills', kind: 'expense', amount: [45, 45], note: 'sampleNote.internet' },
  { day: 9, categoryId: 'bills', kind: 'expense', amount: [70, 120], note: 'sampleNote.electricity' },
  { day: 3, categoryId: 'family', kind: 'expense', amount: [250, 350], note: 'sampleNote.family' },
  { day: 6, categoryId: 'charity', kind: 'expense', amount: [40, 80], note: 'sampleNote.charity' },
];

/** Category, amount range (whole currency units), how many per month, and possible notes. */
const VARIABLE: [string, [number, number], [number, number], MessageKey[]][] = [
  ['food', [18, 95], [7, 10], ['sampleNote.groceries', 'sampleNote.restaurant', 'sampleNote.coffee']],
  ['transport', [6, 28], [5, 8], ['sampleNote.taxi']],
  ['shopping', [25, 140], [1, 3], ['sampleNote.clothes']],
  ['entertainment', [12, 45], [1, 3], ['sampleNote.cinema', 'sampleNote.coffee']],
  ['health', [15, 60], [0, 2], ['sampleNote.pharmacy']],
  ['education', [30, 90], [0, 1], ['sampleNote.course']],
];

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Six months of believable activity ending today, plus budgets and two goals, so a first-time visitor
 * (and the hosted demo) sees every screen populated. Notes are written in the current language.
 */
export function createSampleData(today: IsoDate, locale: Locale): SampleData {
  const rand = random(Number(today.replaceAll('-', '')));
  const between = ([min, max]: [number, number]) => min + rand() * (max - min);
  const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!;
  const cents = (units: number) =>
    Math.round(units) * 100 + (rand() < 0.35 ? Math.round(rand() * 9) * 10 : 0);

  const transactions: Transaction[] = [];
  let n = 0;
  const add = (t: Omit<Transaction, 'id'>) => transactions.push({ ...t, id: `sample-${++n}` });

  const currentMonth = monthOf(today);
  const todayDay = Number(today.slice(8, 10));
  for (let offset = -5; offset <= 0; offset++) {
    const month = addMonths(currentMonth, offset);
    const lastDay = offset === 0 ? todayDay : daysInMonth(month);
    const date = (day: number) => `${month}-${pad(Math.min(day, lastDay))}`;

    for (const r of MONTHLY) {
      if (r.day > lastDay) continue;
      add({
        kind: r.kind,
        categoryId: r.categoryId,
        amount: cents(between(r.amount)),
        date: date(r.day),
        note: translate(locale, r.note),
      });
    }
    if (rand() < 0.6 && lastDay >= 15) {
      add({
        kind: 'income',
        categoryId: 'freelance',
        amount: cents(between([350, 900])),
        date: date(10 + Math.floor(rand() * 12)),
        note: translate(locale, 'sampleNote.client'),
      });
    }
    // Scale the current month's variable spending to the days that have passed.
    const share = lastDay / daysInMonth(month);
    for (const [categoryId, range, [minCount, maxCount], notes] of VARIABLE) {
      const count = Math.round(between([minCount, maxCount]) * share);
      for (let i = 0; i < count; i++) {
        add({
          kind: 'expense',
          categoryId,
          amount: cents(between(range)),
          date: date(1 + Math.floor(rand() * lastDay)),
          note: translate(locale, pick(notes)),
        });
      }
    }
  }
  transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const budgets: Record<string, Cents> = {
    food: 650_00,
    transport: 150_00,
    shopping: 200_00,
    entertainment: 90_00,
    bills: 180_00,
    health: 120_00,
  };

  const goals: SavingsGoal[] = [
    {
      id: 'sample-goal-emergency',
      name: translate(locale, 'sampleGoal.emergency'),
      target: 10_000_00,
      deadline: `${addMonths(currentMonth, 9)}-01`,
      contributions: [-5, -4, -3, -2, -1, 0].map((o, i) => ({
        id: `sample-c-${i}`,
        amount: 700_00,
        date: `${addMonths(currentMonth, o)}-${pad(Math.min(3, todayDay))}`,
      })),
    },
    {
      id: 'sample-goal-laptop',
      name: translate(locale, 'sampleGoal.laptop'),
      target: 1_800_00,
      deadline: `${addMonths(currentMonth, 4)}-15`,
      contributions: [-2, -1, 0].map((o, i) => ({
        id: `sample-l-${i}`,
        amount: 250_00,
        date: `${addMonths(currentMonth, o)}-${pad(Math.min(4, todayDay))}`,
      })),
    },
  ];

  return { transactions, budgets, goals };
}
