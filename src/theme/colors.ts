/** Colour tokens for the light theme. Components read colours through the theme and never hard-code hex values. */
export const lightColors = {
  primary: '#1D4ED8',
  primaryPressed: '#1E40AF',
  onPrimary: '#FFFFFF',
  background: '#F4F6F8',
  surface: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  border: '#CBD5E1',
  danger: '#B91C1C',
  success: '#15803D',
} as const;

/** The same tokens as a colour set. Every theme must define each of them. */
export type ThemeColors = { readonly [Key in keyof typeof lightColors]: string };

/** Colour tokens for the dark theme. Keys match the light theme exactly. */
export const darkColors: ThemeColors = {
  primary: '#60A5FA',
  primaryPressed: '#3B82F6',
  onPrimary: '#0B1220',
  background: '#0B1220',
  surface: '#111A2E',
  textPrimary: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  border: '#334155',
  danger: '#F87171',
  success: '#4ADE80',
};
