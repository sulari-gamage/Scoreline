import React, { type ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';

interface InfoRowProps {
  icon: ComponentProps<typeof Feather>['name'];
  label: string;
  value?: string;
}

/** One labelled fact about a team. Renders nothing when the value is unknown. */
export function InfoRow({ icon, label, value }: InfoRowProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  if (!value) {
    return null;
  }

  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Feather name={icon} size={18} color={colors.primary} />
      <View style={styles.text}>
        <Text style={[typography.caption, styles.label]}>{label}</Text>
        <Text style={[typography.body, styles.value]}>{value}</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
  label: {
    color: colors.textMuted,
  },
  value: {
    color: colors.textPrimary,
  },
});
