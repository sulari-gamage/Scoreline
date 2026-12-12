import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { colors, spacing } from '../../../theme';
import { FilterButtons } from '../components/FilterButtons';
import { HomeHeader } from '../components/HomeHeader';
import { LeagueCard } from '../components/LeagueCard';
import { filterBySport, HOME_FILTERS, type HomeFilter, type LeagueSummary } from '../homeFilters';
import { useLeagueDirectory } from '../hooks/useLeagueDirectory';

/**
 * Home screen. The filter buttons choose a sport, or All. The list shows the
 * leagues for that choice, newest first. Tapping a league opens its page.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const [filter, setFilter] = useState<HomeFilter>('all');
  const directory = useLeagueDirectory();

  const leagues = useMemo(
    () => filterBySport(directory.summaries, filter === 'all' ? null : filter),
    [directory.summaries, filter],
  );

  const header = (
    <View style={styles.header}>
      <HomeHeader />
      <FilterButtons options={HOME_FILTERS} selected={filter} onSelect={setFilter} />
    </View>
  );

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

const styles = StyleSheet.create({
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
