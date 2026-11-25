import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = {
  size?: number;
  color?: string;
};

/** Glossy plus used inside the balance pill. */
export function GlossyPlus({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="11.5" fill="#6E86C4" />
      <Circle cx="12" cy="11.4" r="10.2" fill="#9BB4E4" />
      <Circle cx="12" cy="10.6" r="8.4" fill="#C9D7F4" />
      <Path d="M12 7.4v8.6M7.7 11.7h8.6" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function PersonIcon({ size = 16, color = '#D9E4FC' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="8" r="3.5" fill={color} />
      <Path
        d="M5.4 19.2c.7-3.5 3.4-5.3 6.6-5.3s5.9 1.8 6.6 5.3c.15.7-.4 1.3-1.1 1.3H6.5c-.7 0-1.25-.6-1.1-1.3z"
        fill={color}
      />
    </Svg>
  );
}

export function BugIcon({ size = 22, color = '#F4F7FB' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9.2 7.2 7.4 5.2M14.8 7.2 16.6 5.2" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx="12" cy="13.2" r="4.6" stroke={color} strokeWidth={1.6} />
      <Path d="M12 8.8v8.6M8.2 13.2H6M15.8 13.2H18M8.6 16.4 7 18M15.4 16.4 17 18" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx="10.5" cy="12.2" r="0.7" fill={color} />
      <Circle cx="13.5" cy="12.2" r="0.7" fill={color} />
    </Svg>
  );
}

export function BoxesIcon({ size = 22, color = '#F1F3FA' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        fillRule="evenodd"
        d="M4.6 10.4 7.4 6.2h10.4l2.6 4.2H4.6zm1.2 1.5h12.4V18a1.8 1.8 0 0 1-1.8 1.8H7.6A1.8 1.8 0 0 1 5.8 18v-6.1zm3.1 2.6h3.2V17H8.9v-2.5z"
      />
    </Svg>
  );
}

export function ShowroomIcon({ size = 22, color = '#F1F3FA' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.5 10.2c.6-2.4 1.6-2.4 2.4 0 .7 2 1.5 2 2.2 0 .7-2 1.6-2 2.3 0 .7 2 1.5 2 2.2 0 .7-2 1.6-2 2.3 0 .8 2.2 1.8.2 2.4-2.2"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <Path d="M5.4 10.6V18.4h13.2V10.6" stroke={color} strokeWidth={1.6} />
      <Path d="M10 18.4v-4.4h3.4v4.4" stroke={color} strokeWidth={1.6} />
      <Rect x="14.6" y="12.2" width="2.2" height="2.2" rx="0.3" stroke={color} strokeWidth={1.4} />
    </Svg>
  );
}

export function CollectionIcon({ size = 22, color = '#F1F3FA' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="4.2" y="4.2" width="6.4" height="6.4" rx="1.3" stroke={color} strokeWidth={1.6} />
      <Rect x="13.4" y="4.2" width="6.4" height="6.4" rx="1.3" stroke={color} strokeWidth={1.6} />
      <Rect x="4.2" y="13.4" width="6.4" height="6.4" rx="1.3" stroke={color} strokeWidth={1.6} />
      <Path
        d="M13.8 16.6 15.7 18.6 19.6 14.2"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CommunityIcon({ size = 22, color = '#F1F3FA' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.2 11.2V7.6a1.35 1.35 0 0 1 2.7 0v3.2"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
      />
      <Path
        d="M10.9 10.4V6.4a1.35 1.35 0 0 1 2.7 0V12"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
      />
      <Path
        d="M13.6 11V7.6a1.35 1.35 0 0 1 2.7 0v5.2"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
      />
      <Path
        d="M8.2 12.4v-2.2a1.25 1.25 0 0 0-2.5.2v3.4c0 3.6 2.4 6 6 6h1.6c2.8 0 4.7-1.7 4.7-4.4v-2.2"
        stroke={color}
        strokeWidth={1.55}
        strokeLinecap="round"
      />
      <Path
        d="M18.2 8.2c.7-.5 1.6-.4 2.1.3M19.2 10.4c.5-.2 1.1-.1 1.4.3"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}
