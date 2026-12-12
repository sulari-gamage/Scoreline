import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card } from '../../../components/ui';
import { spacing, typography, useTheme, useThemedStyles, type ThemeColors } from '../../../theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import type { Team } from '../types';
import { TeamBadge } from './TeamBadge';

interface TeamCardProps {
  team: Team;
  onPress: () => void;
}

/** A team in the Home list: crest, name, a detail line and a favourite heart. */
export const TeamCard = memo(function TeamCardView({ team, onPress }: TeamCardProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const subtitle = team.stadium ?? team.country ?? 'Tap to see details';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${team.name}, ${subtitle}`}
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
            {subtitle}
          </Text>
        </View>
        <FavouriteButton team={team} />
        <Feather name="chevron-right" size={20} color={colors.textMuted} />
      </Card>
    </Pressable>
  );
});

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
