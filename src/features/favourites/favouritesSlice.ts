import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Team } from '../teams/types';
import type { FavouritesState } from './types';

const initialState: FavouritesState = { items: {} };

export interface FavouriteAddedPayload {
  team: Team;
  savedAt: string;
}

/**
 * Note and photo for a saved team. `undefined` leaves a field unchanged;
 * `null` or an empty string clears it.
 */
export interface FavouriteDetailsPayload {
  teamId: string;
  note?: string | null;
  photoUri?: string | null;
}

/**
 * Favourites state. Pure logic only. Saving to storage is handled by a listener,
 * so this slice can be tested without native modules.
 */
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouriteAdded(state, action: PayloadAction<FavouriteAddedPayload>) {
      const { team, savedAt } = action.payload;
      if (!state.items[team.id]) {
        state.items[team.id] = { team, savedAt };
      }
    },

    favouriteRemoved(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },

    /** Updates the note or photo of a saved team. Unknown teams are ignored. */
    favouriteDetailsUpdated(state, action: PayloadAction<FavouriteDetailsPayload>) {
      const { teamId, note, photoUri } = action.payload;
      const entry = state.items[teamId];
      if (!entry) {
        return;
      }

      if (note !== undefined) {
        if (note) {
          entry.note = note;
        } else {
          delete entry.note;
        }
      }

      if (photoUri !== undefined) {
        if (photoUri) {
          entry.photoUri = photoUri;
        } else {
          delete entry.photoUri;
        }
      }
    },

    /** Removes every note and photo but keeps the saved teams. */
    notesCleared(state) {
      for (const entry of Object.values(state.items)) {
        delete entry.note;
        delete entry.photoUri;
      }
    },
  },
});

export const favouritesReducer = favouritesSlice.reducer;
export const { favouriteAdded, favouriteRemoved, favouriteDetailsUpdated, notesCleared } =
  favouritesSlice.actions;
