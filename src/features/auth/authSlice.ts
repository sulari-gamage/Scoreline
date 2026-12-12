import { createSlice } from '@reduxjs/toolkit';
import { restoreSession, signIn, signOut } from './authThunks';
import type { AuthSession } from './types';

/**
 * checking: the stored session is being verified on launch.
 * signedIn / signedOut: the resolved state that picks the navigation flow.
 */
export type AuthStatus = 'checking' | 'signedIn' | 'signedOut';

export interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
}

const initialState: AuthState = {
  status: 'checking',
  session: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.session = action.payload;
        state.status = action.payload ? 'signedIn' : 'signedOut';
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.session = action.payload;
        state.status = 'signedIn';
      })
      .addCase(signOut.fulfilled, (state) => {
        state.session = null;
        state.status = 'signedOut';
      });
  },
});

export const authReducer = authSlice.reducer;
