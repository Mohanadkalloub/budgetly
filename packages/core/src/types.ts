/** Money is always an integer number of minor units (cents) so sums never drift. */
export type Cents = number;

/** Calendar date without time or zone: `YYYY-MM-DD`. Transactions belong to a day, not an instant. */
export type IsoDate = string;

/** Calendar month: `YYYY-MM`. */
export type MonthKey = string;

export type TransactionKind = 'expense' | 'income';

export interface Transaction {
  id: string;
  kind: TransactionKind;
  amount: Cents;
  categoryId: string;
  date: IsoDate;
  note: string;
}

export type TransactionInput = Omit<Transaction, 'id'>;

export interface GoalContribution {
  id: string;
  amount: Cents;
  date: IsoDate;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: Cents;
  /** Optional target date; without one the goal has no monthly pace. */
  deadline: IsoDate | null;
  contributions: GoalContribution[];
}

export type Locale = 'en' | 'ar';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  currency: string;
  locale: Locale;
  theme: ThemePreference;
}
