import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/ui';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { isHttpsUrl } from '../../../utils/url';
import type { AuthUser } from '../../auth/types';

interface ProfileHeaderProps {
  user: AuthUser | null;
}

/** Initials for the avatar placeholder, for example "EM" for Emily Max. */
function initialsOf(user: AuthUser): string {
  return [user.firstName, user.lastName]
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

/** Avatar, full name, username and email of the signed-in user. */
export function ProfileHeader({ user }: ProfileHeaderProps) {
  const styles = useThemedStyles(makeStyles);
  if (!user) {
    return null;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <Card style={styles.card}>
      {isHttpsUrl(user.image) ? (
        <Image source={{ uri: user.image }} style={styles.avatar} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.avatar, styles.initialsBox]}>
          <Text style={[typography.title, styles.initials]}>{initialsOf(user)}</Text>
        </View>
      )}
      <Text style={[typography.heading, styles.name]}>{fullName}</Text>
      <Text style={[typography.caption, styles.secondary]}>@{user.username}</Text>
      <Text style={[typography.caption, styles.secondary]}>{user.email}</Text>
    </Card>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: minTouchTarget * 2,
    height: minTouchTarget * 2,
    borderRadius: minTouchTarget,
    marginBottom: spacing.sm,
  },
  initialsBox: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.onPrimary,
  },
  name: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  secondary: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
