import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../theme';
import { Button } from './Button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

/** Shown when loading failed. Offers a retry action when one is given. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={[typography.heading, styles.title]}>Something went wrong</Text>
      <Text style={[typography.body, styles.message]}>{message}</Text>
      {onRetry ? <Button title="Try again" onPress={onRetry} variant="secondary" /> : null}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: {
    color: colors.danger,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
