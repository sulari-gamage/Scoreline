import type { RootState } from '../../store';

export const selectAuthStatus = (state: RootState) => state.auth.status;

export const selectCurrentUser = (state: RootState) => state.auth.session?.user ?? null;
