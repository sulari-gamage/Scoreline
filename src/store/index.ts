import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { teamsApi } from '../features/teams/teamsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [teamsApi.reducerPath]: teamsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, teamsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
