import { View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Mask, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * A holiday tartan tablecloth the box sits on: deep red wool with forest green and
 * navy bands, a thin gold and cream overcheck, and a fine twill weave. It is laid
 * flat and seen at an angle (perspective tilt), with soft folds and edges that
 * melt into the dark room, so it reads as a table, not a sticker.
 *
 * Center it on the ring under the box. `width` is the cloth's flat width before
 * the tilt; the visible depth comes out about a third of that.
 */

const SETT = 96;

export function Tablecloth({ width, tilt = 66 }: { width: number; tilt?: number }) {
  const height = width * 0.9;
  return (
    <View
      pointerEvents="none"
      style={{
        width,
        height,
        transform: [{ perspective: width * 1.15 }, { rotateX: `${tilt}deg` }],
      }}
    >
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* One repeat (sett) of the tartan: red ground, green and navy bands, fine lines. */}
          <Pattern id="tartan" width={SETT} height={SETT} patternUnits="userSpaceOnUse">
            <Rect width={SETT} height={SETT} fill="#A3192A" />
            {/* Horizontal bands */}
            <Rect y={10} width={SETT} height={28} fill="#13502F" opacity={0.88} />
            <Rect y={60} width={SETT} height={12} fill="#0C1430" opacity={0.5} />
            <Rect y={23} width={SETT} height={1.6} fill="#E9C46E" opacity={0.5} />
            <Rect y={82} width={SETT} height={1.4} fill="#F3E7D2" opacity={0.18} />
            {/* Vertical bands (same sett, so the crossings darken like woven tartan) */}
            <Rect x={10} width={28} height={SETT} fill="#13502F" opacity={0.75} />
            <Rect x={60} width={12} height={SETT} fill="#0C1430" opacity={0.42} />
            <Rect x={23} width={1.6} height={SETT} fill="#E9C46E" opacity={0.42} />
            <Rect x={82} width={1.4} height={SETT} fill="#F3E7D2" opacity={0.14} />
          </Pattern>
          {/* Twill: fine diagonal weave lines over everything. */}
          <Pattern id="twill" width={4} height={4} patternUnits="userSpaceOnUse">
            <Rect width={4} height={4} fill="#000000" opacity={0} />
            <Rect x={0} y={0} width={1} height={1} fill="#000000" opacity={0.28} />
            <Rect x={1} y={1} width={1} height={1} fill="#000000" opacity={0.28} />
            <Rect x={2} y={2} width={1} height={1} fill="#000000" opacity={0.28} />
            <Rect x={3} y={3} width={1} height={1} fill="#000000" opacity={0.28} />
            <Rect x={2} y={0} width={1} height={1} fill="#FFFFFF" opacity={0.05} />
          </Pattern>
          {/* Folds: soft light and shadow ridges across the cloth. */}
          <LinearGradient id="folds" x1="0" y1="0" x2="1" y2="0.35">
            <Stop offset="0" stopColor="#000000" stopOpacity="0.35" />
            <Stop offset="0.18" stopColor="#FFFFFF" stopOpacity="0.06" />
            <Stop offset="0.3" stopColor="#000000" stopOpacity="0.28" />
            <Stop offset="0.46" stopColor="#FFFFFF" stopOpacity="0.08" />
            <Stop offset="0.58" stopColor="#000000" stopOpacity="0.2" />
            <Stop offset="0.74" stopColor="#FFFFFF" stopOpacity="0.06" />
            <Stop offset="0.86" stopColor="#000000" stopOpacity="0.3" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0.4" />
          </LinearGradient>
          {/* Warm light pooling in the middle, where the box and its ring sit. */}
          <RadialGradient id="pool" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FF5A5A" stopOpacity="0.28" />
            <Stop offset="0.45" stopColor="#FF3A3A" stopOpacity="0.08" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0.3" />
          </RadialGradient>
          {/* Edges melt into the room. */}
          <RadialGradient id="fade" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.95" />
            <Stop offset="0.78" stopColor="#FFFFFF" stopOpacity="0.4" />
            <Stop offset="0.97" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
          <Mask id="edge" x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
            <Rect width={width} height={height} fill="url(#fade)" />
          </Mask>
        </Defs>
        <G mask="url(#edge)">
          <Rect width={width} height={height} fill="url(#tartan)" />
          <Rect width={width} height={height} fill="url(#twill)" />
          <Rect width={width} height={height} fill="url(#folds)" />
          <Rect width={width} height={height} fill="url(#pool)" />
        </G>
      </Svg>
    </View>
  );
}
