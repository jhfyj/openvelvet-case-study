import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line, Path } from 'react-native-svg';

import { GlossyButton } from '@/components/brand/Controls';
import type { GiftSchedule } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

/**
 * "Schedule send": a sheet that slides up over Choose a gift. Same calendar + time + confirm
 * structure as the earlier schedule mock (holiday/details), restyled in the red holiday look of
 * the note sheet: velvet gradient, blush hairlines, serif month, red glass selection.
 */

const FRAME = 393;
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The prototype's "today", so past days are greyed out. */
const TODAY = { year: 2026, month: 11, day: 25 };

const BLUSH = '#FFF4F2';
const MUTED = '#C99BA0';

function daysInMonth(year: number, month: number) {
  return new Date(year, month, 0).getDate();
}

/** The Holiday Box is only on sale until 12/25 (Jen, Dec 1): nothing can be scheduled past Christmas Day. */
const LAST = { year: 2026, month: 12, day: 25 };

function isPast(year: number, month: number, day: number) {
  if (year !== TODAY.year) return year < TODAY.year;
  if (month !== TODAY.month) return month < TODAY.month;
  return day < TODAY.day;
}

function isAfterLast(year: number, month: number, day: number) {
  if (year !== LAST.year) return year > LAST.year;
  if (month !== LAST.month) return month > LAST.month;
  return day > LAST.day;
}

function holidayName(month: number, day: number) {
  if (month === 12 && day === 24) return 'Christmas Eve';
  if (month === 12 && day === 25) return 'Christmas Day';
  if (month === 12 && day === 31) return "New Year's Eve";
  if (month === 1 && day === 1) return "New Year's Day";
  return null;
}

