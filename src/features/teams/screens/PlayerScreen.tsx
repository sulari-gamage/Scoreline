import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, ErrorState, ExpandableText, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { FavouriteNotesCard } from '../../favourites/components/FavouriteNotesCard';
import { PlayerFavouriteToggle } from '../../favourites/components/FavouriteToggle';
import { InfoRow } from '../components/InfoRow';
import { PlayerHero } from '../components/PlayerHero';
import { useGetPlayerByIdQuery, useGetTeamByIdQuery } from '../teamsApi';
import type { Player } from '../types';

const NO_DESCRIPTION = 'No biography is available for this player yet.';

/** The stack header already sits below the status bar, so the top edge is not padded again. */
const UNDER_HEADER_EDGES = ['left', 'right', 'bottom'] as const;

interface PlayerScreenProps {
  playerId: string;
}

/**
 * Full player page: a large photo panel with name, position and club badge,
 * then personal facts and biography. Back navigation comes from the stack header.
 */
export function PlayerScreen({ playerId }: PlayerScreenProps) {
  const { data: player, isLoading, isError, error, refetch } = useGetPlayerByIdQuery(playerId);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState label="Loading player…" />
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

  if (!player) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle"
          title="Player not found"
          message="This player is no longer available."
        />
      </Screen>
    );
  }

  return <PlayerDetails player={player} />;
}

interface PlayerDetailsProps {
  player: Player;
}

function PlayerDetails({ player }: PlayerDetailsProps) {
  const styles = useThemedStyles(makeStyles);
  // The badge is a nice extra: if the club lookup fails, the page shows without it.
  const club = useGetTeamByIdQuery(player.teamId ?? '', { skip: !player.teamId });

  return (
    <Screen padded={false} edges={UNDER_HEADER_EDGES}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <PlayerHero player={player} badgeUrl={club.data?.badgeUrl} />

        <View style={styles.sections}>
          <PlayerFavouriteToggle player={player} />

          <Card style={styles.card}>
            <InfoRow icon="shield" label="Club" value={player.team} />
            <InfoRow icon="flag" label="Nationality" value={player.nationality} />
            <InfoRow icon="map-pin" label="Birthplace" value={player.birthPlace} />
            <InfoRow icon="calendar" label="Date of birth" value={player.dateBorn} />
            <InfoRow icon="maximize-2" label="Height" value={player.height} />
          </Card>

          <Card style={styles.card}>
            <Text style={[typography.heading, styles.sectionTitle]}>About</Text>
            <ExpandableText text={player.description ?? NO_DESCRIPTION} style={[typography.body, styles.muted]} />
          </Card>

          <FavouriteNotesCard kind="players" id={player.id} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    paddingBottom: spacing.lg,
  },
  sections: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  card: {
    gap: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
  },
  muted: {
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
