import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch } from '../../../store/hooks';
import { signOut } from '../authThunks';

/**
 * Returns a function that asks the user to confirm, then signs out.
 * Shared so every sign-out button shows the same confirmation.
 */
export function useConfirmSignOut() {
  const dispatch = useAppDispatch();

  return useCallback(() => {
    Alert.alert('Sign out?', 'You will need to sign in again to see your teams.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          // signOut never rejects; it clears the token even if the request fails.
          dispatch(signOut());
        },
      },
    ]);
  }, [dispatch]);
}
