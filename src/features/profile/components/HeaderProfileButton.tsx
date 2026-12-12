import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Avatar } from '../../../components/ui/Avatar';
import { useAppSelector } from '../../../store/hooks';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { MainTabParamList } from '../../../navigation/types';
import { selectDisplayUser } from '../selectors';

interface HeaderProfileButtonProps {
  /** Initials circle only, without the first name. Used in the main page header. */
  compact?: boolean;
}

/**
 * Profile shortcut for the top-right corner of every signed-in page: the user's
 * photo or initials, with their first name unless compact. Tapping it opens the Profile tab.
 */
export function HeaderProfileButton({ compact = false }: HeaderProfileButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const user = useAppSelector(selectDisplayUser);
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();

  if (!user) {
    return null;
  }

  const name = user.firstName || user.username;
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Profile: ${name}`}
      onPress={() => navigation.navigate({ name: 'ProfileTab', params: { screen: 'Profile' } })}
      hitSlop={6}
      style={({ pressed }) => [
        compact ? styles.compactButton : styles.button,
        pressed && styles.pressed,
      ]}
    >
      {compact ? (
        <View style={styles.ring}>
          <Avatar name={fullName} size={36} />
        </View>
      ) : (
        <>
          <Avatar name={fullName} imageUri={user.image} size={32} />
          <Text style={[typography.caption, styles.name]} numberOfLines={1}>
            {name}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  button: {
    minHeight: minTouchTarget,
    maxWidth: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  compactButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    padding: 2,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    elevation: 3,
  },
  pressed: {
    opacity: 0.6,
  },
  name: {
    color: colors.textPrimary,
    flexShrink: 1,
  },
});
