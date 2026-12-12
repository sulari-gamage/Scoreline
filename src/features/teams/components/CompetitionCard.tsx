import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import { COMPETITION } from '../constants';

/** Card that names the competition, the season and a short description. */
export function CompetitionCard() {
  return (
    <Card style={styles.card}>
      <View style={styles.titleRow}>
        <Feather name="award" size={22} color={colors.primary} />
        <View style={styles.titleText}>
          <Text style={[typography.heading, styles.title]}>{COMPETITION.name}</Text>
          <Text style={[typography.caption, styles.season]}>Season {COMPETITION.season}</Text>
        </View>
      </View>
      <Text style={[typography.body, styles.description]}>{COMPETITION.description}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titleText: {
    flexShrink: 1,
  },
  title: {
    color: colors.textPrimary,
  },
  season: {
    color: colors.textSecondary,
  },
  description: {
    color: colors.textSecondary,
  },
});
