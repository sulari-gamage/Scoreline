import React, { useState } from 'react';
import { Image, type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { radius, spacing, typography, useTheme, useThemedStyles, type ThemeColors } from '../../../theme';
import type { Player } from '../types';
import { TeamBadge } from './TeamBadge';

/** Height of the hero panel, in density-independent pixels. */
const HERO_HEIGHT = 380;

/** Height of the darker fade behind the name, in density-independent pixels. */
const FADE_HEIGHT = 170;

/** Font size of the faint surname behind the player. */
const WATERMARK_SIZE = 96;

/** Size of the club badge in the corner. */
const BADGE_SIZE = 56;

interface PlayerHeroProps {
  player: Player;
  /** Club badge, when the club could be looked up. */
  badgeUrl?: string;
}

/** Splits "Lionel Andrés Messi" into "Lionel" and "Andrés Messi" for the two-line name. */
function splitName(name: string): { first: string; rest?: string } {
  const [first, ...rest] = name.trim().split(/\s+/);
  return { first, rest: rest.length > 0 ? rest.join(' ') : undefined };
}

/**
 * Top of the player page: a primary-colour gradient panel with the surname in
 * large faint letters, the player's photo, and their name, position and club
 * badge along the bottom. Uses the transparent cutout photo when TheSportsDB has
 * one, the square photo otherwise, and an icon when there is no photo at all.
 */
export function PlayerHero({ player, badgeUrl }: PlayerHeroProps) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  const { first, rest } = splitName(player.name);
  const watermark = (rest?.split(' ').pop() ?? first).toUpperCase();
  const photoUri = player.cutoutUrl ?? player.imageUrl;
  const isCutout = Boolean(player.cutoutUrl);
  const positionLine = [player.position, player.number ? `#${player.number}` : undefined]
    .filter((part): part is string => Boolean(part))
    .join(' · ');

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={styles.hero} onLayout={handleLayout}>
      {width > 0 ? (
        <Svg style={styles.layer} width={width} height={HERO_HEIGHT}>
          <Defs>
            <LinearGradient id="heroBackground" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="1" />
              <Stop offset="1" stopColor={colors.primaryPressed} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={HERO_HEIGHT} fill="url(#heroBackground)" />
        </Svg>
      ) : null}

      <Text style={styles.watermark} numberOfLines={1} accessible={false}>
        {watermark}
      </Text>

      {photoUri && !photoFailed ? (
        <Image
          source={{ uri: photoUri }}
          style={isCutout ? styles.cutout : styles.cover}
          resizeMode={isCutout ? 'contain' : 'cover'}
          accessibilityLabel={`Photo of ${player.name}`}
          accessibilityIgnoresInvertColors
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <View style={styles.placeholder}>
          <Feather name="user" size={120} color={colors.onPrimary} />
        </View>
      )}

      {width > 0 ? (
        <Svg style={styles.fade} width={width} height={FADE_HEIGHT}>
          <Defs>
            <LinearGradient id="heroFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primaryPressed} stopOpacity="0" />
              <Stop offset="1" stopColor={colors.primaryPressed} stopOpacity="0.95" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={width} height={FADE_HEIGHT} fill="url(#heroFade)" />
        </Svg>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.nameBlock}>
          <Text style={[typography.display, styles.name]} numberOfLines={1}>
            {first}
          </Text>
          {rest ? (
            <Text style={[typography.display, styles.name]} numberOfLines={2}>
              {rest}
            </Text>
          ) : null}
          {positionLine ? (
            <Text style={[typography.caption, styles.position]} numberOfLines={1}>
              {positionLine}
            </Text>
          ) : null}
        </View>
        {badgeUrl ? <TeamBadge uri={badgeUrl} size={BADGE_SIZE} /> : null}
      </View>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  hero: {
    height: HERO_HEIGHT,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  watermark: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    width: 1200,
    fontSize: WATERMARK_SIZE,
    fontWeight: '900',
    lineHeight: WATERMARK_SIZE * 1.1,
    letterSpacing: 2,
    color: colors.onPrimary,
    opacity: 0.12,
  },
  cutout: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: HERO_HEIGHT - spacing.xl,
  },
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  placeholder: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
  },
  fade: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
  footer: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  nameBlock: {
    flexShrink: 1,
  },
  name: {
    color: colors.onPrimary,
  },
  position: {
    color: colors.onPrimary,
    opacity: 0.85,
    marginTop: spacing.xs,
  },
});
