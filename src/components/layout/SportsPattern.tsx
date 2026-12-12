import React, { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme';

/**
 * Decorative fill for a card or panel: a soft gradient of the theme's primary
 * colour with ring and stripe shapes, suggesting a pitch or court. It fills its
 * parent and sits behind the parent's other children, so place it first.
 * The parent should clip it with overflow: 'hidden' and its own border radius.
 */
export function SportsPattern() {
  const { colors } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((previous) =>
      previous?.width === width && previous.height === height ? previous : { width, height },
    );
  };

  return (
    <View style={StyleSheet.absoluteFill} onLayout={handleLayout} pointerEvents="none">
      {size ? (
        <Svg
          width={size.width}
          height={size.height}
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
        >
          <Defs>
            <LinearGradient id="patternGradient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity="0.5" />
              <Stop offset="1" stopColor={colors.primary} stopOpacity="0.14" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="400" height="260" fill="url(#patternGradient)" />
          <Polygon points="250,0 400,0 400,260 300,260" fill={colors.primary} fillOpacity="0.1" />
          <Circle cx="350" cy="30" r="58" stroke={colors.primary} strokeOpacity="0.35" strokeWidth="2" fill="none" />
          <Circle cx="350" cy="30" r="96" stroke={colors.primary} strokeOpacity="0.22" strokeWidth="2" fill="none" />
          <Circle cx="20" cy="250" r="90" stroke={colors.primary} strokeOpacity="0.25" strokeWidth="2" fill="none" />
        </Svg>
      ) : null}
    </View>
  );
}
