import { View } from 'react-native';

import { useAdvent } from '@/advent/AdventContext';

import { CalendarSlab, slabGeometry } from './CalendarSlab';

/**
 * The calendar lying on the lit platform, seen at an angle like a product shot.
 * Used on the home carousel and in the launch popup.
 */
export function TiltedCalendar({
  width,
  tilt = 54,
  turn = -10,
  boxHeight,
}: {
  width: number;
  tilt?: number;
  turn?: number;
  /** Height of the slot it sits in. The slab is centered in it. */
  boxHeight: number;
}) {
  const { today, isOpened, isUnlocked } = useAdvent();
  const g = slabGeometry(width);
  return (
    <View pointerEvents="none" style={{ height: boxHeight, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: g.width,
          height: g.height,
          transform: [{ perspective: 900 }, { rotateX: `${tilt}deg` }, { rotateZ: `${turn}deg` }],
        }}
      >
        <CalendarSlab compact isOpened={isOpened} isUnlocked={isUnlocked} today={today} width={width} />
      </View>
    </View>
  );
}
