import React, { type ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../theme';

interface EmptyStateProps {
  icon: ComponentProps<typeof Feather>['name'];
  title: string;
  message: string;
}

/** Shown when a list or screen has nothing to display. */
export function EmptyState({ icon, title, message }: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container} accessibilityRole="text">
      <Feather name={icon} size={40} color={colors.textMuted} />
      <Text style={[typography.heading, styles.title]}>{title}</Text>
      <Text style={[typography.body, styles.message]}>{message}</Text>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
