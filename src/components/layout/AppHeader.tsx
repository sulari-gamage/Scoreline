import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HeaderProfileButton } from '../../features/profile/components/HeaderProfileButton';
import { selectDisplayUser } from '../../features/profile/selectors';
import { useAppSelector } from '../../store/hooks';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../theme';
import { AppLogo } from '../ui/AppLogo';
import { ThemeToggleButton } from './ThemeToggleButton';

/** Logo size in the header, in density-independent pixels. */
const LOGO_SIZE = 40;

interface AppHeaderProps {
  /** True when the header sits on the coloured band, so its text uses the onPrimary colour. */
  onBand?: boolean;
  /** True on Home: a large "Hello, name" and a one-line app description replace the app name. */
  greeting?: boolean;
}

/** One short line describing the app, shown under the Home greeting. */
const APP_TAGLINE = 'Your sports, all in one place';

/**
 * Header for the main pages (Home, Favourites, Profile): logo, app name and a
 * welcome line on the left; dark mode toggle and profile shortcut on the right.
 * With `greeting`, the text is a "Hello" line and the app description instead.
 */
export function AppHeader({ onBand = false, greeting = false }: AppHeaderProps) {
  const styles = useThemedStyles(makeStyles);
  const user = useAppSelector(selectDisplayUser);
  const firstName = user?.firstName ?? 'there';

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <AppLogo size={LOGO_SIZE} frameless={onBand} />
        {greeting ? (
          <View style={styles.textBlock}>
            <Text
              style={[styles.greeting, onBand ? styles.onBand : styles.appName]}
              numberOfLines={1}
              accessibilityRole="header"
            >
              {`Hello, ${firstName}`}
            </Text>
            <Text style={[typography.caption, onBand ? styles.taglineOnBand : styles.welcome]} numberOfLines={2}>
              {APP_TAGLINE}
            </Text>
          </View>
        ) : (
          <View style={styles.textBlock}>
            <Text style={[typography.label, onBand ? styles.onBand : styles.appName]} numberOfLines={1}>
              Scoreline
            </Text>
            <Text style={[typography.caption, onBand ? styles.onBand : styles.welcome]} numberOfLines={1}>
              {`Welcome back, ${firstName}`}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <ThemeToggleButton />
        <HeaderProfileButton compact />
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  appName: {
    color: colors.primary,
  },
  welcome: {
    color: colors.textSecondary,
  },
  onBand: {
    color: colors.onPrimary,
  },
  /** "Hello, name": bold like a title, a little smaller so it sits well beside the buttons. */
  greeting: {
    ...typography.title,
    fontSize: 21,
    lineHeight: 26,
  },
  taglineOnBand: {
    color: colors.onPrimary,
    opacity: 0.85,
  },
  row: {
    // Grow to fill the width, but keep its own height when placed outside a scroll view.
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  textBlock: {
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
