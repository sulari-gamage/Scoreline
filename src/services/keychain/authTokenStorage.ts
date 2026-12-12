import {
  ACCESSIBLE,
  getGenericPassword,
  resetGenericPassword,
  setGenericPassword,
} from 'react-native-keychain';

/**
 * Stores the auth token in the Android Keystore (via react-native-keychain).
 * Tokens are never kept in MMKV, AsyncStorage or any persisted Redux state.
 */
const KEYCHAIN_SERVICE = 'scoreline.auth';
const KEYCHAIN_ACCOUNT = 'session';

export async function saveAuthToken(token: string): Promise<void> {
  const stored = await setGenericPassword(KEYCHAIN_ACCOUNT, token, {
    service: KEYCHAIN_SERVICE,
    accessible: ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  if (!stored) {
    throw new Error('The session could not be stored securely.');
  }
}

export async function loadAuthToken(): Promise<string | null> {
  const credentials = await getGenericPassword({ service: KEYCHAIN_SERVICE });
  return credentials ? credentials.password : null;
}

export async function clearAuthToken(): Promise<void> {
  await resetGenericPassword({ service: KEYCHAIN_SERVICE });
}
