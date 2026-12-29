import { useSyncExternalStore } from 'react';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { isCategoryId } from './categories';
import { isIsoDate } from './dates';
import { isLocale } from './i18n';
import { isCurrency } from './money';
import { createSampleData } from './sampleData';
import type { Cents, IsoDate, Locale, SavingsGoal, Settings, Transaction, TransactionInput } from './types';

export interface BudgetData {
  transactions: Transaction[];
  /** Monthly limit per expense category. */
  budgets: Record<string, Cents>;
  goals: SavingsGoal[];
  settings: Settings;
  /** True while the data on screen is the generated sample (drives the "sample data" banner). */
  isSample: boolean;
  /** Set once the first-run sample has been offered, so clearing data doesn't bring it back. */
  seeded: boolean;
}

export interface BudgetActions {
  addTransaction(input: TransactionInput): string;
  updateTransaction(id: string, input: TransactionInput): void;
  deleteTransaction(id: string): void;
  setBudget(categoryId: string, limit: Cents | null): void;
  addGoal(goal: { name: string; target: Cents; deadline: IsoDate | null }): string;
  contribute(goalId: string, amount: Cents, date: IsoDate): void;
  deleteGoal(id: string): void;
  updateSettings(patch: Partial<Settings>): void;
  loadSample(today: IsoDate): void;
  clearData(): void;
}

export type BudgetState = BudgetData & BudgetActions;
export type BudgetStore = ReturnType<typeof createBudgetStore>;

export const DEFAULT_SETTINGS: Settings = { currency: 'USD', locale: 'en', theme: 'system' };

export const STORAGE_KEY = 'budgetly';
const VERSION = 1;

const emptyData = (settings: Settings): BudgetData => ({
  transactions: [],
  budgets: {},
  goals: [],
  settings,
  isSample: false,
  seeded: true,
});

const defaultId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Anything read back from storage is untrusted (older versions, manual edits, another tab): keep what is
 * valid and drop the rest instead of crashing the app.
 */
export function sanitize(raw: unknown): Partial<BudgetData> {
  if (!raw || typeof raw !== 'object') return {};
  const r = raw as Record<string, unknown>;
  const transactions = Array.isArray(r.transactions)
    ? (r.transactions as Transaction[])
        .filter(
          (t) =>
            t &&
            typeof t.id === 'string' &&
            (t.kind === 'income' || t.kind === 'expense') &&
            Number.isInteger(t.amount) &&
            t.amount > 0 &&
            isCategoryId(t.categoryId) &&
            isIsoDate(t.date),
        )
        .map((t) => ({ ...t, note: typeof t.note === 'string' ? t.note : '' }))
    : [];
  const budgets: Record<string, Cents> = {};
  if (r.budgets && typeof r.budgets === 'object') {
    for (const [id, limit] of Object.entries(r.budgets as Record<string, unknown>)) {
      if (isCategoryId(id, 'expense') && Number.isInteger(limit) && (limit as number) > 0)
        budgets[id] = limit as number;
    }
  }
  const goals = Array.isArray(r.goals)
    ? (r.goals as SavingsGoal[]).filter(
        (g) =>
          g &&
          typeof g.id === 'string' &&
          typeof g.name === 'string' &&
          Number.isInteger(g.target) &&
          Array.isArray(g.contributions),
      )
    : [];
  const s = (r.settings ?? {}) as Partial<Settings>;
  const settings: Settings = {
    currency: isCurrency(s.currency) ? s.currency : DEFAULT_SETTINGS.currency,
    locale: isLocale(s.locale) ? s.locale : DEFAULT_SETTINGS.locale,
    theme:
      s.theme === 'light' || s.theme === 'dark' || s.theme === 'system' ? s.theme : DEFAULT_SETTINGS.theme,
  };
  return { transactions, budgets, goals, settings, isSample: r.isSample === true, seeded: r.seeded === true };
}

export interface CreateStoreOptions {
  storage: StateStorage;
  /** Web: skip so server and first client render match, then call `store.persist.rehydrate()` after mount. */
  skipHydration?: boolean;
  /** Settings for a brand-new user, e.g. the device language. */
  initialSettings?: Partial<Settings>;
  newId?: () => string;
}

/** The app's single source of truth, persisted on the device. Platform storage is injected. */
export function createBudgetStore({
  storage,
  skipHydration = false,
  initialSettings,
  newId = defaultId,
}: CreateStoreOptions) {
  const startSettings = { ...DEFAULT_SETTINGS, ...initialSettings };
  return createStore<BudgetState>()(
    persist(
      (set, get) => ({
        ...emptyData(startSettings),
        seeded: false,

        addTransaction(input) {
          const id = newId();
          set((s) => ({ transactions: [...s.transactions, { ...input, id }] }));
          return id;
        },
        updateTransaction(id, input) {
          set((s) => ({ transactions: s.transactions.map((t) => (t.id === id ? { ...input, id } : t)) }));
        },
        deleteTransaction(id) {
          set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }));
        },
        setBudget(categoryId, limit) {
          set((s) => {
            const budgets = { ...s.budgets };
            if (limit && limit > 0) budgets[categoryId] = limit;
            else delete budgets[categoryId];
            return { budgets };
          });
        },
        addGoal({ name, target, deadline }) {
          const id = newId();
          set((s) => ({ goals: [...s.goals, { id, name, target, deadline, contributions: [] }] }));
          return id;
        },
        contribute(goalId, amount, date) {
          set((s) => ({
            goals: s.goals.map((g) =>
              g.id === goalId
                ? { ...g, contributions: [...g.contributions, { id: newId(), amount, date }] }
                : g,
            ),
          }));
        },
        deleteGoal(id) {
          set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }));
        },
        updateSettings(patch) {
          set((s) => ({ settings: { ...s.settings, ...patch } }));
        },
        loadSample(today) {
          const { transactions, budgets, goals } = createSampleData(today, get().settings.locale);
          set({ transactions, budgets, goals, isSample: true, seeded: true });
        },
        clearData() {
          set(emptyData(get().settings));
        },
      }),
      {
        name: STORAGE_KEY,
        version: VERSION,
        storage: createJSONStorage(() => storage),
        skipHydration,
        partialize: ({ transactions, budgets, goals, settings, isSample, seeded }) => ({
          transactions,
          budgets,
          goals,
          settings,
          isSample,
          seeded,
        }),
        merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
      },
    ),
  );
}

/** True once persisted data has loaded. Before that, an empty list doesn't mean "no data". */
export function useHydrated(store: BudgetStore): boolean {
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
    () => false,
  );
}

/** First run only: fill the app with sample data so every screen shows what it does. */
export function seedOnFirstRun(store: BudgetStore, today: IsoDate) {
  const s = store.getState();
  if (!s.seeded) s.loadSample(today);
}

export const localeOf = (store: BudgetStore): Locale => store.getState().settings.locale;
