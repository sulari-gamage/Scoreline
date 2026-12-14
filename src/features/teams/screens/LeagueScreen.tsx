import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Card, EmptyState, ErrorState, ExpandableText, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { LeagueFavouriteButton } from '../../favourites/components/FavouriteButton';
import { FavouriteNotesCard } from '../../favourites/components/FavouriteNotesCard';
import { FilterButtons } from '../components/FilterButtons';
import { LeagueMatches } from '../components/LeagueMatches';
import { LeagueStandings } from '../components/LeagueStandings';
import { LeagueYoutubeCard } from '../components/LeagueYoutubeCard';
import { TeamGridCard } from '../components/TeamGridCard';
import { useLeagueDirectory } from '../hooks/useLeagueDirectory';
import { getLeague, type LeagueId } from '../leagues';
import { useGetLeagueTableQuery, useGetLeagueTeamsQuery } from '../teamsApi';
import type { Team } from '../types';

type LeagueSection = 'details' | 'teams' | 'table';

const SECTION_OPTIONS: readonly { id: LeagueSection; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'teams', label: 'Teams' },
  { id: 'table', label: 'Table' },
];

/** How often the open table is fetched again, so it follows results as they come in. */
const TABLE_REFRESH_MS = 60_000;

const NO_DESCRIPTION = 'No description is available for this league yet.';

/** Teams are shown as cards, two in each row. */
const GRID_COLUMNS = 2;

interface FactRowProps {
  label: string;
  value: string;
}

/** One labelled fact, such as the sport or the season. */
function FactRow({ label, value }: FactRowProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.factRow}>
      <Text style={[typography.caption, styles.factLabel]}>{label}</Text>
      <Text style={[typography.body, styles.factValue]}>{value}</Text>
    </View>
  );
}

interface LeagueScreenProps {
  leagueId: LeagueId;
  /** Called with the team's ID when a team card is tapped. */
  onTeamPress: (teamId: string) => void;
}

/**
 * League page. The Details button shows facts and the description, and the
 * heart saves the league. The Teams button lists the league's registered teams;
 * tapping one opens team details. Back navigation and the title come from the
 * stack header.
 */
export function LeagueScreen({ leagueId, onTeamPress }: LeagueScreenProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { width: windowWidth } = useWindowDimensions();
  // Two cards per row inside the page padding, with one gap between them.
  const cardWidth = (windowWidth - spacing.lg * 2 - spacing.md) / GRID_COLUMNS;
  const league = getLeague(leagueId);
  const [section, setSection] = useState<LeagueSection>('details');

  const directory = useLeagueDirectory();
  const summary = directory.summaries.find((item) => item.league.id === league.id);

  const teamsQuery = useGetLeagueTeamsQuery(league.apiName, { skip: section !== 'teams' });
  const teams = useMemo(() => teamsQuery.data ?? [], [teamsQuery.data]);
  // Polls only while the Table section is open and the app is in front.
  const tableQuery = useGetLeagueTableQuery(league.idLeague, {
    skip: section !== 'table',
    pollingInterval: TABLE_REFRESH_MS,
    skipPollingIfUnfocused: true,
  });

  if (directory.isLoading) {
    return (
      <Screen>
        <LoadingState label="Loading league…" />
      </Screen>
    );
  }

  if (directory.isError || !summary) {
    return (
      <Screen>
        <ErrorState
          message={directory.isError ? getErrorMessage(directory.error) : 'This league could not be found.'}
          onRetry={() => {
            directory.refetch();
          }}
        />
      </Screen>
    );
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.heroRow}>
        <View style={styles.hero}>
          <Text style={[typography.title, styles.name]}>{league.name}</Text>
          <Text style={[typography.caption, styles.meta]}>
            {summary.season ? `${summary.sportName} · Season ${summary.season}` : summary.sportName}
          </Text>
        </View>
        <LeagueFavouriteButton league={league} />
      </View>
      <FilterButtons options={SECTION_OPTIONS} selected={section} onSelect={setSection} />
      {section === 'teams' && !teamsQuery.isLoading && !teamsQuery.isError ? (
        <Text style={[typography.caption, styles.meta]} accessibilityLiveRegion="polite">
          {`${teams.length} registered teams`}
        </Text>
      ) : null}
    </View>
  );

  if (section === 'details') {
    return (
      <Screen padded={false}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {header}
          <Card style={styles.factsCard}>
            <FactRow label="Sport" value={summary.sportName} />
            <FactRow label="Current season" value={summary.season ?? 'Not available'} />
            <FactRow label="First event" value={summary.firstEvent ?? 'Not available'} />
          </Card>
          <Text style={[typography.heading, styles.sectionTitle]}>About</Text>
          <ExpandableText text={summary.description ?? NO_DESCRIPTION} style={[typography.body, styles.description]} />
          {summary.youtubeUrl ? <LeagueYoutubeCard leagueName={league.name} url={summary.youtubeUrl} /> : null}
          <FavouriteNotesCard kind="leagues" id={league.id} />
          <LeagueMatches leagueId={league.idLeague} />
        </ScrollView>
      </Screen>
    );
  }

  if (section === 'table') {
    return (
      <Screen padded={false}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={tableQuery.isFetching && !tableQuery.isLoading}
              onRefresh={() => {
                tableQuery.refetch();
              }}
              tintColor={colors.primary}
            />
          }
        >
          {header}
          <LeagueStandings
            leagueName={league.name}
            table={tableQuery.data}
            isLoading={tableQuery.isLoading}
            error={tableQuery.isError ? tableQuery.error : undefined}
            onRetry={() => {
              tableQuery.refetch();
            }}
            onTeamPress={onTeamPress}
          />
        </ScrollView>
      </Screen>
    );
  }

  const teamStatus = (() => {
    if (teamsQuery.isLoading) {
      return <LoadingState label={`Loading ${league.name} teams…`} />;
    }
    if (teamsQuery.isError) {
      return (
        <ErrorState
          message={getErrorMessage(teamsQuery.error)}
          onRetry={() => {
            teamsQuery.refetch();
          }}
        />
      );
    }
    return (
      <EmptyState
        icon="inbox"
        title="No teams yet"
        message={`No registered teams were found for the ${league.name}.`}
      />
    );
  })();

  return (
    <Screen padded={false}>
      <FlatList<Team>
        data={teamsQuery.isLoading || teamsQuery.isError ? [] : teams}
        keyExtractor={(team) => team.id}
        numColumns={GRID_COLUMNS}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.content}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <TeamGridCard
            team={item}
            width={cardWidth}
            onPress={() => onTeamPress(item.id)}
          />
        )}
        ListEmptyComponent={<View style={styles.emptyWrapper}>{teamStatus}</View>}
        refreshControl={
          <RefreshControl
            refreshing={teamsQuery.isFetching}
            onRefresh={() => {
              teamsQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }
      />
    </Screen>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  hero: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
  },
  meta: {
    color: colors.textSecondary,
  },
  factsCard: {
    gap: spacing.md,
  },
  factRow: {
    gap: spacing.xs,
  },
  factLabel: {
    color: colors.textSecondary,
  },
  factValue: {
    color: colors.textPrimary,
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    lineHeight: 22,
  },
  gridRow: {
    gap: spacing.md,
  },
  emptyWrapper: {
    paddingVertical: spacing.xl,
  },
});
