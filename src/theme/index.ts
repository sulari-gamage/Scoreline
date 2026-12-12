import { colors } from './colors';
import { minTouchTarget, radius, spacing } from './spacing';
import { typography } from './typography';

/** Single entry point for all design tokens. */
export const theme = {
  colors,
  spacing,
  radius,
  typography,
  minTouchTarget,
} as const;

export type Theme = typeof theme;

export { colors, minTouchTarget, radius, spacing, typography };
