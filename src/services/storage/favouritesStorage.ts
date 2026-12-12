import { favouritesFileSchema } from '../../features/favourites/schemas';
import type { FavouriteEntry } from '../../features/favourites/types';
import { appStorage } from './mmkv';

const FAVOURITES_KEY = 'favourites.v1';

/**
 * Loads saved favourites. Corrupted data is removed and treated as empty,
 * so a bad write can never crash the app on launch.
 */
export function loadFavourites(): Record<string, FavouriteEntry> {
  const raw = appStorage.getString(FAVOURITES_KEY);
  if (!raw) {
    return {};
  }

  try {
    const result = favouritesFileSchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    // Invalid JSON is handled the same way as failed validation below.
  }

  appStorage.remove(FAVOURITES_KEY);
  return {};
}

export function saveFavourites(items: Record<string, FavouriteEntry>): void {
  appStorage.set(FAVOURITES_KEY, JSON.stringify(items));
}
