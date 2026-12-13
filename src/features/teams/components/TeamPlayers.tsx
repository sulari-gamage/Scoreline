import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Card, ErrorState, LoadingState } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { Player } from '../types';
import { useGetTeamPlayersQuery } from '../teamsApi';
import { PlayerRow } from './PlayerRow';

interface TeamPlayersProps {
  teamId: string;
  /** The team's name. Squad lists from the API leave it out, so it is added for saved players. */
  teamName?: string;
  /** Called with the player's ID when a squad member is tapped. */
  onPlayerPress: (playerId: string) => void;
}

/**
 * The squad list for a team. It loads separately from the team, so a failed
 * player request shows an error here and the rest of the team page still works.
 */
export function TeamPlayers({ teamId, teamName, onPlayerPress }: TeamPlayersProps) {
  const styles = useThemedStyles(makeStyles);
  const { data, isLoading, isError, error, refetch } = useGetTeamPlayersQuery(teamId);
  const players: Player[] = data ?? [];

  const body = (() => {
    if (isLoading) {
      return <LoadingState label="Loading players…" />;
    }
    if (isError) {
      return (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => {
            refetch();
          }}
        />
      );
    }
    if (players.length === 0) {
      return <Text style={[typography.caption, styles.muted]}>No players are listed for this team.</Text>;
    }
    return players.map((player) => (
      <PlayerRow
        key={player.id}
        player={player.team || !teamName ? player : { ...player, team: teamName }}
        meta={squadMeta(player)}
        onPress={() => onPlayerPress(player.id)}
      />
    ));
  })();

  return (
    <Card style={styles.card}>
      <Text style={[typography.heading, styles.title]}>
        {isLoading || isError ? 'Players' : `Players (${players.length})`}
      </Text>
      {body}
    </Card>
  );
}

/** Position and shirt number, e.g. "Forward · #9". */
function squadMeta(player: Player): string | undefined {
  const parts = [player.position, player.number ? `#${player.number}` : undefined].filter(
    (part): part is string => Boolean(part),
  );
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  title: {
    color: colors.textPrimary,
  },
  muted: {
    color: colors.textSecondary,
  },
});
