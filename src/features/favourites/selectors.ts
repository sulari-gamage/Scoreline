import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';

const selectFavouriteItems = (state: RootState) => state.favourites.items;

/** Favourites newest first. Memoised so lists do not re-render on unrelated changes. */
export const selectFavouriteList = createSelector([selectFavouriteItems], (items) =>
  Object.values(items).sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
);

export const selectIsFavourite = (teamId: string) => (state: RootState) =>
  Boolean(state.favourites.items[teamId]);

/** The saved entry for a team, or undefined when the team is not a favourite. */
export const selectFavouriteEntry = (teamId: string) => (state: RootState) =>
  state.favourites.items[teamId];
