import { parseTeams } from '../../src/features/teams/schemas';

/** Shape of one team as TheSportsDB returns it. */
function apiTeam(overrides: Record<string, unknown> = {}) {
  return {
    idTeam: '133604',
    strTeam: 'Arsenal',
    strLeague: 'English Premier League',
    strCountry: 'England',
    strStadium: 'Emirates Stadium',
    strDescriptionEN: 'A London club.',
    strBadge: 'https://www.thesportsdb.com/images/arsenal.png',
    ...overrides,
  };
}

describe('parseTeams', () => {
  it('maps an API team to the app model', () => {
    const [team] = parseTeams({ teams: [apiTeam()] }, 'Fallback League');

    expect(team).toEqual({
      id: '133604',
      name: 'Arsenal',
      league: 'English Premier League',
      country: 'England',
      stadium: 'Emirates Stadium',
      description: 'A London club.',
      badgeUrl: 'https://www.thesportsdb.com/images/arsenal.png',
    });
  });

  it('trims and collapses whitespace in text fields', () => {
    const [team] = parseTeams({ teams: [apiTeam({ strTeam: '  Arsenal   FC  ' })] });

    expect(team.name).toBe('Arsenal FC');
  });

  it('uses the fallback league when the API league is missing', () => {
    const [team] = parseTeams({ teams: [apiTeam({ strLeague: null })] }, 'Fallback League');

    expect(team.league).toBe('Fallback League');
  });

  it('drops insecure badge URLs instead of loading them', () => {
    const [team] = parseTeams({ teams: [apiTeam({ strBadge: 'http://insecure.example/x.png' })] });

    expect(team.badgeUrl).toBeUndefined();
  });

  it('skips malformed rows but keeps valid ones', () => {
    const teams = parseTeams({
      teams: [apiTeam({ idTeam: '' }), apiTeam({ idTeam: '1', strTeam: 'Chelsea' }), 'not an object'],
    });

    expect(teams.map((team) => team.name)).toEqual(['Chelsea']);
  });

  it('returns an empty list for unexpected payload shapes', () => {
    expect(parseTeams(null)).toEqual([]);
    expect(parseTeams('oops')).toEqual([]);
    expect(parseTeams({ teams: null })).toEqual([]);
    expect(parseTeams({})).toEqual([]);
  });
});
