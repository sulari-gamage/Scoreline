import React from 'react';
import { Button } from '../../../components/ui';
import type { Team } from '../../teams/types';
import { useFavouriteToggle } from '../hooks/useFavouriteToggle';

interface FavouriteToggleProps {
  team: Team;
}

/** Full-width button on Details that adds or removes the team from favourites. */
export function FavouriteToggle({ team }: FavouriteToggleProps) {
  const { isFavourite, toggle } = useFavouriteToggle(team);

  return (
    <Button
      title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      variant={isFavourite ? 'secondary' : 'primary'}
      onPress={toggle}
    />
  );
}
