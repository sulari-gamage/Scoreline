import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { HeartIcon } from '../../../components/ui/HeartIcon';
import { colors, minTouchTarget } from '../../../theme';
import type { Team } from '../../teams/types';
import { useFavouriteToggle } from '../hooks/useFavouriteToggle';

interface FavouriteButtonProps {
  team: Team;
}

/** Heart button for lists. Solid blue when the team is a favourite, outline otherwise. */
export function FavouriteButton({ team }: FavouriteButtonProps) {
  const { isFavourite, toggle } = useFavouriteToggle(team);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? `Remove ${team.name} from favourites` : `Add ${team.name} to favourites`
      }
      accessibilityState={{ selected: isFavourite }}
      onPress={toggle}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <HeartIcon size={22} color={isFavourite ? colors.primary : colors.textMuted} filled={isFavourite} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
