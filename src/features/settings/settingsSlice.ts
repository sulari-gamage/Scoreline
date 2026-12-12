import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { DEFAULT_SETTINGS, type SettingsState } from './types';

/**
 * Settings state. Pure logic only. Saving is handled by a listener, so the
 * reducer can be tested without native modules.
 */
const settingsSlice = createSlice({
  name: 'settings',
  initialState: DEFAULT_SETTINGS,
  reducers: {
    /** Changes only the settings included in the payload. */
    settingsUpdated(state, action: PayloadAction<Partial<SettingsState>>) {
      const { showTeamBadges, confirmSignOut } = action.payload;
      if (showTeamBadges !== undefined) {
        state.showTeamBadges = showTeamBadges;
      }
      if (confirmSignOut !== undefined) {
        state.confirmSignOut = confirmSignOut;
      }
    },
  },
});

export const settingsReducer = settingsSlice.reducer;
export const { settingsUpdated } = settingsSlice.actions;
