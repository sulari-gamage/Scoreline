import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/ui';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';

interface ProfileStatsProps {
  savedCount: number;
  personalCount: number;
}

/** Two summary numbers: all favourites (leagues, teams and players), and saved leagues, teams and players that have a note or photo. */
export function ProfileStats({ savedCount, personalCount }: ProfileStatsProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Card style={styles.card}>
      <Stat value={savedCount} label="Favourites" />
      <View style={styles.divider} />
      <Stat value={personalCount} label="With notes or photos" />
    </Card>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[typography.title, styles.value]}>{value}</Text>
      <Text style={[typography.caption, styles.label]}>{label}</Text>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
  },
  value: {
    color: colors.primary,
  },
  label: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
