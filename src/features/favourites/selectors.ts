import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type { FavouriteKind, PersonalNotes } from './types';

const selectFavouriteTeams = (state: RootState) => state.favourites.teams;
const selectFavouriteLeagues = (state: RootState) => state.favourites.leagues;
const selectFavouritePlayers = (state: RootState) => state.favourites.players;

const newestFirst = (a: { savedAt: string }, b: { savedAt: string }) => b.savedAt.localeCompare(a.savedAt);

/** Saved teams newest first. Memoised so lists do not re-render on unrelated changes. */
export const selectFavouriteList = createSelector([selectFavouriteTeams], (teams) =>
  Object.values(teams).sort(newestFirst),
);

/** Saved leagues newest first. */
export const selectFavouriteLeagueList = createSelector([selectFavouriteLeagues], (leagues) =>
  Object.values(leagues).sort(newestFirst),
);

/** Saved players newest first. */
export const selectFavouritePlayerList = createSelector([selectFavouritePlayers], (players) =>
  Object.values(players).sort(newestFirst),
);

/** Number of saved leagues, teams and players together. */
export const selectFavouriteCount = (state: RootState) =>
  Object.keys(state.favourites.leagues).length +
  Object.keys(state.favourites.teams).length +
  Object.keys(state.favourites.players).length;

export const selectIsFavourite =(teamId: string) => (state: RootState) =>
  Boolean(state.favourites.teams[teamId]);

export const selectIsFavouriteLeague = (leagueId: string) => (state: RootState) =>
  Boolean(state.favourites.leagues[leagueId]);

export const selectIsFavouritePlayer = (playerId: string) => (state: RootState) =>
  Boolean(state.favourites.players[playerId]);

/**
 * The note and photo of a saved league, team or player, or undefined when the
 * item is not a favourite (notes are only kept for favourites).
 */
export const selectFavouriteNotes =
  (kind: FavouriteKind, id: string) =>
  (state: RootState): PersonalNotes | undefined =>
    state.favourites[kind][id];

/** The saved entry for a team, or undefined when the team is not a favourite. */
export const selectFavouriteEntry = (teamId: string) => (state: RootState) =>
  state.favourites.teams[teamId];

const hasPersonalNotes = (entry: PersonalNotes) => Boolean(entry.notes?.length || entry.photoUri);

/** Number of saved leagues, teams and players that have a note or a photo. */
export const selectPersonalNotesCount = createSelector(
  [selectFavouriteLeagues, selectFavouriteTeams, selectFavouritePlayers],
  (leagues, teams, players) =>
    [leagues, teams, players].reduce(
      (count, entries) => count + Object.values(entries).filter(hasPersonalNotes).length,
      0,
    ),
);
