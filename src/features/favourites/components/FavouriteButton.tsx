import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { HeartIcon } from '../../../components/ui/HeartIcon';
import { minTouchTarget, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import type { League } from '../../teams/leagues';
import type { Player, Team } from '../../teams/types';
import {
  useFavouriteToggle,
  useLeagueFavouriteToggle,
  usePlayerFavouriteToggle,
} from '../hooks/useFavouriteToggle';
import type { SavedPlayer } from '../types';

interface FavouriteHeartProps {
  /** Name of the team, league or player, read out by screen readers. */
  name: string;
  isFavourite: boolean;
  onToggle: () => void;
}

/** Heart button for lists. Solid blue when the item is a favourite, outline otherwise. */
export function FavouriteHeart({ name, isFavourite, onToggle }: FavouriteHeartProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavourite ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
      accessibilityState={{ selected: isFavourite }}
      onPress={onToggle}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <HeartIcon size={22} color={isFavourite ? colors.primary : colors.textMuted} filled={isFavourite} />
    </Pressable>
  );
}

/** Heart that saves or removes a team. */
export function FavouriteButton({ team }: { team: Team }) {
  const { isFavourite, toggle } = useFavouriteToggle(team);
  return <FavouriteHeart name={team.name} isFavourite={isFavourite} onToggle={toggle} />;
}

/** Heart that saves or removes a league. */
export function LeagueFavouriteButton({ league }: { league: League }) {
  const { isFavourite, toggle } = useLeagueFavouriteToggle(league.id);
  return <FavouriteHeart name={league.name} isFavourite={isFavourite} onToggle={toggle} />;
}

/** Heart that saves or removes a player. */
export function PlayerFavouriteButton({ player }: { player: Player | SavedPlayer }) {
  const { isFavourite, toggle } = usePlayerFavouriteToggle(player);
  return <FavouriteHeart name={player.name} isFavourite={isFavourite} onToggle={toggle} />;
}

const makeStyles = (_colors: ThemeColors) => StyleSheet.create({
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
