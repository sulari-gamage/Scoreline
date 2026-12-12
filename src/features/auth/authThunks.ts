import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AppDispatch } from '../../store';
import { classifyError, getErrorMessage } from '../../services/api/errors';
import {
  clearAuthToken,
  loadAuthToken,
  saveAuthToken,
} from '../../services/keychain/authTokenStorage';
import { teamsApi } from '../teams/teamsApi';
import { authApi } from './authApi';
import type { AuthSession, LoginRequest } from './types';

const createAppThunk = createAsyncThunk.withTypes<{
  dispatch: AppDispatch;
  rejectValue: string;
}>();

const INVALID_CREDENTIALS = 'Invalid username or password.';

/**
 * Runs on launch. Reads the token from the Keychain and checks it with the server.
 * Resolves to null when there is no valid session.
 */
export const restoreSession = createAppThunk<AuthSession | null, void>(
  'auth/restoreSession',
  async (_arg, { dispatch }) => {
    const token = await loadAuthToken();
    if (!token) {
      return null;
    }

    try {
      const user = await dispatch(authApi.endpoints.currentUser.initiate(token)).unwrap();
      return { user, accessToken: token };
    } catch (error) {
      // A rejected token is removed. Other failures (for example, offline) keep it,
      // so the user is not signed out just because there is no network.
      if (classifyError(error) === 'unauthorized') {
        await clearAuthToken();
      }
      return null;
    }
  },
);

/** Signs in, stores the token in the Keychain and returns the session. */
export const signIn = createAppThunk<AuthSession, LoginRequest>(
  'auth/signIn',
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      const response = await dispatch(authApi.endpoints.login.initiate(credentials)).unwrap();
      await saveAuthToken(response.accessToken);
      return {
        user: {
          id: response.id,
          username: response.username,
          firstName: response.firstName,
          lastName: response.lastName,
          email: response.email,
          image: response.image,
        },
        accessToken: response.accessToken,
      };
    } catch (error) {
      // DummyJSON returns 400 for wrong credentials. The message does not reveal
      // whether the username exists.
      const status = typeof error === 'object' && error !== null && 'status' in error ? error.status : undefined;
      if (status === 400 || classifyError(error) === 'unauthorized') {
        return rejectWithValue(INVALID_CREDENTIALS);
      }
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/** Clears the Keychain token and every cached API response. */
export const signOut = createAppThunk<void, void>('auth/signOut', async (_arg, { dispatch }) => {
  try {
    await clearAuthToken();
  } catch {
    // The in-memory session is still cleared. A stale token is rejected on next launch.
    console.warn('The stored session could not be removed from the Keychain.');
  }
  dispatch(authApi.util.resetApiState());
  dispatch(teamsApi.util.resetApiState());
});
