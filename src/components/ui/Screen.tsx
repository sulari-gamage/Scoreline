import React from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, useThemedStyles, type ThemeColors } from '../../theme';

interface ScreenProps {
  children: React.ReactNode;
  padded?: boolean;
  style?: ViewStyle;
}

/** Safe-area aware wrapper that applies the app background and page padding. */
export function Screen({ children, padded = true, style }: ScreenProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <SafeAreaView style={[styles.screen, padded && styles.padded, style]}>{children}</SafeAreaView>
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
