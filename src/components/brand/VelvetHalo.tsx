import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, RadialGradient, Stop } from 'react-native-svg';

import { velvet } from '@/theme/velvet';

export type Sparkle = { x: number; y: number; r: number; opacity?: number };

/** `velvet` is the brand's steel-blue light. `festive` is a warm holiday red. */
export type HaloTone = 'velvet' | 'festive';

const PALETTES: Record<
  HaloTone,
  { rim: string; glow: string; bloom: [string, string, string]; fill: [string, string, string, string] }
> = {
  velvet: {
    rim: velvet.ring,
    glow: velvet.ringGlow,
    bloom: ['#6F8DC6', '#4E6A9F', '#364F7B'],
    fill: ['#1E2A42', '#34497A', '#5674AE', '#86A3DC'],
  },
  festive: {
    rim: '#FFC2BC',
    glow: '#E5333F',
    bloom: ['#D9303C', '#9E1C2A', '#5A101A'],
    fill: ['#2A0C12', '#5E1520', '#A8222F', '#EE5560'],
  },
};

/**
 * The lit platform the velvet box sits on: a bright elliptical rim with a soft
 * bloom, a faint fill inside it, and an optional glowing orb plus sparkles above.
 * Measured from the home screenshot: at 393 wide the rim is 292 x 118, centered
 * 45pt above the bottom of the box art.
 */
export function VelvetHalo({
  width,
  height,
  cx,
  cy,
  rx,
  ry,
  orb,
  sparkles = [],
  rim: rimProp,
  glow: glowProp,
  tone = 'velvet',
}: {
  width: number;
  height: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  orb?: { x: number; y: number; r?: number };
  sparkles?: Sparkle[];
  rim?: string;
  glow?: string;
  tone?: HaloTone;
}) {
  const p = PALETTES[tone];
  const rim = rimProp ?? p.rim;
  const glow = glowProp ?? p.glow;
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bloom = `bloom${id}`;
  const fill = `fill${id}`;
  const orbFill = `orb${id}`;
  const dot = `dot${id}`;

  if (width <= 0 || height <= 0) return null;

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id={bloom} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={p.bloom[0]} stopOpacity="0.55" />
          <Stop offset="0.45" stopColor={p.bloom[1]} stopOpacity="0.32" />
          <Stop offset="1" stopColor={p.bloom[2]} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={fill} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={p.fill[0]} stopOpacity="0.9" />
          <Stop offset="0.6" stopColor={p.fill[1]} stopOpacity="0.85" />
          <Stop offset="0.86" stopColor={p.fill[2]} stopOpacity="0.9" />
          <Stop offset="1" stopColor={p.fill[3]} stopOpacity="0.95" />
        </RadialGradient>
        <RadialGradient id={orbFill} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
          <Stop offset="0.1" stopColor="#E6EFFF" stopOpacity="0.95" />
          <Stop offset="0.26" stopColor="#A9C0EC" stopOpacity="0.55" />
          <Stop offset="0.62" stopColor="#5D78B0" stopOpacity="0.16" />
          <Stop offset="1" stopColor="#364F7B" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id={dot} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#F4F8FF" stopOpacity="1" />
          <Stop offset="0.35" stopColor="#A9BFEA" stopOpacity="0.6" />
          <Stop offset="1" stopColor="#5D78B0" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      {/* Light falling on the floor around the platform. */}
      <Ellipse cx={cx} cy={cy + ry * 0.55} rx={rx * 1.32} ry={ry * 2.1} fill={`url(#${bloom})`} />

      {/* Platform top. */}
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${fill})`} />

      {/* Rim bloom, wide to narrow. */}
      <G>
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={72} strokeOpacity={0.06} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={46} strokeOpacity={0.1} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={28} strokeOpacity={0.2} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={16} strokeOpacity={0.36} />
        {/* The front edge reads thicker because the platform is seen from above. */}
        <Ellipse cx={cx} cy={cy + 3} rx={rx - 1} ry={ry} fill="none" stroke={rim} strokeWidth={7} strokeOpacity={0.7} />
        <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={rim} strokeWidth={4} strokeOpacity={0.85} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={10} strokeOpacity={0.55} />
        <Ellipse cx={cx} cy={cy + 1} rx={rx} ry={ry} fill="none" stroke={rim} strokeWidth={6.5} strokeOpacity={0.5} />
      </G>

      {orb ? <Circle cx={orb.x} cy={orb.y} r={orb.r ?? 30} fill={`url(#${orbFill})`} /> : null}

      {sparkles.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r * 2.6} fill={`url(#${dot})`} opacity={s.opacity ?? 0.9} />
      ))}
    </Svg>
  );
}
