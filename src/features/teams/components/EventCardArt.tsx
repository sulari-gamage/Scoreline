import React, { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { equipmentColors as c, useTheme } from '../../../theme';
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

/**
 * Decoration for an event card: contour lines across the whole card and a
 * flat vector player of the event's sport on the right. Limbs on the far side
 * of the body use darker tones, which gives the flat drawing some depth.
 * Place it first inside a card that clips with overflow: 'hidden'.
 */
export function EventCardArt({ sportId }: EventCardArtProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const ink = colors.onBanner;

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
          <Ellipse cx="342" cy="151" rx="46" ry="5" fill={c.shadow} opacity={0.2} />
          {sportId === 'basketball' ? <BasketballPlayer /> : null}
          {sportId === 'cricket' ? <Cricketer /> : null}
          {sportId === 'football' ? <Footballer /> : null}
        </Svg>
      ) : null}
    </View>
  );
}

interface SegmentProps {
  points: string;
  color: string;
  width: number;
}

/** An arm or leg: a thick line through the given points with rounded ends and joints. */
function Segment({ points, color, width }: SegmentProps) {
  return (
    <Path
      d={`M${points.trim().split(/\s+/).join(' L')}`}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

/** Shirt number printed on a jersey. */
function ShirtNumber({ x, y, value }: { x: number; y: number; value: string }) {
  return (
    <SvgText x={x} y={y} fill={c.kitWhite} fontSize={11} fontWeight="bold" textAnchor="middle">
      {value}
    </SvgText>
  );
}

/** A football boot, drawn at (x, y) and turned by `angle` degrees. */
function Boot({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <G transform={`translate(${x},${y}) rotate(${angle})`}>
      <Path d="M-9,-3 Q-9,-6 -4,-6 L5,-5 Q10,-3 10,1 L10,3 L-9,3 Z" fill={c.shoe} />
      <Line x1={-6} y1={3.5} x2={8} y2={3.5} stroke={c.kitWhite} strokeWidth={1} />
    </G>
  );
}

/** Football: a boy in a purple kit striking a ball, running towards the left. */
function Footballer() {
  return (
    <G transform="translate(-8,0)">
      {/* Far side: arm swung back and the trailing leg */}
      <Segment points="361,51 374,59 385,51" color={c.skinShade} width={6} />
      <Segment points="361,51 368,55" color={c.kitPurpleShade} width={9} />
      <Segment points="359,95 371,115" color={c.skinShade} width={9} />
      <Segment points="371,115 383,133" color={c.kitPurpleShade} width={8} />
      <Boot x={388} y={137} angle={40} />

      {/* Shirt with shaded side and number */}
      <Path d="M338,48 Q350,42 363,49 L364,81 L340,81 Z" fill={c.kitPurple} />
      <Path d="M355,45 Q360,46 363,49 L364,81 L357,81 Z" fill={c.kitPurpleShade} />
      <ShirtNumber x={348} y={70} value="16" />
      {/* Shorts */}
      <Path d="M339,79 L365,79 L368,97 L354,99 L352,91 L346,100 L335,97 Z" fill={c.kitBlack} />
      <Line x1={365} y1={81} x2={367} y2={96} stroke={c.kitWhite} strokeWidth={1.5} />

      {/* Head */}
      <Segment points="352,39 350,45" color={c.skin} width={6} />
      <Circle cx={351} cy={30} r={10.5} fill={c.skin} />
      <Path d="M340,29 Q339,16 352,16 Q365,16 363,31 Q362,36 359,38 L358,29 Q352,24 345,26 Z" fill={c.hair} />
      <Circle cx={357} cy={32} r={2.5} fill={c.skinShade} />
      <Circle cx={344.5} cy={30} r={1.3} fill={c.eye} />

      {/* Near side: arm forward and the kicking leg */}
      <Segment points="341,51 331,64 322,58" color={c.skin} width={6} />
      <Segment points="341,51 335,58" color={c.kitPurple} width={9} />
      <Segment points="346,95 334,116" color={c.skin} width={9} />
      <Segment points="334,116 319,129" color={c.kitPurple} width={8} />
      <Boot x={314} y={133} angle={-40} />

      {/* Ball */}
      <Circle cx={300} cy={140} r={9} fill={c.leatherLight} />
      <Polygon points="300,136 304,139 302.5,143.5 297.5,143.5 296,139" fill={c.patch} />
      <Path d="M291.5,137 L294,136 M306,134 L308,137 M306,146 L304,148" stroke={c.patch} strokeWidth={1.5} />
    </G>
  );
}

/** Basketball: a boy in a green kit leaping to shoot, ball held high. */
function BasketballPlayer() {
  return (
    <G transform="translate(-8,4)">
      {/* Far side: arm out behind and the trailing leg */}
      <Segment points="328,58 314,63 304,56" color={c.skinShade} width={6} />
      <Segment points="331,101 326,123 314,137" color={c.skinShade} width={9} />
      <Segment points="317,134 314,137" color={c.kitWhite} width={8} />
      <Boot x={310} y={141} angle={30} />

      {/* Sleeveless jersey with shaded side and number */}
      <Path d="M326,55 Q338,50 350,56 L349,89 L326,87 Z" fill={c.kitGreen} />
      <Path d="M326,55 L332,53 L331,88 L326,87 Z" fill={c.kitGreenShade} />
      <ShirtNumber x={340} y={77} value="04" />
      {/* Long shorts */}
      <Path d="M324,85 L351,87 L353,105 L340,107 L338,99 L334,107 L320,104 Z" fill={c.kitGreen} />
      <Path d="M324,85 L330,85 L327,106 L320,104 Z" fill={c.kitGreenShade} />

      {/* Head */}
      <Segment points="338,49 338,55" color={c.skin} width={6} />
      <Circle cx={339} cy={40} r={10.5} fill={c.skin} />
      <Path d="M328,39 Q328,27 340,27 Q351,27 350,38 Q345,32 337,33 Q331,34 328,39 Z" fill={c.hair} />
      <Circle cx={333.5} cy={42} r={2.5} fill={c.skinShade} />
      <Circle cx={345} cy={40} r={1.3} fill={c.eye} />

      {/* Near side: shooting arm and the raised knee */}
      <Segment points="348,57 358,39 364,24" color={c.skin} width={6} />
      <Segment points="344,103 358,113 352,131" color={c.skin} width={9} />
      <Segment points="353,127 352,132" color={c.kitWhite} width={8} />
      <Boot x={354} y={136} />

      {/* Ball */}
      <Circle cx={367} cy={14} r={10} fill={c.orange} />
      <G stroke={c.seam} strokeWidth={1.3} fill="none">
        <Line x1={357} y1={14} x2={377} y2={14} />
        <Line x1={367} y1={4} x2={367} y2={24} />
        <Path d="M360,7 Q364,14 360,21" />
        <Path d="M374,7 Q370,14 374,21" />
      </G>
    </G>
  );
}

/** Cricket: a boy in an orange kit, helmet and pads, driving the ball. */
function Cricketer() {
  return (
    <G>
      {/* Far side: back arm and back leg with pad */}
      <Segment points="357,52 347,66" color={c.kitOrangeShade} width={8} />
      <Segment points="347,66 333,74" color={c.skinShade} width={6} />
      <Segment points="356,84 366,110" color={c.kitOrangeShade} width={10} />
      <Segment points="366,111 374,133" color={c.pad} width={11} />
      <Boot x={379} y={139} angle={10} />

      {/* Shirt with shaded side */}
      <Path d="M336,48 Q348,42 361,48 L361,85 L338,85 Z" fill={c.kitOrange} />
      <Path d="M354,45 Q359,46 361,48 L361,85 L355,85 Z" fill={c.kitOrangeShade} />

      {/* Bat, swung down and across */}
      <G transform="translate(328,80) rotate(32)">
        <Rect x={-1.8} y={-6} width={3.6} height={14} rx={1.5} fill={c.kitBlack} />
        <Rect x={-5.5} y={7} width={11} height={42} rx={3} fill={c.bat} />
        <Rect x={2.5} y={7} width={3} height={42} rx={1.5} fill={c.batShade} />
      </G>

      {/* Front leg with pad */}
      <Segment points="344,85 331,108" color={c.kitOrange} width={10} />
      <Segment points="331,109 327,134" color={c.kitWhite} width={12} />
      <Boot x={323} y={140} angle={-8} />

      {/* Head with helmet and grille */}
      <Segment points="349,43 348,48" color={c.skin} width={6} />
      <Circle cx={348} cy={34} r={10.5} fill={c.skin} />
      <Path d="M337,34 Q337,20 349,20 Q362,20 361,33 L362,39 L344,37 Z" fill={c.helmet} />
      <Path d="M338,32 L331,35 L341,36 Z" fill={c.helmet} />
      <G stroke={c.pad} strokeWidth={1.2}>
        <Line x1={334} y1={38} x2={341} y2={46} />
        <Line x1={338} y1={37} x2={344} y2={45} />
        <Line x1={334} y1={41} x2={343} y2={41} />
      </G>

      {/* Near arm and gloves on the handle */}
      <Segment points="340,52 334,64" color={c.kitOrange} width={8} />
      <Segment points="334,64 330,75" color={c.skin} width={6} />
      <Circle cx={330} cy={77} r={5} fill={c.kitWhite} />

      {/* Ball */}
      <Circle cx={294} cy={136} r={6} fill={c.red} />
      <Path d="M289,133 Q294,136 299,139" stroke={c.stitch} strokeWidth={1.1} fill="none" />
    </G>
  );
}
