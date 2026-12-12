import React, { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { useTheme } from '../../../theme';
import type { SportId } from '../leagues';

interface EventCardArtProps {
  sportId: SportId;
}

/** Flowing contour lines across the card, like the lines on a sports poster. */
const CONTOUR_PATHS = [
  'M -10 18 C 80 -2, 140 58, 220 28 S 360 8, 410 48',
  'M -10 58 C 70 38, 150 98, 230 68 S 350 48, 410 88',
  'M -10 98 C 90 78, 160 138, 240 108 S 360 88, 410 128',
  'M -10 138 C 80 118, 150 178, 230 148 S 350 128, 410 168',
  'M 250 -10 C 300 30, 260 70, 310 100 S 330 160, 300 180',
];

/** Short lines that suggest the ball is moving. */
const SPEED_LINES = [
  { x1: 252, y1: 64, x2: 280, y2: 64 },
  { x1: 244, y1: 80, x2: 278, y2: 80 },
  { x1: 252, y1: 96, x2: 280, y2: 96 },
];

/**
 * Decoration for an event card on the primary colour: contour lines across the
 * whole card and a line drawing of the event's sport on the right. Everything is
 * drawn in the onPrimary colour, so it matches the card in light and dark mode.
 * Place it first inside a card that clips with overflow: 'hidden'.
 */
export function EventCardArt({ sportId }: EventCardArtProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const ink = colors.onPrimary;

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((previous) =>
      previous?.width === width && previous.height === height ? previous : { width, height },
    );
  };

  return (
    <View style={StyleSheet.absoluteFill} onLayout={handleLayout} pointerEvents="none">
      {size ? (
        <Svg width={size.width} height={size.height} viewBox="0 0 400 160" preserveAspectRatio="xMaxYMid slice">
          {CONTOUR_PATHS.map((d) => (
            <Path key={d} d={d} stroke={ink} strokeOpacity="0.16" strokeWidth="2" fill="none" />
          ))}
          {SPEED_LINES.map((line) => (
            <Line key={line.y1} {...line} stroke={ink} strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
          ))}
          <Circle cx="340" cy="80" r="52" fill={ink} fillOpacity="0.1" />
          <SportDrawing sportId={sportId} ink={ink} />
        </Svg>
      ) : null}
    </View>
  );
}

interface SportDrawingProps {
  sportId: SportId;
  ink: string;
}

/** Line drawing of the sport, centred around (340, 80) in the card's view box. */
function SportDrawing({ sportId, ink }: SportDrawingProps) {
  const stroke = { stroke: ink, strokeWidth: 3, strokeLinecap: 'round' as const, fill: 'none' };

  if (sportId === 'basketball') {
    return (
      <G>
        <Circle cx="340" cy="80" r="40" {...stroke} />
        <Line x1="340" y1="40" x2="340" y2="120" {...stroke} />
        <Line x1="300" y1="80" x2="380" y2="80" {...stroke} />
        <Path d="M 312 52 Q 334 80 312 108" {...stroke} />
        <Path d="M 368 52 Q 346 80 368 108" {...stroke} />
      </G>
    );
  }

  if (sportId === 'cricket') {
    return (
      <G>
        <G rotation={-28} origin="330, 70">
          <Rect x="318" y="30" width="24" height="76" rx="7" {...stroke} />
          <Rect x="326" y="8" width="8" height="24" rx="3" {...stroke} />
        </G>
        <Circle cx="366" cy="110" r="17" {...stroke} />
        <Path d="M 354 98 Q 366 110 378 122" {...stroke} />
      </G>
    );
  }

  // Football: a ball with a centre panel and seams out to the rim.
  return (
    <G>
      <Circle cx="340" cy="80" r="40" {...stroke} />
      <Polygon points="340,66 353,76 348,91 332,91 327,76" fill={ink} fillOpacity="0.9" />
      <Line x1="340" y1="66" x2="340" y2="40" {...stroke} />
      <Line x1="353" y1="76" x2="378" y2="68" {...stroke} />
      <Line x1="348" y1="91" x2="363" y2="113" {...stroke} />
      <Line x1="332" y1="91" x2="317" y2="113" {...stroke} />
      <Line x1="327" y1="76" x2="302" y2="68" {...stroke} />
    </G>
  );
}
