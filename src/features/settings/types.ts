import { DEFAULT_LEAGUE_ID, type LeagueId } from '../teams/leagues';

/** User preferences. None of these are secrets, so they may be stored on the device. */
export interface SettingsState {
  /** Show team crests. When off, a neutral icon is shown instead. */
  showTeamBadges: boolean;
  /** Ask for confirmation before signing out. */
  confirmSignOut: boolean;
  /** League shown on the Home screen. */
  leagueId: LeagueId;
  /** Use the dark colour theme. */
  darkMode: boolean;
}

export const DEFAULT_SETTINGS: SettingsState = {
  showTeamBadges: true,
  confirmSignOut: true,
  leagueId: DEFAULT_LEAGUE_ID,
  darkMode: false,
};
