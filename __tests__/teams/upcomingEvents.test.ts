import {
  buildUpcomingEvents,
  todayIsoDate,
  type LeagueFixtures,
} from '../../src/features/teams/upcomingEvents';
import { LEAGUES } from '../../src/features/teams/leagues';
import type { Match } from '../../src/features/teams/types';

function match(id: string, date?: string, time?: string): Match {
  return { id, homeTeam: 'Home', awayTeam: 'Away', date, time };
}

describe('todayIsoDate', () => {
  it('formats the UTC date as YYYY-MM-DD', () => {
    expect(todayIsoDate(new Date('2026-12-12T23:30:00Z'))).toBe('2026-12-12');
  });
});

describe('buildUpcomingEvents', () => {
  const today = '2026-12-12';

  it('leaves out matches that have already been played', () => {
    const fixtures: LeagueFixtures[] = [
      { league: LEAGUES['premier-league'], matches: [match('a', '2026-12-10', '15:00'), match('b', '2026-12-13', '15:00')] },
    ];
    const events = buildUpcomingEvents(fixtures, today);
    expect(events.map((event) => event.match.id)).toEqual(['b']);
  });

  it('sorts fixtures from all leagues by kick-off, soonest first', () => {
    const fixtures: LeagueFixtures[] = [
      { league: LEAGUES['premier-league'], matches: [match('late', '2026-12-20', '19:00')] },
      { league: LEAGUES.nba, matches: [match('early', '2026-12-13', '01:30'), match('same-day', '2026-12-13', '20:00')] },
    ];
    const events = buildUpcomingEvents(fixtures, today);
    expect(events.map((event) => event.match.id)).toEqual(['early', 'same-day', 'late']);
    expect(events[0].league.id).toBe('nba');
  });

  it('skips matches without a date and keeps the league on each event', () => {
    const fixtures: LeagueFixtures[] = [
      { league: LEAGUES.ipl, matches: [match('undated'), match('dated', '2026-12-15')] },
    ];
    const events = buildUpcomingEvents(fixtures, today);
    expect(events).toHaveLength(1);
    expect(events[0].match.id).toBe('dated');
    expect(events[0].league.name).toBe(LEAGUES.ipl.name);
  });

  it('returns at most the requested number of events', () => {
    const matches = [match('1', '2026-12-13'), match('2', '2026-12-14'), match('3', '2026-12-15')];
    const events = buildUpcomingEvents([{ league: LEAGUES['premier-league'], matches }], today, 2);
    expect(events.map((event) => event.match.id)).toEqual(['1', '2']);
  });
});
