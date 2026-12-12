import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { saveFavourites } from '../../services/storage/favouritesStorage';
import {
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteRemoved,
  notesCleared,
} from './favouritesSlice';

/** Saves favourites to MMKV after every change. */
export const favouritesListener = createListenerMiddleware();

favouritesListener.startListening({
  matcher: isAnyOf(favouriteAdded, favouriteRemoved, favouriteDetailsUpdated, notesCleared),
  effect: (_action, listenerApi) => {
    const { favourites } = listenerApi.getState() as RootState;
    try {
      saveFavourites(favourites.items);
    } catch {
      // The in-memory list still works if the disk write fails.
      console.warn('Favourites could not be saved to device storage.');
    }
  },
});
