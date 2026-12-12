import type { Team } from './types';

/**
 * Filters teams whose name contains the search text, ignoring case and
 * surrounding spaces. An empty search returns every team.
 */
export function filterTeamsByName(teams: Team[], query: string): Team[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) {
    return teams;
  }
  return teams.filter((team) => team.name.toLowerCase().includes(needle));
}
