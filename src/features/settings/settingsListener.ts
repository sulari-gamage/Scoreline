import { createListenerMiddleware } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { saveSettings } from '../../services/storage/settingsStorage';
import { settingsUpdated } from './settingsSlice';

/** Saves settings to device storage after every change. */
export const settingsListener = createListenerMiddleware();

settingsListener.startListening({
  actionCreator: settingsUpdated,
  effect: (_action, listenerApi) => {
    const { settings } = listenerApi.getState() as RootState;
    try {
      saveSettings(settings);
    } catch {
      // The new value still applies for this session if the disk write fails.
      console.warn('Settings could not be saved to device storage.');
    }
  },
});
