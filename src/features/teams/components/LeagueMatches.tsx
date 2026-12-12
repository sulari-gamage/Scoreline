import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { useGetLeagueRecentMatchesQuery, useGetLeagueUpcomingMatchesQuery } from '../teamsApi';
import type { Match } from '../types';

interface LeagueMatchesProps {
  /** TheSportsDB league ID. */
  leagueId: string;
}

/** Upcoming fixtures and recent results for one league, each in its own section. */
export function LeagueMatches({ leagueId }: LeagueMatchesProps) {
  return (
    <>
      <MatchSection
        title="Upcoming matches"
        leagueId={leagueId}
        useMatches={useGetLeagueUpcomingMatchesQuery}
        emptyMessage="No upcoming matches are listed for this league."
      />
      <MatchSection
        title="Recent results"
        leagueId={leagueId}
        useMatches={useGetLeagueRecentMatchesQuery}
        emptyMessage="No recent results are listed for this league."
      />
    </>
  );
}

interface MatchSectionProps {
  title: string;
  leagueId: string;
  useMatches: typeof useGetLeagueUpcomingMatchesQuery;
  emptyMessage: string;
}

/** One titled list of matches with loading, error and empty states. */
function MatchSection({ title, leagueId, useMatches, emptyMessage }: MatchSectionProps) {
  const styles = useThemedStyles(makeStyles);
  const { data, isLoading, isError, error, refetch } = useMatches(leagueId);
  const matches: Match[] = data ?? [];

  const body = (() => {
    if (isLoading) {
      return <LoadingState label={`Loading ${title.toLowerCase()}…`} />;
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
    if (matches.length === 0) {
      return <EmptyState icon="calendar" title="Nothing to show" message={emptyMessage} />;
    }
    return matches.map((match) => <MatchRow key={match.id} match={match} />);
  })();

  return (
    <Card style={styles.card}>
      <Text style={[typography.heading, styles.title]}>{title}</Text>
      {body}
    </Card>
  );
}

interface MatchRowProps {
  match: Match;
}

/** One match: teams, score when played, and date, time and venue when known. */
function MatchRow({ match }: MatchRowProps) {
  const styles = useThemedStyles(makeStyles);
  const hasScore = match.homeScore !== undefined && match.awayScore !== undefined;
  const scoreline = hasScore ? `${match.homeScore} – ${match.awayScore}` : 'vs';
  const when = [match.date, match.time ? `${match.time} UTC` : undefined]
    .filter((part): part is string => Boolean(part))
    .join(' · ');

  return (
    <View style={styles.row} accessible accessibilityLabel={`${match.homeTeam} ${scoreline} ${match.awayTeam}`}>
      <View style={styles.teams}>
        <Text style={[typography.body, styles.team]} numberOfLines={1}>
          {match.homeTeam}
        </Text>
        <Text style={[typography.label, styles.score]}>{scoreline}</Text>
        <Text style={[typography.body, styles.team]} numberOfLines={1}>
          {match.awayTeam}
        </Text>
      </View>
      {when ? <Text style={[typography.caption, styles.meta]}>{when}</Text> : null}
      {match.venue ? <Text style={[typography.caption, styles.meta]}>{match.venue}</Text> : null}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  title: {
    color: colors.textPrimary,
  },
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  team: {
    flex: 1,
    color: colors.textPrimary,
  },
  score: {
    color: colors.primary,
  },
  meta: {
    color: colors.textSecondary,
  },
});
