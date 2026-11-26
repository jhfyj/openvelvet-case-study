import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import firBack from '../../../assets/holiday/fir-wrap-back.png';
import firFront from '../../../assets/holiday/fir-wrap-front.png';

/**
 * One real fir branch (cut from a photo of Abies alba, Wikimedia Commons, CC BY-SA 3.0)
 * lying on the tablecloth and wrapping around the left side of the Holiday Box: it starts
 * behind the box at the back left, curves down the left side and ends along the front.
 *
 * The photo was bent along the floor ahead of time, so the image already has the right curve
 * and floor angle. It is split in two at the ring's center line: `back` is drawn behind the box
 * art and `front` over it, so the branch really goes around the box.
 */

/** Geometry of the prepared images (pixels): where the arc's center is and its stem radius. */
const ART = { width: 760, height: 547, cx: 534.5, cy: 240.4, R: 400.0 };

/** The stem runs just outside the lit ring. */
const STEM_OVER_RING = 1.12;

const BERRIES = [
  // A small sprig of berries tucked into the front of the branch. Angles in degrees on the floor.
  { a: 112, out: 1.02, r: 4.6 },
  { a: 115, out: 1.08, r: 4.0 },
  { a: 109, out: 1.09, r: 3.5 },
  { a: 113, out: 1.15, r: 3.1 },
];

type Props = {
  layer: 'back' | 'front';
  /** Ring center and radii in the light layer. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  scale: number;
};

/** Pine branch is off for now (Jen, Nov 25). Flip to true to bring it back. */
export const PINE_ENABLED = false;

export function FloorGarland({ layer, cx, cy: ringCy, rx, ry, scale }: Props) {
  if (!PINE_ENABLED) return null;
  // Sit the branch a little up the cloth so its front edge clears the page dots below.
  const cy = ringCy - 13 * scale;
  const k = (rx * STEM_OVER_RING) / ART.R;
  const w = ART.width * k;
  const h = ART.height * k;
  const left = cx - ART.cx * k;
  const top = cy - ART.cy * k;
  // The art was bent at a slightly steeper floor angle than the ring; match the ring.
  const squash = 1;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left, top, width: w, height: h, transform: [{ translateY: (h * (1 - squash)) * ((ART.cy / ART.height) - 0.5) }, { scaleY: squash }] }}>
        <Image contentFit="fill" source={layer === 'back' ? firBack : firFront} style={{ width: w, height: h }} />
      </View>
      {layer === 'front'
        ? BERRIES.map((b, i) => {
            const t = (b.a * Math.PI) / 180;
            return (
              <Berry
                key={i}
                r={b.r * scale}
                x={cx + Math.cos(t) * rx * STEM_OVER_RING * b.out}
                y={cy + Math.sin(t) * rx * STEM_OVER_RING * b.out * 0.56}
              />
            );
          })
        : null}
    </View>
  );
}

function Berry({ x, y, r }: { x: number; y: number; r: number }) {
  const s = r * 2 + 4;
  return (
    <Svg height={s} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 }} viewBox={`0 0 ${s} ${s}`} width={s}>
      <Defs>
        <RadialGradient cx="36%" cy="32%" id="berryFill" r="70%">
          <Stop offset="0" stopColor="#FF8C8C" />
          <Stop offset="0.3" stopColor="#D41E2D" />
          <Stop offset="0.78" stopColor="#860A16" />
          <Stop offset="1" stopColor="#3E030A" />
        </RadialGradient>
      </Defs>
      <Circle cx={s / 2 + 0.6} cy={s / 2 + 1.2} fill="#000000" opacity={0.4} r={r} />
      <Circle cx={s / 2} cy={s / 2} fill="url(#berryFill)" r={r} />
      <Circle cx={s / 2 - r * 0.35} cy={s / 2 - r * 0.38} fill="#FFFFFF" opacity={0.8} r={r * 0.2} />
    </Svg>
  );
}
