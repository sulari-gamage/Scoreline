import React from 'react';
import { Button } from '../../../components/ui';
import type { Player, Team } from '../../teams/types';
import { useFavouriteToggle, usePlayerFavouriteToggle } from '../hooks/useFavouriteToggle';

interface FavouriteToggleButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
}

/** Full-width button that adds or removes a favourite. */
function FavouriteToggleButton({ isFavourite, onToggle }: FavouriteToggleButtonProps) {
  return (
    <Button
      title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      variant={isFavourite ? 'secondary' : 'primary'}
      onPress={onToggle}
    />
  );
}

/** Button on the team page that adds or removes the team from favourites. */
export function FavouriteToggle({ team }: { team: Team }) {
  const { isFavourite, toggle } = useFavouriteToggle(team);
  return <FavouriteToggleButton isFavourite={isFavourite} onToggle={toggle} />;
}

/** Button on the player page that adds or removes the player from favourites. */
export function PlayerFavouriteToggle({ player }: { player: Player }) {
  const { isFavourite, toggle } = usePlayerFavouriteToggle(player);
  return <FavouriteToggleButton isFavourite={isFavourite} onToggle={toggle} />;
}
