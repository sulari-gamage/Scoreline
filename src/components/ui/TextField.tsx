import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../theme';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  /**
   * For password fields: shows an eye button that reveals or hides the text.
   * The text starts hidden. Leave it off for other fields.
   */
  showPasswordToggle?: boolean;
}

/** Labelled input that shows a validation message under the field. */
export function TextField({ label, error, showPasswordToggle = false, style, ...inputProps }: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [isPasswordVisible, setPasswordVisible] = useState(false);

  // With the toggle, the button decides whether the text is hidden.
  const secureTextEntry = showPasswordToggle ? !isPasswordVisible : inputProps.secureTextEntry;

  return (
    <View style={styles.container}>
      <Text style={[typography.caption, styles.label]}>{label}</Text>
      <View style={[styles.field, error ? styles.fieldError : null]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          {...inputProps}
          // A caller's style adds to the field style (for example a taller notes box).
          style={[styles.input, style]}
          secureTextEntry={secureTextEntry}
        />
        {showPasswordToggle ? (
          <Pressable
            onPress={() => setPasswordVisible((visible) => !visible)}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            style={({ pressed }) => [styles.toggle, pressed ? styles.togglePressed : null]}
          >
            <Feather name={isPasswordVisible ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[typography.caption, styles.error]} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textSecondary,
  },
  /** The border sits on this wrapper, so the eye button appears inside the field. */
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: minTouchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
  },
  toggle: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePressed: {
    opacity: 0.6,
  },
  error: {
    color: colors.danger,
  },
});
