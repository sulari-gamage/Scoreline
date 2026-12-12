import { buildLeagueSummaries } from '../../src/features/teams/homeFilters';
import { LEAGUE_LIST } from '../../src/features/teams/leagues';
import {
  findLeagues,
  isSearchable,
  normaliseSearchText,
} from '../../src/features/teams/search';

const summaries = buildLeagueSummaries(LEAGUE_LIST, []);

describe('normaliseSearchText', () => {
  it('ignores case and extra spaces', () => {
    expect(normaliseSearchText('  Premier   LEAGUE ')).toBe('premier league');
  });
});

describe('isSearchable', () => {
  it('needs at least two characters after trimming', () => {
    expect(isSearchable('a')).toBe(false);
    expect(isSearchable('  a ')).toBe(false);
    expect(isSearchable('nb')).toBe(true);
  });
});

describe('findLeagues', () => {
  it('finds a league by part of its name, ignoring case', () => {
    expect(findLeagues(summaries, 'nba').map((item) => item.league.id)).toEqual(['nba']);
    expect(findLeagues(summaries, 'INDIAN').map((item) => item.league.id)).toEqual(['ipl']);
  });

  it('returns nothing for an empty search', () => {
    expect(findLeagues(summaries, '   ')).toEqual([]);
  });

  it('returns nothing when no league name matches', () => {
    expect(findLeagues(summaries, 'serie')).toEqual([]);
  });
});
