/** User preferences. None of these are secrets, so they may be stored on the device. */
export interface SettingsState {
  /** Show team crests. When off, a neutral icon is shown instead. */
  showTeamBadges: boolean;
  /** Ask for confirmation before signing out. */
  confirmSignOut: boolean;
}

export const DEFAULT_SETTINGS: SettingsState = {
  showTeamBadges: true,
  confirmSignOut: true,
};
