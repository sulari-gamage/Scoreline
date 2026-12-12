import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card } from '../../../components/ui';
import { TeamBadge } from '../../teams/components/TeamBadge';
import { spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import type { FavouriteEntry } from '../types';
import { FavouriteButton } from './FavouriteButton';

interface FavouriteCardProps {
  entry: FavouriteEntry;
  onPress: () => void;
}

/** A saved team: crest, name, league and a heart to remove it. */
export function FavouriteCard({ entry, onPress }: FavouriteCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { team } = entry;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, favourite`}
      accessibilityHint="Opens team details"
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <Card style={styles.card}>
        <TeamBadge uri={team.badgeUrl} />
        <View style={styles.info}>
          <Text style={[typography.heading, styles.name]} numberOfLines={1}>
            {team.name}
          </Text>
          <Text style={[typography.caption, styles.subtitle]} numberOfLines={1}>
            {team.league}
          </Text>
        </View>
        <FavouriteButton team={team} />
        <Feather name="chevron-right" size={20} color={colors.textMuted} />
      </Card>
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
  },
  subtitle: {
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.9,
  },
});
