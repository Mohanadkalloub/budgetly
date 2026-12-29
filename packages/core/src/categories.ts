import type { TransactionKind } from './types';

export interface Category {
  id: string;
  kind: TransactionKind;
  /** Emoji: renders the same on web, iOS and Android with no icon font to ship. */
  icon: string;
  /** Index into the categorical palette in `theme/tokens.ts`. */
  color: number;
}

/** Built-in categories. Labels live in i18n under `category.<id>`. */
export const CATEGORIES: readonly Category[] = [
  { id: 'food', kind: 'expense', icon: '🍽️', color: 0 },
  { id: 'transport', kind: 'expense', icon: '🚌', color: 1 },
  { id: 'housing', kind: 'expense', icon: '🏠', color: 2 },
  { id: 'bills', kind: 'expense', icon: '💡', color: 3 },
  { id: 'shopping', kind: 'expense', icon: '🛍️', color: 4 },
  { id: 'health', kind: 'expense', icon: '🩺', color: 5 },
  { id: 'education', kind: 'expense', icon: '📚', color: 6 },
  { id: 'entertainment', kind: 'expense', icon: '🎬', color: 7 },
  { id: 'family', kind: 'expense', icon: '👨‍👩‍👧', color: 8 },
  { id: 'charity', kind: 'expense', icon: '🤲', color: 9 },
  { id: 'other_expense', kind: 'expense', icon: '📦', color: 10 },
  { id: 'salary', kind: 'income', icon: '💼', color: 0 },
  { id: 'freelance', kind: 'income', icon: '💻', color: 1 },
  { id: 'gifts', kind: 'income', icon: '🎁', color: 4 },
  { id: 'other_income', kind: 'income', icon: '➕', color: 10 },
];

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));

const UNKNOWN: Category = { id: 'other_expense', kind: 'expense', icon: '📦', color: 10 };

/** Never undefined: data from an older version with a removed category still renders. */
export const getCategory = (id: string): Category => byId.get(id) ?? UNKNOWN;

export const isCategoryId = (id: unknown, kind?: TransactionKind): id is string =>
  typeof id === 'string' && byId.has(id) && (kind === undefined || byId.get(id)?.kind === kind);

export const categoriesOf = (kind: TransactionKind) => CATEGORIES.filter((c) => c.kind === kind);
