import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createBudgetStore,
  formatMoney,
  translator,
  type BudgetState,
  type FormatMoneyOptions,
  type Translate,
} from '@budgetly/core';
import { getLocales } from 'expo-localization';
import { useMemo } from 'react';
import { useStore } from 'zustand';

const deviceLocale = () => (getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en');

/** The app's data, persisted on the device. Same store and rules as the web app. */
export const budgetStore = createBudgetStore({
  storage: AsyncStorage,
  initialSettings: { locale: deviceLocale() },
});

export const useBudget = <T>(selector: (s: BudgetState) => T): T => useStore(budgetStore, selector);

export const useSettings = () => useBudget((s) => s.settings);

export function useT(): Translate {
  const locale = useBudget((s) => s.settings.locale);
  return useMemo(() => translator(locale), [locale]);
}

export function useMoney() {
  const { currency, locale } = useSettings();
  return useMemo(
    () => (amount: number, options?: FormatMoneyOptions) => formatMoney(amount, currency, locale, options),
    [currency, locale],
  );
}

export const useIsRtl = () => useBudget((s) => s.settings.locale === 'ar');
