import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { holidayBox } from '@/content/holiday-box';

/** Cutout frame shared with the carousel tiers. */
const ART_W = 727;
const ART_H = 554;
const ART_ASPECT = ART_H / ART_W;

/**
 * Design size of the holiday tableau. It is scaled to fit the scene so the
 * box, ribbon, side presents, and ornaments stay fully on screen.
 */
const DESIGN_W = 360;
const DESIGN_H = 400;
const BOX_W = 188;

/** Photographic red velvet box. The whole cutout is shown; nothing is cropped. */
export function RibbonGift({ width = 220 }: { width?: number }) {
  return (
    <Image
      accessibilityIgnoresInvertColors
      accessibilityLabel="Red velvet holiday box tied with a white satin ribbon"
      contentFit="contain"
      source={holidayBox.image}
      style={{ width, height: width * ART_ASPECT }}
    />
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

/** Popup collage: pieces around the holiday box, inset so the card radius cannot crop them. */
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
        <RibbonGift width={164} />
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

function Ornaments({ scale }: { scale: number }) {
  return (
    <Svg
      width={DESIGN_W * scale}
      height={156 * scale}
      viewBox="0 0 360 156"
      style={styles.ornaments}
    >
      <Bauble cx={54} cy={44} r={16} color="#8E2436" />
      <Bauble cx={36} cy={98} r={11} color="#C6A36A" />
      <Path d="M26 124 C38 98 52 106 58 128 C46 126 34 134 26 124 Z" fill="#1E4A34" />
      <Bauble cx={306} cy={40} r={15} color="#1E4A34" />
      <Bauble cx={324} cy={96} r={10} color="#F4F1EA" />
    </Svg>
  );
}

/** Full holiday scene. Scales as one piece so a short window cannot crop it. */
export function HolidayScene() {
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const scale =
    frame.width > 0 && frame.height > 0
      ? Math.min(frame.width / DESIGN_W, Math.max(0, frame.height - 20) / DESIGN_H)
      : 0;
  const s = (value: number) => value * scale;

  return (
    <View
      style={styles.scene}
      onLayout={(event) => {
        const width = Math.round(event.nativeEvent.layout.width);
        const height = Math.round(event.nativeEvent.layout.height);
        setFrame((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
      }}
    >
      {scale > 0 ? (
        <View style={{ width: s(DESIGN_W), height: s(DESIGN_H) }}>
          <Ornaments scale={scale} />
          <View
            style={[
              styles.presentLeft,
              {
                left: s(16),
                bottom: s(78),
                width: s(64),
                height: s(52),
                borderRadius: s(6),
                borderTopWidth: Math.max(2, s(10)),
              },
            ]}
          />
          <View
            style={[
              styles.presentRight,
              {
                right: s(16),
                bottom: s(84),
                width: s(68),
                height: s(54),
                borderRadius: s(6),
                borderLeftWidth: Math.max(2, s(10)),
              },
            ]}
          />
          <View
            style={[
              styles.cloth,
              { height: s(100), borderTopLeftRadius: s(28), borderTopRightRadius: s(28) },
            ]}
          >
            <View style={[styles.clothStripe, { top: s(30), height: Math.max(2, s(8)) }]} />
            <View
              style={[
                styles.clothStripe,
                styles.clothStripeGold,
                { top: s(46), height: Math.max(1, s(3)) },
              ]}
            />
          </View>
          <View style={[styles.boxWrap, { left: s((DESIGN_W - BOX_W) / 2), bottom: s(64) }]}>
            <RibbonGift width={s(BOX_W)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  collage: {
    height: 240,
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
    left: 22,
    top: 20,
    transform: [{ rotate: '-8deg' }],
  },
  tileBackRight: {
    right: 24,
    top: 44,
    width: 46,
    height: 46,
    transform: [{ rotate: '10deg' }],
  },
  tileFrontLeft: {
    left: 28,
    bottom: 18,
    transform: [{ rotate: '7deg' }],
  },
  tileFrontRight: {
    right: 22,
    bottom: 20,
    width: 64,
    height: 64,
    transform: [{ rotate: '-9deg' }],
  },
  scene: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cloth: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#143528',
    overflow: 'hidden',
  },
  clothStripe: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 30,
    height: 8,
    backgroundColor: '#8E2436',
  },
  clothStripeGold: {
    top: 46,
    height: 3,
    backgroundColor: '#C6A36A',
  },
  presentLeft: {
    position: 'absolute',
    backgroundColor: '#F4EFE6',
    transform: [{ rotate: '-7deg' }],
    borderTopColor: '#8E2436',
  },
  presentRight: {
    position: 'absolute',
    backgroundColor: '#1E4A34',
    transform: [{ rotate: '8deg' }],
    borderLeftColor: '#C6A36A',
  },
  ornaments: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  boxWrap: {
    position: 'absolute',
    zIndex: 2,
  },
});
