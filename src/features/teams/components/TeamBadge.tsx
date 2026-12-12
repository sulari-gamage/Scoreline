import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, radius } from '../../../theme';

interface TeamBadgeProps {
  uri?: string;
  size?: number;
}

/** Team crest. Shows an icon when there is no image or it fails to load. */
export function TeamBadge({ uri, size = 56 }: TeamBadgeProps) {
  const [failed, setFailed] = useState(false);
  const dimensions = { width: size, height: size, borderRadius: radius.md };

  if (!uri || failed) {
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

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
