/** Design tokens shared by web (as CSS variables) and mobile (as style values). */

export interface Palette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  primary: string;
  primaryText: string;
  primarySoft: string;
  income: string;
  incomeSoft: string;
  expense: string;
  expenseSoft: string;
  warning: string;
  warningSoft: string;
  track: string;
  overlay: string;
}

export const lightColors: Palette = {
  bg: '#F6F7F9',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F4',
  border: '#E2E6EB',
  text: '#101828',
  textMuted: '#475467',
  textFaint: '#667085',
  primary: '#0E7C66',
  primaryText: '#FFFFFF',
  primarySoft: '#DDF3EC',
  income: '#0E8A4F',
  incomeSoft: '#E1F5EA',
  expense: '#D92D3A',
  expenseSoft: '#FDE8EA',
  warning: '#B54708',
  warningSoft: '#FEF0C7',
  track: '#E7EAEE',
  overlay: 'rgba(16, 24, 40, 0.45)',
};

export const darkColors: Palette = {
  bg: '#0C1117',
  surface: '#141B23',
  surfaceAlt: '#1B2430',
  border: '#26313E',
  text: '#F2F4F7',
  textMuted: '#B4BDC8',
  textFaint: '#8D98A5',
  primary: '#2BB596',
  primaryText: '#04201A',
  primarySoft: '#123A31',
  income: '#3CCB7F',
  incomeSoft: '#12301F',
  expense: '#F97066',
  expenseSoft: '#3A1A1C',
  warning: '#FDB022',
  warningSoft: '#3A2A0C',
  track: '#222C38',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

/**
 * Categorical palette for category slices and dots, one per category colour index. Chosen to stay
 * distinguishable side by side and readable on both themes.
 */
export const categoryColors = {
  light: [
    '#0E9F7E',
    '#2E6BE6',
    '#8B5CF6',
    '#E0A100',
    '#E8590C',
    '#D6336C',
    '#0B8DB0',
    '#7048E8',
    '#C2410C',
    '#2F9E44',
    '#64748B',
  ],
  dark: [
    '#2BC79F',
    '#5B8DEF',
    '#A78BFA',
    '#F5C04A',
    '#FF8A4C',
    '#F06595',
    '#38BDD8',
    '#9775FA',
    '#F08C4A',
    '#51CF66',
    '#94A3B8',
  ],
} as const;

export type ThemeName = 'light' | 'dark';

export const paletteOf = (theme: ThemeName) => (theme === 'dark' ? darkColors : lightColors);

export const categoryColor = (theme: ThemeName, index: number) => {
  const list = categoryColors[theme];
  return list[((index % list.length) + list.length) % list.length]!;
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** `primarySoft` → `--color-primary-soft`. */
export const cssVarName = (key: keyof Palette) =>
  `--color-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/** CSS custom properties for one theme, used by the web app's `globals.css` generator. */
export function cssVariables(theme: ThemeName): string {
  const palette = paletteOf(theme);
  const lines = (Object.keys(palette) as (keyof Palette)[]).map((k) => `${cssVarName(k)}: ${palette[k]};`);
  categoryColors[theme].forEach((c, i) => lines.push(`--cat-${i}: ${c};`));
  return lines.join(' ');
}
