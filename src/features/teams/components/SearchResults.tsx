import React, { type ReactElement } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { LeagueSummary } from '../homeFilters';
import type { LeagueId } from '../leagues';
import type { Player, Team } from '../types';
import { LeagueCard } from './LeagueCard';
import { PlayerRow } from './PlayerRow';
import { TeamCard } from './TeamCard';

/** Loading and error state of one remote search. */
export interface RemoteSearchState {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
}

type SearchRow =
  | { kind: 'league'; summary: LeagueSummary }
  | { kind: 'team'; team: Team }
  | { kind: 'player'; player: Player };

interface SearchSection {
  title: string;
  data: SearchRow[];
}

interface SearchResultsProps {
  /** Shown above the results, scrolling with them. */
  header?: ReactElement;
  /** The text being searched, trimmed. */
  query: string;
  /** False while the text is too short to send to the sports API. */
  canSearchRemote: boolean;
  leagues: LeagueSummary[];
  teams: Team[];
  teamsState: RemoteSearchState;
  players: Player[];
  playersState: RemoteSearchState;
  onOpenLeague: (leagueId: LeagueId) => void;
  onOpenTeam: (teamId: string) => void;
  onOpenPlayer: (playerId: string) => void;
}

/**
 * Results for leagues, teams and players that match the search text. Leagues
 * come from the app's own list. Teams and players come from the sports API, so
 * each shows its own loading or error message.
 */
export function SearchResults({
  header,
  query,
  canSearchRemote,
  leagues,
  teams,
  teamsState,
  players,
  playersState,
  onOpenLeague,
  onOpenTeam,
  onOpenPlayer,
}: SearchResultsProps) {
  const styles = useThemedStyles(makeStyles);
  const leagueRows: SearchRow[] = leagues.map((summary) => ({ kind: 'league', summary }));
  const teamRows: SearchRow[] = teams.map((team) => ({ kind: 'team', team }));
  const playerRows: SearchRow[] = players.map((player) => ({ kind: 'player', player }));

  const sections: SearchSection[] = [
    { title: 'Leagues', data: leagueRows },
    { title: 'Teams', data: teamRows },
    { title: 'Players', data: playerRows },
  ].filter((section) => section.data.length > 0);

  const anyLoading = teamsState.isLoading || playersState.isLoading;

  const footer = (
    <View style={styles.footer}>
      {!canSearchRemote ? (
        <Text style={[typography.caption, styles.muted]}>
          Type at least 2 letters to search teams and players.
        </Text>
      ) : null}
      {teamsState.isLoading ? <Text style={[typography.caption, styles.muted]}>Searching teams…</Text> : null}
      {playersState.isLoading ? (
        <Text style={[typography.caption, styles.muted]}>Searching players…</Text>
      ) : null}
      {teamsState.isError ? (
        <Text style={[typography.caption, styles.error]}>
          Teams could not be searched: {getErrorMessage(teamsState.error)}
        </Text>
      ) : null}
      {playersState.isError ? (
        <Text style={[typography.caption, styles.error]}>
          Players could not be searched: {getErrorMessage(playersState.error)}
        </Text>
      ) : null}
    </View>
  );

  return (
    <SectionList<SearchRow, SearchSection>
      sections={sections}
      keyExtractor={(row, index) => `${row.kind}-${index}`}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      renderSectionHeader={({ section }) => (
        <Text style={[typography.heading, styles.sectionTitle]}>
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item }) => {
        if (item.kind === 'league') {
          return (
            <LeagueCard summary={item.summary} onPress={() => onOpenLeague(item.summary.league.id)} />
          );
        }
        if (item.kind === 'team') {
          return <TeamCard team={item.team} onPress={() => onOpenTeam(item.team.id)} />;
        }
        const meta = [item.player.team, item.player.position].filter(Boolean).join(' · ');
        return <PlayerRow player={item.player} meta={meta || undefined} onPress={() => onOpenPlayer(item.player.id)} />;
      }}
      ListEmptyComponent={
        anyLoading ? undefined : (
          <EmptyState
            icon="search"
            title="No matches"
            message={`No leagues, teams or players match "${query}".`}
          />
        )
      }
      ListFooterComponent={footer}
    />
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  footer: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  muted: {
    color: colors.textSecondary,
  },
  error: {
    color: colors.danger,
  },
});
