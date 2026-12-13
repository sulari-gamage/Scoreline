import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { useThemedStyles, type ThemeColors } from '../../theme';

// The logos are bundled with the app, so they load without a network request.
const LOGO_SOURCE = require('../../assets/images/logo.png');
// The same artwork without its blue square. Its text is white, so use it only on a blue background.
const LOGO_MARK_SOURCE = require('../../assets/images/logo-mark.png');

interface AppLogoProps {
  /** Width and height in density-independent pixels. The logo is square. */
  size?: number;
  /** True for the artwork without its square frame, for use on the blue header band. */
  frameless?: boolean;
}

/** The Scoreline app logo. Decorative in the layout, so it is labelled for screen readers. */
export function AppLogo({ size = 96, frameless = false }: AppLogoProps) {
  const styles = useThemedStyles(makeStyles);
  return (
    <Image
      source={frameless ? LOGO_MARK_SOURCE : LOGO_SOURCE}
      style={[styles.logo, { width: size, height: size }]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="Scoreline logo"
    />
  );
}

const makeStyles = (_colors: ThemeColors) => StyleSheet.create({
  logo: {
    alignSelf: 'center',
  },
});
