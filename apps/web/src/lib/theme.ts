'use client';

import type { ThemeName } from '@budgetly/core';
import { useSyncExternalStore } from 'react';
import { useBudget } from './store';

const query = '(prefers-color-scheme: dark)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** The theme actually on screen: the saved choice, or the OS setting for "system". */
export function useThemeName(): ThemeName {
  const preference = useBudget((s) => s.settings.theme);
  const systemDark = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}
