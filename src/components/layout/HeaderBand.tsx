import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, spacing, useTheme } from '../../theme';

interface HeaderBandProps {
  children: React.ReactNode;
  /**
   * How far the last child hangs below the coloured area, in density-independent
   * pixels. Used to let the search field sit half on and half off the band.
   */
  overhang?: number;
}

/**
 * Coloured band across the top of the Home page, in the theme's primary colour.
 * It reaches up behind the status bar and sizes itself to its content with equal
 * side padding. Text placed on it should use the onPrimary colour.
 *
 * The parent must have the page padding (spacing.lg) on the top and sides, so
 * the band can stretch past it to the screen edges.
 */
export function HeaderBand({ children, overhang = 0 }: HeaderBandProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.band,
        { paddingTop: insets.top + spacing.md },
        overhang > 0 ? null : styles.bottomPadding,
      ]}
    >
      <View style={[styles.background, { bottom: overhang, backgroundColor: colors.primary }]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    marginTop: -spacing.lg,
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  bottomPadding: {
    paddingBottom: spacing.lg,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  content: {
    gap: spacing.lg,
  },
});
