import { LEAGUE_IDS, LEAGUE_LIST, LEAGUES, SPORT_IDS, getLeague, isLeagueId } from '../../src/features/teams/leagues';

describe('league configuration', () => {
  it('has one entry per league id, with unique API names', () => {
    const apiNames = LEAGUE_LIST.map((league) => league.apiName);

    expect(LEAGUE_LIST).toHaveLength(LEAGUE_IDS.length);
    expect(new Set(apiNames).size).toBe(apiNames.length);
    LEAGUE_IDS.forEach((id) => expect(LEAGUES[id].id).toBe(id));
  });

  it('offers at least one league for every sport, so no sport button is empty', () => {
    SPORT_IDS.forEach((sportId) =>
      expect(LEAGUE_LIST.some((league) => league.sportId === sportId)).toBe(true),
    );
    expect(getLeague('premiership-rugby').sportId).toBe('rugby');
    expect(getLeague('italian-volleyball').sportId).toBe('volleyball');
    expect(getLeague('bwf-world-tour').sportId).toBe('badminton');
  });

  it('returns the matching league for a known id', () => {
    expect(getLeague('nba').apiName).toBe('NBA');
  });

  it('falls back to the default league for an unknown id', () => {
    expect(getLeague('motorsport').id).toBe('premier-league');
    expect(getLeague(undefined).id).toBe('premier-league');
  });

  it('recognises only configured league ids', () => {
    expect(isLeagueId('ipl')).toBe(true);
    expect(isLeagueId('f1')).toBe(false);
  });
});
