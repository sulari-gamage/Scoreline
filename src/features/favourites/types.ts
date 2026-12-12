import type { Team } from '../teams/types';

/** A team the user saved. */
export interface FavouriteEntry {
  team: Team;
  /** ISO timestamp, used to sort the list newest first. */
  savedAt: string;
}

export interface FavouritesState {
  /** Keyed by team ID for fast lookups. */
  items: Record<string, FavouriteEntry>;
}
