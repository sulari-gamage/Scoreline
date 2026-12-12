import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import type { Team } from '../types';
import { TeamBadge } from './TeamBadge';

interface TeamCardProps {
  team: Team;
  onPress: () => void;
}

/** A team in the Home list: crest, name and a short line of detail. */
export const TeamCard = memo(function TeamCard({ team, onPress }: TeamCardProps) {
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
        <Feather name="chevron-right" size={20} color={colors.textMuted} />
      </Card>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
