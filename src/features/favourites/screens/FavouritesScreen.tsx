import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { EmptyState, Screen } from '../../../components/ui';
import { radius, spacing, useThemedStyles, type ThemeColors } from '../../../theme';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { FilterButtons } from '../../teams/components/FilterButtons';
import { LeagueCard } from '../../teams/components/LeagueCard';
import { PlayerRow } from '../../teams/components/PlayerRow';
import { buildLeagueSummaries, type LeagueSummary } from '../../teams/homeFilters';
import { useLeagueDirectory } from '../../teams/hooks/useLeagueDirectory';
import { LEAGUES } from '../../teams/leagues';
import { FavouriteCard } from '../components/FavouriteCard';
import { selectFavouriteLeagueList, selectFavouriteList, selectFavouritePlayerList } from '../selectors';
import type { FavouriteEntry, FavouriteKind, SavedPlayer } from '../types';

const KIND_OPTIONS: readonly { id: FavouriteKind; label: string }[] = [
  { id: 'leagues', label: 'Leagues' },
  { id: 'teams', label: 'Teams' },
  { id: 'players', label: 'Players' },
];

/** What to show when a list is empty, for each kind of favourite. */
const EMPTY_MESSAGES: Record<FavouriteKind, { title: string; message: string }> = {
  leagues: {
    title: 'No favourite leagues yet',
    message: 'Tap the heart on a league to save it here.',
  },
  teams: {
    title: 'No favourite teams yet',
    message: 'Tap the heart on a team, or “Add to favourites” on its page, to save it here.',
  },
  players: {
    title: 'No favourite players yet',
    message: 'Tap the heart on a player, or “Add to favourites” on their page, to save them here.',
  },
};

/** One row in the list. Each kind of favourite keeps its own card style. */
type FavouriteItem =
  | { kind: 'leagues'; key: string; summary: LeagueSummary }
  | { kind: 'teams'; key: string; entry: FavouriteEntry }
  | { kind: 'players'; key: string; player: SavedPlayer };

/** Club and position of a saved player, e.g. "Arsenal · Right Winger". */
function playerMeta(player: SavedPlayer): string | undefined {
  const parts = [player.team, player.position].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

/**
 * Saved favourites. The Leagues, Teams and Players buttons switch between the
 * three lists; each list is newest first, and tapping an item opens its page.
 */
export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const styles = useThemedStyles(makeStyles);
  const [kind, setKind] = useState<FavouriteKind>('leagues');
  const savedLeagues = useAppSelector(selectFavouriteLeagueList);
  const savedTeams = useAppSelector(selectFavouriteList);
  const savedPlayers = useAppSelector(selectFavouritePlayerList);
  // Season details are a nice extra: saved leagues still show by name while these load.
  const directory = useLeagueDirectory();

  const items = useMemo<FavouriteItem[]>(() => {
    if (kind === 'leagues') {
      return savedLeagues.map(({ leagueId }) => ({
        kind,
        key: leagueId,
        summary:
          directory.summaries.find((summary) => summary.league.id === leagueId) ??
          buildLeagueSummaries([LEAGUES[leagueId]], [])[0],
      }));
    }
    if (kind === 'teams') {
      return savedTeams.map((entry) => ({ kind, key: entry.team.id, entry }));
    }
    return savedPlayers.map(({ player }) => ({ kind, key: player.id, player }));
  }, [kind, savedLeagues, savedTeams, savedPlayers, directory.summaries]);

  const renderItem = ({ item }: { item: FavouriteItem }) => {
    if (item.kind === 'leagues') {
      return (
        <LeagueCard
          summary={item.summary}
          onPress={() => navigation.navigate('League', { leagueId: item.summary.league.id })}
        />
      );
    }
    if (item.kind === 'teams') {
      return (
        <FavouriteCard
          entry={item.entry}
          onPress={() => navigation.navigate('Details', { teamId: item.entry.team.id })}
        />
      );
    }
    return (
      <View style={styles.playerCard}>
        <PlayerRow
          player={item.player}
          meta={playerMeta(item.player)}
          onPress={() => navigation.navigate('Player', { playerId: item.player.id })}
        />
      </View>
    );
  };

  return (
    <Screen padded={false}>
      <FlatList<FavouriteItem>
        data={items}
        keyExtractor={(item) => `${item.kind}-${item.key}`}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <FilterButtons options={KIND_OPTIONS} selected={kind} onSelect={setKind} />
          </View>
        }
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyState icon="heart" title={EMPTY_MESSAGES[kind].title} message={EMPTY_MESSAGES[kind].message} />
        }
      />
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  header: {
    paddingBottom: spacing.sm,
  },
  playerCard: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
