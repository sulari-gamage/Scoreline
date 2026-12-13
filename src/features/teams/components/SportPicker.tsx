import React, { useCallback, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type GestureResponderEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, spacing, typography, useThemedStyles, useTheme, type ThemeColors } from '../../../theme';
import type { HomeFilter } from '../homeFilters';
import { SportArt } from './SportArt';

/** Size of the round tile that holds each drawing. */
const TILE_SIZE = 64;
const ART_SIZE = 52;
/** Width of one option, so labels like "Basketball" fit under the tile. */
const ITEM_WIDTH = 84;
/** Gap between options. One step of the row is an option plus its gap. */
const ITEM_GAP = spacing.xs;
const STEP = ITEM_WIDTH + ITEM_GAP;
/** Small allowance so rounding never leaves an arrow enabled at the very end. */
const EDGE_TOLERANCE = 2;
/** A finger that moves further than this between touch and release was sliding, not tapping. */
const TAP_SLOP = 10;

type Direction = 'left' | 'right';

interface ArrowButtonProps {
  direction: Direction;
  disabled: boolean;
  onPress: (direction: Direction) => void;
}

/** A round arrow that moves the row one view to the left or right. */
function ArrowButton({ direction, disabled, onPress }: ArrowButtonProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 'left' ? 'Show previous sports' : 'Show more sports'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => onPress(direction)}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Feather
        name={direction === 'left' ? 'chevron-left' : 'chevron-right'}
        size={22}
        color={disabled ? colors.border : colors.primary}
      />
    </Pressable>
  );
}

interface SportPickerProps {
  options: readonly { id: HomeFilter; label: string }[];
  selected: HomeFilter;
  onSelect: (id: HomeFilter) => void;
}

/**
 * "Choose your sport": a row of equipment pictures. Exactly one is selected.
 * The row can be swiped, snapping from sport to sport, or moved with the
 * arrows beside the heading, which grey out at each end.
 */
export function SportPicker({ options, selected, onSelect }: SportPickerProps) {
  const styles = useThemedStyles(makeStyles);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [offset, setOffset] = useState(0);
  const [viewWidth, setViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);

  const maxOffset = Math.max(0, contentWidth - viewWidth);
  const atStart = offset <= EDGE_TOLERANCE;
  const atEnd = offset >= maxOffset - EDGE_TOLERANCE;
  // Where the finger first touched, and whether the row has been dragged
  // since. Either one moving means the gesture was a slide, so no sport is chosen.
  const touchStartX = useRef(0);
  const dragged = useRef(false);

  const handlePressIn = useCallback((event: GestureResponderEvent) => {
    touchStartX.current = event.nativeEvent.pageX;
    dragged.current = false;
  }, []);

  const handlePress = useCallback(
    (id: HomeFilter, event: GestureResponderEvent) => {
      const moved = Math.abs(event.nativeEvent.pageX - touchStartX.current) > TAP_SLOP;
      if (!moved && !dragged.current) {
        onSelect(id);
      }
    },
    [onSelect],
  );

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setOffset(event.nativeEvent.contentOffset.x);
  }, []);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setViewWidth(event.nativeEvent.layout.width);
  }, []);

  // Moves by as many whole options as fit on screen, minus one so the
  // reader keeps one familiar option in view.
  const move = useCallback(
    (direction: Direction) => {
      const visible = Math.max(1, Math.floor(viewWidth / STEP) - 1);
      const delta = visible * STEP * (direction === 'left' ? -1 : 1);
      const target = Math.min(maxOffset, Math.max(0, offset + delta));
      scrollRef.current?.scrollTo({ x: target, animated: true });
    },
    [maxOffset, offset, viewWidth],
  );

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.heading} accessibilityRole="header">
          Choose your sport
        </Text>
        {maxOffset > 0 ? (
          <View style={styles.arrows}>
            <ArrowButton direction="left" disabled={atStart} onPress={move} />
            <ArrowButton direction="right" disabled={atEnd} onPress={move} />
          </View>
        ) : null}
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={STEP}
        decelerationRate="fast"
        onScroll={handleScroll}
        onScrollBeginDrag={() => {
          dragged.current = true;
        }}
        scrollEventThrottle={16}
        onLayout={handleLayout}
        onContentSizeChange={(width) => setContentWidth(width)}
        contentContainerStyle={styles.row}
        accessibilityRole="radiogroup"
      >
        {options.map((option) => {
          const isSelected = option.id === selected;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
              onPressIn={handlePressIn}
              onPress={(event) => handlePress(option.id, event)}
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
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  arrows: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  arrow: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: {
    gap: ITEM_GAP,
  },
  item: {
    width: ITEM_WIDTH,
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
