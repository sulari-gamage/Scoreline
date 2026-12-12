import React, { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { radius, spacing, useTheme } from '../../theme';

interface HeaderBandProps {
  children: React.ReactNode;
}

/**
 * Coloured band across the top of the Home page. It sizes itself to its content
 * (the app header and search field), with equal side padding, and sits behind them
 * in a soft gradient of the theme's primary colour with ring and stripe shapes.
 * The band is drawn at low opacity so text stays readable in light and dark mode.
 *
 * The parent must have the page gutter applied, so the band can stretch to both edges.
 */
export function HeaderBand({ children }: HeaderBandProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((previous) =>
      previous?.width === width && previous.height === height ? previous : { width, height },
    );
  };

  return (
    <View style={styles.band} onLayout={handleLayout}>
      {size ? (
        <Svg
          style={styles.art}
          width={size.width}
          height={size.height}
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="bandGradient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="0.38" />
              <Stop offset="1" stopColor={colors.primary} stopOpacity="0.04" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="260" fill="url(#bandGradient)" />
          <Polygon points="250,0 400,0 400,260 300,260" fill={colors.primary} fillOpacity="0.08" />
          <Circle cx="350" cy="30" r="58" stroke={colors.primary} strokeOpacity="0.3" strokeWidth="2" fill="none" />
          <Circle cx="350" cy="30" r="96" stroke={colors.primary} strokeOpacity="0.18" strokeWidth="2" fill="none" />
          <Circle cx="20" cy="250" r="90" stroke={colors.primary} strokeOpacity="0.2" strokeWidth="2" fill="none" />
        </Svg>
      ) : null}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    overflow: 'hidden',
  },
  art: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  content: {
    gap: spacing.lg,
  },
});
