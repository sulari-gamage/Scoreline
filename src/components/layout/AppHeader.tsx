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
}

/**
 * Header for the main pages (Home, Favourites, Profile): logo, app name and a
 * welcome line on the left; dark mode toggle and profile shortcut on the right.
 */
export function AppHeader({ onBand = false }: AppHeaderProps) {
  const styles = useThemedStyles(makeStyles);
  const user = useAppSelector(selectDisplayUser);

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <AppLogo size={LOGO_SIZE} />
        <View style={styles.textBlock}>
          <Text style={[typography.label, onBand ? styles.onBand : styles.appName]} numberOfLines={1}>
            Scoreline
          </Text>
          <Text style={[typography.caption, onBand ? styles.onBand : styles.welcome]} numberOfLines={1}>
            {`Welcome back, ${user?.firstName ?? 'there'}`}
          </Text>
        </View>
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
  row: {
    flex: 1,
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
