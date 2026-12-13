import { useMemo } from 'react';
import { useGetLeagueDirectoryQuery } from '../teamsApi';
import { LEAGUE_LIST } from '../leagues';
import { buildLeagueSummaries, sortNewestSeasonFirst, type LeagueSummary } from '../homeFilters';

/** Fixed list of TheSportsDB IDs, kept stable so the query is cached once. */
const LEAGUE_API_IDS = LEAGUE_LIST.map((league) => league.idLeague);

/**
 * Loads the configured leagues with their details, newest first.
 * The list is available as soon as the configuration is read. Details (season,
 * first-event date) appear once the request completes.
 */
export function useLeagueDirectory() {
  const query = useGetLeagueDirectoryQuery(LEAGUE_API_IDS);

  const summaries: LeagueSummary[] = useMemo(
    () => sortNewestSeasonFirst(buildLeagueSummaries(LEAGUE_LIST, query.data ?? [])),
    [query.data],
  );

  return {
    summaries,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
