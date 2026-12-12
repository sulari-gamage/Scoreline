import type { LeagueSummary } from './homeFilters';

/** Shortest text that is sent to the sports API. Shorter text would match too much. */
export const MIN_SEARCH_LENGTH = 2;

/** Most results shown for each kind (leagues, teams, players). */
export const SEARCH_RESULT_LIMIT = 20;

/** Lower-cases and collapses spaces, so "  Man  UTD " matches "Man Utd". */
export function normaliseSearchText(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

/** True when the text is long enough to search for. */
export function isSearchable(query: string): boolean {
  return normaliseSearchText(query).length >= MIN_SEARCH_LENGTH;
}

/**
 * Leagues whose name or API name contains the search text. Matching ignores
 * case and extra spaces. An empty search returns no leagues.
 */
export function findLeagues(summaries: readonly LeagueSummary[], query: string): LeagueSummary[] {
  const needle = normaliseSearchText(query);
  if (needle.length === 0) {
    return [];
  }

  return summaries
    .filter((summary) => {
      const names = [summary.league.name, summary.league.apiName].map(normaliseSearchText);
      return names.some((name) => name.includes(needle));
    })
    .slice(0, SEARCH_RESULT_LIMIT);
}
