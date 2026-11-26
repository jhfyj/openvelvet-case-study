import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import type { JewelKind, Metal } from '@/content/advent';

const METALS: Record<Metal, [string, string, string, string]> = {
  silver: ['#F7FAFE', '#A8B3C3', '#E9EEF5', '#727F96'],
  gold: ['#FFF3CC', '#D2A245', '#F7DE93', '#8F6527'],
  rose: ['#FCE5DB', '#CD9582', '#F4CBBB', '#955F51'],
};

function shade(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  const channel = (i: number) => Math.max(0, Math.min(255, Math.round(parseInt(value.slice(i, i + 2), 16) * (1 - amount))));
  return `#${[0, 2, 4].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * A jewelry piece seen from above, as it would lie in a drawer.
 * Drawn in a 120 x 120 box so it scales cleanly from a drawer to a full card.
 */
export function Jewel({
  kind,
  metal,
  gem,
  size,
  shadow = true,
}: {
  kind: JewelKind;
  metal: Metal;
  gem: string;
  size: number;
  shadow?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = METALS[metal];
  const metalFill = `url(#m${id})`;
  const gemFill = `url(#g${id})`;
  const shine = `url(#s${id})`;

  const stone = (cx: number, cy: number, r: number) => (
    <G>
      <Circle cx={cx} cy={cy} r={r + 2.6} fill={metalFill} />
      <Circle cx={cx} cy={cy} r={r} fill={gemFill} />
      <Path
        d={`M${cx - r * 0.7},${cy} L${cx},${cy - r * 0.7} L${cx + r * 0.7},${cy} L${cx},${cy + r * 0.7} Z`}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.35}
        strokeWidth={0.8}
      />
      <Circle cx={cx - r * 0.35} cy={cy - r * 0.38} r={r * 0.24} fill="#FFFFFF" fillOpacity={0.85} />
    </G>
  );

  const drop = (cx: number, top: number, len: number, wide: number) => (
    <G>
      <Path
        d={`M${cx},${top} C${cx + wide},${top + len * 0.45} ${cx + wide * 0.9},${top + len} ${cx},${top + len} C${cx - wide * 0.9},${top + len} ${cx - wide},${top + len * 0.45} ${cx},${top} Z`}
        fill={gemFill}
        stroke={metalFill}
        strokeWidth={1.6}
      />
      <Circle cx={cx - wide * 0.3} cy={top + len * 0.55} r={wide * 0.22} fill="#FFFFFF" fillOpacity={0.75} />
    </G>
  );

  let body;
  switch (kind) {
    case 'ring':
      body = (
        <G>
          <Ellipse cx={60} cy={74} rx={31} ry={22} fill="none" stroke={metalFill} strokeWidth={7.5} />
          <Ellipse cx={60} cy={72.5} rx={31} ry={22} fill="none" stroke={shine} strokeWidth={1.6} />
          {stone(60, 49, 13)}
          {[0, 1, 2, 3].map((i) => {
            const a = Math.PI / 4 + (i * Math.PI) / 2;
            return <Circle key={i} cx={60 + Math.cos(a) * 15.5} cy={49 + Math.sin(a) * 15.5} r={2.2} fill={metalFill} />;
          })}
        </G>
      );
      break;
    case 'studs':
      body = (
        <G>
          {stone(38, 60, 13)}
          {stone(82, 60, 13)}
        </G>
      );
      break;
    case 'drops':
      body = (
        <G>
          {[38, 82].map((x) => (
            <G key={x}>
              <Circle cx={x} cy={26} r={6} fill={metalFill} />
              <Path d={`M${x},31 L${x},50`} stroke={m[1]} strokeWidth={2.2} />
              {drop(x, 48, 42, 15)}
              <Circle cx={x} cy={49} r={3} fill={metalFill} />
            </G>
          ))}
        </G>
      );
      break;
    case 'pendant':
      body = (
        <G>
          <Path d="M10,14 Q60,92 110,14" fill="none" stroke={metalFill} strokeWidth={2.4} strokeDasharray="3 2.2" />
          <Circle cx={60} cy={54} r={4.5} fill="none" stroke={metalFill} strokeWidth={2.4} />
          {drop(60, 58, 46, 20)}
        </G>
      );
      break;
    case 'bangle':
      body = (
        <G>
          <Ellipse cx={60} cy={62} rx={42} ry={30} fill="none" stroke={metalFill} strokeWidth={10} />
          <Ellipse cx={60} cy={59} rx={42} ry={30} fill="none" stroke={shine} strokeWidth={2} />
          {[-0.9, -0.45, 0, 0.45, 0.9].map((t) => (
            <Circle key={t} cx={60 + Math.sin(t) * 42} cy={62 - Math.cos(t) * 30} r={3.6} fill={gemFill} />
          ))}
        </G>
      );
      break;
    case 'hoops':
      body = (
        <G>
          {[38, 82].map((x) => (
            <G key={x}>
              <Ellipse cx={x} cy={64} rx={16} ry={25} fill="none" stroke={metalFill} strokeWidth={6} />
              <Ellipse cx={x - 1} cy={62} rx={16} ry={25} fill="none" stroke={shine} strokeWidth={1.2} />
              <Circle cx={x} cy={89} r={4.6} fill={gemFill} />
            </G>
          ))}
        </G>
      );
      break;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={m[0]} />
          <Stop offset="0.35" stopColor={m[1]} />
          <Stop offset="0.62" stopColor={m[2]} />
          <Stop offset="1" stopColor={m[3]} />
        </LinearGradient>
        <LinearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <Stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.8" />
          <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </LinearGradient>
        <RadialGradient id={`g${id}`} cx="38%" cy="32%" rx="72%" ry="72%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <Stop offset="0.28" stopColor={gem} />
          <Stop offset="1" stopColor={shade(gem, 0.5)} />
        </RadialGradient>
        <RadialGradient id={`d${id}`} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      {shadow ? <Ellipse cx={62} cy={70} rx={50} ry={40} fill={`url(#d${id})`} /> : null}
      {body}
    </Svg>
  );
}
