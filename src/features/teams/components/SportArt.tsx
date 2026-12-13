import React from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { equipmentColors as c } from '../../../theme';
import type { HomeFilter } from '../homeFilters';

/** Every drawing uses a 100 x 100 box: the ball sits at (50, 46), its shadow below. */
const CENTRE_X = 50;
const CENTRE_Y = 46;
const BALL_RADIUS = 38;

/** Points of a regular pentagon, as an SVG points string. `angle` is the first corner's direction in degrees. */
function pentagonPoints(cx: number, cy: number, r: number, angle: number): string {
  return Array.from({ length: 5 }, (_, i) => {
    const rad = ((angle + i * 72) * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`;
  }).join(' ');
}

/** A soft shadow on the ground, so the object looks like it stands on something. */
function GroundShadow({ width = 26 }: { width?: number }) {
  return <Ellipse cx={CENTRE_X} cy={90} rx={width} ry={4} fill={c.shadow} opacity={0.18} />;
}

/** Darkens the ball's edge and adds a shine, which makes a flat circle look round. */
function SphereShading({ id }: { id: string }) {
  return (
    <>
      <Defs>
        <RadialGradient id={`${id}-shade`} cx="40%" cy="35%" r="65%">
          <Stop offset="0.55" stopColor={c.shadow} stopOpacity={0} />
          <Stop offset="1" stopColor={c.shadow} stopOpacity={0.45} />
        </RadialGradient>
      </Defs>
      <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} fill={`url(#${id}-shade)`} />
      <Ellipse cx={36} cy={28} rx={11} ry={7} fill={c.highlight} opacity={0.55} transform="rotate(-35 36 28)" />
    </>
  );
}

function Football() {
  const outer = [-90, -18, 54, 126, 198];
  return (
    <>
      <Defs>
        <RadialGradient id="fb-body" cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor={c.leatherLight} />
          <Stop offset="0.6" stopColor={c.leather} />
          <Stop offset="1" stopColor={c.leatherShade} />
        </RadialGradient>
        <RadialGradient id="fb-patch" cx="35%" cy="30%" r="80%">
          <Stop offset="0" stopColor={c.patchLight} />
          <Stop offset="1" stopColor={c.patch} />
        </RadialGradient>
        <ClipPath id="fb-clip">
          <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} />
        </ClipPath>
      </Defs>
      <GroundShadow />
      <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} fill="url(#fb-body)" />
      <G clipPath="url(#fb-clip)">
        <Polygon points={pentagonPoints(CENTRE_X, CENTRE_Y, 12, -90)} fill="url(#fb-patch)" />
        {outer.map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const px = CENTRE_X + 34 * Math.cos(rad);
          const py = CENTRE_Y + 34 * Math.sin(rad);
          return (
            <G key={angle}>
              <Path
                d={`M${CENTRE_X + 12 * Math.cos(rad)},${CENTRE_Y + 12 * Math.sin(rad)} L${px - 11 * Math.cos(rad)},${py - 11 * Math.sin(rad)}`}
                stroke={c.leatherShade}
                strokeWidth={1.5}
              />
              <Polygon points={pentagonPoints(px, py, 11, angle + 180)} fill="url(#fb-patch)" />
            </G>
          );
        })}
      </G>
      <SphereShading id="fb" />
    </>
  );
}

function Basketball() {
  return (
    <>
      <Defs>
        <RadialGradient id="bb-body" cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor={c.orangeLight} />
          <Stop offset="0.55" stopColor={c.orange} />
          <Stop offset="1" stopColor={c.orangeDark} />
        </RadialGradient>
        <ClipPath id="bb-clip">
          <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} />
        </ClipPath>
      </Defs>
      <GroundShadow />
      <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} fill="url(#bb-body)" />
      <G clipPath="url(#bb-clip)" stroke={c.seam} strokeWidth={2.5} fill="none">
        <Path d="M50,6 C42,26 42,66 50,86" />
        <Path d="M10,46 C30,40 70,40 90,46" />
        <Path d="M22,15 C38,30 38,62 22,77" />
        <Path d="M78,15 C62,30 62,62 78,77" />
      </G>
      <SphereShading id="bb" />
    </>
  );
}

function CricketBall() {
  return (
    <>
      <Defs>
        <RadialGradient id="cb-body" cx="40%" cy="35%" r="70%">
          <Stop offset="0" stopColor={c.redLight} />
          <Stop offset="0.55" stopColor={c.red} />
          <Stop offset="1" stopColor={c.redDark} />
        </RadialGradient>
        <ClipPath id="cb-clip">
          <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} />
        </ClipPath>
      </Defs>
      <GroundShadow />
      <Circle cx={CENTRE_X} cy={CENTRE_Y} r={BALL_RADIUS} fill="url(#cb-body)" />
      <G clipPath="url(#cb-clip)" transform="rotate(-30 50 46)" fill="none">
        <Path d="M8,40 Q50,58 92,40" stroke={c.redDark} strokeWidth={5} opacity={0.5} />
        <Path d="M8,37 Q50,55 92,37" stroke={c.stitch} strokeWidth={2.5} strokeDasharray="2.5 2.5" />
        <Path d="M8,43 Q50,61 92,43" stroke={c.stitch} strokeWidth={2.5} strokeDasharray="2.5 2.5" />
      </G>
      <SphereShading id="cb" />
    </>
  );
}

/** "All" sports: a gold trophy. */
function Trophy() {
  return (
    <>
      <Defs>
        <LinearGradient id="tr-gold" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={c.goldDark} />
          <Stop offset="0.3" stopColor={c.goldLight} />
          <Stop offset="0.42" stopColor={c.goldPale} />
          <Stop offset="0.7" stopColor={c.gold} />
          <Stop offset="1" stopColor={c.goldDark} />
        </LinearGradient>
        <LinearGradient id="tr-wood" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.woodLight} />
          <Stop offset="1" stopColor={c.wood} />
        </LinearGradient>
      </Defs>
      <GroundShadow width={24} />
      <G stroke={c.gold} strokeWidth={5} fill="none">
        <Path d="M31,20 H23 C14,20 14,42 34,46" />
        <Path d="M69,20 H77 C86,20 86,42 66,46" />
      </G>
      <Path d="M30,14 H70 V32 C70,48 61,58 50,58 C39,58 30,48 30,32 Z" fill="url(#tr-gold)" />
      <Ellipse cx={50} cy={14} rx={20} ry={3} fill={c.goldLight} />
      <Polygon points={pentagonPoints(50, 34, 7, -90)} fill={c.goldPale} opacity={0.9} />
      <Rect x={46} y={57} width={8} height={12} fill="url(#tr-gold)" />
      <Rect x={38} y={68} width={24} height={5} rx={1.5} fill="url(#tr-gold)" />
      <Rect x={32} y={73} width={36} height={14} rx={2} fill="url(#tr-wood)" />
      <Rect x={42} y={77} width={16} height={6} rx={1} fill="url(#tr-gold)" />
    </>
  );
}

interface SportArtProps {
  sport: HomeFilter;
  size: number;
}

/** A coloured, shaded drawing of the equipment for a sport, or a trophy for all sports. */
export function SportArt({ sport, size }: SportArtProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {sport === 'football' ? <Football /> : null}
      {sport === 'basketball' ? <Basketball /> : null}
      {sport === 'cricket' ? <CricketBall /> : null}
      {sport === 'all' ? <Trophy /> : null}
    </Svg>
  );
}
