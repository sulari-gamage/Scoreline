import { useMemo } from 'react';
import { LEAGUE_LIST } from '../leagues';
import { useGetUpcomingFixturesQuery } from '../teamsApi';
import { buildUpcomingEvents, todayIsoDate, type LeagueFixtures, type UpcomingEvent } from '../upcomingEvents';

/** Fixed list of TheSportsDB IDs, kept stable so the query is cached once. */
const LEAGUE_API_IDS = LEAGUE_LIST.map((league) => league.idLeague);

/**
 * Soonest upcoming fixtures across the configured leagues, for the Home banner.
 * Recomputed each time the data changes, so past matches drop out on their own.
 */
export function useUpcomingEvents(): { events: UpcomingEvent[]; isLoading: boolean } {
  const query = useGetUpcomingFixturesQuery(LEAGUE_API_IDS);

  const events = useMemo(() => {
    const fixtures: LeagueFixtures[] = (query.data ?? []).flatMap((entry) => {
      const league = LEAGUE_LIST.find((item) => item.idLeague === entry.leagueId);
      return league ? [{ league, matches: entry.matches }] : [];
    });
    return buildUpcomingEvents(fixtures, todayIsoDate());
  }, [query.data]);

  return { events, isLoading: query.isLoading };
}
