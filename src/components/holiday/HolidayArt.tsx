import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { BoxReflection } from '@/components/brand/BoxReflection';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { holidayBox } from '@/content/holiday-box';

/** Cutout frame shared with the carousel tiers. */
const ART_W = 727;
const ART_H = 594;
const ART_ASPECT = ART_H / ART_W;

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

/**
 * The holiday box on the same lit platform as the Boxes screen.
 * Sized from the space it gets, so a short window never crops it.
 */
export function HolidayScene({ maxBoxWidth = 236 }: { maxBoxWidth?: number }) {
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const boxW = Math.min(maxBoxWidth, frame.width * 0.62, Math.max(0, frame.height - 70) / ART_ASPECT);
  const boxH = boxW * ART_ASPECT;
  const scale = boxW / 250;
  const boxTop = (frame.height - boxH) / 2 - 8 * scale;
  const boxBottom = boxTop + boxH;

  return (
    <View
      style={styles.scene}
      onLayout={(event) => {
        const width = Math.round(event.nativeEvent.layout.width);
        const height = Math.round(event.nativeEvent.layout.height);
        setFrame((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
      }}
    >
      {boxW > 0 ? (
        <>
          <VelvetHalo
            width={frame.width}
            height={frame.height}
            cx={frame.width / 2}
            cy={boxBottom - 41 * scale}
            rx={146 * scale}
            ry={59 * scale}
            rim="#DDEBFF"
          />
          <View style={[styles.box, { top: boxTop, left: (frame.width - boxW) / 2 }]}>
            <BoxReflection source={holidayBox.image} width={boxW} height={boxH} inset={boxH * 0.018} />
            <RibbonGift width={boxW} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
  },
  box: {
    position: 'absolute',
  },
});
