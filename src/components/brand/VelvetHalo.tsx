import { useId } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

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
  const ringGlow = `ringGlow${id}`;
  const rimGrad = `rimGrad${id}`;

  if (width <= 0 || height <= 0) return null;

  // Halo blend (Jen, Nov 28): the light pool, the platform and the wide glow are drawn
  // in a soft layer that is blurred on web, so the platform melts into the room like a
  // halo instead of reading as a hard disc. Only a thin, quieter rim stays crisp on top.
  const soften = Math.max(8, rx * 0.13);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, webBlur(soften)]}>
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
      </Defs>

      {/* Light falling on the floor around the platform: wider and fuller, so the glow fades out
          into the room instead of stopping at an edge. */}
      <Ellipse cx={cx} cy={cy + ry * 0.4} rx={rx * 1.75} ry={ry * 2.9} fill={`url(#${bloom})`} />
      <Ellipse cx={cx} cy={cy + ry * 0.2} rx={rx * 1.3} ry={ry * 1.9} fill={`url(#${bloom})`} opacity={0.7} />

      {/* Platform top, lighter than before so it reads as lit floor, not a solid disc. */}
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${fill})`} opacity={0.42} />

      {/* Wide rim glow, wide to narrow. Blurred with the rest of this layer. */}
      <G>
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={90} strokeOpacity={0.1} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={54} strokeOpacity={0.18} />
        <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={glow} strokeWidth={30} strokeOpacity={0.3} />
      </G>
    </Svg>
    </View>

    {/* Ring glow (Jen, Nov 28: the ring had almost disappeared). A second, lightly blurred
        layer: the ring of light itself, brightest along the front edge and fading toward the
        back, so it reads as a glowing ring with a gradient instead of a hairline. */}
    {/* Blend pass (Jen, Nov 30): matched to the original OV home render. The ring's own glow
        is a soft haze, not a band: thinner, fainter and more blurred, so it melts into the floor. */}
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, webBlur(Math.max(6, rx * 0.06))]}>
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id={ringGlow} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={glow} stopOpacity="0.08" />
          <Stop offset="0.5" stopColor={glow} stopOpacity="0.22" />
          <Stop offset="1" stopColor={rim} stopOpacity="0.45" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={cx} cy={cy + 2} rx={rx} ry={ry} fill="none" stroke={`url(#${ringGlow})`} strokeWidth={8} />
    </Svg>
    </View>

    {/* The crisp rim on top: a gradient line, bright at the front and soft at the back. */}
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id={rimGrad} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={rim} stopOpacity="0.12" />
          <Stop offset="0.5" stopColor={rim} stopOpacity="0.45" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.85" />
        </LinearGradient>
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
      {/* The front edge reads a touch thicker because the platform is seen from above. */}
      <Ellipse cx={cx} cy={cy + 1.5} rx={rx - 1} ry={ry} fill="none" stroke={`url(#${rimGrad})`} strokeWidth={2.2} strokeOpacity={0.35} />
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={`url(#${rimGrad})`} strokeWidth={1.2} />

      {orb ? <Circle cx={orb.x} cy={orb.y} r={orb.r ?? 30} fill={`url(#${orbFill})`} /> : null}

      {sparkles.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r * 2.6} fill={`url(#${dot})`} opacity={s.opacity ?? 0.9} />
      ))}
    </Svg>
    </View>
  );
}

/** Web only: blur the soft layer. Native draws it unblurred. */
function webBlur(px: number) {
  return Platform.OS === 'web' ? ({ filter: `blur(${px}px)` } as object) : null;
}
