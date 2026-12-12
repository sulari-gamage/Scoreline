import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Avatar } from '../../../components/ui/Avatar';
import { useAppSelector } from '../../../store/hooks';
import { colors, minTouchTarget, spacing, typography } from '../../../theme';
import type { MainTabParamList } from '../../../navigation/types';
import { selectDisplayUser } from '../selectors';

/**
 * Profile shortcut for the top-right corner of every signed-in page: the user's
 * photo or initials with their first name. Tapping it opens the Profile tab.
 */
export function HeaderProfileButton() {
  const user = useAppSelector(selectDisplayUser);
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();

  if (!user) {
    return null;
  }

  const name = user.firstName || user.username;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Profile: ${name}`}
      onPress={() => navigation.navigate({ name: 'ProfileTab', params: { screen: 'Profile' } })}
      hitSlop={6}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Avatar name={`${user.firstName} ${user.lastName}`} imageUri={user.image} size={32} />
      <Text style={[typography.caption, styles.name]} numberOfLines={1}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchTarget,
    maxWidth: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
  name: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
});
