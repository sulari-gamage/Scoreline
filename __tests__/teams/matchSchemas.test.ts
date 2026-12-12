import { parseMatches } from '../../src/features/teams/matchSchemas';

describe('parseMatches', () => {
  it('reads an upcoming fixture without scores', () => {
    const [match] = parseMatches({
      events: [
        {
          idEvent: '1',
          strHomeTeam: 'Fulham',
          strAwayTeam: 'Brentford',
          intHomeScore: null,
          intAwayScore: null,
          dateEvent: '2026-12-12',
          strTime: '15:00:00',
          strVenue: 'Craven Cottage',
        },
      ],
    });

    expect(match).toEqual({
      id: '1',
      homeTeam: 'Fulham',
      awayTeam: 'Brentford',
      homeScore: undefined,
      awayScore: undefined,
      date: '2026-12-12',
      time: '15:00',
      venue: 'Craven Cottage',
    });
  });

  it('reads a played match with scores sent as text or numbers', () => {
    const [match] = parseMatches({
      events: [{ idEvent: '2', strHomeTeam: 'Clippers', strAwayTeam: 'Rockets', intHomeScore: '113', intAwayScore: 127 }],
    });

    expect(match.homeScore).toBe('113');
    expect(match.awayScore).toBe('127');
  });

  it('skips matches without both team names', () => {
    const matches = parseMatches({
      events: [
        { idEvent: '3', strHomeTeam: 'Only one side', strAwayTeam: null },
        { idEvent: '4', strHomeTeam: 'A', strAwayTeam: 'B' },
      ],
    });

    expect(matches.map((match) => match.id)).toEqual(['4']);
  });

  it('returns an empty list when there are no events', () => {
    expect(parseMatches({ events: null })).toEqual([]);
    expect(parseMatches('oops')).toEqual([]);
  });

  it('drops a date that is not YYYY-MM-DD', () => {
    const [match] = parseMatches({
      events: [{ idEvent: '5', strHomeTeam: 'A', strAwayTeam: 'B', dateEvent: 'soon' }],
    });

    expect(match.date).toBeUndefined();
  });
});
