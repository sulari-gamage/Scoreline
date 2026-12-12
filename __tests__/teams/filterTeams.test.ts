import { filterTeamsByName } from '../../src/features/teams/filterTeams';
import type { Team } from '../../src/features/teams/types';

const teams: Team[] = [
  { id: '1', name: 'Arsenal', league: 'EPL' },
  { id: '2', name: 'Aston Villa', league: 'EPL' },
  { id: '3', name: 'Chelsea', league: 'EPL' },
];

describe('filterTeamsByName', () => {
  it('returns every team when the search is empty or only spaces', () => {
    expect(filterTeamsByName(teams, '')).toHaveLength(3);
    expect(filterTeamsByName(teams, '   ')).toHaveLength(3);
  });

  it('matches part of a name, ignoring case and surrounding spaces', () => {
    expect(filterTeamsByName(teams, '  ASTON ').map((team) => team.name)).toEqual(['Aston Villa']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterTeamsByName(teams, 'Liverpool')).toEqual([]);
  });
});
