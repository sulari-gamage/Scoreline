import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, Card, Screen } from '../../../components/ui';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useThemedStyles, type ThemeColors } from '../../../theme';
import { useConfirmSignOut } from '../../auth/hooks/useConfirmSignOut';
import { selectFavouriteCount, selectFavouriteList } from '../../favourites/selectors';
import type { ProfileStackScreenProps } from '../../../navigation/types';
import { MenuRow } from '../components/MenuRow';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileStats } from '../components/ProfileStats';
import { selectDisplayUser } from '../selectors';

/**
 * Profile: the signed-in user, summary numbers, links to Edit profile and
 * Settings, and sign-out.
 */
export function ProfileScreen({ navigation }: ProfileStackScreenProps<'Profile'>) {
  const styles = useThemedStyles(makeStyles);
  const user = useAppSelector(selectDisplayUser);
  const favourites = useAppSelector(selectFavouriteList);
  const favouriteCount = useAppSelector(selectFavouriteCount);
  const confirmSignOut = useConfirmSignOut();

  const personalCount = favourites.filter((entry) => entry.note || entry.photoUri).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <ProfileHeader user={user} />
        <ProfileStats savedCount={favouriteCount} personalCount={personalCount} />

        <Card style={styles.menu}>
          <MenuRow
            icon="edit-2"
            label="Edit profile"
            description="Change your name and email"
            onPress={() => navigation.navigate('EditProfile')}
          />
          <MenuRow
            icon="settings"
            label="Settings"
            description="Preferences, your data and app information"
            onPress={() => navigation.navigate('Settings')}
          />
        </Card>

        <Button title="Sign out" variant="secondary" onPress={confirmSignOut} />
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (_colors: ThemeColors) => StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  menu: {
    gap: spacing.sm,
  },
});
