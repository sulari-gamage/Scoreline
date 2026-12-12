import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { darkColors, lightColors, type ThemeColors } from './colors';

interface ThemeContextValue {
  isDark: boolean;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({ isDark: false, colors: lightColors });

interface ThemeProviderProps {
  isDark: boolean;
  children: ReactNode;
}

/** Provides the light or dark colour set to every screen below it. */
export function ThemeProvider({ isDark, children }: ThemeProviderProps) {
  const value = useMemo<ThemeContextValue>(
    () => ({ isDark, colors: isDark ? darkColors : lightColors }),
    [isDark],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** The active theme: whether it is dark, and its colours. */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/**
 * Builds styles from the active colours. Pass a module-level factory so the
 * styles are rebuilt only when the theme changes.
 */
export function useThemedStyles<T extends Record<string, unknown>>(
  factory: (colors: ThemeColors) => T,
): T {
  const { colors } = useTheme();
  return useMemo(() => factory(colors), [colors, factory]);
}
