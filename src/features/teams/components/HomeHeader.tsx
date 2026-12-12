import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useConfirmSignOut } from '../../auth/hooks/useConfirmSignOut';
import { selectDisplayUser } from '../../profile/selectors';
import { AppLogo } from '../../../components/ui';
import { useAppSelector } from '../../../store/hooks';
import { colors, minTouchTarget, spacing, typography } from '../../../theme';

/** Top of the Home screen: app name, welcome message, user name and sign-out. */
export function HomeHeader() {
  const user = useAppSelector(selectDisplayUser);
  const confirmSignOut = useConfirmSignOut();

  return (
    <View style={styles.row}>
      <View style={styles.brand}>
        <AppLogo size={minTouchTarget} />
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
