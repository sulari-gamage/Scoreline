import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { REQUEST_TIMEOUT_MS, SPORTS_API_BASE_URL } from '../../config/env';
import { withRequestLimit, withRequestPacing } from '../../services/api/requestLimiter';
import { withRetry } from '../../services/api/retryBaseQuery';
import { parseLeagueDetails, type LeagueDetails } from './leagueSchemas';
import { parseMatches } from './matchSchemas';
import { parsePlayers, parseSinglePlayer } from './playerSchemas';
import { parseLeagueTable } from './standingsSchemas';
import { parseTeams } from './schemas';
import type { LeagueTable, Match, Player, Team } from './types';

/**
 * How long, in seconds, data stays cached after no screen is using it.
 * Going back to a page within this time shows the saved copy without a new
 * request. Pull to refresh still fetches fresh data.
 */
export const CACHE_SECONDS = {
  /** The teams registered in a league change only between seasons. */
  leagueTeams: 12 * 60 * 60,
  /** League, team and player details rarely change. */
  details: 30 * 60,
  /** Fixtures and results change during match days. */
  matches: 5 * 60,
  /** Search results for the same text. */
  search: 5 * 60,
  /** The live table is polled every minute while open, so keep it short. */
  table: 60,
} as const;

/**
 * Public sports data. Requests carry no credentials. The free API key allows
 * only about 30 requests a minute, so:
 * - only a few requests run at the same time (withRequestLimit),
 * - at most 25 start in any minute; extra ones wait their turn instead of
 *   being refused by the server (withRequestPacing),
 * - if the server refuses one anyway, every request pauses for a minute and
 *   the refused one is tried again (withRequestPacing and withRetry),
 * - dropped connections and timeouts are retried after a short wait (withRetry),
 * - data is cached for a while, so moving between pages repeats fewer requests.
 *
 * The pacer sits closest to the network, so it counts the moment each request
 * is really sent, retries included.
 */
export const teamsApi = createApi({
  reducerPath: 'teamsApi',
  baseQuery: withRetry(
    withRequestLimit(
      withRequestPacing(
        fetchBaseQuery({
          baseUrl: SPORTS_API_BASE_URL,
          timeout: REQUEST_TIMEOUT_MS,
          headers: { accept: 'application/json' },
        }),
      ),
    ),
  ),
  keepUnusedDataFor: CACHE_SECONDS.details,
  endpoints: (builder) => ({
    getLeagueTeams: builder.query<Team[], string>({
      keepUnusedDataFor: CACHE_SECONDS.leagueTeams,
      query: (league) => ({
        url: '/search_all_teams.php',
        params: { l: league },
      }),
      transformResponse: (response: unknown, _meta, league) => parseTeams(response, league),
    }),
    getTeamById: builder.query<Team | null, string>({
      query: (teamId) => ({
        url: '/lookupteam.php',
        params: { id: teamId },
      }),
      transformResponse: (response: unknown) => parseTeams(response)[0] ?? null,
    }),
    /** Next scheduled matches for a league. The free API key returns only a few. */
    getLeagueUpcomingMatches: builder.query<Match[], string>({
      keepUnusedDataFor: CACHE_SECONDS.matches,
      query: (leagueId) => ({
        url: '/eventsnextleague.php',
        params: { id: leagueId },
      }),
      transformResponse: (response: unknown) => parseMatches(response),
    }),
    /** Most recent results for a league. The free API key returns only a few. */
    getLeagueRecentMatches: builder.query<Match[], string>({
      keepUnusedDataFor: CACHE_SECONDS.matches,
      query: (leagueId) => ({
        url: '/eventspastleague.php',
        params: { id: leagueId },
      }),
      transformResponse: (response: unknown) => parseMatches(response),
    }),
    /**
     * Current season table for a league. The free API key covers only some
     * leagues and the top few rows; other leagues give an empty table.
     */
    getLeagueTable: builder.query<LeagueTable, string>({
      keepUnusedDataFor: CACHE_SECONDS.table,
      query: (leagueId) => ({
        url: '/lookuptable.php',
        params: { l: leagueId },
      }),
      transformResponse: (response: unknown) => parseLeagueTable(response),
    }),
    /** Teams whose name contains the text, from any league. */
    searchTeams: builder.query<Team[], string>({
      keepUnusedDataFor: CACHE_SECONDS.search,
      query: (text) => ({
        url: '/searchteams.php',
        params: { t: text },
      }),
      transformResponse: (response: unknown) => parseTeams(response),
    }),
    /** Players whose name contains the text. Each result includes its club. */
    searchPlayers: builder.query<Player[], string>({
      keepUnusedDataFor: CACHE_SECONDS.search,
      query: (text) => ({
        url: '/searchplayers.php',
        params: { p: text },
      }),
      transformResponse: (response: unknown) => parsePlayers(response),
    }),
    getPlayerById: builder.query<Player | null, string>({
      query: (playerId) => ({
        url: '/lookupplayer.php',
        params: { id: playerId },
      }),
      transformResponse: (response: unknown) => parseSinglePlayer(response),
    }),
    getTeamPlayers: builder.query<Player[], string>({
      query: (teamId) => ({
        url: '/lookup_all_players.php',
        params: { id: teamId },
      }),
      transformResponse: (response: unknown) => parsePlayers(response),
    }),
    /**
     * Next fixtures for several leagues, combined. Unlike the directory, a league
     * that fails is left out rather than failing everything: the banner is extra
     * information, so a partial result is still useful.
     */
    getUpcomingFixtures: builder.query<{ leagueId: string; matches: Match[] }[], readonly string[]>({
      keepUnusedDataFor: CACHE_SECONDS.matches,
      async queryFn(leagueIds, _api, _extra, baseQuery) {
        const responses = await Promise.all(
          leagueIds.map((id) => baseQuery({ url: '/eventsnextleague.php', params: { id } })),
        );
        return {
          data: responses.map((response, index) => ({
            leagueId: leagueIds[index],
            matches: response.error ? [] : parseMatches(response.data),
          })),
        };
      },
    }),
    /**
     * Looks up several leagues by ID. A league whose request still fails after
     * retrying is left without details (the screen shows it with "Not
     * available"), so one refused request no longer hides every league. Only
     * when every request fails is the whole query an error.
     */
    getLeagueDirectory: builder.query<LeagueDetails[], readonly string[]>({
      async queryFn(leagueIds, _api, _extra, baseQuery) {
        const responses = await Promise.all(
          leagueIds.map((id) => baseQuery({ url: '/lookupleague.php', params: { id } })),
        );
        const firstError = responses[0]?.error;
        if (firstError && responses.every((response) => response.error)) {
          return { error: firstError };
        }
        return {
          data: responses.flatMap((response) => {
            if (response.error) {
              return [];
            }
            const details = parseLeagueDetails(response.data);
            return details ? [details] : [];
          }),
        };
      },
    }),
  }),
});

export const {
  useGetLeagueTeamsQuery,
  useGetTeamByIdQuery,
  useGetLeagueDirectoryQuery,
  useGetTeamPlayersQuery,
  useGetPlayerByIdQuery,
  useGetLeagueUpcomingMatchesQuery,
  useGetLeagueRecentMatchesQuery,
  useGetLeagueTableQuery,
  useGetUpcomingFixturesQuery,
  useSearchTeamsQuery,
  useSearchPlayersQuery,
} = teamsApi;
