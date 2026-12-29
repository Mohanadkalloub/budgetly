'use client';

import { directionOf, seedOnFirstRun, todayIso, useHydrated, type Settings } from '@budgetly/core';
import { useEffect, type ReactNode } from 'react';
import { budgetStore, useBudget } from '@/lib/store';
import { useThemeName } from '@/lib/theme';
import { AppSkeleton } from './AppSkeleton';

/** Keeps `<html lang dir data-theme>` in step with settings. Same rules as the pre-paint script in layout. */
function useDocumentSettings(locale: Settings['locale']) {
  const theme = useThemeName();
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = directionOf(locale);
    root.dataset.theme = theme;
  }, [locale, theme]);
}

export function Providers({ children }: { children: ReactNode }) {
  const hydrated = useHydrated(budgetStore);
  const locale = useBudget((s) => s.settings.locale);

  useEffect(() => {
    void Promise.resolve(budgetStore.persist.rehydrate()).then(() => seedOnFirstRun(budgetStore, todayIso()));
  }, []);

  useDocumentSettings(locale);

  // Until saved data has loaded we don't know the language or the numbers: show the layout's shape.
  return hydrated ? children : <AppSkeleton />;
}
