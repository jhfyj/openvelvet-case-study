import { View } from 'react-native';

import { useAdvent } from '@/advent/AdventContext';

import { CalendarBox, boxOffset, boxWidthToFit } from './CalendarBox';

/**
 * The calendar box standing on the lit platform, like the cube in Jen's Figma frame.
 * Used on the home carousel and in the launch popup.
 */
export function TiltedCalendar({
  width,
  boxHeight,
  maxHeight,
}: {
  /** Widest the box (top and side included) may be. */
  width: number;
  /** Height of the slot it sits in. The box stands on the bottom of the slot. */
  boxHeight: number;
  /** Tallest the box may be. Defaults to the slot height. */
  maxHeight?: number;
}) {
  const { today, isOpened, isUnlocked } = useAdvent();
  const w = boxWidthToFit(width, maxHeight ?? boxHeight);
  const off = boxOffset(w);
  return (
    <View pointerEvents="none" style={{ height: boxHeight, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ transform: [{ translateX: off.x }] }}>
        <CalendarBox compact isOpened={isOpened} isUnlocked={isUnlocked} today={today} width={w} />
      </View>
    </View>
  );
}
