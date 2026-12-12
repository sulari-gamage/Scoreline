import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { selectDisplayUser } from '../../profile/selectors';
import { AppLogo } from '../../../components/ui';
import { HeaderProfileButton } from '../../profile/components/HeaderProfileButton';
import { useAppSelector } from '../../../store/hooks';
import { colors, minTouchTarget, spacing, typography } from '../../../theme';

/**
 * Top of the Home screen: app name, welcome message, user name and the profile
 * shortcut. Sign-out lives on the Profile page.
 */
export function HomeHeader() {
  const user = useAppSelector(selectDisplayUser);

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

      <HeaderProfileButton />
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
});
