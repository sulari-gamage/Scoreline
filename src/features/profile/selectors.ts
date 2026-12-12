import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type { AuthUser } from '../auth/types';

const selectSessionUser = (state: RootState) => state.auth.session?.user ?? null;
const selectOverrides = (state: RootState) => state.profile.overrides;

/**
 * The user as shown in the app: the signed-in account with any name or email
 * edited on this device applied. Edits only apply to the same username.
 */
export const selectDisplayUser = createSelector(
  [selectSessionUser, selectOverrides],
  (user, overrides): AuthUser | null => {
    if (!user) {
      return null;
    }
    if (!overrides || overrides.username !== user.username) {
      return user;
    }
    return {
      ...user,
      firstName: overrides.firstName,
      lastName: overrides.lastName,
      email: overrides.email,
    };
  },
);
