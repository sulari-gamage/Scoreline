import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ProfileOverrides, ProfileState } from './types';

const initialState: ProfileState = { overrides: null };

/** Profile details edited on this device. Saving to storage is handled by a listener. */
const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    profileDetailsSaved(state, action: PayloadAction<ProfileOverrides>) {
      state.overrides = action.payload;
    },
  },
});

export const profileReducer = profileSlice.reducer;
export const { profileDetailsSaved } = profileSlice.actions;
