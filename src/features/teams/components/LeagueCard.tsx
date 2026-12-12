import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import type { LeagueSummary } from '../homeFilters';

interface LeagueCardProps {
  summary: LeagueSummary;
  onPress: () => void;
}

/** One league in the list: name, sport, season and first-event date. */
export function LeagueCard({ summary, onPress }: LeagueCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { league, sportName, season, firstEvent } = summary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${league.name}, ${sportName}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={[typography.heading, styles.name]}>{league.name}</Text>
        <Text style={[typography.caption, styles.meta]}>
          {season ? `${sportName} · Season ${season}` : sportName}
        </Text>
        {firstEvent ? (
          <Text style={[typography.caption, styles.meta]}>First event: {firstEvent}</Text>
        ) : null}
      </View>
      <Feather name="chevron-right" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    minHeight: minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
  },
  meta: {
    color: colors.textSecondary,
  },
});
