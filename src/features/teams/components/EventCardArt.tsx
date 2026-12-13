import React, { useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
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
 * Decoration for an event card: a diagonal gradient that fades from the
 * banner colour behind the text to a lighter tint behind the player, then
 * contour lines across the whole card and a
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
        <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
          {/* Sized to the card itself, so the text side keeps the solid banner colour. */}
          <Defs>
            <LinearGradient id="banner-fade" x1="0" y1="0.3" x2="1" y2="0.7">
              <Stop offset="0.45" stopColor={colors.banner} />
              <Stop offset="1" stopColor={colors.bannerFade} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={size.width} height={size.height} fill="url(#banner-fade)" />
        </Svg>
      ) : null}
      {size ? (
        <Svg width={size.width} height={size.height} viewBox="0 0 400 160" preserveAspectRatio="xMaxYMid slice">
          {CONTOUR_PATHS.map((d) => (
            <Path key={d} d={d} stroke={ink} strokeOpacity="0.16" strokeWidth="2" fill="none" />
          ))}
          <Ellipse cx="342" cy="151" rx="46" ry="5" fill={c.shadow} opacity={0.2} />
          {sportId === 'basketball' ? <BasketballPlayer /> : null}
          {sportId === 'cricket' ? <Cricketer /> : null}
          {sportId === 'football' ? <Footballer /> : null}
          {sportId === 'rugby' ? <RugbyPlayer /> : null}
          {sportId === 'volleyball' ? <VolleyballPlayer /> : null}
          {sportId === 'badminton' ? <BadmintonPlayer /> : null}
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

/** Rugby: a boy in a red hooped shirt running with the ball tucked under his arm. */
function RugbyPlayer() {
  return (
    <G transform="translate(-8,0)">
      {/* Far side: arm pumping back and the trailing leg */}
      <Segment points="361,51 374,62 383,55" color={c.skinShade} width={6} />
      <Segment points="361,51 368,57" color={c.kitRedShade} width={9} />
      <Segment points="359,95 370,113" color={c.skinShade} width={9} />
      <Segment points="370,113 384,128" color={c.kitRedShade} width={8} />
      <Boot x={389} y={132} angle={35} />

      {/* Shirt with shaded side and white hoops */}
      <Path d="M338,48 Q350,42 363,49 L364,81 L340,81 Z" fill={c.kitRed} />
      <Path d="M355,45 Q360,46 363,49 L364,81 L357,81 Z" fill={c.kitRedShade} />
      <G stroke={c.kitWhite} strokeWidth={3.5}>
        <Line x1={339} y1={61} x2={363.5} y2={61} />
        <Line x1={339.5} y1={72} x2={364} y2={72} />
      </G>
      {/* Shorts */}
      <Path d="M339,79 L365,79 L368,97 L354,99 L352,91 L346,100 L335,97 Z" fill={c.kitBlack} />

      {/* Head */}
      <Segment points="352,39 350,45" color={c.skin} width={6} />
      <Circle cx={351} cy={30} r={10.5} fill={c.skin} />
      <Path d="M340,29 Q339,16 352,16 Q365,16 363,31 Q362,36 359,38 L358,29 Q352,24 345,26 Z" fill={c.hair} />
      <Circle cx={357} cy={32} r={2.5} fill={c.skinShade} />
      <Circle cx={344.5} cy={30} r={1.3} fill={c.eye} />

      {/* Near leg driving forward with the knee up */}
      <Segment points="346,95 331,106" color={c.skin} width={9} />
      <Segment points="331,106 325,126" color={c.kitRed} width={8} />
      <Boot x={320} y={130} angle={-15} />

      {/* Ball held against the chest, with the near arm wrapped over it */}
      <G transform="translate(339,66) rotate(-25)">
        <Ellipse cx={0} cy={0} rx={14} ry={8.5} fill={c.rugby} />
        <Path d="M-13,0 Q0,-6 13,0" stroke={c.rugbyDark} strokeWidth={1} fill="none" />
        <Path d="M-4,-3.6 L4,-3.6 M-3,-5.5 L-3,-1.8 M0,-5.8 L0,-2 M3,-5.5 L3,-1.8" stroke={c.kitWhite} strokeWidth={1} />
      </G>
      <Segment points="341,51 335,62 346,71" color={c.skin} width={6} />
      <Segment points="341,51 337,58" color={c.kitRed} width={9} />
    </G>
  );
}

/** Volleyball: a boy in a teal kit leaping to spike the ball. */
function VolleyballPlayer() {
  return (
    <G transform="translate(-8,4)">
      {/* Far side: arm out behind and the trailing leg with knee pad */}
      <Segment points="328,58 314,64 305,58" color={c.skinShade} width={6} />
      <Segment points="331,101 326,123 314,137" color={c.skinShade} width={9} />
      <Circle cx={326} cy={122} r={5} fill={c.leatherShade} />
      <Boot x={310} y={141} angle={30} />

      {/* Shirt with shaded side and number */}
      <Path d="M326,55 Q338,50 350,56 L349,89 L326,87 Z" fill={c.kitTeal} />
      <Path d="M326,55 L332,53 L331,88 L326,87 Z" fill={c.kitTealShade} />
      <ShirtNumber x={340} y={77} value="07" />
      {/* Short shorts */}
      <Path d="M324,85 L351,87 L352,99 L339,100 L337,94 L334,100 L321,98 Z" fill={c.kitBlack} />

      {/* Head */}
      <Segment points="338,49 338,55" color={c.skin} width={6} />
      <Circle cx={339} cy={40} r={10.5} fill={c.skin} />
      <Path d="M328,39 Q328,27 340,27 Q351,27 350,38 Q345,32 337,33 Q331,34 328,39 Z" fill={c.hair} />
      <Circle cx={333.5} cy={42} r={2.5} fill={c.skinShade} />
      <Circle cx={345} cy={40} r={1.3} fill={c.eye} />

      {/* Near side: hitting arm swung up and the raised knee with pad */}
      <Segment points="348,57 362,44 372,30" color={c.skin} width={6} />
      <Segment points="348,57 353,52" color={c.kitTeal} width={9} />
      <Segment points="344,99 358,113 352,131" color={c.skin} width={9} />
      <Circle cx={357} cy={113} r={5.5} fill={c.pad} />
      <Boot x={354} y={136} />

      {/* Ball */}
      <Circle cx={381} cy={19} r={10} fill={c.leatherLight} />
      <Path d="M372,15 Q381,11 390,16 L389,20 Q381,16 372,19 Z" fill={c.volleyYellow} />
      <Path d="M373,24 Q381,21 389,24 Q386,28 381,29 Q376,28 373,24 Z" fill={c.volleyBlue} />
    </G>
  );
}

/** Badminton: a boy in a blue kit about to smash, racket behind his head. */
function BadmintonPlayer() {
  return (
    <G transform="translate(-8,0)">
      {/* Racket held behind the head, pointing down the back */}
      <G transform="translate(367,30) rotate(-32)">
        <Rect x={-1.6} y={0} width={3.2} height={13} rx={1.4} fill={c.kitBlack} />
        <Line x1={0} y1={13} x2={0} y2={29} stroke={c.racketFrame} strokeWidth={1.6} />
        <Ellipse cx={0} cy={39} rx={8} ry={11} fill="none" stroke={c.racketFrame} strokeWidth={2.2} />
        <G stroke={c.racketString} strokeWidth={0.6}>
          <Line x1={-4} y1={30} x2={-4} y2={48} />
          <Line x1={0} y1={28} x2={0} y2={50} />
          <Line x1={4} y1={30} x2={4} y2={48} />
          <Line x1={-7} y1={35} x2={7} y2={35} />
          <Line x1={-7.5} y1={39} x2={7.5} y2={39} />
          <Line x1={-7} y1={43} x2={7} y2={43} />
        </G>
      </G>

      {/* Far side: racket arm bent up behind and the back leg */}
      <Segment points="361,51 373,42 367,30" color={c.skinShade} width={6} />
      <Segment points="361,51 367,47" color={c.kitBlueShade} width={9} />
      <Segment points="359,95 372,114 381,133" color={c.skinShade} width={9} />
      <Segment points="379,129 381,133" color={c.kitWhite} width={8} />
      <Boot x={385} y={137} angle={20} />

      {/* Shirt with shaded side */}
      <Path d="M338,48 Q350,42 363,49 L364,81 L340,81 Z" fill={c.kitBlue} />
      <Path d="M355,45 Q360,46 363,49 L364,81 L357,81 Z" fill={c.kitBlueShade} />
      {/* Shorts */}
      <Path d="M339,79 L365,79 L368,97 L354,99 L352,91 L346,100 L335,97 Z" fill={c.kitWhite} />

      {/* Head, looking up at the shuttle */}
      <Segment points="352,39 350,45" color={c.skin} width={6} />
      <Circle cx={351} cy={30} r={10.5} fill={c.skin} />
      <Path d="M340,29 Q339,16 352,16 Q365,16 363,31 Q362,36 359,38 L358,29 Q352,24 345,26 Z" fill={c.hair} />
      <Circle cx={357} cy={32} r={2.5} fill={c.skinShade} />
      <Circle cx={344.5} cy={28} r={1.3} fill={c.eye} />

      {/* Near side: free arm pointing up at the shuttle and the front leg in a lunge */}
      <Segment points="341,51 330,40 323,28" color={c.skin} width={6} />
      <Segment points="341,51 336,46" color={c.kitBlue} width={9} />
      <Segment points="346,95 332,114 326,134" color={c.skin} width={9} />
      <Segment points="327,130 326,134" color={c.kitWhite} width={8} />
      <Boot x={321} y={138} angle={-10} />

      {/* Shuttlecock, cork first, falling towards him */}
      <G transform="translate(314,14) rotate(-20)">
        <Path d="M-5,-9 L5,-9 L2.2,0 L-2.2,0 Z" fill={c.leatherLight} stroke={c.leatherShade} strokeWidth={0.6} />
        <Line x1={-3.6} y1={-5} x2={3.6} y2={-5} stroke={c.red} strokeWidth={1} />
        <Circle cx={0} cy={2} r={2.6} fill={c.cork} />
      </G>
    </G>
  );
}
