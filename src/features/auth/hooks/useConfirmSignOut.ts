import { useCallback } from 'react';
import { Alert } from 'react-native';
import { selectConfirmSignOut } from '../../settings/selectors';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { signOut } from '../authThunks';

/**
 * Returns a function that signs the user out. When the "confirm before
 * signing out" setting is on, it asks first. Shared so every sign-out
 * button behaves the same way.
 */
export function useConfirmSignOut() {
  const dispatch = useAppDispatch();
  const shouldConfirm = useAppSelector(selectConfirmSignOut);

  return useCallback(() => {
    if (!shouldConfirm) {
      dispatch(signOut());
      return;
    }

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
  }, [dispatch, shouldConfirm]);
}
