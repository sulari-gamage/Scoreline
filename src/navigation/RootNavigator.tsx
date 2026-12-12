import React, { useEffect } from 'react';
import { LoadingState, Screen } from '../components/ui';
import { restoreSession } from '../features/auth/authThunks';
import { selectAuthStatus } from '../features/auth/selectors';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

/**
 * Picks the top-level flow from the auth status.
 * On launch it checks the stored session, then shows the auth flow or the main app.
 */
export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);

  useEffect(() => {
    // restoreSession never rejects; failures are stored in auth state.
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'checking') {
    return (
      <Screen>
        <LoadingState label="Checking your session…" />
      </Screen>
    );
  }

  return status === 'signedIn' ? <MainTabNavigator /> : <AuthNavigator />;
}
