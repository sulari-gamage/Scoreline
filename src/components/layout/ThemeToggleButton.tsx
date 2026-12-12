import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { settingsUpdated } from '../../features/settings/settingsSlice';
import { useAppDispatch } from '../../store/hooks';
import { minTouchTarget, useTheme, useThemedStyles, type ThemeColors } from '../../theme';

/**
 * Round button that switches dark mode on or off. Shows a moon in light mode and
 * a sun in dark mode. The choice is saved with the other settings.
 */
export function ThemeToggleButton() {
  const styles = useThemedStyles(makeStyles);
  const { isDark, colors } = useTheme();
  const dispatch = useAppDispatch();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel="Dark mode"
      onPress={() => dispatch(settingsUpdated({ darkMode: !isDark }))}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Feather name={isDark ? 'sun' : 'moon'} size={18} color={colors.textPrimary} />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  button: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.6,
  },
});
