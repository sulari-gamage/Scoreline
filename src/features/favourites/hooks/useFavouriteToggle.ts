import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import type { LeagueId } from '../../teams/leagues';
import type { Player, Team } from '../../teams/types';
import {
  favouriteAdded,
  favouriteRemoved,
  leagueFavouriteAdded,
  leagueFavouriteRemoved,
  playerFavouriteAdded,
  playerFavouriteRemoved,
} from '../favouritesSlice';
import { selectIsFavourite, selectIsFavouriteLeague, selectIsFavouritePlayer } from '../selectors';
import type { SavedPlayer } from '../types';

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

/** Current favourite state for a league, plus a function to add or remove it. */
export function useLeagueFavouriteToggle(leagueId: LeagueId) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavouriteLeague(leagueId));

  const toggle = useCallback(() => {
    if (isFavourite) {
      dispatch(leagueFavouriteRemoved(leagueId));
    } else {
      dispatch(leagueFavouriteAdded({ leagueId, savedAt: new Date().toISOString() }));
    }
  }, [dispatch, isFavourite, leagueId]);

  return { isFavourite, toggle };
}

/** The details kept with a saved player: enough for the Favourites list, nothing more. */
export function toSavedPlayer(player: Player | SavedPlayer): SavedPlayer {
  const saved: SavedPlayer = { id: player.id, name: player.name };
  if (player.team) {
    saved.team = player.team;
  }
  if (player.position) {
    saved.position = player.position;
  }
  if (player.imageUrl) {
    saved.imageUrl = player.imageUrl;
  }
  return saved;
}

/** Current favourite state for a player, plus a function to add or remove it. */
export function usePlayerFavouriteToggle(player: Player | SavedPlayer) {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(selectIsFavouritePlayer(player.id));

  const toggle = useCallback(() => {
    if (isFavourite) {
      dispatch(playerFavouriteRemoved(player.id));
    } else {
      dispatch(playerFavouriteAdded({ player: toSavedPlayer(player), savedAt: new Date().toISOString() }));
    }
  }, [dispatch, isFavourite, player]);

  return { isFavourite, toggle };
}
