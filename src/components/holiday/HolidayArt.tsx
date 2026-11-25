import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

/** Overflowing white ribbons on a crimson velvet box. */
export function RibbonGift({ width = 220 }: { width?: number }) {
  const height = width * 0.96;
  return (
    <Svg width={width} height={height} viewBox="0 0 220 210">
      <Path
        d="M78 96 C48 128 28 168 42 198"
        stroke="#F7F4EF"
        strokeWidth="11"
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d="M142 96 C176 132 198 166 182 202"
        stroke="#E7E1D8"
        strokeWidth="11"
        fill="none"
        strokeLinecap="round"
      />
      <Rect x="48" y="92" width="124" height="92" rx="10" fill="#6E1828" />
      <Path d="M48 108 H172 V122 H48 Z" fill="#8E2436" />
      <Rect x="40" y="78" width="140" height="26" rx="8" fill="#A42E44" />
      <Rect x="100" y="78" width="22" height="106" fill="#F6F3EE" />
      <Rect x="40" y="86" width="140" height="16" fill="#F6F3EE" />
      <Ellipse cx="78" cy="70" rx="32" ry="18" fill="#F7F4EF" />
      <Ellipse cx="142" cy="68" rx="32" ry="18" fill="#EFE8DF" />
      <Ellipse cx="58" cy="54" rx="20" ry="11" fill="#FFFcf7" />
      <Ellipse cx="166" cy="50" rx="18" ry="10" fill="#F4EEE6" />
      <Circle cx="110" cy="74" r="11" fill="#E4DCD2" />
      <Circle cx="110" cy="74" r="5" fill="#F8F5F0" />
    </Svg>
  );
}

function Bauble({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={r} fill={color} />
      <Circle cx={cx - r * 0.25} cy={cy - r * 0.3} r={r * 0.22} fill="#FFFFFF" opacity={0.35} />
      <Rect x={cx - 4} y={cy - r - 8} width={8} height={8} rx={2} fill="#C6A36A" />
    </>
  );
}

/** Popup collage: a scatter of pieces around the holiday box. */
export function HolidayCollage() {
  return (
    <View style={styles.collage}>
      <View style={[styles.tile, styles.tileBackLeft]}>
        <MiniJewel kind="ring" />
      </View>
      <View style={[styles.tile, styles.tileBackRight]}>
        <MiniJewel kind="drop" />
      </View>
      <View style={styles.heroTile}>
        <RibbonGift width={118} />
      </View>
      <View style={[styles.tile, styles.tileFrontLeft]}>
        <MiniJewel kind="pearl" />
      </View>
      <View style={[styles.tile, styles.tileFrontRight]}>
        <MiniJewel kind="cuff" />
      </View>
    </View>
  );
}

function MiniJewel({ kind }: { kind: 'ring' | 'drop' | 'pearl' | 'cuff' }) {
  if (kind === 'ring') {
    return (
      <Svg width={36} height={36} viewBox="0 0 36 36">
        <Circle cx="18" cy="20" r="8" stroke="#E8D7B0" strokeWidth="2.2" fill="none" />
        <Circle cx="18" cy="10" r="4" fill="#F4F7FF" />
      </Svg>
    );
  }
  if (kind === 'drop') {
    return (
      <Svg width={36} height={36} viewBox="0 0 36 36">
        <Path d="M18 6 V14" stroke="#E8D7B0" strokeWidth="2" />
        <Path d="M18 14 C12 18 12 28 18 32 C24 28 24 18 18 14 Z" fill="#8E2436" />
      </Svg>
    );
  }
  if (kind === 'pearl') {
    return (
      <Svg width={36} height={36} viewBox="0 0 36 36">
        <Path d="M6 18 H30" stroke="#E8D7B0" strokeWidth="1.4" />
        <Circle cx="12" cy="18" r="3.2" fill="#F6F1EA" />
        <Circle cx="18" cy="18" r="4" fill="#FFF" />
        <Circle cx="24" cy="18" r="3.2" fill="#F6F1EA" />
      </Svg>
    );
  }
  return (
    <Svg width={36} height={36} viewBox="0 0 36 36">
      <Path d="M8 16 H28 C28 24 24 28 18 28 C12 28 8 24 8 16 Z" fill="#F3E6D4" stroke="#C6A36A" strokeWidth="1.4" />
    </Svg>
  );
}

/** Full holiday scene: cloth, presents, ornaments, and the ribbon box. */
export function HolidayScene() {
  return (
    <View style={styles.scene}>
      <View style={styles.stage}>
      <View style={styles.presentLeft} />
      <View style={styles.presentRight} />
      <View style={styles.cloth}>
        <View style={styles.clothStripe} />
        <View style={[styles.clothStripe, styles.clothStripeGold]} />
      </View>
      <Svg style={styles.ornaments} viewBox="0 0 360 280" pointerEvents="none">
        <Bauble cx={36} cy={70} r={18} color="#8E2436" />
        <Bauble cx={18} cy={120} r={12} color="#C6A36A" />
        <Path d="M8 150 C20 120 34 130 40 150 C28 148 16 156 8 150 Z" fill="#1E4A34" />
        <Bauble cx={328} cy={64} r={16} color="#1E4A34" />
        <Bauble cx={346} cy={118} r={11} color="#F4F1EA" />
      </Svg>
      <View style={styles.boxWrap}>
        <RibbonGift width={230} />
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  collage: {
    height: 196,
    backgroundColor: '#10182A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTile: {
    zIndex: 2,
  },
  tile: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: '#1A2438',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2C3A56',
  },
  tileBackLeft: {
    left: 18,
    top: 22,
    transform: [{ rotate: '-8deg' }],
  },
  tileBackRight: {
    right: 22,
    top: 28,
    width: 46,
    height: 46,
    transform: [{ rotate: '10deg' }],
  },
  tileFrontLeft: {
    left: 28,
    bottom: 16,
    transform: [{ rotate: '7deg' }],
  },
  tileFrontRight: {
    right: 16,
    bottom: 22,
    width: 70,
    height: 70,
    transform: [{ rotate: '-9deg' }],
  },
  scene: {
    flex: 1,
    minHeight: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stage: {
    width: '100%',
    height: 360,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cloth: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 92,
    backgroundColor: '#143528',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  clothStripe: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 28,
    height: 8,
    backgroundColor: '#8E2436',
  },
  clothStripeGold: {
    top: 44,
    height: 3,
    backgroundColor: '#C6A36A',
  },
  presentLeft: {
    position: 'absolute',
    left: 18,
    bottom: 70,
    width: 72,
    height: 58,
    backgroundColor: '#F4EFE6',
    borderRadius: 6,
    transform: [{ rotate: '-8deg' }],
    borderTopWidth: 10,
    borderTopColor: '#8E2436',
  },
  presentRight: {
    position: 'absolute',
    right: 12,
    bottom: 78,
    width: 84,
    height: 64,
    backgroundColor: '#1E4A34',
    borderRadius: 6,
    transform: [{ rotate: '12deg' }],
    borderLeftWidth: 10,
    borderLeftColor: '#C6A36A',
  },
  ornaments: {
    ...StyleSheet.absoluteFill,
  },
  boxWrap: {
    marginBottom: 28,
    zIndex: 2,
  },
});
