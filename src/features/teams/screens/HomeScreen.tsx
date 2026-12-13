import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StatusBar, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { EmptyState, ErrorState, LoadingState, Screen, SearchField } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { minTouchTarget, spacing, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { SportPicker } from '../components/SportPicker';
import { AppHeader } from '../../../components/layout/AppHeader';
import { HeaderBand } from '../../../components/layout/HeaderBand';
import { LeagueCard } from '../components/LeagueCard';
import { SearchResults } from '../components/SearchResults';
import { filterBySport, HOME_FILTERS, type HomeFilter, type LeagueSummary } from '../homeFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useLeagueDirectory } from '../hooks/useLeagueDirectory';
import { useUpcomingEvents } from '../hooks/useUpcomingEvents';
import { UpcomingEventsBanner } from '../components/UpcomingEventsBanner';
import { findLeagues, isSearchable } from '../search';
import { useSearchPlayersQuery, useSearchTeamsQuery } from '../teamsApi';

/** Longest search text accepted, so the input cannot grow without limit. */
const MAX_SEARCH_LENGTH = 50;

/** How long typing must pause before the sports API is searched. */
const SEARCH_DELAY_MS = 400;

/** The search field hangs half its height below the coloured band. */
const SEARCH_OVERHANG = minTouchTarget / 2;

/** Home draws behind the status bar, so the top edge is not padded. */
const HOME_EDGES = ['left', 'right', 'bottom'] as const;

/**
 * Home screen. Without a search, the filter buttons choose a sport (or All) and
 * the list shows those leagues, newest first. With a search, leagues, teams and
 * players whose names match are shown, across all sports.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(makeStyles);
  // Status bar icons sit on the coloured band here, so they use the band's contrast colour.
  const isFocused = useIsFocused();
  const [filter, setFilter] = useState<HomeFilter>('all');
  const [query, setQuery] = useState('');
  const directory = useLeagueDirectory();
  const upcoming = useUpcomingEvents();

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

  // The band stays fixed at the top while the list below it scrolls. It is the
  // same element whether or not a search is showing, so the search field keeps
  // its focus and the keyboard stays open while typing.
  const fixedHeader = (
    <View style={styles.fixedHeader}>
      {isFocused ? <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} /> : null}
      <HeaderBand overhang={SEARCH_OVERHANG}>
        <AppHeader onBand greeting />
        <View style={styles.search}>
          <SearchField
            placeholder="Search leagues, teams and players"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={MAX_SEARCH_LENGTH}
          />
        </View>
      </HeaderBand>
    </View>
  );

  /** Upcoming events and sport buttons scroll with the league list. */
  const listHeader = (
    <View style={styles.listHeader}>
      <UpcomingEventsBanner events={upcoming.events} />
      <SportPicker options={HOME_FILTERS} selected={filter} onSelect={setFilter} />
    </View>
  );

  if (isSearching) {
    return (
      <Screen padded={false} edges={HOME_EDGES}>
        {fixedHeader}
        <SearchResults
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
    <Screen padded={false} edges={HOME_EDGES}>
      {fixedHeader}
      <FlatList<LeagueSummary>
        data={directory.isLoading || directory.isError ? [] : leagues}
        keyExtractor={(item) => item.league.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={listHeader}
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
  /** Page padding on the top and sides, which the band stretches past to the screen edges. */
  fixedHeader: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  listHeader: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  /** Narrower than the page, so the search bar sits centred on the band. */
  search: {
    marginHorizontal: spacing.lg,
  },
  emptyWrapper: {
    paddingVertical: spacing.xl,
  },
});
