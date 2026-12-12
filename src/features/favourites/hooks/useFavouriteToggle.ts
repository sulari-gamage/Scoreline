import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import type { Team } from '../../teams/types';
import { favouriteAdded, favouriteRemoved } from '../favouritesSlice';
import { selectIsFavourite } from '../selectors';

/** Current favourite state for a team, plus a function to add or remove it. */
export function useFavouriteToggle(team: Team) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavourite(team.id));

  const toggle = useCallback(() => {
    if (isFavourite) {
      dispatch(favouriteRemoved(team.id));
    } else {
      dispatch(favouriteAdded({ team, savedAt: new Date().toISOString() }));
    }
  }, [dispatch, isFavourite, team]);

  return { isFavourite, toggle };
}
