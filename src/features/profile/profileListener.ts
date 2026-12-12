import { createListenerMiddleware } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { saveProfileOverrides } from '../../services/storage/profileStorage';
import { profileDetailsSaved } from './profileSlice';

/** Saves edited profile details to device storage after every change. */
export const profileListener = createListenerMiddleware();

profileListener.startListening({
  actionCreator: profileDetailsSaved,
  effect: (_action, listenerApi) => {
    const { overrides } = (listenerApi.getState() as RootState).profile;
    if (!overrides) {
      return;
    }
    try {
      saveProfileOverrides(overrides);
    } catch {
      // The new details still show for this session if the disk write fails.
      console.warn('Profile details could not be saved to device storage.');
    }
  },
});
