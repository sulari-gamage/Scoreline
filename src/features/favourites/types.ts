import type { Team } from '../teams/types';

/** A team the user saved. */
export interface FavouriteEntry {
  team: Team;
  /** ISO timestamp, used to sort the list newest first. */
  savedAt: string;
  /** Personal note, at most MAX_NOTE_LENGTH characters. */
  note?: string;
  /** Personal photo as a size-limited JPEG or PNG data URI. */
  photoUri?: string;
}

export interface FavouritesState {
  /** Keyed by team ID for fast lookups. */
  items: Record<string, FavouriteEntry>;
}
