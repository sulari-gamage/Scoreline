import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState, Screen, TextField } from '../../../components/ui';
import { DEFAULT_LEAGUE } from '../../../config/env';
import { getErrorMessage } from '../../../services/api/errors';
import { colors, spacing, typography } from '../../../theme';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { CompetitionCard } from '../components/CompetitionCard';
import { HomeHeader } from '../components/HomeHeader';
import { TeamCard } from '../components/TeamCard';
import { filterTeamsByName } from '../filterTeams';
import { useGetLeagueTeamsQuery } from '../teamsApi';
import type { Team } from '../types';

/** Longest search text accepted, so the input cannot grow without limit. */
const MAX_SEARCH_LENGTH = 50;

/**
 * Home: header, competition card, search, team count and the team list.
 * The header stays visible in every state, and pull-to-refresh works
 * even when the list is empty or failed to load.
 */
export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLeagueTeamsQuery(DEFAULT_LEAGUE);
  const [query, setQuery] = useState('');

  const teams = useMemo(() => data ?? [], [data]);
  const visibleTeams = useMemo(() => filterTeamsByName(teams, query), [teams, query]);
  const isSearching = query.trim().length > 0;

  const handleRetry = () => {
    refetch();
  };

  const countLabel = isSearching
    ? `${visibleTeams.length} of ${teams.length} teams`
    : `${teams.length} teams`;

  const header = (
    <View style={styles.header}>
      <HomeHeader />
      <CompetitionCard />
      <TextField
        label="Search teams"
        value={query}
        onChangeText={setQuery}
        placeholder="e.g. Arsenal"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        maxLength={MAX_SEARCH_LENGTH}
      />
      {!isLoading && !isError ? (
        <Text style={[typography.caption, styles.count]} accessibilityLiveRegion="polite">
          {countLabel}
        </Text>
      ) : null}
    </View>
  );

  // Chooses what appears under the header when there are no rows to show.
  const renderEmptyContent = () => {
    if (isLoading) {
      return <LoadingState label="Loading teams…" />;
    }
    if (isError) {
      return <ErrorState message={getErrorMessage(error)} onRetry={handleRetry} />;
    }
    if (isSearching) {
      return (
        <EmptyState
          icon="search"
          title="No matching teams"
          message={`No team name contains "${query.trim()}".`}
        />
      );
    }
    return (
      <EmptyState
        icon="inbox"
        title="No teams to show"
        message={`We could not find any teams in the ${DEFAULT_LEAGUE}. Pull down to refresh.`}
      />
    );
  };

  return (
    <Screen padded={false}>
      <FlatList<Team>
        data={visibleTeams}
        keyExtractor={(team) => team.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <TeamCard team={item} onPress={() => navigation.navigate('Details', { teamId: item.id })} />
        )}
        ListEmptyComponent={<View style={styles.emptyWrapper}>{renderEmptyContent()}</View>}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={handleRetry}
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
  count: {
    color: colors.textSecondary,
  },
  emptyWrapper: {
    paddingVertical: spacing.xl,
  },
});
