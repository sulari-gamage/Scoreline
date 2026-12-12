import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../../../store/hooks';
import { radius, useThemedStyles, type ThemeColors, useTheme } from '../../../theme';
import { selectShowTeamBadges } from '../../settings/selectors';

interface TeamBadgeProps {
  uri?: string;
  size?: number;
}

/**
 * Team crest. Shows a neutral icon when crests are turned off in settings,
 * when there is no image, or when the image fails to load.
 */
export function TeamBadge({ uri, size = 56 }: TeamBadgeProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [failed, setFailed] = useState(false);
  const showBadges = useAppSelector(selectShowTeamBadges);
  const dimensions = { width: size, height: size, borderRadius: radius.md };

  if (!showBadges || !uri || failed) {
    return (
      <View style={[styles.placeholder, dimensions]}>
        <Feather name="shield" size={size * 0.45} color={colors.textMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={dimensions}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
      onError={() => setFailed(true)}
    />
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  placeholder: {
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
