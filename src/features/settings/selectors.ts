import type { RootState } from '../../store';

export const selectShowTeamBadges = (state: RootState) => state.settings.showTeamBadges;

export const selectConfirmSignOut = (state: RootState) => state.settings.confirmSignOut;

export const selectLeagueId = (state: RootState) => state.settings.leagueId;

export const selectDarkMode = (state: RootState) => state.settings.darkMode;
