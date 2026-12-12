import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { FavouriteNotesCard } from '../../favourites/components/FavouriteNotesCard';
import { FavouriteToggle } from '../../favourites/components/FavouriteToggle';
import { useGetTeamByIdQuery } from '../teamsApi';
import { InfoRow } from '../components/InfoRow';
import { TeamBadge } from '../components/TeamBadge';
import { TeamPlayers } from '../components/TeamPlayers';

interface DetailsScreenProps {
  teamId: string;
  /** Opens the player page for the tapped squad member. */
  onPlayerPress: (playerId: string) => void;
}

/**
 * Loads one team by ID. Only the ID is passed in, so the screen always shows
 * the current data for that team.
 */
export function DetailsScreen({ teamId, onPlayerPress }: DetailsScreenProps) {
  const styles = useThemedStyles(makeStyles);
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
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          <TeamBadge uri={team.badgeUrl} size={96} />
          <Text style={[typography.title, styles.name]}>{team.name}</Text>
          <Text style={[typography.caption, styles.league]}>{team.league}</Text>
        </Card>

        <Card style={styles.section}>
          <InfoRow icon="map-pin" label="Stadium" value={team.stadium} />
          <InfoRow icon="flag" label="Country" value={team.country} />
          <InfoRow icon="calendar" label="Founded" value={team.founded} />
          <InfoRow icon="user" label="Manager" value={team.manager} />
          {team.description ? (
            <Text style={[typography.body, styles.description]}>{team.description}</Text>
          ) : null}
        </Card>

        <TeamPlayers teamId={team.id} onPlayerPress={onPlayerPress} />

        <FavouriteToggle team={team} />
        <FavouriteNotesCard teamId={team.id} />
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
    color: colors.textSecondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
});
