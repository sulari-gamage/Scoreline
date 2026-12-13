import { parseLeagueTable } from '../../src/features/teams/standingsSchemas';

const row = (overrides: Record<string, unknown> = {}) => ({
  idTeam: '133604',
  strTeam: 'Arsenal',
  strBadge: 'https://r2.thesportsdb.com/images/media/team/badge/a.png/tiny',
  strSeason: '2026-2027',
  intRank: '1',
  intPlayed: '14',
  intWin: '9',
  intDraw: '4',
  intLoss: '1',
  intGoalDifference: '10',
  intPoints: '31',
  dateUpdated: '2026-12-12 20:16:02',
  ...overrides,
});

describe('parseLeagueTable', () => {
  it('reads rows, sorts them by rank and keeps the latest update time', () => {
    const table = parseLeagueTable({
      table: [
        row({ idTeam: '2', strTeam: 'Man City', intRank: '2', intPoints: 28, dateUpdated: '2026-12-13 09:05:00' }),
        row(),
      ],
    });

    expect(table.season).toBe('2026-2027');
    expect(table.updatedAt).toBe('2026-12-13 09:05');
    expect(table.rows.map((standing) => standing.team)).toEqual(['Arsenal', 'Man City']);
    expect(table.rows[0]).toMatchObject({ rank: 1, played: 14, won: 9, drawn: 4, lost: 1, goalDifference: 10, points: 31 });
    expect(table.rows[1].points).toBe(28);
  });

  it('skips rows without a name, rank or points and drops non-HTTPS badges', () => {
    const table = parseLeagueTable({
      table: [
        row({ strTeam: '' }),
        row({ idTeam: '3', intRank: 'x' }),
        row({ idTeam: '4', intPoints: null }),
        row({ idTeam: '5', strTeam: 'Chelsea', strBadge: 'http://insecure.example/b.png' }),
      ],
    });

    expect(table.rows).toHaveLength(1);
    expect(table.rows[0].team).toBe('Chelsea');
    expect(table.rows[0].badgeUrl).toBeUndefined();
  });

  it('gives an empty table for leagues without one or an unexpected payload', () => {
    expect(parseLeagueTable({ table: null }).rows).toEqual([]);
    expect(parseLeagueTable('').rows).toEqual([]);
    expect(parseLeagueTable(undefined).updatedAt).toBeUndefined();
  });
});
