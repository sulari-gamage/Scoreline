import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { selectDarkMode } from '../features/settings/selectors';
import { useAppSelector } from '../store/hooks';
import { darkColors, lightColors, ThemeProvider } from '../theme';

/** Wraps the app in the theme chosen in Settings: colours, navigation and status bar. */
export function AppThemeContainer({ children }: { children: React.ReactNode }) {
  const isDark = useAppSelector(selectDarkMode);

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    const palette = isDark ? darkColors : lightColors;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: palette.primary,
        background: palette.background,
        card: palette.surface,
        text: palette.textPrimary,
        border: palette.border,
      },
    };
  }, [isDark]);

  return (
    <ThemeProvider isDark={isDark}>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        {children}
      </NavigationContainer>
    </ThemeProvider>
  );
}
