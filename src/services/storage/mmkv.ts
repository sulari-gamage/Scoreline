import { createMMKV } from 'react-native-mmkv';

/**
 * App storage for non-sensitive data (favourites).
 * Auth tokens must never be stored here. They belong in the Keychain.
 */
export const appStorage = createMMKV({ id: 'scoreline-app' });
