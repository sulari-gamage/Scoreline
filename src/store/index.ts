import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/authApi';
import { authReducer } from '../features/auth/authSlice';
import { favouritesListener } from '../features/favourites/favouritesListener';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { teamsApi } from '../features/teams/teamsApi';
import { loadFavourites } from '../services/storage/favouritesStorage';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [authApi.reducerPath]: authApi.reducer,
    [teamsApi.reducerPath]: teamsApi.reducer,
  },
  // Favourites saved on a previous launch are loaded before the first render.
  preloadedState: {
    favourites: { items: loadFavourites() },
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(favouritesListener.middleware)
      .concat(authApi.middleware, teamsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
