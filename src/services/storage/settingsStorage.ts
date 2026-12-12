import { settingsSchema } from '../../features/settings/schemas';
import { DEFAULT_SETTINGS, type SettingsState } from '../../features/settings/types';
import { appStorage } from './mmkv';

const SETTINGS_KEY = 'settings.v1';

/**
 * Loads saved settings. Missing or invalid data gives the defaults, and invalid
 * data is removed so it is not read again.
 */
export function loadSettings(): SettingsState {
  const raw = appStorage.getString(SETTINGS_KEY);
  if (!raw) {
    return DEFAULT_SETTINGS;
  }

  try {
    const result = settingsSchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    // Invalid JSON is handled the same way as failed validation below.
  }

  appStorage.remove(SETTINGS_KEY);
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: SettingsState): void {
  appStorage.set(SETTINGS_KEY, JSON.stringify(settings));
}
