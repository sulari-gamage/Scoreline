import type { League } from './leagues';
import type { Match } from './types';

/** Most events shown in the Home banner. */
export const UPCOMING_EVENT_LIMIT = 6;

/** Upcoming fixtures for one league. */
export interface LeagueFixtures {
  league: League;
  matches: readonly Match[];
}

/** One fixture shown in the Home banner, with the league it belongs to. */
export interface UpcomingEvent {
  key: string;
  league: League;
  match: Match;
}

/** Today's date in UTC as YYYY-MM-DD, the format TheSportsDB uses for match dates. */
export function todayIsoDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function isUpcoming(match: Match, today: string): boolean {
  return match.date !== undefined && match.date >= today;
}

/** Sortable kick-off value, e.g. "2026-12-14T15:00". Missing time sorts as midnight. */
function kickOffKey(match: Match): string {
  return `${match.date ?? ''}T${match.time ?? '00:00'}`;
}

/**
 * Picks the fixtures that have not started yet across all leagues, soonest first.
 * Matches without a date are left out, because they cannot be placed in time.
 */
export function buildUpcomingEvents(
  fixtures: readonly LeagueFixtures[],
  today: string,
  limit: number = UPCOMING_EVENT_LIMIT,
): UpcomingEvent[] {
  return fixtures
    .flatMap(({ league, matches }) =>
      matches
        .filter((match) => isUpcoming(match, today))
        .map((match) => ({ key: `${league.id}-${match.id}`, league, match })),
    )
    .sort((a, b) => kickOffKey(a.match).localeCompare(kickOffKey(b.match)))
    .slice(0, limit);
}
