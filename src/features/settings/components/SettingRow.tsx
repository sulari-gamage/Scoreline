import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';

interface SettingRowProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

/**
 * One on/off setting. The whole row is the touch target, so the switch is
 * easy to hit, and it has at least a 48 dp height.
 */
export function SettingRow({ label, description, value, onValueChange }: SettingRowProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={[typography.body, styles.label]}>{label}</Text>
        {description ? (
          <Text style={[typography.caption, styles.description]}>{description}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchTarget,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    color: colors.textPrimary,
  },
  description: {
    color: colors.textSecondary,
  },
});
