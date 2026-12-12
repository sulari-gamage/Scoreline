import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { radius, spacing, typography, useTheme, useThemedStyles, type ThemeColors } from '../../../theme';
import type { UpcomingEvent } from '../upcomingEvents';
import { EventCardArt } from './EventCardArt';

/** How long each event stays on screen before the banner moves to the next. */
const AUTO_ADVANCE_MS = 4000;

/** Length of the entrance animation, in milliseconds. */
const ENTER_MS = 450;

/** Distance the banner rises from during its entrance, in density-independent pixels. */
const ENTER_OFFSET = 12;

/** Minimum height of each event card, in density-independent pixels. */
const CARD_MIN_HEIGHT = 150;

/** Space kept clear on the right of each card for the sport drawing. */
const ART_WIDTH = 130;

interface UpcomingEventsBannerProps {
  events: readonly UpcomingEvent[];
}

/** Date, kick-off time and venue of a fixture, joined for one line. */
function whenLine(event: UpcomingEvent): string {
  const { date, time, venue } = event.match;
  return [date, time ? `${time} UTC` : undefined, venue]
    .filter((part): part is string => Boolean(part))
    .join(' · ');
}

/**
 * Animated banner under the Home filters. It fades and rises in on load, then
 * moves through the next upcoming fixtures every few seconds. Swiping pauses it.
 * It shows nothing when there are no fixtures to list.
 */
export function UpcomingEventsBanner({ events }: UpcomingEventsBannerProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const listRef = useRef<FlatList<UpcomingEvent>>(null);
  const indexRef = useRef(0);
  const pausedRef = useRef(false);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: ENTER_MS, useNativeDriver: true }).start();
  }, [enter]);

  useEffect(() => {
    if (events.length < 2 || width === 0) {
      return undefined;
    }
    const timer = setInterval(() => {
      if (pausedRef.current) {
        return;
      }
      const next = (indexRef.current + 1) % events.length;
      indexRef.current = next;
      setIndex(next);
      listRef.current?.scrollToIndex({ index: next, animated: true });
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [events.length, width]);

  if (events.length === 0) {
    return null;
  }

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const settleOn = (offsetX: number) => {
    if (width === 0) {
      return;
    }
    const next = Math.min(events.length - 1, Math.max(0, Math.round(offsetX / width)));
    indexRef.current = next;
    setIndex(next);
  };

  const handleMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    settleOn(event.nativeEvent.contentOffset.x);
    pausedRef.current = false;
  };

  const renderItem = ({ item }: ListRenderItemInfo<UpcomingEvent>) => (
    <View style={{ width }}>
      <View
        style={styles.card}
        accessible
        accessibilityLabel={`${item.league.name}: ${item.match.homeTeam} against ${item.match.awayTeam}, ${whenLine(item)}`}
      >
        <EventCardArt sportId={item.league.sportId} />
        <View style={styles.text}>
          <Text style={[typography.caption, styles.league]} numberOfLines={1}>
            {item.league.name}
          </Text>
          <Text style={[typography.heading, styles.teams]} numberOfLines={3}>
            {`${item.match.homeTeam} vs ${item.match.awayTeam}`}
          </Text>
          <Text style={[typography.caption, styles.meta]} numberOfLines={2}>
            {whenLine(item)}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: enter,
          transform: [
            {
              translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [ENTER_OFFSET, 0] }),
            },
          ],
        },
      ]}
      onLayout={handleLayout}
    >
      <View style={styles.heading}>
        <Feather name="calendar" size={16} color={colors.textPrimary} />
        <Text style={[typography.label, styles.headingText]}>Upcoming events</Text>
      </View>

      {width > 0 ? (
        <FlatList
          ref={listRef}
          data={events as UpcomingEvent[]}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
          onScrollBeginDrag={() => {
            pausedRef.current = true;
          }}
          onMomentumScrollEnd={handleMomentumEnd}
          onScrollEndDrag={() => {
            pausedRef.current = false;
          }}
        />
      ) : null}

      {events.length > 1 ? (
        <View style={styles.dots}>
          {events.map((event, dotIndex) => (
            <View key={event.key} style={[styles.dot, dotIndex === index && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headingText: {
    color: colors.textPrimary,
  },
  card: {
    minHeight: CARD_MIN_HEIGHT,
    justifyContent: 'center',
    paddingLeft: spacing.lg,
    paddingRight: ART_WIDTH,
    paddingVertical: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  text: {
    gap: spacing.sm,
  },
  league: {
    color: colors.onPrimary,
    opacity: 0.85,
  },
  teams: {
    color: colors.onPrimary,
  },
  meta: {
    color: colors.onPrimary,
    opacity: 0.85,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.primary,
  },
});
