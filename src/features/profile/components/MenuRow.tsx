import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';

type IconName = React.ComponentProps<typeof Feather>['name'];

interface MenuRowProps {
  icon: IconName;
  label: string;
  description?: string;
  onPress: () => void;
}

/** A tappable row that opens another page, with an icon and a chevron. */
export function MenuRow({ icon, label, description, onPress }: MenuRowProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={description}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}>
        <Feather name={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={[typography.body, styles.label]}>{label}</Text>
        {description ? (
          <Text style={[typography.caption, styles.description]}>{description}</Text>
        ) : null}
      </View>
      <Feather name="chevron-right" size={20} color={colors.textMuted} />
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
  iconBox: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  label: {
    color: colors.textPrimary,
  },
  description: {
    color: colors.textSecondary,
  },
});
