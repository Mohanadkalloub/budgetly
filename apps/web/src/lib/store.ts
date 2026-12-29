'use client';

import {
  createBudgetStore,
  formatMoney,
  translator,
  type BudgetState,
  type FormatMoneyOptions,
  type Translate,
} from '@budgetly/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import type { StateStorage } from 'zustand/middleware';

/** localStorage, but never throwing: private mode, full quota or a sandboxed iframe must not break the app. */
const safeLocalStorage: StateStorage = {
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable: the session still works, it just won't persist.
    }
  },
  removeItem: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

const browserLocale = () =>
  typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';

/**
 * One store for the app. Hydration is skipped on creation so the server render and the first client
 * render match; `Providers` rehydrates after mount.
 */
export const budgetStore = createBudgetStore({
  storage: safeLocalStorage,
  skipHydration: true,
  initialSettings: { locale: browserLocale() },
});

export const useBudget = <T>(selector: (s: BudgetState) => T): T => useStore(budgetStore, selector);

export const useSettings = () => useBudget((s) => s.settings);

export function useT(): Translate {
  const locale = useBudget((s) => s.settings.locale);
  return useMemo(() => translator(locale), [locale]);
}

/** `money(cents)` in the user's currency and language. */
export function useMoney() {
  const { currency, locale } = useSettings();
  return useMemo(
    () => (amount: number, options?: FormatMoneyOptions) => formatMoney(amount, currency, locale, options),
    [currency, locale],
  );
}
