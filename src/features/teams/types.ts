/** A team in the app's own shape, independent of the external API's field names. */
export interface Team {
  id: string;
  name: string;
  league: string;
  country?: string;
  stadium?: string;
  founded?: string;
  manager?: string;
  description?: string;
  badgeUrl?: string;
}

/** A match in the app's own shape. Scores are missing until the match has been played. */
export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: string;
  awayScore?: string;
  /** Date as YYYY-MM-DD. */
  date?: string;
  /** Kick-off time in UTC, as HH:MM. */
  time?: string;
  venue?: string;
}

/** A player in the app's own shape. Every detail except the name may be missing. */
export interface Player {
  id: string;
  name: string;
  /** Club name, filled in by player search results. */
  team?: string;
  /** TheSportsDB ID of the club, used to look up its badge. */
  teamId?: string;
  position?: string;
  number?: string;
  nationality?: string;
  birthPlace?: string;
  dateBorn?: string;
  height?: string;
  /** Square photo with its own background. */
  imageUrl?: string;
  /** Photo of the player with a transparent background, when the API has one. */
  cutoutUrl?: string;
  description?: string;
}
