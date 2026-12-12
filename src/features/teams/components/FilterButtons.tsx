import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';

interface FilterButtonsProps<T extends string> {
  options: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
}

/** Equal-width buttons where exactly one filter is active. */
export function FilterButtons<T extends string>({ options, selected, onSelect }: FilterButtonsProps<T>) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {options.map((option) => {
        const isSelected = option.id === selected;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.id)}
            style={({ pressed }) => [
              styles.button,
              isSelected ? styles.buttonSelected : styles.buttonIdle,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[typography.label, isSelected ? styles.textSelected : styles.textIdle]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  buttonIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  buttonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
  textIdle: {
    color: colors.textSecondary,
  },
  textSelected: {
    color: colors.onPrimary,
  },
});
