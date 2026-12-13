import { brandColors, darkColors, equipmentColors, lightColors, type ThemeColors } from './colors';
import { minTouchTarget, radius, spacing } from './spacing';
import { typography } from './typography';
import { ThemeProvider, useTheme, useThemedStyles } from './ThemeProvider';

/**
 * Design tokens. Colours come from the active theme, so components call
 * useTheme() or useThemedStyles() rather than importing a colour set directly.
 */
export const theme = {
  lightColors,
  darkColors,
  spacing,
  radius,
  typography,
  minTouchTarget,
} as const;

export { brandColors, darkColors, equipmentColors, lightColors, minTouchTarget, radius, spacing, ThemeProvider, typography, useTheme, useThemedStyles };
export type { ThemeColors };
