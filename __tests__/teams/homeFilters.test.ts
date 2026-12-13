import { parseLeagueDetails, toYoutubeUrl } from '../../src/features/teams/leagueSchemas';
import {
  buildLeagueSummaries,
  filterBySport,
  seasonYears,
  sortNewestSeasonFirst,
  type LeagueSummary,
} from '../../src/features/teams/homeFilters';
import { LEAGUE_LIST, LEAGUES } from '../../src/features/teams/leagues';

function summary(id: keyof typeof LEAGUES, season?: string): LeagueSummary {
  return {
    league: LEAGUES[id],
    sportName: id === 'nba' ? 'Basketball' : id === 'ipl' ? 'Cricket' : 'Football',
    season,
  };
}

describe('seasonYears', () => {
  it('reads single years, year ranges and short end years', () => {
    expect(seasonYears('2026')).toEqual({ start: 2026, end: 2026 });
    expect(seasonYears('2026-2027')).toEqual({ start: 2026, end: 2027 });
    expect(seasonYears('2099/00')).toEqual({ start: 2099, end: 2100 });
    expect(seasonYears('2025/26')).toEqual({ start: 2025, end: 2026 });
  });

  it('ignores missing or unrecognised labels', () => {
    expect(seasonYears(undefined)).toBeUndefined();
    expect(seasonYears('Season one')).toBeUndefined();
  });
});

describe('sortNewestSeasonFirst', () => {
  it('puts the newest season at the top, ranges before single years', () => {
    const sorted = sortNewestSeasonFirst([
      summary('bwf-world-tour', '2025'),
      summary('ipl', '2026'),
      summary('premier-league', '2026-2027'),
    ]);

    expect(sorted.map((item) => item.league.id)).toEqual(['premier-league', 'ipl', 'bwf-world-tour']);
  });

  it('keeps alphabetical order for the same season and places unknown seasons last', () => {
    const sorted = sortNewestSeasonFirst([
      summary('premiership-rugby'),
      summary('premier-league', '2026-2027'),
      summary('nba', '2026-2027'),
    ]);

    expect(sorted.map((item) => item.league.id)).toEqual(['nba', 'premier-league', 'premiership-rugby']);
  });
});

describe('filterBySport', () => {
  const all = [summary('premier-league'), summary('nba'), summary('ipl')];

  it('keeps every league when no sport is chosen', () => {
    expect(filterBySport(all, null)).toHaveLength(3);
  });

  it('keeps only leagues of the chosen sport', () => {
    expect(filterBySport(all, 'cricket').map((item) => item.league.id)).toEqual(['ipl']);
  });
});

describe('buildLeagueSummaries', () => {
  it('joins API details to each configured league by ID', () => {
    const summaries = buildLeagueSummaries(LEAGUE_LIST, [
      { id: '4387', season: '2026-2027', firstEvent: '1960-10-19' },
    ]);

    const nba = summaries.find((item) => item.league.id === 'nba');
    expect(nba?.season).toBe('2026-2027');
    expect(nba?.sportName).toBe('Basketball');
    expect(summaries.find((item) => item.league.id === 'ipl')?.season).toBeUndefined();
  });
});

describe('parseLeagueDetails', () => {
  it('reads the season and first-event date', () => {
    const details = parseLeagueDetails({
      leagues: [{ idLeague: '4387', strCurrentSeason: '2026-2027', dateFirstEvent: '1960-10-19' }],
    });

    expect(details?.season).toBe('2026-2027');
    expect(details?.firstEvent).toBe('1960-10-19');
  });

  it('drops a date that is not YYYY-MM-DD', () => {
    const details = parseLeagueDetails({
      leagues: [{ idLeague: '4387', dateFirstEvent: 'not a date' }],
    });

    expect(details?.firstEvent).toBeUndefined();
  });

  it('reads the country, founded year, and smaller copies of the badge and photo', () => {
    const details = parseLeagueDetails({
      leagues: [
        {
          idLeague: '4328',
          strCountry: 'England',
          intFormedYear: '1992',
          strBadge: 'https://r2.thesportsdb.com/images/media/league/badge/a.png',
          strFanart1: 'https://r2.thesportsdb.com/images/media/league/fanart/b.jpg',
        },
      ],
    });

    expect(details?.country).toBe('England');
    expect(details?.formedYear).toBe('1992');
    expect(details?.badgeUrl).toBe('https://r2.thesportsdb.com/images/media/league/badge/a.png/small');
    expect(details?.photoUrl).toBe('https://r2.thesportsdb.com/images/media/league/fanart/b.jpg/medium');
  });

  it('drops images that are not HTTPS and a founded year that is not a year', () => {
    const details = parseLeagueDetails({
      leagues: [
        {
          idLeague: '4328',
          intFormedYear: 'unknown',
          strBadge: 'http://example.com/badge.png',
          strFanart1: 'ftp://example.com/photo.jpg',
        },
      ],
    });

    expect(details?.formedYear).toBeUndefined();
    expect(details?.badgeUrl).toBeUndefined();
    expect(details?.photoUrl).toBeUndefined();
  });

  it('returns null for an unexpected payload', () => {
    expect(parseLeagueDetails({ leagues: null })).toBeNull();
    expect(parseLeagueDetails('oops')).toBeNull();
  });
});

describe('toYoutubeUrl', () => {
  it('adds https to the scheme-less links TheSportsDB returns', () => {
    expect(toYoutubeUrl('www.youtube.com/channel/UCG5qGWdu8nIRZqJ_GgDwQ-w')).toBe(
      'https://www.youtube.com/channel/UCG5qGWdu8nIRZqJ_GgDwQ-w',
    );
    expect(toYoutubeUrl('www.youtube.com/user/NBA')).toBe('https://www.youtube.com/user/NBA');
  });

  it('rejects links that are not youtube.com or are empty', () => {
    expect(toYoutubeUrl('www.example.com/youtube.com/x')).toBeUndefined();
    expect(toYoutubeUrl('')).toBeUndefined();
    expect(toYoutubeUrl(null)).toBeUndefined();
  });
});
