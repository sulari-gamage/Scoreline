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
  /** Event cards: a slightly lighter blue than the header band, so the two read as separate blocks. */
  banner: '#6694F3',
  /** Lighter end of the event card's gradient, behind the player drawing. */
  bannerFade: '#B4CDFB',
  onBanner: '#FFFFFF',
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
  banner: '#93C5FD',
  bannerFade: '#DBEAFE',
  onBanner: '#0B1220',
};

/** Brand colours of other services, used only next to their own name or logo. They do not change with the theme. */
export const brandColors = {
  youtube: '#FF0000',
  onYoutube: '#FFFFFF',
} as const;

/**
 * Colours of the sports drawings (balls, trophy, players). They are the real
 * colours of the objects and kits, so they stay the same in light and dark themes.
 */
export const equipmentColors = {
  highlight: '#FFFFFF',
  shadow: '#000000',
  leatherLight: '#FFFFFF',
  leather: '#E5E7EB',
  leatherShade: '#9CA3AF',
  patchLight: '#4B5563',
  patch: '#111827',
  redLight: '#F87171',
  red: '#DC2626',
  redDark: '#7F1D1D',
  stitch: '#FEF3C7',
  orangeLight: '#FDBA74',
  orange: '#F97316',
  orangeDark: '#9A3412',
  seam: '#1F2937',
  goldPale: '#FEF3C7',
  goldLight: '#FCD34D',
  gold: '#F59E0B',
  goldDark: '#92400E',
  woodLight: '#7C2D12',
  wood: '#431407',
  skin: '#E0A878',
  skinShade: '#C08050',
  hair: '#2B1A10',
  eye: '#1F2937',
  kitPurple: '#A855F7',
  kitPurpleShade: '#7E22CE',
  kitGreen: '#22C55E',
  kitGreenShade: '#15803D',
  kitOrange: '#FB923C',
  kitOrangeShade: '#EA580C',
  kitBlack: '#1F2937',
  kitWhite: '#F8FAFC',
  helmet: '#0F172A',
  pad: '#CBD5E1',
  shoe: '#111827',
  bat: '#E9C46A',
  batShade: '#C9A24A',
  rugbyLight: '#E0A86A',
  rugby: '#B86A2A',
  rugbyDark: '#6B3A12',
  volleyYellow: '#FACC15',
  volleyBlue: '#2563EB',
  cork: '#F5E6C8',
  corkShade: '#C9A56A',
  kitRed: '#EF4444',
  kitRedShade: '#B91C1C',
  kitTeal: '#14B8A6',
  kitTealShade: '#0F766E',
  kitBlue: '#38BDF8',
  kitBlueShade: '#0369A1',
  racketFrame: '#1E3A8A',
  racketString: '#E5E7EB',
} as const;
