import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components/ui';
import { getErrorMessage } from '../../../services/api/errors';
import { radius, spacing, typography, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { InfoRow } from '../components/InfoRow';
import { useGetPlayerByIdQuery } from '../teamsApi';
import type { Player } from '../types';

const PHOTO_SIZE = 120;
const NO_DESCRIPTION = 'No biography is available for this player yet.';

interface PlayerScreenProps {
  playerId: string;
}

/**
 * Full player page: photo, position and number, personal facts and biography.
 * Back navigation comes from the stack header.
 */
export function PlayerScreen({ playerId }: PlayerScreenProps) {
  const { data: player, isLoading, isError, error, refetch } = useGetPlayerByIdQuery(playerId);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState label="Loading player…" />
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => {
            refetch();
          }}
        />
      </Screen>
    );
  }

  if (!player) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle"
          title="Player not found"
          message="This player is no longer available."
        />
      </Screen>
    );
  }

  return <PlayerDetails player={player} />;
}

interface PlayerDetailsProps {
  player: Player;
}

function PlayerDetails({ player }: PlayerDetailsProps) {
  const styles = useThemedStyles(makeStyles);
  const positionLine = [player.position, player.number ? `#${player.number}` : undefined]
    .filter((part): part is string => Boolean(part))
    .join(' · ');

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          <PlayerPhoto uri={player.imageUrl} />
          <Text style={[typography.title, styles.name]}>{player.name}</Text>
          {positionLine ? <Text style={[typography.caption, styles.muted]}>{positionLine}</Text> : null}
        </Card>

        <Card style={styles.facts}>
          <InfoRow icon="flag" label="Nationality" value={player.nationality} />
          <InfoRow icon="calendar" label="Date of birth" value={player.dateBorn} />
          <InfoRow icon="maximize-2" label="Height" value={player.height} />
        </Card>

        <Card style={styles.facts}>
          <Text style={[typography.heading, styles.sectionTitle]}>About</Text>
          <Text style={[typography.body, styles.muted]}>{player.description ?? NO_DESCRIPTION}</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

interface PlayerPhotoProps {
  uri?: string;
}

/** Player photo, or a neutral placeholder when there is none or it fails to load. */
function PlayerPhoto({ uri }: PlayerPhotoProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View style={styles.placeholder}>
        <Feather name="user" size={48} color={colors.primary} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={styles.photo}
      accessibilityLabel="Player photo"
      onError={() => setFailed(true)}
    />
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  placeholder: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  name: {
    color: colors.textPrimary,
    textAlign: 'center',
  },
  muted: {
    color: colors.textSecondary,
    lineHeight: 22,
  },
  facts: {
    gap: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
  },
});
