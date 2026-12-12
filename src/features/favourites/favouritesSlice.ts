import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Team } from '../teams/types';
import type { FavouritesState } from './types';

const initialState: FavouritesState = { items: {} };

export interface FavouriteAddedPayload {
  team: Team;
  savedAt: string;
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
  },
});

export const favouritesReducer = favouritesSlice.reducer;
export const { favouriteAdded, favouriteRemoved } = favouritesSlice.actions;
