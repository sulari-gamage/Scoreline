import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LeagueId } from '../teams/leagues';
import type { Team } from '../teams/types';
import type { FavouriteKind, FavouritesState, PersonalNotes, SavedPlayer } from './types';
import { MAX_NOTES } from './validation';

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

/** Identifies one saved league, team or player. */
interface FavouriteTarget {
  kind: FavouriteKind;
  /** League, team or player ID, matching the kind. */
  id: string;
}

/**
 * Photo for a saved league, team or player. `undefined` leaves it unchanged;
 * `null` or an empty string removes it.
 */
export interface FavouriteDetailsPayload extends FavouriteTarget {
  photoUri?: string | null;
}

/** A new note, already checked with noteSchema. */
export interface FavouriteNoteAddedPayload extends FavouriteTarget {
  note: string;
}

/** The position of the note to delete in the notes list. */
export interface FavouriteNoteRemovedPayload extends FavouriteTarget {
  index: number;
}

/** Removes the note and photo from every entry of a list. */
function clearNotes(entries: Record<string, PersonalNotes>) {
  for (const entry of Object.values(entries)) {
    delete entry.notes;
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

    /** Updates the photo of a saved league, team or player. Items that are not saved are ignored. */
    favouriteDetailsUpdated(state, action: PayloadAction<FavouriteDetailsPayload>) {
      const { kind, id, photoUri } = action.payload;
      const entry: PersonalNotes | undefined = state[kind][id];
      if (!entry || photoUri === undefined) {
        return;
      }
      if (photoUri) {
        entry.photoUri = photoUri;
      } else {
        delete entry.photoUri;
      }
    },

    /** Adds a note to the end of the list. Empty notes, a full list and items that are not saved are ignored. */
    favouriteNoteAdded(state, action: PayloadAction<FavouriteNoteAddedPayload>) {
      const { kind, id, note } = action.payload;
      const entry: PersonalNotes | undefined = state[kind][id];
      const notes = entry?.notes ?? [];
      if (!entry || !note || notes.length >= MAX_NOTES) {
        return;
      }
      entry.notes = [...notes, note];
    },

    /** Deletes one note. The list is removed when its last note goes. */
    favouriteNoteRemoved(state, action: PayloadAction<FavouriteNoteRemovedPayload>) {
      const { kind, id, index } = action.payload;
      const entry: PersonalNotes | undefined = state[kind][id];
      if (!entry?.notes || index < 0 || index >= entry.notes.length) {
        return;
      }
      const notes = entry.notes.filter((_note, position) => position !== index);
      if (notes.length > 0) {
        entry.notes = notes;
      } else {
        delete entry.notes;
      }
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
  favouriteNoteAdded,
  favouriteNoteRemoved,
  notesCleared,
} = favouritesSlice.actions;
