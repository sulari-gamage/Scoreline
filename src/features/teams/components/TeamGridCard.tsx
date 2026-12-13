import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/ui';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import type { Team } from '../types';
import { TeamBadge } from './TeamBadge';

/** Badge size on a grid card, in density-independent pixels. */
const BADGE_SIZE = 64;

interface TeamGridCardProps {
  team: Team;
  /** Card width, so two cards fit side by side. */
  width: number;
  onPress: () => void;
}

/**
 * A team as a compact card for two-column grids: crest, name and stadium,
 * centred, with the favourite heart in the top-right corner.
 */
export const TeamGridCard = memo(function TeamGridCardView({ team, width, onPress }: TeamGridCardProps) {
  const styles = useThemedStyles(makeStyles);
  const subtitle = team.stadium ?? team.country ?? 'Tap to see details';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, ${subtitle}`}
      accessibilityHint="Opens team details"
      onPress={onPress}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        <TeamBadge uri={team.badgeUrl} size={BADGE_SIZE} />
        <Text style={[typography.label, styles.name]} numberOfLines={2}>
          {team.name}
        </Text>
        <Text style={[typography.caption, styles.subtitle]} numberOfLines={1}>
          {subtitle}
        </Text>
        <View style={styles.favourite}>
          <FavouriteButton team={team} />
        </View>
      </Card>
    </Pressable>
  );
});

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  name: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  favourite: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  pressed: {
    opacity: 0.9,
  },
});
