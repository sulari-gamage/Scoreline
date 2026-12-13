import type { LeagueDetails } from './leagueSchemas';
import { SPORTS, SPORT_LIST, type League, type SportId } from './leagues';

/** The Home screen filter buttons: every sport, or all of them together. */
export type HomeFilter = 'all' | SportId;

export const HOME_FILTERS: readonly { id: HomeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...SPORT_LIST.map((sport) => ({ id: sport.id, label: sport.name })),
];

/** A league joined with its details from the API. Fields are missing until loaded. */
export interface LeagueSummary {
  league: League;
  sportName: string;
  season?: string;
  firstEvent?: string;
  description?: string;
  country?: string;
  formedYear?: string;
  badgeUrl?: string;
  photoUrl?: string;
  youtubeUrl?: string;
}

/** Joins the configured leagues with the details returned by the API. */
export function buildLeagueSummaries(
  leagues: readonly League[],
  details: readonly LeagueDetails[],
): LeagueSummary[] {
  return leagues.map((league) => {
    const match = details.find((item) => item.id === league.idLeague);
    return {
      league,
      sportName: SPORTS[league.sportId].name,
      season: match?.season,
      firstEvent: match?.firstEvent,
      description: match?.description,
      country: match?.country,
      formedYear: match?.formedYear,
      badgeUrl: match?.badgeUrl,
      photoUrl: match?.photoUrl,
      youtubeUrl: match?.youtubeUrl,
    };
  });
}

/**
 * Sorts by first-event date, newest first. Leagues without a date go last.
 * Leagues with the same date (or none) keep alphabetical order by name.
 */
export function sortNewestFirst(items: readonly LeagueSummary[]): LeagueSummary[] {
  return [...items].sort((a, b) => {
    if (a.firstEvent && b.firstEvent && a.firstEvent !== b.firstEvent) {
      // ISO dates (YYYY-MM-DD) sort correctly as text.
      return b.firstEvent.localeCompare(a.firstEvent);
    }
    if (a.firstEvent && !b.firstEvent) {
      return -1;
    }
    if (!a.firstEvent && b.firstEvent) {
      return 1;
    }
    return a.league.name.localeCompare(b.league.name);
  });
}

/** Keeps leagues of one sport. A null sport keeps every league. */
export function filterBySport(items: readonly LeagueSummary[], sportId: SportId | null): LeagueSummary[] {
  if (sportId === null) {
    return [...items];
  }
  return items.filter((item) => item.league.sportId === sportId);
}
