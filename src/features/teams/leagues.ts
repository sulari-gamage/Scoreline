/**
 * Sports and leagues the app offers. TheSportsDB's sports list on the public
 * test key is incomplete, so the sports are fixed here and each league is looked
 * up by its TheSportsDB ID.
 */

export const SPORT_IDS = ['football', 'basketball', 'cricket', 'rugby', 'volleyball', 'badminton'] as const;

export type SportId = (typeof SPORT_IDS)[number];

export interface Sport {
  id: SportId;
  name: string;
}

export const SPORTS: Record<SportId, Sport> = {
  football: { id: 'football', name: 'Football' },
  basketball: { id: 'basketball', name: 'Basketball' },
  cricket: { id: 'cricket', name: 'Cricket' },
  rugby: { id: 'rugby', name: 'Rugby' },
  volleyball: { id: 'volleyball', name: 'Volleyball' },
  badminton: { id: 'badminton', name: 'Badminton' },
};

export const SPORT_LIST: readonly Sport[] = SPORT_IDS.map((id) => SPORTS[id]);

export function isSportId(value: unknown): value is SportId {
  return (SPORT_IDS as readonly unknown[]).includes(value);
}

export const LEAGUE_IDS = ['premier-league', 'nba', 'ipl', 'premiership-rugby', 'italian-volleyball', 'bwf-world-tour'] as const;

export type LeagueId = (typeof LEAGUE_IDS)[number];

export interface League {
  id: LeagueId;
  /** TheSportsDB league ID, used for the lookup request. */
  idLeague: string;
  /** League name as TheSportsDB uses it, used for the team list request. */
  apiName: string;
  /** Short name shown in the app. */
  name: string;
  sportId: SportId;
}

export const LEAGUES: Record<LeagueId, League> = {
  'premier-league': {
    id: 'premier-league',
    idLeague: '4328',
    apiName: 'English Premier League',
    name: 'Premier League',
    sportId: 'football',
  },
  nba: {
    id: 'nba',
    idLeague: '4387',
    apiName: 'NBA',
    name: 'NBA',
    sportId: 'basketball',
  },
  ipl: {
    id: 'ipl',
    idLeague: '4460',
    apiName: 'Indian Premier League',
    name: 'Indian Premier League',
    sportId: 'cricket',
  },
  'premiership-rugby': {
    id: 'premiership-rugby',
    idLeague: '4414',
    apiName: 'English Prem Rugby',
    name: 'Premiership Rugby',
    sportId: 'rugby',
  },
  'italian-volleyball': {
    id: 'italian-volleyball',
    idLeague: '4544',
    apiName: 'Italian Volleyball League',
    name: 'Italian Volleyball League',
    sportId: 'volleyball',
  },
  /** Badminton is played by individuals, so TheSportsDB lists no teams for it. */
  'bwf-world-tour': {
    id: 'bwf-world-tour',
    idLeague: '5646',
    apiName: 'BWF World Tour',
    name: 'BWF World Tour',
    sportId: 'badminton',
  },
};

export const DEFAULT_LEAGUE_ID: LeagueId = 'premier-league';

/** All leagues in configuration order. */
export const LEAGUE_LIST: readonly League[] = LEAGUE_IDS.map((id) => LEAGUES[id]);

export function isLeagueId(value: unknown): value is LeagueId {
  return (LEAGUE_IDS as readonly unknown[]).includes(value);
}

/** Returns the league for an ID, or the default league if the ID is unknown. */
export function getLeague(id: unknown): League {
  return isLeagueId(id) ? LEAGUES[id] : LEAGUES[DEFAULT_LEAGUE_ID];
}
