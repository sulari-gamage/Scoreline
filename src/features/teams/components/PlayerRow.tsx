import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { PlayerFavouriteButton } from '../../favourites/components/FavouriteButton';
import type { Player } from '../types';

interface PlayerRowProps {
  player: Player;
  /** Short detail line, e.g. "Central Midfield · #10" or "Liverpool · Forward". */
  meta?: string;
  onPress: () => void;
}

/** One player in a list: name, detail line, a heart to save them, and a chevron. Tapping opens the player page. */
export function PlayerRow({ player, meta, onPress }: PlayerRowProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={meta ? `${player.name}, ${meta}` : player.name}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.avatar}>
        <Feather name="user" size={20} color={colors.primary} />
      </View>
      <View style={styles.text}>
        <Text style={[typography.body, styles.name]}>{player.name}</Text>
        {meta ? <Text style={[typography.caption, styles.meta]}>{meta}</Text> : null}
      </View>
      <PlayerFavouriteButton player={player} />
      <Feather name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  row: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
  },
  meta: {
    color: colors.textSecondary,
  },
});
