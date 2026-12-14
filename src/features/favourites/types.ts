import type { LeagueId } from '../teams/leagues';
import type { Team } from '../teams/types';

/** The personal note and photo any favourite can carry (the app's twist). */
export interface PersonalNotes {
  /** Personal notes, oldest first. Each is at most MAX_NOTE_LENGTH characters, up to MAX_NOTES of them. */
  notes?: string[];
  /** Personal photo as a size-limited JPEG or PNG data URI. */
  photoUri?: string;
}

/** A team the user saved. */
export interface FavouriteEntry extends PersonalNotes {
  team: Team;
  /** ISO timestamp, used to sort the list newest first. */
  savedAt: string;
}

/** A league the user saved. Names and sports come from the app's league list, so only the ID is kept. */
export interface FavouriteLeague extends PersonalNotes {
  leagueId: LeagueId;
  savedAt: string;
}

/** The player details kept with a saved player, enough to show the list without a network request. */
export interface SavedPlayer {
  id: string;
  name: string;
  team?: string;
  position?: string;
  imageUrl?: string;
}

/** A player the user saved. */
export interface FavouritePlayer extends PersonalNotes {
  player: SavedPlayer;
  savedAt: string;
}

export interface FavouritesState {
  /** Saved teams, keyed by team ID for fast lookups. */
  teams: Record<string, FavouriteEntry>;
  /** Saved leagues, keyed by league ID. */
  leagues: Record<string, FavouriteLeague>;
  /** Saved players, keyed by player ID. */
  players: Record<string, FavouritePlayer>;
}

/** The three kinds of favourite, matching the buttons on the Favourites page. */
export type FavouriteKind = 'leagues' | 'teams' | 'players';
