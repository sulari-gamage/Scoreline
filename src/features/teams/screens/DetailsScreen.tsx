import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Card, EmptyState, ErrorState, ExpandableText, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { FavouriteNotesCard } from '../../favourites/components/FavouriteNotesCard';
import { FavouriteToggle } from '../../favourites/components/FavouriteToggle';
import { useGetTeamByIdQuery } from '../teamsApi';
import { FilterButtons } from '../components/FilterButtons';
import { InfoRow } from '../components/InfoRow';
import { TeamBadge } from '../components/TeamBadge';
import { TeamPlayers } from '../components/TeamPlayers';

type TeamSection = 'details' | 'players';

const SECTION_OPTIONS: readonly { id: TeamSection; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'players', label: 'Players' },
];

interface DetailsScreenProps {
  teamId: string;
  /** Opens the player page for the tapped squad member. */
  onPlayerPress: (playerId: string) => void;
}

/**
 * Loads one team by ID. Only the ID is passed in, so the screen always shows
 * the current data for that team. The Details button shows facts, the favourite
 * toggle and notes; the Players button shows the squad.
 */
export function DetailsScreen({ teamId, onPlayerPress }: DetailsScreenProps) {
  const styles = useThemedStyles(makeStyles);
  const [section, setSection] = useState<TeamSection>('details');
  const { data: team, isLoading, isError, error, refetch } = useGetTeamByIdQuery(teamId);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState label="Loading team…" />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => {
            refetch();
          }}
        />
      </Screen>
    );
  }

  if (!team) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle"
          title="Team not found"
          message="This team is no longer available."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card style={styles.hero}>
          <TeamBadge uri={team.badgeUrl} size={96} />
          <Text style={[typography.title, styles.name]}>{team.name}</Text>
          <Text style={[typography.caption, styles.league]}>{team.league}</Text>
        </Card>

        <FilterButtons options={SECTION_OPTIONS} selected={section} onSelect={setSection} />

        {section === 'details' ? (
          <>
            <Card style={styles.section}>
              <InfoRow icon="map-pin" label="Stadium" value={team.stadium} />
              <InfoRow icon="flag" label="Country" value={team.country} />
              <InfoRow icon="calendar" label="Founded" value={team.founded} />
              <InfoRow icon="user" label="Manager" value={team.manager} />
              {team.description ? (
                <ExpandableText
                  text={team.description}
                  style={[typography.body, styles.descriptionText]}
                  containerStyle={styles.description}
                />
              ) : null}
            </Card>

            <FavouriteToggle team={team} />
            <FavouriteNotesCard kind="teams" id={team.id} />
          </>
        ) : (
          <TeamPlayers teamId={team.id} teamName={team.name} onPlayerPress={onPlayerPress} />
        )}
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  league: {
    color: colors.textSecondary,
  },
  section: {
    gap: spacing.lg,
  },
  description: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  descriptionText: {
    color: colors.textSecondary,
  },
});
