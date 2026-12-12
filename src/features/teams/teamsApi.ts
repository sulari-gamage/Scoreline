import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { REQUEST_TIMEOUT_MS, SPORTS_API_BASE_URL } from '../../config/env';
import { parseTeams } from './schemas';
import type { Team } from './types';

/** Public sports data. Requests carry no credentials. */
export const teamsApi = createApi({
  reducerPath: 'teamsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: SPORTS_API_BASE_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: { accept: 'application/json' },
  }),
  endpoints: (builder) => ({
    getLeagueTeams: builder.query<Team[], string>({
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
  }),
});

export const { useGetLeagueTeamsQuery, useGetTeamByIdQuery } = teamsApi;
