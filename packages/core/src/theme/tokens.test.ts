import { expect, it } from 'vitest';
import { categoryColors, cssVarName, cssVariables, darkColors, lightColors } from './tokens';

it('both themes define the same tokens', () =>
  expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort()));
it('both themes have the same number of category colours', () =>
  expect(categoryColors.dark.length).toBe(categoryColors.light.length));
it('maps token names to CSS variables', () => {
  expect(cssVarName('primarySoft')).toBe('--color-primary-soft');
  expect(cssVariables('dark')).toContain('--cat-0:');
});
