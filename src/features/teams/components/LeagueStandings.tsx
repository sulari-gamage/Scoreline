import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { minTouchTarget, spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { LeagueTable, Standing } from '../types';
import { TeamBadge } from './TeamBadge';

/** Number columns after the team name, in order. */
const COLUMNS: readonly { key: keyof Standing; label: string; spoken: string }[] = [
  { key: 'played', label: 'P', spoken: 'played' },
  { key: 'won', label: 'W', spoken: 'won' },
  { key: 'drawn', label: 'D', spoken: 'drawn' },
  { key: 'lost', label: 'L', spoken: 'lost' },
  { key: 'goalDifference', label: 'GD', spoken: 'goal difference' },
];

interface LeagueStandingsProps {
  leagueName: string;
  /** The table from the screen's polled query; undefined until it first loads. */
  table: LeagueTable | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  onTeamPress: (teamId: string) => void;
}

/**
 * Current season table for one league. The screen polls it while it is open,
 * so positions change as TheSportsDB updates results.
 */
export function LeagueStandings({ leagueName, table: data, isLoading, error, onRetry, onTeamPress }: LeagueStandingsProps) {
  const styles = useThemedStyles(makeStyles);

  if (isLoading) {
    return <LoadingState label="Loading league table…" />;
  }

  // A failed refresh keeps showing the last table rather than replacing it.
  if (error && !data) {
    return <ErrorState message={getErrorMessage(error)} onRetry={onRetry} />;
  }

  if (!data || data.rows.length === 0) {
    return (
      <EmptyState
        icon="bar-chart-2"
        title="No table available"
        message={`TheSportsDB's free data doesn't include a live table for the ${leagueName}.`}
      />
    );
  }

  const status = [data.season ? `Season ${data.season}` : undefined, data.updatedAt ? `Updated ${data.updatedAt}` : undefined]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <Text style={[typography.heading, styles.title]}>League table</Text>
        <View style={styles.live} accessibilityLabel="Updates automatically every minute">
          <View style={styles.liveDot} />
          <Text style={[typography.caption, styles.liveText]}>Live</Text>
        </View>
      </View>
      {status ? (
        <Text style={[typography.caption, styles.meta]} accessibilityLiveRegion="polite">
          {status}
        </Text>
      ) : null}

      <View style={[styles.row, styles.headerRow]} importantForAccessibility="no-hide-descendants">
        <Text style={[typography.caption, styles.rank, styles.headerText]}>#</Text>
        <Text style={[typography.caption, styles.team, styles.headerText]}>Team</Text>
        {COLUMNS.map((column) => (
          <Text key={column.key} style={[typography.caption, styles.number, styles.headerText]}>
            {column.label}
          </Text>
        ))}
        <Text style={[typography.caption, styles.points, styles.headerText]}>Pts</Text>
      </View>

      {data.rows.map((row) => (
        <StandingRow key={row.teamId} row={row} onPress={() => onTeamPress(row.teamId)} />
      ))}

      <Text style={[typography.caption, styles.meta]}>
        {`Showing the top ${data.rows.length} teams from TheSportsDB's free data. Refreshes every minute.`}
      </Text>
    </Card>
  );
}

interface StandingRowProps {
  row: Standing;
  onPress: () => void;
}

/** One team's line. Tapping it opens the team. */
function StandingRow({ row, onPress }: StandingRowProps) {
  const styles = useThemedStyles(makeStyles);
  const spoken = COLUMNS.map((column) => `${column.spoken} ${row[column.key]}`).join(', ');
  const goalDifference = row.goalDifference > 0 ? `+${row.goalDifference}` : String(row.goalDifference);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Position ${row.rank}, ${row.team}, ${row.points} points, ${spoken}`}
      accessibilityHint="Opens the team"
      onPress={onPress}
      style={({ pressed }) => [styles.row, styles.bodyRow, pressed && styles.pressed]}
    >
      <Text style={[typography.label, styles.rank]}>{row.rank}</Text>
      <View style={[styles.team, styles.teamCell]}>
        <TeamBadge uri={row.badgeUrl} size={24} />
        <Text style={[typography.body, styles.teamName]} numberOfLines={1}>
          {row.team}
        </Text>
      </View>
      {COLUMNS.map((column) => (
        <Text key={column.key} style={[typography.caption, styles.number, styles.value]}>
          {column.key === 'goalDifference' ? goalDifference : row[column.key]}
        </Text>
      ))}
      <Text style={[typography.label, styles.points, styles.pointsValue]}>{row.points}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
  },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  liveDot: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: spacing.xs,
    backgroundColor: colors.success,
  },
  liveText: {
    color: colors.success,
  },
  meta: {
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerRow: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  headerText: {
    color: colors.textMuted,
  },
  bodyRow: {
    minHeight: minTouchTarget,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
  },
  rank: {
    width: 22,
    color: colors.textSecondary,
  },
  team: {
    flex: 1,
  },
  teamCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  teamName: {
    flex: 1,
    color: colors.textPrimary,
  },
  number: {
    width: 26,
    textAlign: 'center',
  },
  value: {
    color: colors.textSecondary,
  },
  points: {
    width: 30,
    textAlign: 'right',
  },
  pointsValue: {
    color: colors.textPrimary,
  },
});
