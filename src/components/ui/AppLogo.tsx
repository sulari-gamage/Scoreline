import React from 'react';
import { Image, StyleSheet } from 'react-native';

// The logo is bundled with the app, so it loads without a network request.
const LOGO_SOURCE = require('../../assets/images/logo.png');

interface AppLogoProps {
  /** Width and height in density-independent pixels. The logo is square. */
  size?: number;
}

/** The Scoreline app logo. Decorative in the layout, so it is labelled for screen readers. */
export function AppLogo({ size = 96 }: AppLogoProps) {
  return (
    <Image
      source={LOGO_SOURCE}
      style={[styles.logo, { width: size, height: size }]}
      accessibilityRole="image"
      accessibilityLabel="Scoreline logo"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center',
  },
});
