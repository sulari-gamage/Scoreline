import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LeagueId } from '../teams/leagues';
import type { Team } from '../teams/types';
import type { FavouriteKind, FavouritesState, PersonalNotes, SavedPlayer } from './types';

export const emptyFavourites: FavouritesState = { teams: {}, leagues: {}, players: {} };

export interface FavouriteAddedPayload {
  team: Team;
  savedAt: string;
}

export interface LeagueFavouriteAddedPayload {
  leagueId: LeagueId;
  savedAt: string;
}

export interface PlayerFavouriteAddedPayload {
  player: SavedPlayer;
  savedAt: string;
}

/**
 * Note and photo for a saved league, team or player. `undefined` leaves a
 * field unchanged; `null` or an empty string clears it.
 */
export interface FavouriteDetailsPayload {
  kind: FavouriteKind;
  /** League, team or player ID, matching the kind. */
  id: string;
  note?: string | null;
  photoUri?: string | null;
}

/** Sets or clears one field of a note. */
function applyField(entry: PersonalNotes, field: keyof PersonalNotes, value: string | null | undefined) {
  if (value === undefined) {
    return;
  }
  if (value) {
    entry[field] = value;
  } else {
    delete entry[field];
  }
}

/** Removes the note and photo from every entry of a list. */
function clearNotes(entries: Record<string, PersonalNotes>) {
  for (const entry of Object.values(entries)) {
    delete entry.note;
    delete entry.photoUri;
  }
}

/**
 * Favourites state: saved teams, leagues and players, each in its own list.
 * Pure logic only. Saving to storage is handled by a listener, so this slice
 * can be tested without native modules.
 */
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: emptyFavourites,
  reducers: {
    favouriteAdded(state, action: PayloadAction<FavouriteAddedPayload>) {
      const { team, savedAt } = action.payload;
      if (!state.teams[team.id]) {
        state.teams[team.id] = { team, savedAt };
      }
    },

    favouriteRemoved(state, action: PayloadAction<string>) {
      delete state.teams[action.payload];
    },

    leagueFavouriteAdded(state, action: PayloadAction<LeagueFavouriteAddedPayload>) {
      const { leagueId, savedAt } = action.payload;
      if (!state.leagues[leagueId]) {
        state.leagues[leagueId] = { leagueId, savedAt };
      }
    },

    leagueFavouriteRemoved(state, action: PayloadAction<LeagueId>) {
      delete state.leagues[action.payload];
    },

    playerFavouriteAdded(state, action: PayloadAction<PlayerFavouriteAddedPayload>) {
      const { player, savedAt } = action.payload;
      if (!state.players[player.id]) {
        state.players[player.id] = { player, savedAt };
      }
    },

    playerFavouriteRemoved(state, action: PayloadAction<string>) {
      delete state.players[action.payload];
    },

    /** Updates the note or photo of a saved league, team or player. Items that are not saved are ignored. */
    favouriteDetailsUpdated(state, action: PayloadAction<FavouriteDetailsPayload>) {
      const { kind, id, note, photoUri } = action.payload;
      const entry: PersonalNotes | undefined = state[kind][id];
      if (!entry) {
        return;
      }
      applyField(entry, 'note', note);
      applyField(entry, 'photoUri', photoUri);
    },

    /** Removes every note and photo but keeps all saved leagues, teams and players. */
    notesCleared(state) {
      clearNotes(state.teams);
      clearNotes(state.leagues);
      clearNotes(state.players);
    },
  },
});

export const favouritesReducer = favouritesSlice.reducer;
export const {
  favouriteAdded,
  favouriteRemoved,
  leagueFavouriteAdded,
  leagueFavouriteRemoved,
  playerFavouriteAdded,
  playerFavouriteRemoved,
  favouriteDetailsUpdated,
  notesCleared,
} = favouritesSlice.actions;
