import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { saveFavourites } from '../../services/storage/favouritesStorage';
import {
  favouriteAdded,
  favouriteDetailsUpdated,
  favouriteNoteAdded,
  favouriteNoteRemoved,
  favouriteRemoved,
  leagueFavouriteAdded,
  leagueFavouriteRemoved,
  notesCleared,
  playerFavouriteAdded,
  playerFavouriteRemoved,
} from './favouritesSlice';

/** Saves favourites to MMKV after every change. */
export const favouritesListener = createListenerMiddleware();

favouritesListener.startListening({
  matcher: isAnyOf(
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
  ),
  effect: (_action, listenerApi) => {
    const { favourites } = listenerApi.getState() as RootState;
    try {
      saveFavourites(favourites);
    } catch {
      // The in-memory lists still work if the disk write fails.
      console.warn('Favourites could not be saved to device storage.');
    }
  },
});
