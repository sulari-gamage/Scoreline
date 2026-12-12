import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card, ErrorState, LoadingState } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { colors, minTouchTarget, radius, spacing, typography } from '../../../theme';
import type { Player } from '../types';
import { useGetTeamPlayersQuery } from '../teamsApi';

interface TeamPlayersProps {
  teamId: string;
  /** Called with the player's ID when a squad member is tapped. */
  onPlayerPress: (playerId: string) => void;
}

/**
 * The squad list for a team. It loads separately from the team, so a failed
 * player request shows an error here and the rest of the team page still works.
 */
export function TeamPlayers({ teamId, onPlayerPress }: TeamPlayersProps) {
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
      <PlayerRow key={player.id} player={player} onPress={() => onPlayerPress(player.id)} />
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

interface PlayerRowProps {
  player: Player;
  onPress: () => void;
}

/** One squad member: name, position and shirt number. Tapping opens the player page. */
function PlayerRow({ player, onPress }: PlayerRowProps) {
  const details = [player.position, player.number ? `#${player.number}` : undefined]
    .filter((part): part is string => Boolean(part))
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${player.name}${details ? `, ${details}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.avatar}>
        <Feather name="user" size={20} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={[typography.body, styles.name]}>{player.name}</Text>
        {details ? <Text style={[typography.caption, styles.muted]}>{details}</Text> : null}
      </View>
      <Feather name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  title: {
    color: colors.textPrimary,
  },
  muted: {
    color: colors.textSecondary,
  },
  row: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
  },
});
