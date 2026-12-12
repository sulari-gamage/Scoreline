import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Button, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';
import type { FavouritesStackScreenProps } from '../../../navigation/types';

/** PLACEHOLDER for Step 3. Replaced by the real favourites list in Step 6. */
export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  return (
    <Screen>
      <Text style={[typography.title, styles.title]}>Favourites (placeholder)</Text>
      <Button
        title="Open sample team"
        onPress={() => navigation.navigate('Details', { teamId: 'sample-1' })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
});
