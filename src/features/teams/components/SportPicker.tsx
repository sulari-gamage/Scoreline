import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useThemedStyles, type ThemeColors } from '../../../theme';
import type { HomeFilter } from '../homeFilters';
import { SportArt } from './SportArt';

/** Size of the round tile that holds each drawing. */
const TILE_SIZE = 64;
const ART_SIZE = 52;

interface SportPickerProps {
  options: readonly { id: HomeFilter; label: string }[];
  selected: HomeFilter;
  onSelect: (id: HomeFilter) => void;
}

/** "Choose your sport": a row of equipment pictures. Exactly one is selected. */
export function SportPicker({ options, selected, onSelect }: SportPickerProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.heading} accessibilityRole="header">
        Choose your sport
      </Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {options.map((option) => {
          const isSelected = option.id === selected;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(option.id)}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={[styles.tile, isSelected ? styles.tileSelected : styles.tileIdle]}>
                <SportArt sport={option.id} size={ART_SIZE} />
              </View>
              <Text
                style={[typography.label, isSelected ? styles.labelSelected : styles.labelIdle]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: TILE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    backgroundColor: colors.surface,
  },
  tileIdle: {
    borderColor: colors.border,
  },
  tileSelected: {
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  labelIdle: {
    color: colors.textSecondary,
  },
  labelSelected: {
    color: colors.primary,
  },
});
