import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useConfirmSignOut } from '../../auth/hooks/useConfirmSignOut';
import { selectDisplayUser } from '../../profile/selectors';
import { useAppSelector } from '../../../store/hooks';
import { colors, minTouchTarget, radius, spacing, typography } from '../../../theme';

/** Top of the Home screen: app name, welcome message, user name and sign-out. */
export function HomeHeader() {
  const user = useAppSelector(selectDisplayUser);
  const confirmSignOut = useConfirmSignOut();

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Feather name="activity" size={22} color={colors.onPrimary} />
        </View>
        <View style={styles.textBlock}>
          <Text style={[typography.label, styles.appName]}>Scoreline</Text>
          <Text style={[typography.caption, styles.welcome]}>Welcome back,</Text>
          <Text style={[typography.heading, styles.userName]} numberOfLines={1}>
            {user?.firstName ?? 'there'}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign out"
        onPress={confirmSignOut}
        hitSlop={8}
        style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
      >
        <Feather name="log-out" size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexShrink: 1,
  },
  logo: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flexShrink: 1,
  },
  appName: {
    color: colors.primary,
  },
  welcome: {
    color: colors.textSecondary,
  },
  userName: {
    color: colors.textPrimary,
  },
  signOut: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
