import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, minTouchTarget, spacing, typography } from '../../../theme';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { signOut } from '../authThunks';
import { selectCurrentUser } from '../selectors';

/** Header content: the signed-in user's first name and a sign-out button. */
export function UserHeaderActions() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'You will need to sign in again to see your teams.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          // signOut never rejects; it clears the token even if the request fails.
          dispatch(signOut());
        },
      },
    ]);
  };

  return (
    <View style={styles.row}>
      {user ? (
        <Text style={[typography.caption, styles.name]} numberOfLines={1}>
          Hi, {user.firstName}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign out"
        onPress={confirmSignOut}
        hitSlop={8}
        style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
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
    gap: spacing.sm,
  },
  name: {
    color: colors.textSecondary,
    maxWidth: 120,
  },
  iconButton: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
