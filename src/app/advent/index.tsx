import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAdvent } from '@/advent/AdventContext';
import { CalendarBox, boxWidthToFit } from '@/components/advent/CalendarBox';
import { PULL, boxDepth, drawerRect, slabGeometry } from '@/components/advent/CalendarSlab';
import { CardStack } from '@/components/advent/CardStack';
import { DropRates, RarityPill } from '@/components/advent/Parts';
import { TrayReveal } from '@/components/advent/TrayReveal';
import { BackIcon, ChipButton, CircleButton, GlossyButton } from '@/components/brand/Controls';
import { advent, adventItems, drawers, itemForDay, remainingPrice } from '@/content/advent';
import { formatDollars } from '@/content/tiers';
import { sans, serif } from '@/theme/type';
import { screenGradient, velvet } from '@/theme/velvet';

const FRAME = 393;
const WEB_STATUS_BAND = 54;
/** As the camera moves in on the pulled drawer it tips forward a little, toward the top-down view. */
const CAM_TIP = 16;
/** The open drawer ends a little above center, to leave room for its details. */
const TRAY_LIFT = 70;

type Phase = 'idle' | 'opening' | 'tray' | 'cards' | 'cascade' | 'summary';

export default function AdventScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const frameWidth = Math.min(windowWidth, FRAME);
  const topBand = insets.top > 0 ? insets.top : WEB_STATUS_BAND;
  const { go, still } = useLocalSearchParams<{ go?: string; still?: string }>();
  const { today, opened, isOpened, isUnlocked, openDay, openAll } = useAdvent();

  const [stage, setStage] = useState({ w: frameWidth, h: 560 });
  const [measured, setMeasured] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [cascadeDays, setCascadeDays] = useState<number[]>([]);
  const [cardsDay, setCardsDay] = useState<number>(today);
  const [shakeDay, setShakeDay] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [ratesOpen, setRatesOpen] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const lid = useSharedValue(0);
  const cam = useSharedValue(0);
  const tray = useSharedValue(0);
  const rise = useSharedValue(0);
  const info = useSharedValue(0);
  const ui = useSharedValue(1);
  const cascade = useSharedValue(0);
  const shake = useSharedValue(0);
  const camX = useSharedValue(0);
  const camY = useSharedValue(0);
  const camS = useSharedValue(1);

  // Size the box so the drawer front, top and side all fit the stage.
  const slabWidth = boxWidthToFit(frameWidth - 44, stage.h - 30);
  const g = slabGeometry(slabWidth);
  const depth = boxDepth(slabWidth);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const showToast = useCallback(
    (text: string) => {
      setToast(text);
      later(1800, () => setToast(null));
    },
    [later],
  );

  const trayGeometry = useMemo(() => {
    if (activeDay == null) return null;
    const drawer = drawers.find((d) => d.day === activeDay);
    if (!drawer) return null;
    const r = drawerRect(drawer, g);
    const s = Math.min((frameWidth - 64) / r.w, 300 / r.h);
    return { r, s, w: r.w * s, h: r.h * s };
  }, [activeDay, g, frameWidth]);

  const openToday = useCallback(
    (day: number) => {
      if (phase !== 'idle') return;
      const drawer = drawers.find((d) => d.day === day);
      if (!drawer) return;
      const r = drawerRect(drawer, g);
      const s = Math.min((frameWidth - 64) / r.w, 300 / r.h);
      camX.set(r.x + r.w / 2 - PULL * depth.dx - g.width / 2);
      camY.set(r.y + r.h / 2 + PULL * depth.dy - g.height / 2);
      camS.set(s);

      setActiveDay(day);
      setPhase('opening');
      openDay(day);

      const ease = Easing.bezier(0.65, 0, 0.35, 1);
      ui.set(withTiming(0, { duration: 260 }));
      lid.set(withTiming(1, { duration: 760, easing: Easing.out(Easing.cubic) }));
      cam.set(withDelay(640, withTiming(1, { duration: 900, easing: ease })));
      tray.set(withDelay(1420, withTiming(1, { duration: 320 })));
      rise.set(withDelay(1640, withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.4)) })));
      info.set(withDelay(2300, withTiming(1, { duration: 420 })));
      later(1500, () => setPhase('tray'));
    },
    [phase, g, depth, frameWidth, camX, camY, camS, openDay, ui, lid, cam, tray, rise, info, later],
  );

  const backToCalendar = useCallback(
    (message?: string) => {
      setPhase('idle');
      info.set(withTiming(0, { duration: 160 }));
      tray.set(withTiming(0, { duration: 260 }));
      rise.set(withTiming(0, { duration: 260 }));
      cam.set(withTiming(0, { duration: 720, easing: Easing.bezier(0.65, 0, 0.35, 1) }));
      lid.set(withDelay(520, withTiming(0, { duration: 520, easing: Easing.inOut(Easing.cubic) })));
      ui.set(withDelay(600, withTiming(1, { duration: 300 })));
      later(1100, () => setActiveDay(null));
      if (message) showToast(message);
    },
    [info, tray, rise, cam, lid, ui, later, showToast],
  );

  const startOpenAll = useCallback(() => {
    if (phase !== 'idle') return;
    const rest = drawers
      .map((d) => d.day)
      .filter((day) => !isOpened(day))
      .sort((a, b) => a - b);
    if (rest.length === 0) {
      setPhase('summary');
      return;
    }
    setCascadeDays(rest);
    setPhase('cascade');
    ui.set(withTiming(0, { duration: 260 }));
    const duration = 500 + rest.length * 85;
    cascade.set(0);
    cascade.set(withDelay(250, withTiming(1, { duration, easing: Easing.inOut(Easing.quad) })));
    later(250 + duration + 150, () => {
      openAll();
      setCascadeDays([]);
      cascade.set(0);
    });
    later(250 + duration + 650, () => setPhase('summary'));
  }, [phase, isOpened, ui, cascade, later, openAll]);

  const onDrawer = useCallback(
    (day: number) => {
      if (phase !== 'idle') return;
      if (isOpened(day)) {
        setCardsDay(day);
        setPhase('cards');
        return;
      }
      if (isUnlocked(day)) {
        openToday(day);
        return;
      }
      setShakeDay(day);
      shake.set(withSequence(
        withTiming(-4, { duration: 50 }),
        withTiming(4, { duration: 70 }),
        withTiming(-3, { duration: 70 }),
        withTiming(0, { duration: 60 }),
      ));
      showToast(`Opens ${advent.month} ${day}. Or open all 24 now.`);
    },
    [phase, isOpened, isUnlocked, openToday, shake, showToast],
  );

  // Arriving from the popup: show the calendar for a beat, then run what was picked.
  const handledGo = useRef(false);
  useEffect(() => {
    if (handledGo.current || !go || !measured) return;
    handledGo.current = true;
    if (still) {
      later(60, () => {
        // Freeze one moment of the sequence, for screenshots and slides: ?go=today&still=slide|top|cards, ?go=all&still=cascade|summary
        const drawer = drawers.find((d) => d.day === today);
        if (drawer && go === 'today') {
          const r = drawerRect(drawer, g);
          const s = Math.min((frameWidth - 64) / r.w, 300 / r.h);
          camX.set(r.x + r.w / 2 - PULL * depth.dx - g.width / 2);
          camY.set(r.y + r.h / 2 + PULL * depth.dy - g.height / 2);
          camS.set(s);
          setActiveDay(today);
          ui.set(0);
          lid.set(1);
          if (still === 'slide') {
            cam.set(0.07);
            setPhase('opening');
          } else {
            openDay(today);
            cam.set(1);
            tray.set(1);
            rise.set(1);
            info.set(1);
            setCardsDay(today);
            setPhase(still === 'cards' ? 'cards' : 'tray');
          }
        }
        if (go === 'all') {
          ui.set(0);
          if (still === 'cascade') {
            setCascadeDays(drawers.map((d) => d.day).filter((day) => !isOpened(day)).sort((a, b) => a - b));
            cascade.set(0.6);
            setPhase('cascade');
          } else {
            openAll();
            setPhase('summary');
          }
        }
      });
      return;
    }
    later(750, () => {
      if (go === 'today') {
        if (isOpened(today)) {
          setCardsDay(today);
          setPhase('cards');
        } else {
          openToday(today);
        }
      }
      if (go === 'all') startOpenAll();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, measured]);

  const camStyle = useAnimatedStyle(() => {
    const c = cam.value;
    const s = 1 + (camS.value - 1) * c;
    return {
      opacity: 1 - tray.value,
      transform: [
        { perspective: 1100 },
        // At rest the whole box (front, top and side) is centered. Zooming in centers the drawer.
        { translateX: -camX.value * s * c - (depth.dx / 2) * (1 - c) },
        { translateY: -camY.value * s * c - TRAY_LIFT * c + (depth.dy / 2) * (1 - c) },
        { scale: s },
        { rotateX: `${CAM_TIP * c}deg` },
      ],
    };
  });
  const uiStyle = useAnimatedStyle(() => ({ opacity: ui.value }));
  const infoStyle = useAnimatedStyle(() => ({
    opacity: info.value,
    transform: [{ translateY: (1 - info.value) * 16 }],
  }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: tray.value * 0.85 }));

  const openedItems = adventItems.filter((item) => opened.has(item.day));
  const openedValue = openedItems.reduce((sum, item) => sum + item.value, 0);
  const totalValue = adventItems.reduce((sum, item) => sum + item.value, 0);
  const activeItem = activeDay != null ? itemForDay(activeDay) : null;
  const todayDone = isOpened(today);
  const allDone = opened.size >= 24;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/' as Href);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.frame, { width: frameWidth }]}>
        <LinearGradient colors={[...screenGradient.colors]} locations={[...screenGradient.locations]} style={StyleSheet.absoluteFill} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dimStyle]} />
        <View style={{ height: topBand }} />

        <Animated.View style={[styles.header, uiStyle]}>
          <CircleButton label="Back" onPress={goBack} size={34} testID="advent-back">
            <BackIcon />
          </CircleButton>
          <Text style={styles.headerTitle}>{advent.name}</Text>
          <View style={styles.datePill}>
            <Text style={styles.dateText}>
              {advent.month} {today}
            </Text>
          </View>
        </Animated.View>

        <View
          onLayout={(event) => {
            setStage({ w: event.nativeEvent.layout.width, h: event.nativeEvent.layout.height });
            setMeasured(true);
          }}
          style={styles.stage}
        >
          <View pointerEvents="box-none" style={styles.centerLayer}>
            <Animated.View style={[{ width: g.width, height: g.height }, camStyle]}>
              <CalendarBox
                activeDay={activeDay}
                cascade={cascade}
                cascadeDays={cascadeDays}
                isOpened={isOpened}
                isUnlocked={(day) => isUnlocked(day) || cascadeDays.includes(day)}
                lid={lid}
                onPressDrawer={onDrawer}
                shake={shake}
                shakeDay={shakeDay}
                today={today}
                width={g.width}
              />
            </Animated.View>
          </View>
          {activeItem && trayGeometry ? (
            <View pointerEvents="none" style={[styles.centerLayer, { paddingBottom: TRAY_LIFT * 2 }]}>
              <TrayReveal height={trayGeometry.h} item={activeItem} rise={rise} tray={tray} width={trayGeometry.w} />
            </View>
          ) : null}
        </View>

        <Animated.View pointerEvents={phase === 'idle' ? 'auto' : 'none'} style={[styles.controls, uiStyle, { paddingBottom: Math.max(insets.bottom, 22) }]}>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>
              {opened.size} of 24 open · {formatDollars(openedValue)} so far
            </Text>
            <ChipButton label="Exclusive drop rates" onPress={() => setRatesOpen(true)} style={styles.ratesChip} testID="rates-chip" />
          </View>
          {allDone ? (
            <GlossyButton height={52} label="See all 24 pieces" onPress={() => setPhase('summary')} testID="see-all" />
          ) : (
            <>
              <View style={styles.buttonRow}>
                <GlossyButton
                  detail={todayDone ? undefined : formatDollars(advent.pricePerDay)}
                  height={56}
                  label={todayDone ? 'See today’s' : 'Open Today’s'}
                  onPress={() => {
                    if (todayDone) {
                      setCardsDay(today);
                      setPhase('cards');
                    } else openToday(today);
                  }}
                  style={styles.half}
                  testID="open-today"
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={startOpenAll}
                  style={({ pressed }) => [styles.secondary, styles.half, pressed && styles.pressed]}
                  testID="open-all"
                >
                  <Text numberOfLines={1} style={styles.secondaryText}>Open all 24</Text>
                  <Text style={styles.secondaryPrice}>{formatDollars(remainingPrice(opened.size))}</Text>
                </Pressable>
              </View>
            </>
          )}
        </Animated.View>

        {phase === 'tray' && activeItem ? (
          <Animated.View style={[styles.infoPanel, infoStyle, { paddingBottom: Math.max(insets.bottom, 22) }]}>
            <View style={styles.infoTags}>
              <RarityPill rarity={activeItem.rarity} />
              <Text style={styles.infoDay}>
                Day {activeItem.day} · {advent.month} {activeItem.day}
              </Text>
            </View>
            <Text style={styles.infoName}>{activeItem.name}</Text>
            <Text style={styles.infoMeta}>
              {activeItem.designer} · {formatDollars(activeItem.value)}
            </Text>
            <GlossyButton
              height={52}
              label="See your card"
              onPress={() => {
                setCardsDay(activeItem.day);
                setPhase('cards');
              }}
              style={styles.infoCta}
              testID="see-card"
            />
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => backToCalendar()} style={styles.textButton}>
              <Text style={styles.textButtonLabel}>Back to calendar</Text>
            </Pressable>
          </Animated.View>
        ) : null}

        {phase === 'cards' ? (
          <CardsOverlay
            initialDay={cardsDay}
            items={openedItems}
            onDone={(message) => backToCalendar(message)}
            subtitle={`${opened.size} of 24 open · ${formatDollars(openedValue)} so far`}
            title={`Your ${advent.name}`}
            topBand={topBand}
            bottomBand={Math.max(insets.bottom, 22)}
          />
        ) : null}

        {phase === 'summary' ? (
          <CardsOverlay
            initialDay={1}
            items={adventItems}
            onDone={(message) => {
              setPhase('idle');
              ui.set(withTiming(1, { duration: 300 }));
              if (message) showToast(message);
            }}
            subtitle={`All 24 open · ${formatDollars(totalValue)} in pieces`}
            summary
            title="Every drawer, open"
            topBand={topBand}
            bottomBand={Math.max(insets.bottom, 22)}
          />
        ) : null}

        {ratesOpen ? (
          <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={styles.sheetLayer}>
            <Pressable accessibilityLabel="Close drop rates" onPress={() => setRatesOpen(false)} style={styles.sheetBackdrop} />
            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 22) }]}>
              <View style={styles.grabber} />
              <DropRates />
              <Text style={styles.sheetNote}>
                Each drawer is drawn on its own. Advent drawers pull from the holiday vault, so rarer pieces come up more often
                than in a regular box.
              </Text>
              <GlossyButton height={50} label="Got it" onPress={() => setRatesOpen(false)} />
            </View>
          </Animated.View>
        ) : null}

        {toast ? (
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(220)} pointerEvents="none" style={[styles.toast, { top: topBand + 52 }]}>
            <Text style={styles.toastText}>{toast}</Text>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

function CardsOverlay({
  title,
  subtitle,
  items,
  initialDay,
  summary,
  onDone,
  topBand,
  bottomBand,
}: {
  title: string;
  subtitle: string;
  items: ReturnType<typeof itemForDay>[];
  initialDay: number;
  summary?: boolean;
  onDone: (message?: string) => void;
  topBand: number;
  bottomBand: number;
}) {
  const start = Math.max(0, items.findIndex((item) => item.day === initialDay));
  const [index, setIndex] = useState(start);
  const current = items[index] ?? items[0];
  const sellBack = Math.round((current?.value ?? 0) * 0.85);

  return (
    <Animated.View entering={FadeIn.duration(260)} exiting={FadeOut.duration(200)} style={styles.cardsLayer} testID={summary ? 'summary' : 'cards'}>
      <LinearGradient colors={['#080C16', '#0E1628', '#1A2943', '#0B1122', '#080C16']} locations={[0, 0.25, 0.5, 0.75, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ height: topBand }} />
      <View style={styles.cardsHead}>
        <Text style={styles.cardsTitle}>{title}</Text>
        <Text style={styles.cardsSub}>{subtitle}</Text>
      </View>
      <View style={styles.cardsBody}>
        <CardStack initialIndex={start} items={items} onIndex={setIndex} />
        <Text style={styles.swipeHint}>
          {index + 1} of {items.length}
          {items.length > 1 ? ' · swipe for more' : ''}
        </Text>
      </View>
      <View style={[styles.cardsFoot, { paddingBottom: bottomBand }]}>
        <GlossyButton
          height={52}
          label={summary ? 'Add all 24 to your collection' : 'Keep in your collection'}
          onPress={() => onDone(summary ? 'All 24 added to your collection' : `${current.name} added to your collection`)}
          testID="keep"
        />
        {summary ? (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onDone()} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Back to calendar</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onDone(`Sold back for ${formatDollars(sellBack)}`)} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Sell back for {formatDollars(sellBack)}</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: velvet.ink,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    maxWidth: FRAME,
    backgroundColor: velvet.ink,
    overflow: 'hidden',
  },
  header: {
    height: 44,
    marginTop: 6,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 3,
  },
  headerTitle: {
    ...serif(24, 'regular'),
    color: velvet.text,
  },
  datePill: {
    height: 32,
    minWidth: 34,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: velvet.chip,
    borderWidth: 1,
    borderColor: velvet.chipBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    ...sans('regular', 14),
    color: velvet.text,
  },
  stage: {
    flex: 1,
    zIndex: 2,
  },
  dim: {
    backgroundColor: velvet.ink,
    zIndex: 1,
  },
  centerLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    paddingHorizontal: 18,
    gap: 10,
    zIndex: 3,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  progressText: {
    ...sans('regular', 13.5),
    color: velvet.label,
  },
  ratesChip: {
    alignSelf: 'auto',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
    alignSelf: 'auto',
  },
  secondary: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: velvet.chipBorderStrong,
    backgroundColor: velvet.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    ...sans('medium', 16),
    lineHeight: 19,
    color: velvet.text,
  },
  secondaryPrice: {
    ...sans('regular', 13),
    lineHeight: 16,
    color: velvet.accent,
  },
  pressed: {
    opacity: 0.72,
  },
  infoPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    zIndex: 5,
  },
  infoTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoDay: {
    ...sans('regular', 13.5),
    color: velvet.label,
  },
  infoName: {
    ...serif(32, 'regular'),
    color: velvet.text,
    marginTop: 10,
    lineHeight: 38,
  },
  infoMeta: {
    ...sans('regular', 15),
    color: velvet.label,
    marginTop: 2,
  },
  infoCta: {
    marginTop: 18,
  },
  textButton: {
    alignSelf: 'center',
    paddingVertical: 12,
  },
  textButtonLabel: {
    ...sans('regular', 15),
    color: velvet.accent,
  },
  cardsLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
  },
  cardsHead: {
    alignItems: 'center',
    paddingTop: 12,
    gap: 4,
  },
  cardsTitle: {
    ...serif(30, 'regular'),
    color: velvet.text,
  },
  cardsSub: {
    ...sans('regular', 14),
    color: velvet.label,
  },
  cardsBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeHint: {
    ...sans('regular', 12.5),
    color: velvet.muted,
    marginTop: 10,
  },
  cardsFoot: {
    paddingHorizontal: 18,
  },
  sheetLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: velvet.scrim,
  },
  sheet: {
    backgroundColor: '#0E1628',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: velvet.surfaceBorder,
    paddingHorizontal: 18,
    paddingTop: 22,
    gap: 14,
  },
  grabber: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  sheetNote: {
    ...sans('regular', 13.5),
    color: velvet.label,
    lineHeight: 19,
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 30,
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 18,
    backgroundColor: velvet.chip,
    borderWidth: 1,
    borderColor: velvet.chipBorderStrong,
    justifyContent: 'center',
  },
  toastText: {
    ...sans('regular', 14),
    color: velvet.text,
  },
});
