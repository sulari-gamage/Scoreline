import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { typography, useThemedStyles, type ThemeColors } from '../../theme';

interface AvatarProps {
  /** Full name, used for the initials when there is no photo. */
  name: string;
  /** HTTPS photo address. Optional. */
  imageUri?: string;
  /** Width and height in density-independent pixels. */
  size?: number;
}

/** Up to two initials from a name, e.g. "Emily Johnson" gives "EJ". */
export function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return `${first}${last}`.toUpperCase();
}

/** A round photo of the user, or their initials when there is no photo or it fails to load. */
export function Avatar({ name, imageUri, size = 40 }: AvatarProps) {
  const styles = useThemedStyles(makeStyles);
  const [failed, setFailed] = useState(false);
  const radius = size / 2;

  if (imageUri && !failed) {
    return (
      <Image
        source={{ uri: imageUri }}
        style={[styles.image, { width: size, height: size, borderRadius: radius }]}
        accessibilityIgnoresInvertColors
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: radius }]}>
      <Text style={[typography.label, styles.initials, { fontSize: size * 0.38 }]}>
        {initialsFrom(name)}
      </Text>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  image: {
    backgroundColor: colors.background,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  initials: {
    color: colors.onPrimary,
  },
});
