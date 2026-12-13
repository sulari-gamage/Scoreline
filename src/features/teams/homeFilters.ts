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

/** "2026", "2026-2027", "2026/27" and similar season labels. */
const SEASON_PATTERN = /^(\d{4})(?:\s*[-/]\s*(\d{4}|\d{2}))?$/;

/**
 * Reads the start and end year of a season label. A single year starts and
 * ends in that year; a two-digit end year gets its century from the start year.
 * Returns undefined for a missing or unrecognised label.
 */
export function seasonYears(season: string | undefined): { start: number; end: number } | undefined {
  const match = season?.trim().match(SEASON_PATTERN);
  if (!match) {
    return undefined;
  }
  const startYear = Number(match[1]);
  if (!match[2]) {
    return { start: startYear, end: startYear };
  }
  if (match[2].length === 4) {
    return { start: startYear, end: Number(match[2]) };
  }
  // Short end year: same century as the start, or the next one for "2099/00".
  const sameCentury = Math.floor(startYear / 100) * 100 + Number(match[2]);
  return { start: startYear, end: sameCentury < startYear ? sameCentury + 100 : sameCentury };
}

/**
 * Sorts by current season, newest first: the later start year wins, then the
 * later end year, so "2026-2027" comes before "2026" and "2026" before "2025".
 * Leagues without a readable season go last. Ties keep alphabetical order.
 */
export function sortNewestSeasonFirst(items: readonly LeagueSummary[]): LeagueSummary[] {
  return [...items].sort((a, b) => {
    const aYears = seasonYears(a.season);
    const bYears = seasonYears(b.season);
    if (aYears && bYears) {
      const difference = bYears.start - aYears.start || bYears.end - aYears.end;
      if (difference !== 0) {
        return difference;
      }
    } else if (aYears) {
      return -1;
    } else if (bYears) {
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
