import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { spacing, useThemedStyles, type ThemeColors } from '../../theme';

interface ScreenProps {
  children: React.ReactNode;
  padded?: boolean;
  style?: ViewStyle;
  /** Safe-area edges to pad. Leave out 'top' when the page draws behind the status bar. */
  edges?: readonly Edge[];
}

/** Safe-area aware wrapper that applies the app background and page padding. */
export function Screen({ children, padded = true, style, edges }: ScreenProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <SafeAreaView edges={edges} style={[styles.screen, padded && styles.padded, style]}>
      {children}
    </SafeAreaView>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
});
