import React from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, radius, spacing, typography, useTheme, useThemedStyles, type ThemeColors } from '../../theme';

interface SearchFieldProps extends TextInputProps {
  /** Shown inside the empty field and read out by screen readers. */
  placeholder: string;
}

/** Search input with a magnifier icon. The placeholder serves as its label. */
export function SearchField({ placeholder, ...inputProps }: SearchFieldProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.field}>
      <Feather name="search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        style={styles.input}
        {...inputProps}
      />
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minHeight: minTouchTarget,
    color: colors.textPrimary,
    ...typography.body,
  },
});