/** Minutes after midnight -> "8:00 AM". */
function clock(minutes: number) {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${m.toString().padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

function parseClock(time: string | undefined): number | null {
  const match = time?.match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!match) return null;
  const h = Number(match[1]) % 12;
  return (match[3] === 'PM' ? h + 12 : h) * 60 + Number(match[2]);
}

/** Short version for the Choose a gift row: "Thu, Dec 24 · 6:00 PM". */
export function scheduleChip(s: GiftSchedule) {
  const wd = DAY_NAMES[new Date(s.year, s.month - 1, s.day).getDay()];
  return `${wd}, ${MONTHS[s.month - 1].slice(0, 3)} ${s.day} · ${s.time}`;
}

export function ScheduleSendSheet({
  visible,
  initial,
  onClose,
  onSave,
}: {
  visible: boolean;
  initial: GiftSchedule | null;
  onClose: () => void;
  /** null = send now. */
  onSave: (schedule: GiftSchedule | null) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const sheetW = Math.min(width, FRAME);

  const [mounted, setMounted] = useState(visible);
  const [year, setYear] = useState(initial?.year ?? 2026);
  const [month, setMonth] = useState(initial?.month ?? 12);
  const [day, setDay] = useState<number | null>(initial?.day ?? 25);
  const [minutes, setMinutes] = useState(parseClock(initial?.time) ?? 8 * 60);

  const progress = useSharedValue(0);
  const dragY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Reopen on whatever was saved last.
      setYear(initial?.year ?? 2026);
      setMonth(initial?.month ?? 12);
      setDay(initial?.day ?? 25);
      setMinutes(parseClock(initial?.time) ?? 8 * 60);
      setMounted(true);
      dragY.value = 0;
      progress.value = withSpring(1, { damping: 26, stiffness: 210, mass: 0.9 });
    } else if (mounted) {
      progress.value = withTiming(0, { duration: 280, easing: Easing.in(Easing.cubic) }, (done) => {
        if (done) runOnJS(setMounted)(false);
      });
    }
    return () => cancelAnimation(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onClose]);

  const pan = usePanGesture({
    activeOffsetY: 10,
    failOffsetX: [-24, 24],
    onUpdate: (event) => {
      'worklet';
      dragY.value = Math.max(0, event.translationY);
    },
    onDeactivate: (event) => {
      'worklet';
      if (!event.canceled && (event.translationY > 120 || event.velocityY > 900)) {
        runOnJS(onClose)();
        return;
      }
      dragY.value = withSpring(0, { damping: 24, stiffness: 260 });
    },
  });

  const backdrop = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value) * (1 - Math.min(dragY.value / 600, 0.6)),
  }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - progress.value) * (height * 0.8) + dragY.value }],
  }));

  if (!mounted) return null;

  const shift = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
    setDay(null);
  };
  const canGoBack = year > TODAY.year || (year === TODAY.year && month > TODAY.month);
  const canGoNext = year < LAST.year || (year === LAST.year && month < LAST.month);

  const blanks = new Date(year, month - 1, 1).getDay();
  const count = daysInMonth(year, month);
  const cells: (number | null)[] = [...Array.from({ length: blanks }, () => null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const step = (delta: number) => setMinutes((m) => (((m % 720) + delta + 720) % 720) + (m >= 720 ? 720 : 0));
  const setHalf = (pm: boolean) => setMinutes((m) => (m % 720) + (pm ? 720 : 0));
  const pm = minutes >= 720;

  const holiday = day != null ? holidayName(month, day) : null;
  const time = clock(minutes);
  const summary =
    day == null
      ? 'Pick a day'
      : `${holiday ?? `${DAY_NAMES[new Date(year, month - 1, day).getDay()]}, ${MONTHS[month - 1]} ${day}`} at ${time}`;

  const confirm = () => {
    if (day == null) return;
    const label = holiday
      ? `on ${holiday} at ${time}`
      : `on ${DAY_NAMES[new Date(year, month - 1, day).getDay()]}, ${MONTHS[month - 1]} ${day} at ${time}`;
    onSave({ year, month, day, time, label });
    onClose();
  };

  return (
    <View pointerEvents="box-none" style={styles.overlay} testID="schedule-sheet">
      <Animated.View style={[StyleSheet.absoluteFill, backdrop]}>
        <BlurView intensity={14} pointerEvents="none" style={StyleSheet.absoluteFill} tint="dark" />
        <Pressable accessibilityLabel="Close schedule" accessibilityRole="button" onPress={onClose} style={styles.scrim} />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} style={[styles.sheet, { width: sheetW }, sheet]}>
          <LinearGradient colors={['#2A0A12', '#1E070D', '#16050A', '#120409']} locations={[0, 0.3, 0.65, 1]} style={StyleSheet.absoluteFill} />
          <View style={styles.grabber} />

          <View style={styles.body}>
            <Text style={styles.title}>Schedule send</Text>
            <Text style={styles.summary} testID="schedule-summary">{summary}</Text>

            {/* Month */}
            <View style={styles.monthRow}>
              <Pressable
                accessibilityLabel="Previous month"
                accessibilityRole="button"
                disabled={!canGoBack}
                hitSlop={8}
                onPress={() => shift(-1)}
                style={[styles.chev, !canGoBack && styles.disabled]}
              >
                <Chevron dir="left" />
              </Pressable>
              <Text style={styles.monthLabel}>
                {MONTHS[month - 1]} {year}
              </Text>
              <Pressable
                accessibilityLabel="Next month"
                accessibilityRole="button"
                disabled={!canGoNext}
                hitSlop={8}
                onPress={() => shift(1)}
                style={[styles.chev, !canGoNext && styles.disabled]}
              >
                <Chevron dir="right" />
              </Pressable>
            </View>

            <View style={styles.week}>
              {WEEKDAYS.map((w, i) => (
                <Text key={`${w}-${i}`} style={styles.weekday}>
                  {w}
                </Text>
              ))}
            </View>
            <View style={styles.grid}>
              {cells.map((value, i) => {
                if (value == null) return <View key={i} style={styles.cell} />;
                // Past days and anything after Christmas Day look and act the same: greyed out, not tappable.
                const past = isPast(year, month, value) || isAfterLast(year, month, value);
                const selected = value === day;
                const isToday = year === TODAY.year && month === TODAY.month && value === TODAY.day;
                const special = holidayName(month, value) != null && month === 12 && (value === 24 || value === 25);
                return (
                  <Pressable
                    accessibilityLabel={`${MONTHS[month - 1]} ${value}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: past }}
                    disabled={past}
                    key={i}
                    onPress={() => setDay(value)}
                    style={styles.cell}
                    testID={`day-${value}`}
                  >
                    <View style={[styles.dayDisc, selected && styles.dayDiscOn]}>
                      {selected ? (
                        <LinearGradient
                          colors={['#D23A48', '#9A1626', '#6E0B18']}
                          end={{ x: 0.5, y: 1 }}
                          start={{ x: 0.5, y: 0 }}
                          style={[StyleSheet.absoluteFill, { borderRadius: 18 }]}
                        />
                      ) : null}
                      <Text style={[styles.dayText, past && styles.dayPast, isToday && !selected && styles.dayToday, selected && styles.dayTextOn]}>
                        {value}
                      </Text>
                    </View>
                    {special ? <Sprig on={selected} /> : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.hairline} />

            {/* Time */}
            <View style={styles.timeRow}>
              <Text style={styles.timeLabel}>Time</Text>
              <View style={styles.timeControls}>
                <View style={styles.stepper}>
                  <Pressable accessibilityLabel="Earlier" accessibilityRole="button" hitSlop={6} onPress={() => step(-15)} style={styles.stepBtn} testID="time-earlier">
                    <Text style={styles.stepGlyph}>−</Text>
                  </Pressable>
                  <Text style={styles.timeValue} testID="time-value">
                    {time.replace(/ (AM|PM)$/, '')}
                  </Text>
                  <Pressable accessibilityLabel="Later" accessibilityRole="button" hitSlop={6} onPress={() => step(15)} style={styles.stepBtn} testID="time-later">
                    <Text style={styles.stepGlyph}>+</Text>
                  </Pressable>
                </View>
                <View style={styles.segment}>
                  {(['AM', 'PM'] as const).map((p) => {
                    const on = (p === 'PM') === pm;
                    return (
                      <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} key={p} onPress={() => setHalf(p === 'PM')} style={[styles.segBtn, on && styles.segBtnOn]}>
                        <Text style={[styles.segText, on && styles.segTextOn]}>{p}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <GlossyButton disabled={day == null} height={52} label="Confirm time" onPress={confirm} testID="confirm-schedule" tone="festive" />
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => {
                onSave(null);
                onClose();
              }}
              style={styles.nowBtn}
              testID="send-now"
            >
              <Text style={styles.nowText}>Send now instead</Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <Svg height={14} viewBox="0 0 14 14" width={14}>
      <Path
        d={dir === 'left' ? 'M8.5 2.5 L4 7 L8.5 11.5' : 'M5.5 2.5 L10 7 L5.5 11.5'}
        fill="none"
        stroke={BLUSH}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.7}
      />
    </Svg>
  );
}

/** Tiny foil snowflake under Christmas Eve and Christmas Day. */
function Sprig({ on }: { on: boolean }) {
  const c = on ? '#FFE3DE' : '#E3C07A';
  return (
    <View style={styles.sprig}>
      <Svg height={7} viewBox="0 0 10 10" width={7}>
        {[0, 60, 120].map((a) => (
          <Line key={a} stroke={c} strokeLinecap="round" strokeWidth={1.4} transform={`rotate(${a} 5 5)`} x1={5} x2={5} y1={0.8} y2={9.2} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'flex-end', zIndex: 50 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(4, 2, 6, 0.6)' },
  sheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#4A1620',
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: -6 },
  },
  grabber: { alignSelf: 'center', marginTop: 8, width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,230,226,0.25)' },
  body: { paddingHorizontal: 24, paddingTop: 18 },
  title: { ...serif(26), color: BLUSH, textAlign: 'center' },
  summary: { ...sans('regular', 14.5), color: MUTED, textAlign: 'center', marginTop: 4 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 },
  chev: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(90,20,32,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.25)',
  },
  disabled: { opacity: 0.35 },
  monthLabel: { ...serif(19), color: BLUSH },
  week: { flexDirection: 'row', marginBottom: 4 },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', ...sans('regular', 12), color: '#9E7178' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  dayDisc: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  dayDiscOn: {
    borderWidth: 1,
    borderColor: 'rgba(255,200,192,0.55)',
    shadowColor: '#E0303F',
    shadowOpacity: 0.55,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  dayText: { ...sans('regular', 15), color: BLUSH },
  dayPast: { color: 'rgba(255,244,242,0.22)' },
  dayToday: { color: '#FFB3AB', textDecorationLine: 'underline' },
  dayTextOn: { color: '#FFFFFF' },
  sprig: { position: 'absolute', bottom: 1 },
  hairline: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,194,188,0.22)', marginTop: 10 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 64 },
  timeLabel: { ...sans('regular', 16), color: '#F0CFCB' },
  timeControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,244,242,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.22)',
    paddingHorizontal: 4,
  },
  stepBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  stepGlyph: { ...sans('regular', 18), color: MUTED },
  timeValue: { ...serif(19), color: BLUSH, minWidth: 52, textAlign: 'center' },
  segment: {
    flexDirection: 'row',
    height: 38,
    borderRadius: 19,
    padding: 3,
    backgroundColor: 'rgba(255,244,242,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.22)',
  },
  segBtn: { width: 40, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  segBtnOn: { backgroundColor: '#8C1222', borderWidth: 1, borderColor: 'rgba(255,200,192,0.45)' },
  segText: { ...sans('regular', 13.5), color: MUTED },
  segTextOn: { color: '#FFFFFF' },
  footer: { paddingHorizontal: 24, paddingTop: 14 },
  nowBtn: { alignSelf: 'center', paddingVertical: 12 },
  nowText: { ...sans('regular', 14.5), color: MUTED },
});
