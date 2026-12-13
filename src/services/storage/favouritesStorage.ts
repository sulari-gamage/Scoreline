import type { z } from 'zod';
import {
  favouriteLeaguesFileSchema,
  favouritePlayersFileSchema,
  favouritesFileSchema,
} from '../../features/favourites/schemas';
import type { FavouritesState } from '../../features/favourites/types';
import { appStorage } from './mmkv';

/** Teams keep their original key, so favourites saved by earlier versions still load. */
const TEAMS_KEY = 'favourites.v1';
const LEAGUES_KEY = 'favouriteLeagues.v1';
const PLAYERS_KEY = 'favouritePlayers.v1';

/**
 * Reads one stored list. Corrupted data is removed and treated as empty,
 * so a bad write can never crash the app on launch. Each list is checked on
 * its own, so a problem in one never clears the others.
 */
function loadList<T>(key: string, schema: z.ZodType<T>): T | undefined {
  const raw = appStorage.getString(key);
  if (!raw) {
    return undefined;
  }

  try {
    const result = schema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    // Invalid JSON is handled the same way as failed validation below.
  }

  appStorage.remove(key);
  return undefined;
}

/** Loads saved teams, leagues and players. */
export function loadFavourites(): FavouritesState {
  return {
    teams: loadList(TEAMS_KEY, favouritesFileSchema) ?? {},
    leagues: loadList(LEAGUES_KEY, favouriteLeaguesFileSchema) ?? {},
    players: loadList(PLAYERS_KEY, favouritePlayersFileSchema) ?? {},
  };
}

export function saveFavourites(state: FavouritesState): void {
  appStorage.set(TEAMS_KEY, JSON.stringify(state.teams));
  appStorage.set(LEAGUES_KEY, JSON.stringify(state.leagues));
  appStorage.set(PLAYERS_KEY, JSON.stringify(state.players));
}
