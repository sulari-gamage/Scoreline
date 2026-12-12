import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { EmptyState, Screen } from '../../../components/ui';
import { spacing, useThemedStyles, type ThemeColors } from '../../../theme';
import type { FavouritesStackScreenProps } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { selectFavouriteList } from '../selectors';
import type { FavouriteEntry } from '../types';
import { FavouriteCard } from '../components/FavouriteCard';

export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const styles = useThemedStyles(makeStyles);
  const favourites = useAppSelector(selectFavouriteList);

  return (
    <Screen padded={false}>
      <FlatList<FavouriteEntry>
        data={favourites}
        keyExtractor={(entry) => entry.team.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <FavouriteCard
            entry={item}
            onPress={() => navigation.navigate('Details', { teamId: item.team.id })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="No favourites yet"
            message="Open a team and tap “Add to favourites” to save it here."
          />
        }
      />
    </Screen>
  );
}

const makeStyles = (_colors: ThemeColors) => StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
});
