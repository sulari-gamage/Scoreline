import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components/ui';
import { APP_VERSION } from '../../../config/env';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { notesCleared } from '../../favourites/favouritesSlice';
import { selectFavouriteList } from '../../favourites/selectors';
import { SettingRow } from '../components/SettingRow';
import { selectConfirmSignOut, selectDarkMode, selectShowTeamBadges } from '../selectors';
import { settingsUpdated } from '../settingsSlice';

/** Preferences, personal data controls and app information. */
export function SettingsScreen() {
  const styles = useThemedStyles(makeStyles);
  const dispatch = useAppDispatch();
  const showBadges = useAppSelector(selectShowTeamBadges);
  const confirmSignOut = useAppSelector(selectConfirmSignOut);
  const darkMode = useAppSelector(selectDarkMode);
  const favourites = useAppSelector(selectFavouriteList);

  const personalCount = favourites.filter((entry) => entry.note || entry.photoUri).length;

  const confirmClearNotes = () => {
    Alert.alert(
      'Clear notes and photos?',
      'This removes every note and photo you added. Your saved teams stay.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            dispatch(notesCleared());
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[typography.heading, styles.sectionTitle]}>Preferences</Text>
        <Card style={styles.section}>
          <SettingRow
            label="Dark mode"
            description="Use dark colours across the app. Your choice is remembered."
            value={darkMode}
            onValueChange={(value) => {
              dispatch(settingsUpdated({ darkMode: value }));
            }}
          />
          <SettingRow
            label="Show team badges"
            description="Turn off to show a neutral icon instead of team crests."
            value={showBadges}
            onValueChange={(value) => {
              dispatch(settingsUpdated({ showTeamBadges: value }));
            }}
          />
          <SettingRow
            label="Confirm before signing out"
            description="Ask before signing out of this device."
            value={confirmSignOut}
            onValueChange={(value) => {
              dispatch(settingsUpdated({ confirmSignOut: value }));
            }}
          />
        </Card>

        <Text style={[typography.heading, styles.sectionTitle]}>Your data</Text>
        <Card style={styles.section}>
          <Text style={[typography.body, styles.secondary]}>
            Notes and photos are stored only on this device.
          </Text>
          <Button
            title="Clear notes and photos"
            variant="danger"
            onPress={confirmClearNotes}
            disabled={personalCount === 0}
          />
        </Card>

        <Text style={[typography.heading, styles.sectionTitle]}>About</Text>
        <Card style={styles.section}>
          <View style={styles.aboutRow}>
            <Text style={[typography.body, styles.label]}>App version</Text>
            <Text style={[typography.body, styles.secondary]}>{APP_VERSION}</Text>
          </View>
          <Text style={[typography.caption, styles.secondary]}>
            Team data from TheSportsDB. Sign-in uses the DummyJSON demo service.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  section: {
    gap: spacing.md,
  },
  label: {
    color: colors.textPrimary,
  },
  secondary: {
    color: colors.textSecondary,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
