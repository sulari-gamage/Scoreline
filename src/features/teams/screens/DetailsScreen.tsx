import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';

interface DetailsScreenProps {
  teamId: string;
}

/**
 * PLACEHOLDER for Step 3. Receives only the team ID.
 * Step 5 will load the team's data by this ID.
 */
export function DetailsScreen({ teamId }: DetailsScreenProps) {
  return (
    <Screen>
      <Text style={[typography.title, styles.title]}>Details (placeholder)</Text>
      <Text style={[typography.body, styles.body]}>Team ID: {teamId}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  body: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
