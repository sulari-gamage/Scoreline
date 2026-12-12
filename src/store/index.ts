import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { favouritesListener } from '../features/favourites/favouritesListener';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { profileListener } from '../features/profile/profileListener';
import { profileReducer } from '../features/profile/profileSlice';
import { settingsListener } from '../features/settings/settingsListener';
import { settingsReducer } from '../features/settings/settingsSlice';
import { teamsApi } from '../features/teams/teamsApi';
import { loadFavourites } from '../services/storage/favouritesStorage';
import { loadProfileOverrides } from '../services/storage/profileStorage';
import { loadSettings } from '../services/storage/settingsStorage';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    profile: profileReducer,
    settings: settingsReducer,
    [authApi.reducerPath]: authApi.reducer,
    [teamsApi.reducerPath]: teamsApi.reducer,
  },
  // Local data saved on a previous launch is loaded before the first render.
  preloadedState: {
    favourites: { items: loadFavourites() },
    profile: { overrides: loadProfileOverrides() },
    settings: loadSettings(),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(favouritesListener.middleware, settingsListener.middleware, profileListener.middleware)
      .concat(authApi.middleware, teamsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
