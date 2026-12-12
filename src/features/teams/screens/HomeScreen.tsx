import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState, Screen, TextField } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { spacing, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { FilterButtons } from '../components/FilterButtons';
import { AppHeader } from '../../../components/layout/AppHeader';
import { HeaderBand } from '../../../components/layout/HeaderBand';
import { LeagueCard } from '../components/LeagueCard';
import { SearchResults } from '../components/SearchResults';
import { filterBySport, HOME_FILTERS, type HomeFilter, type LeagueSummary } from '../homeFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useLeagueDirectory } from '../hooks/useLeagueDirectory';
import { findLeagues, isSearchable } from '../search';
import { useSearchPlayersQuery, useSearchTeamsQuery } from '../teamsApi';

/** Longest search text accepted, so the input cannot grow without limit. */
const MAX_SEARCH_LENGTH = 50;

/** How long typing must pause before the sports API is searched. */
const SEARCH_DELAY_MS = 400;

/**
 * Home screen. Without a search, the filter buttons choose a sport (or All) and
 * the list shows those leagues, newest first. With a search, leagues, teams and
 * players whose names match are shown, across all sports.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [filter, setFilter] = useState<HomeFilter>('all');
  const [query, setQuery] = useState('');
  const directory = useLeagueDirectory();

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;
  const debouncedQuery = useDebouncedValue(trimmedQuery, SEARCH_DELAY_MS);
  const canSearchRemote = isSearchable(debouncedQuery);

  const teamsSearch = useSearchTeamsQuery(debouncedQuery, { skip: !canSearchRemote });
  const playersSearch = useSearchPlayersQuery(debouncedQuery, { skip: !canSearchRemote });

  const leagues = useMemo(
    () => filterBySport(directory.summaries, filter === 'all' ? null : filter),
    [directory.summaries, filter],
  );
  const leagueMatches = useMemo(
    () => findLeagues(directory.summaries, trimmedQuery),
    [directory.summaries, trimmedQuery],
  );

  const header = (
    <View style={styles.header}>
      <HeaderBand>
        <AppHeader />
        <TextField
          label="Search leagues, teams and players"
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. Arsenal, LeBron or NBA"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          maxLength={MAX_SEARCH_LENGTH}
        />
      </HeaderBand>
      {!isSearching ? (
        <FilterButtons options={HOME_FILTERS} selected={filter} onSelect={setFilter} />
      ) : null}
    </View>
  );

  if (isSearching) {
    return (
      <Screen padded={false}>
        <SearchResults
          header={header}
          query={trimmedQuery}
          canSearchRemote={canSearchRemote}
          leagues={leagueMatches}
          teams={teamsSearch.data ?? []}
          teamsState={{
            isLoading: canSearchRemote && teamsSearch.isFetching,
            isError: teamsSearch.isError,
            error: teamsSearch.error,
          }}
          players={playersSearch.data ?? []}
          playersState={{
            isLoading: canSearchRemote && playersSearch.isFetching,
            isError: playersSearch.isError,
            error: playersSearch.error,
          }}
          onOpenLeague={(leagueId) => navigation.navigate('League', { leagueId })}
          onOpenTeam={(teamId) => navigation.navigate('Details', { teamId })}
          onOpenPlayer={(playerId) => navigation.navigate('Player', { playerId })}
        />
      </Screen>
    );
  }

  const status = (() => {
    if (directory.isLoading) {
      return <LoadingState label="Loading leagues…" />;
    }
    if (directory.isError) {
      return (
        <ErrorState
          message={getErrorMessage(directory.error)}
          onRetry={() => {
            directory.refetch();
          }}
        />
      );
    }
    return (
      <EmptyState icon="inbox" title="No leagues here" message="There are no leagues for this sport yet." />
    );
  })();

  return (
    <Screen padded={false}>
      <FlatList<LeagueSummary>
        data={directory.isLoading || directory.isError ? [] : leagues}
        keyExtractor={(item) => item.league.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <LeagueCard
            summary={item}
            onPress={() => navigation.navigate('League', { leagueId: item.league.id })}
          />
        )}
        ListEmptyComponent={<View style={styles.emptyWrapper}>{status}</View>}
        refreshControl={
          <RefreshControl
            refreshing={directory.isFetching}
            onRefresh={() => {
              directory.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      />
    </Screen>
  );
}

const makeStyles = (_colors: ThemeColors) => StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  emptyWrapper: {
    paddingVertical: spacing.xl,
  },
});
