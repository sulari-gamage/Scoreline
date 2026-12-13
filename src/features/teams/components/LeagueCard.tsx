import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { minTouchTarget, radius, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { LeagueFavouriteButton } from '../../favourites/components/FavouriteButton';
import type { LeagueSummary } from '../homeFilters';
import { TeamBadge } from './TeamBadge';

/** Height of the league photo across the top of the card. */
const PHOTO_HEIGHT = 120;
/** The badge sits on a white tile that overlaps the bottom of the photo. */
const BADGE_SIZE = 44;
const BADGE_TILE = BADGE_SIZE + spacing.sm * 2;

interface LeagueCardProps {
  summary: LeagueSummary;
  onPress: () => void;
}

/** One fact in the card's bottom row, such as the founded year. */
function Fact({ label, value }: { label: string; value: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.fact}>
      <Text style={[typography.caption, styles.factLabel]}>{label}</Text>
      <Text style={[typography.label, styles.factValue]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

/**
 * One league in a list: a photo of the league, its badge, name, sport and
 * country, a heart to save it, and key facts (founded, season, first event).
 * Images come from TheSportsDB; if one is missing or fails to load, a plain
 * coloured panel or icon is shown instead.
 */
export function LeagueCard({ summary, onPress }: LeagueCardProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [photoFailed, setPhotoFailed] = useState(false);
  const { league, sportName, season, firstEvent, country, formedYear, badgeUrl, photoUrl } = summary;

  const subtitle = [sportName, country].filter(Boolean).join(' · ');
  const facts = [
    formedYear ? { label: 'Founded', value: formedYear } : null,
    season ? { label: 'Season', value: season } : null,
    firstEvent ? { label: 'First event', value: firstEvent } : null,
  ].filter((fact): fact is { label: string; value: string } => fact !== null);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${league.name}, ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.photo}>
        {photoUrl && !photoFailed ? (
          <Image
            source={{ uri: photoUrl }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <Feather name="award" size={40} color={colors.onPrimary} style={styles.photoIcon} />
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={styles.badgeTile}>
            <TeamBadge uri={badgeUrl} size={BADGE_SIZE} />
          </View>
          <View style={styles.text}>
            <Text style={[typography.heading, styles.name]} numberOfLines={2}>
              {league.name}
            </Text>
            <Text style={[typography.caption, styles.meta]} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
          <LeagueFavouriteButton league={league} />
          <Feather name="chevron-right" size={22} color={colors.textMuted} />
        </View>

        {facts.length > 0 ? (
          <View style={styles.facts}>
            {facts.map((fact) => (
              <Fact key={fact.label} label={fact.label} value={fact.value} />
            ))}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    minHeight: minTouchTarget,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
  },
  photo: {
    height: PHOTO_HEIGHT,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIcon: {
    opacity: 0.6,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badgeTile: {
    width: BADGE_TILE,
    height: BADGE_TILE,
    // Pulls the tile up so it overlaps the bottom edge of the photo.
    marginTop: -BADGE_TILE / 2,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
  name: {
    color: colors.textPrimary,
  },
  meta: {
    color: colors.textSecondary,
  },
  facts: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fact: {
    flex: 1,
    gap: spacing.xs,
  },
  factLabel: {
    color: colors.textMuted,
  },
  factValue: {
    color: colors.textPrimary,
  },
});
