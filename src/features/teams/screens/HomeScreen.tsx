import React from 'react';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import { EmptyState, ErrorState, LoadingState, Screen } from '../../../components/ui';
import { DEFAULT_LEAGUE } from '../../../config/env';
import { getErrorMessage } from '../../../services/api/errors';
import { colors, spacing } from '../../../theme';
import type { HomeStackScreenProps } from '../../../navigation/types';
import { useGetLeagueTeamsQuery } from '../teamsApi';
import type { Team } from '../types';
import { TeamCard } from '../components/TeamCard';

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLeagueTeamsQuery(DEFAULT_LEAGUE);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState label="Loading teams…" />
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

  return (
    <Screen padded={false}>
      <FlatList<Team>
        data={data ?? []}
        keyExtractor={(team) => team.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TeamCard team={item} onPress={() => navigation.navigate('Details', { teamId: item.id })} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="inbox"
            title="No teams to show"
            message={`We could not find any teams in the ${DEFAULT_LEAGUE}. Pull down to refresh.`}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              refetch();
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
});
