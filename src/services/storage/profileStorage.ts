import { storedProfileSchema } from '../../features/profile/schemas';
import type { ProfileOverrides } from '../../features/profile/types';
import { appStorage } from './mmkv';

const PROFILE_KEY = 'profile.v1';

/**
 * Loads edited profile details. Invalid data is removed and treated as "no edits".
 */
export function loadProfileOverrides(): ProfileOverrides | null {
  const raw = appStorage.getString(PROFILE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const result = storedProfileSchema.safeParse(JSON.parse(raw));
    if (result.success) {
      return result.data;
    }
  } catch {
    // Invalid JSON is handled the same way as failed validation below.
  }

  appStorage.remove(PROFILE_KEY);
  return null;
}

export function saveProfileOverrides(overrides: ProfileOverrides): void {
  appStorage.set(PROFILE_KEY, JSON.stringify(overrides));
}
