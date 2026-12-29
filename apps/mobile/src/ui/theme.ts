import { categoryColor, paletteOf, type Palette, type ThemeName } from '@budgetly/core';
import { useColorScheme } from 'react-native';
import { useBudget } from '@/lib/store';

export { radius, space } from '@budgetly/core';
export type { Palette, ThemeName };

/** Active theme: the saved choice, or the phone's setting for "system" (live). */
export function useThemeName(): ThemeName {
  const system = useColorScheme();
  const preference = useBudget((s) => s.settings.theme);
  if (preference !== 'system') return preference;
  return system === 'dark' ? 'dark' : 'light';
}

export const useColors = (): Palette => paletteOf(useThemeName());

export const useCategoryColor = (index: number) => categoryColor(useThemeName(), index);

export const type = {
  hero: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.4 },
  heading: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '500' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  numeric: { fontVariant: ['tabular-nums' as const] },
};

/**
 * Themed StyleSheet, cached per theme:
 *   const useStyles = createStyles((c) => StyleSheet.create({ title: { color: c.text } }));
 */
export function createStyles<T>(factory: (colors: Palette) => T) {
  const cache = new Map<ThemeName, T>();
  return function useStyles(): T {
    const name = useThemeName();
    let styles = cache.get(name);
    if (!styles) {
      styles = factory(paletteOf(name));
      cache.set(name, styles);
    }
    return styles;
  };
}
