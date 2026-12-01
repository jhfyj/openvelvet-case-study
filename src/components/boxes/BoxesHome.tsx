import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  interpolateColor,
  runOnJS,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { ChipButton, CircleButton, GlossyButton, Hairline } from '@/components/brand/Controls';
import { BoxReflection } from '@/components/brand/BoxReflection';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { FloorGarland } from '@/components/holiday/FloorGarland';

/** Pine branch around the Holiday Box. Off for now (Jen, Nov 25); flip to true to bring it back. */
const SHOW_PINE = false;
import { Snowflakes } from '@/components/holiday/Snowflakes';
import { Tablecloth } from '@/components/holiday/Tablecloth';
import { registerUnder } from '@/components/holiday/pushUnder';
import { Popup } from '@/components/popup';
import { campaigns, type CampaignId } from '@/content';
import { holidayBox } from '@/content/holiday-box';
import { formatDollars, landingTierIndex, tiers, type BoxTier } from '@/content/tiers';
import { sans, serif } from '@/theme/type';
import { screenGradient, velvet } from '@/theme/velvet';
import { RULE as HOLIDAY_RULE } from '@/components/holiday/SendGiftFlow';

import {
  BoxesIcon,
  BugIcon,
  CollectionIcon,
  CommunityIcon,
  GlossyPlus,
  PersonIcon,
  ShowroomIcon,
} from './icons';

const BG = velvet.ink;
/** The Holiday Box slide's room: the same layout as the blue screen, warmed to red velvet. */
const FESTIVE_SCREEN = ['#0E0408', '#14050A', '#22070E', '#3A0C15', '#5E1520', '#2A0A12', '#0D0407', '#0B0306'] as const;
const HOLIDAY_INDEX = Math.max(0, tiers.findIndex((tier) => tier.id === holidayBox.id));
/** The blue box beside the Holiday Box. While swiping between the two, the copy cross-fades from this one. */
const HOLIDAY_NEIGHBOR = tiers[HOLIDAY_INDEX + 1] ?? tiers[HOLIDAY_INDEX - 1] ?? tiers[0];
const HOLIDAY_TIER = tiers[HOLIDAY_INDEX];
/** "LIMITED TIME · UNTIL 12/25" line above the Holiday Box title: line height + gap to the title (Jen, Nov 26). */
const EYEBROW_LINE = 15;
const EYEBROW_GAP = 10;
/** How far the page dots drop on the Holiday Box so they clear the ring again (Jen, Nov 29). */
const DOTS_HOLIDAY_DROP = 9;

/** Fade-through: the old version fades out over the first half of the swipe, the new one fades in over the second,
 *  so words and buttons never pile up on each other. The room, ring and dots blend the whole way. */
function textOut(f: number) {
  'worklet';
  return Math.max(0, Math.min(1, 1 - f / 0.5));
}
function textIn(f: number) {
  'worklet';
  return Math.max(0, Math.min(1, (f - 0.5) / 0.5));
}
const FRAME = 393;
/** Reference frame includes a status bar. On web, reserve that band so 393×852 matches. */
const WEB_STATUS_BAND = 54;

/** Box art width at 393 wide. The cutout is 727x594 (full base) with a thin transparent margin. */
const BOX_W = 250;
/** The art sits this far above the hero's center in the screenshot. */
const BOX_LIFT = 9.5;
const BOX_ASPECT = 594 / 727;
/** Light rim under the box, measured from the screenshot (center sits 45pt above the art's bottom). */
const RING = { rx: 146, ry: 59, aboveBoxBottom: 41 };
/** Orb and sparkles. x is from the left edge, dy from the top of the box art. */
const ORB = { x: 210, dy: -24 };
const SPARKLES: { x: number; dy: number; r: number; opacity?: number }[] = [
  { x: 21, dy: -64, r: 1.6 },
  { x: 104, dy: -18, r: 1.1, opacity: 0.5 },
  { x: 336, dy: -31, r: 1.5 },
  { x: 337, dy: -12, r: 1.2, opacity: 0.7 },
  { x: 338, dy: 19, r: 1.3, opacity: 0.8 },
  { x: 21, dy: 180, r: 1.3, opacity: 0.55 },
];

/** On web, ?popup=0 opens the home screen without the campaign, for side-by-side checks. */
const startsWithPopup = !(
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  /[?&]popup=0/.test(window.location?.search ?? '')
);

const tabs = [
  { id: 'boxes', label: 'Boxes', Icon: BoxesIcon },
  { id: 'showroom', label: 'Showroom', Icon: ShowroomIcon },
  { id: 'collection', label: 'Collection', Icon: CollectionIcon },
  { id: 'community', label: 'Community', Icon: CommunityIcon },
] as const;

type TabId = (typeof tabs)[number]['id'];

export function BoxesHome() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const frameWidth = Math.min(windowWidth, FRAME);
  const topBand = insets.top > 0 ? insets.top : WEB_STATUS_BAND;
  const bottomBand = Math.max(insets.bottom, 21);

  const [tab, setTab] = useState<TabId>('boxes');
  const [tierIndex, setTierIndex] = useState(landingTierIndex);
  // The holiday popover waits a beat (POPUP_DELAY_MS) after the home screen lands, then opens.
  const [openId, setOpenId] = useState<CampaignId | null>(null);
  const [mountedId, setMountedId] = useState<CampaignId | null>(null);
  useEffect(() => {
    if (!startsWithPopup) return;
    const timer = setTimeout(() => {
      setMountedId((current) => current ?? 'christmas-gifting');
      setOpenId((current) => current ?? 'christmas-gifting');
    }, 2000); // POPUP_DELAY_MS: 2 seconds after landing
    return () => clearTimeout(timer);
  }, []);
  const [claimed, setClaimed] = useState(false);
  /** 0 on any blue box, 1 on the Holiday Box, in between while swiping. Drives the red room. */
  const festive = useSharedValue(landingTierIndex === HOLIDAY_INDEX ? 1 : 0);
  const festiveStyle = useAnimatedStyle(() => ({ opacity: festive.value }));
  /** Carousel position in boxes (1.5 = halfway between box 1 and 2). Drives the dots. */
  const position = useSharedValue(landingTierIndex);

  /** Bumps each time something asks the carousel to glide to a box. */
  const [focus, setFocus] = useState<{ index: number; n: number } | null>(null);
  const session = useRef(1);
  const [ticket, setTicket] = useState(1);

  const tier = tiers[tierIndex] ?? tiers[0];
  const mounted = mountedId ? campaigns[mountedId] : null;

  const openDemo = (id: CampaignId) => {
    const next = session.current + 1;
    session.current = next;
    setTicket(next);
    setMountedId(id);
    setOpenId(id);
  };

  const openFromBug = () => openDemo('vault-arrival');

  const requestClose = () => setOpenId(null);

  const handleExited = useCallback((fromTicket: number) => {
    if (session.current !== fromTicket) return;
    setMountedId(null);
  }, []);

  return (
    <View style={styles.screen}>
      <View ref={registerUnder} style={[styles.frame, { width: frameWidth }]}>
        <LinearGradient
          colors={[...screenGradient.colors]}
          locations={[...screenGradient.locations]}
          style={StyleSheet.absoluteFill}
        />
        {tab === 'boxes' ? (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, festiveStyle]}>
            <LinearGradient
              colors={[...FESTIVE_SCREEN]}
              locations={[...screenGradient.locations]}
              style={StyleSheet.absoluteFill}
            />
            <Snowflakes count={40} />
          </Animated.View>
        ) : null}
        <View style={{ height: topBand }} />
        <Header />
        {tab === 'boxes' ? (
          <BoxesBody
            frameWidth={frameWidth}
            tier={tier}
            tierIndex={tierIndex}
            onTierIndex={setTierIndex}
            focus={focus}
            claimed={claimed}
            festive={festive}
            position={position}
            onBug={openFromBug}
            onInside={() => openDemo('vault-arrival')}
          />
        ) : (
          <PlaceholderTab label={tabs.find((item) => item.id === tab)?.label ?? ''} />
        )}
        {tab === 'boxes' ? (
          // Snow in front of everything, so the near flakes drift over the box and the copy.
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.snowFront, festiveStyle]}>
            <Snowflakes count={16} seed={400} />
          </Animated.View>
        ) : null}
        <TabBar selected={tab} onSelect={setTab} />
        <View style={{ height: bottomBand }} />
      </View>

      {mounted ? (
        <Popup
          config={mounted}
          exitTicket={ticket}
          key={ticket}
          onClose={requestClose}
          onCta={(action) => {
            if (action === 'claim-free-box') {
              // Close the popover, then glide the carousel over to the Holiday Box.
              requestClose();
              setClaimed(true);
              setTab('boxes');
              const index = tiers.findIndex((item) => item.id === holidayBox.id);
              setTimeout(() => setFocus((prev) => ({ index, n: (prev?.n ?? 0) + 1 })), 340);
            }
            if (action === 'open-box') {
              requestClose();
            }
          }}
          onExited={handleExited}
          visible={openId != null}
        />
      ) : null}
    </View>
  );
}

function Header() {
  return (
    <View style={styles.header}>
      <Text style={styles.wordmark}>OpenVelvet</Text>
      <View style={styles.headerActions}>
        <View style={styles.balance}>
          <Text style={styles.balanceText}>$0.50</Text>
          <Pressable
            accessibilityLabel="Add funds"
            accessibilityRole="button"
            hitSlop={6}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <GlossyPlus />
          </Pressable>
        </View>
        <CircleButton label="Profile" size={34}>
          <PersonIcon size={19} color="#FFFFFF" />
        </CircleButton>
      </View>
    </View>
  );
}

function BoxesBody({
  frameWidth,
  tier,
  tierIndex,
  onTierIndex,
  focus,
  claimed,
  festive,
  position,
  onBug,
  onInside,
}: {
  frameWidth: number;
  tier: BoxTier;
  tierIndex: number;
  onTierIndex: (index: number) => void;
  focus: { index: number; n: number } | null;
  claimed: boolean;
  festive: SharedValue<number>;
  position: SharedValue<number>;
  onBug: () => void;
  onInside: () => void;
}) {
  // Everything under the box is drawn twice, blue and holiday, and cross-faded by `festive`
  // as you swipe, so colors and words glide from blue to red instead of jumping.
  const holidayActive = tier.id === holidayBox.id;
  const blueTier = holidayActive ? HOLIDAY_NEIGHBOR : tier;
  // The eyebrow opens up as you swipe in, so the box rises smoothly instead of popping 25px.
  const eyebrowStyle = useAnimatedStyle(() => ({
    height: festive.value * (EYEBROW_LINE + EYEBROW_GAP),
    opacity: textIn(festive.value),
  }));
  return (
    <View style={styles.body}>
      <Hero festive={festive} position={position} frameWidth={frameWidth} focus={focus} tierIndex={tierIndex} onTierIndex={onTierIndex} />
      <View style={styles.copy}>
        <Dots count={tiers.length} position={position} festive={festive} />
        <Animated.View style={[styles.eyebrowWrap, eyebrowStyle]}>
          <Text style={styles.tagEyebrow} testID="holiday-limited-tag">LIMITED TIME  ·  UNTIL 12/25</Text>
        </Animated.View>
        <Crossfade
          festive={festive}
          holidayActive={holidayActive}
          blue={<Text style={styles.title}>{blueTier.name}</Text>}
          red={<Text style={styles.title}>{HOLIDAY_TIER.name}</Text>}
        />
        {blueTier.placeholder ? <Text style={styles.placeholderTag}>Placeholder tier</Text> : null}
        <Crossfade
          festive={festive}
          holidayActive={holidayActive}
          style={styles.inside}
          centered
          blue={<ChipButton label="What’s inside?" onPress={onInside} testID="whats-inside" />}
          // Holiday Box: sell the boosted odds instead of the generic "What's inside?". It's a label
          // only, tapping it opens nothing (Jen, Dec 1).
          red={<ChipButton label="Higher drop rates" icon="up" testID="whats-inside-holiday" tone="festive" />}
        />
        <Stats blue={blueTier} red={HOLIDAY_TIER} festive={festive} />
        <Crossfade
          festive={festive}
          holidayActive={holidayActive}
          style={styles.buyWrap}
          blue={<BuyRow onBug={onBug} price={blueTier.price} />}
          red={
            <BuyRow
              holiday
              label={claimed ? 'Open' : undefined}
              // Open is display only in the case study: tapping it does nothing.
              onBuy={undefined}
              onBug={onBug}
              onGift={() => router.push('/holiday/gift' as Href)}
              price={HOLIDAY_TIER.price}
            />
          }
        />
      </View>
    </View>
  );
}

/** Blue and holiday versions of one piece of UI stacked in the same spot, faded by `festive`.
 *  Only the side you've landed on takes taps. */
function Crossfade({
  festive,
  holidayActive,
  blue,
  red,
  style,
  centered,
}: {
  festive: SharedValue<number>;
  holidayActive: boolean;
  blue: ReactNode;
  red: ReactNode;
  style?: object;
  centered?: boolean;
}) {
  const blueStyle = useAnimatedStyle(() => ({ opacity: textOut(festive.value) }));
  const redStyle = useAnimatedStyle(() => ({ opacity: textIn(festive.value) }));
  return (
    <View style={style}>
      <Animated.View pointerEvents={holidayActive ? 'none' : 'box-none'} style={blueStyle}>
        {blue}
      </Animated.View>
      <Animated.View
        pointerEvents={holidayActive ? 'box-none' : 'none'}
        style={[StyleSheet.absoluteFill, centered ? styles.swapCentered : null, redStyle]}
      >
        {red}
      </Animated.View>
    </View>
  );
}

function Hero({
  festive,
  position,
  frameWidth,
  focus,
  tierIndex,
  onTierIndex,
}: {
  festive: SharedValue<number>;
  position: SharedValue<number>;
  frameWidth: number;
  focus: { index: number; n: number } | null;
  tierIndex: number;
  onTierIndex: (index: number) => void;
}) {
  const scale = frameWidth / FRAME;
  const boxWidth = BOX_W * scale;
  const boxHeight = boxWidth * BOX_ASPECT;
  const stride = boxWidth + 34 * scale;
  const sideInset = (frameWidth - boxWidth) / 2;
  const scrollX = useSharedValue(landingTierIndex * stride);
  const lastIndex = useSharedValue(landingTierIndex);
  const listRef = useAnimatedRef<Animated.ScrollView>();
  const drag = useRef({ x: 0, scroll: 0, active: false });
  const [heroHeight, setHeroHeight] = useState(0);

  const didLand = useRef(false);
  const landOnEssential = () => {
    if (didLand.current) return;
    didLand.current = true;
    const x = landingTierIndex * stride;
    scrollTo(listRef, x, 0, false);
    requestAnimationFrame(() => scrollTo(listRef, x, 0, false));
  };

  // Glide to a box when asked (Claim in the holiday popover lands on the Holiday Box).
  useEffect(() => {
    if (!focus) return;
    scrollTo(listRef, focus.index * stride, 0, true);
  }, [focus, listRef, stride]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
      position.value = event.contentOffset.x / stride;
      festive.value = Math.max(0, 1 - Math.abs(event.contentOffset.x / stride - HOLIDAY_INDEX));
      const next = Math.max(0, Math.min(tiers.length - 1, Math.round(event.contentOffset.x / stride)));
      if (next !== lastIndex.value) {
        lastIndex.value = next;
        runOnJS(onTierIndex)(next);
      }
    },
  });

  const blueLight = useAnimatedStyle(() => ({ opacity: 1 - festive.value }));
  const redLight = useAnimatedStyle(() => ({ opacity: festive.value }));
  // The art is centered in the hero. The light is drawn in a box-centered layer
  // with room above and below, so it lines up with the art at any hero height.
  const pad = 150 * scale;
  const lightHeight = boxHeight + pad * 2;
  const boxTop = pad;
  const boxBottom = pad + boxHeight;

  return (
    <View style={styles.hero} onLayout={(event) => setHeroHeight(event.nativeEvent.layout.height)}>
      <View pointerEvents="none" style={[styles.lightLayer, { paddingBottom: BOX_LIFT * 2 * scale }]}>
        <View style={{ width: frameWidth, height: lightHeight }}>
          <Animated.View
            style={[
              styles.clothLayer,
              {
                left: (frameWidth - frameWidth * 1.6) / 2,
                top: boxBottom - RING.aboveBoxBottom * scale - frameWidth * 1.6 * 0.45,
              },
              redLight,
            ]}
          >
            <Tablecloth width={frameWidth * 1.6} tilt={64} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, blueLight]}>
            <VelvetHalo
              width={frameWidth}
              height={lightHeight}
              cx={frameWidth / 2}
              cy={boxBottom - RING.aboveBoxBottom * scale}
              rx={RING.rx * scale}
              ry={RING.ry * scale}
              orb={{ x: ORB.x * scale, y: boxTop + ORB.dy * scale }}
              sparkles={SPARKLES.map((s) => ({ x: s.x * scale, y: boxTop + s.dy * scale, r: s.r, opacity: s.opacity }))}
            />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, redLight]}>
            <VelvetHalo
              tone="festive"
              width={frameWidth}
              height={lightHeight}
              cx={frameWidth / 2}
              cy={boxBottom - RING.aboveBoxBottom * scale}
              rx={RING.rx * scale}
              ry={RING.ry * scale}
            />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, redLight]}>
            <FloorGarland
              cx={frameWidth / 2}
              cy={boxBottom - RING.aboveBoxBottom * scale}
              layer="back"
              rx={RING.rx * scale}
              ry={RING.ry * scale}
              scale={scale}
            />
          </Animated.View>
        </View>
      </View>
      <Animated.ScrollView
        ref={listRef}
        horizontal
        decelerationRate="fast"
        disableIntervalMomentum
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentOffset={{ x: landingTierIndex * stride, y: 0 }}
        onLayout={landOnEssential}
        showsHorizontalScrollIndicator={false}
        snapToAlignment="start"
        snapToInterval={stride}
        style={styles.carousel}
        {...(Platform.OS === 'web'
          ? {
              onPointerDown: (event: { nativeEvent: { pageX: number } }) => {
                drag.current = { x: event.nativeEvent.pageX, scroll: scrollX.value, active: true };
              },
              onPointerMove: (event: { nativeEvent: { pageX: number } }) => {
                if (!drag.current.active) return;
                const next = Math.max(0, drag.current.scroll - (event.nativeEvent.pageX - drag.current.x));
                drag.current.scroll = next;
                drag.current.x = event.nativeEvent.pageX;
                scrollTo(listRef, next, 0, false);
              },
              onPointerUp: () => {
                if (!drag.current.active) return;
                drag.current.active = false;
                const index = Math.max(0, Math.min(tiers.length - 1, Math.round(drag.current.scroll / stride)));
                scrollTo(listRef, index * stride, 0, true);
              },
            }
          : {})}
        contentContainerStyle={{ paddingHorizontal: sideInset, alignItems: 'center' }}
        testID="box-carousel"
      >
        {tiers.map((item, index) => (
          <TierSlide
            key={item.id}
            boxHeight={boxHeight}
            boxWidth={boxWidth}
            slideHeight={heroHeight || boxHeight}
            lift={BOX_LIFT * scale}
            index={index}
            scrollX={scrollX}
            stride={stride}
            tier={item}
          />
        ))}
      </Animated.ScrollView>
      {SHOW_PINE ? (
        <View pointerEvents="none" style={[styles.lightLayer, styles.garlandFront, { paddingBottom: BOX_LIFT * 2 * scale }]}>
          <Animated.View style={[{ width: frameWidth, height: lightHeight }, redLight]}>
            <FloorGarland
              cx={frameWidth / 2}
              cy={boxBottom - RING.aboveBoxBottom * scale}
              layer="front"
              rx={RING.rx * scale}
              ry={RING.ry * scale}
              scale={scale}
            />
          </Animated.View>
        </View>
      ) : null}
    </View>
  );
}

function TierSlide({
  tier,
  index,
  scrollX,
  stride,
  boxWidth,
  boxHeight,
  slideHeight,
  lift,
}: {
  tier: BoxTier;
  index: number;
  scrollX: SharedValue<number>;
  stride: number;
  boxWidth: number;
  boxHeight: number;
  slideHeight: number;
  lift: number;
}) {
  const style = useAnimatedStyle(() => {
    const distance = Math.min(1, Math.abs(scrollX.value / stride - index));
    return {
      opacity: 1 - distance * 0.3,
      transform: [{ scale: 1 - distance * 0.06 }],
    };
  });

  return (
    <View style={[styles.slide, { width: stride, height: slideHeight, paddingBottom: lift * 2 }]}>
      <Animated.View style={style}>
        {/* The shadows are measured against this box-sized frame. Without it they were measured
            against the full slide width, which is wider than the art, so the pool sat off-center
            and stuck out past the bottom-right corner. */}
        <View style={{ width: boxWidth, height: boxHeight }}>
        {/* Every box sits on its light: a soft dark pool right under its base, plus a tighter
            contact line where the velvet touches, so it doesn't look pasted on. The Holiday Box
            sits on the cloth, so its pool is warmer and deeper. */}
        {/* A faint mirror of the box on the polished platform (Jen, Nov 28). Drawn first so the
            contact shadow still darkens the floor right at the base. */}
        <BoxReflection source={tier.image} width={boxWidth} height={boxHeight} inset={boxHeight * 0.018} />
        {(() => {
          const holiday = tier.id === holidayBox.id;
          return (
          <>
            <View
              pointerEvents="none"
              style={[
                styles.contactShadow,
                holiday ? null : styles.contactShadowCool,
                // Kept inside the flat bottom (creases at about 19% and 81% of the art) so the pool
                // never pokes out past the bottom corners.
                { left: boxWidth * 0.2, right: boxWidth * 0.2, bottom: -boxHeight * 0.035, height: boxHeight * 0.11 },
                softShadow(9),
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.contactShadow,
                styles.contactCore,
                { left: boxWidth * 0.215, right: boxWidth * 0.215, bottom: boxHeight * 0.005, height: boxHeight * 0.045 },
                softShadow(3),
              ]}
            />
          </>
          );
        })()}
        <Image
          accessibilityLabel={tier.placeholder ? `${tier.name} placeholder box` : `${tier.name} velvet box`}
          contentFit="contain"
          source={tier.image}
          style={{ width: boxWidth, height: boxHeight }}
        />
        </View>
      </Animated.View>
    </View>
  );
}

/** Blur for the box's contact shadow. Web only; native draws it soft enough at this size. */
function softShadow(px: number) {
  return Platform.OS === 'web' ? ({ filter: `blur(${px}px)` } as object) : null;
}

/** Page dots follow the swipe: the white pill stretches and slides between dots as you drag. */
function Dots({ count, position, festive }: { count: number; position: SharedValue<number>; festive: SharedValue<number> }) {
  // On the Holiday Box the limited-time line takes room from the hero, which pulled the dots up
  // onto the ring (Jen, Nov 29). Nudge them back down toward their usual spot under the ring.
  // translateY only, so the box, ring and text below don't shift.
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: festive.value * DOTS_HOLIDAY_DROP }] }));
  return (
    <Animated.View style={[styles.dots, drop]}>
      {Array.from({ length: count }, (_, dot) => (
        <Dot key={dot} index={dot} position={position} />
      ))}
    </Animated.View>
  );
}

function Dot({ index, position }: { index: number; position: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = Math.max(0, 1 - Math.abs(position.value - index));
    return {
      width: 5 + 11 * t,
      backgroundColor: interpolateColor(t, [0, 1], [velvet.dotIdle, velvet.text]),
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

/** Labels stay put; only the numbers cross-fade between the blue box and the Holiday Box. */
function Stats({ blue, red, festive }: { blue: BoxTier; red: BoxTier; festive: SharedValue<number> }) {
  return (
    <View style={styles.stats}>
      <StatsRule festive={festive} />
      <View style={styles.statRow}>
        <View style={styles.statSide}>
          <Text style={styles.statLabel}>Min Value</Text>
          <SwapText festive={festive} style={styles.statValue} blue={formatDollars(blue.minValue)} red={formatDollars(red.minValue)} />
        </View>
        <View style={styles.statCenter}>
          <Text style={styles.statLabel}>Max Value</Text>
          <SwapText festive={festive} style={[styles.statMax, styles.swapCenter]} blue={formatDollars(blue.maxValue)} red={formatDollars(red.maxValue)} />
        </View>
        <View style={[styles.statSide, styles.statRight]}>
          <Text style={styles.statLabel}>Best This Week</Text>
          <SwapText festive={festive} style={[styles.statValue, styles.swapRight]} blue={formatDollars(blue.bestThisWeek)} red={formatDollars(red.bestThisWeek)} />
        </View>
      </View>
      <StatsRule festive={festive} />
    </View>
  );
}

/**
 * Divider above/below the stats. Blue on the regular boxes, the holiday flow's solid red on the
 * Holiday Box (Jen, Dec 1), blending with the swipe like the rest of the room.
 */
function StatsRule({ festive }: { festive: SharedValue<number> }) {
  const tint = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(festive.value, [0, 1], [velvet.hairline, HOLIDAY_RULE]),
  }));
  return <Animated.View style={[styles.statsRule, tint]} />;
}

function SwapText({ blue, red, festive, style }: { blue: string; red: string; festive: SharedValue<number>; style: object }) {
  const blueStyle = useAnimatedStyle(() => ({ opacity: textOut(festive.value) }));
  const redStyle = useAnimatedStyle(() => ({ opacity: textIn(festive.value) }));
  return (
    <View style={styles.swapText}>
      <Animated.Text style={[style, blueStyle]}>{blue}</Animated.Text>
      <Animated.Text style={[style, styles.swapLayer, redStyle]}>{red}</Animated.Text>
    </View>
  );
}

function BuyRow({
  price,
  label,
  holiday,
  onBug,
  onBuy,
  onGift,
}: {
  price: number;
  label?: string;
  holiday?: boolean;
  onGift?: () => void;
  onBug: () => void;
  onBuy?: () => void;
}) {
  if (holiday) {
    // Holiday Box: Open (or buy) and Gift side by side, like the Figma flow.
    return (
      <View style={[styles.buyRow, styles.holidayRow]}>
        <GlossyButton
          label={label ?? `Buy for ${formatDollars(price)}`}
          onPress={onBuy}
          height={55}
          style={styles.openButton}
          testID="open-button"
          tone="festive"
        />
        <Pressable
          accessibilityLabel="Gift this box"
          accessibilityRole="button"
          onPress={onGift}
          style={({ pressed }) => [styles.giftButton, pressed && styles.pressed]}
          testID="gift-button"
        >
          <LinearGradient
            colors={['#FFFFFF', '#FBEDEA', '#EBCFCB', '#F7E6E2']}
            locations={[0, 0.35, 0.8, 1]}
            style={[StyleSheet.absoluteFill, { borderRadius: 27.5 }]}
          />
          <LinearGradient
            colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0)']}
            locations={[0, 0.45]}
            style={[StyleSheet.absoluteFill, { borderRadius: 27.5 }]}
          />
          <View style={styles.giftInner}>
            <BowIcon />
            <Text style={styles.giftLabel}>Gift</Text>
          </View>
        </Pressable>
      </View>
    );
  }
  return (
    <View style={styles.buyRow}>
      <GlossyButton label={label ?? `Buy for ${formatDollars(price)}`} onPress={onBuy} height={55} testID="buy-button" />
      <Pressable
        accessibilityLabel="Open demo popup"
        accessibilityRole="button"
        onPress={onBug}
        style={({ pressed }) => [styles.bug, pressed && styles.pressed]}
        testID="bug-button"
      >
        <BugIcon />
      </Pressable>
    </View>
  );
}

function BowIcon() {
  return (
    <Svg height={18} viewBox="0 0 24 20" width={21}>
      <Path d="M12 9 C 8 2, 2 3, 3.5 8 C 4.5 11, 9 10.5, 12 9 Z" fill="none" stroke="#9A1828" strokeWidth={1.7} strokeLinejoin="round" />
      <Path d="M12 9 C 16 2, 22 3, 20.5 8 C 19.5 11, 15 10.5, 12 9 Z" fill="none" stroke="#9A1828" strokeWidth={1.7} strokeLinejoin="round" />
      <Path d="M11 10 L 8 18 M13 10 L 16 18" stroke="#9A1828" strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx={12} cy={9.3} fill="#9A1828" r={1.9} />
    </Svg>
  );
}

function TabBar({ selected, onSelect }: { selected: TabId; onSelect: (id: TabId) => void }) {
  const selectedIndex = tabs.findIndex((tab) => tab.id === selected);
  return (
    <View style={styles.tabBar}>
      <View
        pointerEvents="none"
        style={[
          styles.tabPill,
          {
            left: `${(selectedIndex * 100) / tabs.length + 1.2}%`,
            width: `${100 / tabs.length - 1.4}%`,
          },
        ]}
      />
      {tabs.map((tab) => {
        const active = tab.id === selected;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={tab.id}
            onPress={() => onSelect(tab.id)}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
            testID={`tab-${tab.id}`}
          >
            <tab.Icon />
            <Text style={styles.tabLabel}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PlaceholderTab({ label }: { label: string }) {
  return (
    <View style={styles.placeholderTab}>
      <Text style={styles.placeholderTitle}>{label}</Text>
      <Text style={styles.placeholderBody}>
        This tab is only here so the bar can be pressed. Boxes is the screen from the reference.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    maxWidth: FRAME,
    backgroundColor: BG,
    overflow: 'hidden',
  },
  header: {
    height: 32,
    marginTop: 12,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    ...serif(22.5, 'regular'),
    color: velvet.text,
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balance: {
    height: 32,
    borderRadius: 16,
    backgroundColor: velvet.chip,
    borderWidth: 1,
    borderColor: velvet.chipBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 4,
    gap: 8,
  },
  balanceText: {
    ...sans('regular', 16),
    color: velvet.text,
  },
  body: {
    flex: 1,
  },
  hero: {
    flex: 1,
    minHeight: 220,
  },
  lightLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  clothLayer: {
    position: 'absolute',
  },
  snowFront: {
    zIndex: 6,
  },
  garlandFront: {
    zIndex: 3,
  },
  holidayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  openButton: {
    flex: 1,
    alignSelf: 'auto',
  },
  giftButton: {
    width: 104,
    height: 55,
    borderRadius: 27.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#FF6B78',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  },
  giftLabel: {
    ...sans('medium', 17),
    color: '#9A1828',
  },
  giftInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  carousel: {
    flex: 1,
    zIndex: 2,
  },
  slide: {
    justifyContent: 'center',
  },
  contactShadow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(10, 0, 4, 0.75)',
  },
  contactShadowCool: {
    backgroundColor: 'rgba(2, 6, 18, 0.55)',
  },
  contactCore: {
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  copy: {
    paddingHorizontal: 16,
    marginTop: -34,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 10,
    marginBottom: 15,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  dotActive: {
    width: 16,
    backgroundColor: velvet.text,
  },
  dotIdle: {
    width: 5,
    backgroundColor: velvet.dotIdle,
  },
  title: {
    ...serif(37, 'regular'),
    color: velvet.text,
    textAlign: 'center',
    lineHeight: 40,
  },
  eyebrowWrap: {
    overflow: 'hidden',
    justifyContent: 'flex-start',
  },
  tagEyebrow: {
    ...sans('medium', 11),
    color: '#F5B8B2',
    letterSpacing: 1.6,
    textAlign: 'center',
    lineHeight: EYEBROW_LINE,
    // Breathing room to the serif title (EYEBROW_GAP) comes from the wrapper's animated height.
  },
  swapCentered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapText: {
    alignSelf: 'stretch',
  },
  swapLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  swapCenter: {
    textAlign: 'center',
  },
  swapRight: {
    textAlign: 'right',
  },
  placeholderTag: {
    ...sans('medium', 11),
    color: velvet.muted,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  inside: {
    marginTop: 16,
  },
  statsRule: { height: 1 },
  stats: {
    marginTop: 31,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 16,
    paddingBottom: 22,
  },
  statSide: {
    flex: 1,
    gap: 6,
  },
  statRight: {
    alignItems: 'flex-end',
  },
  statCenter: {
    flex: 1.15,
    alignItems: 'center',
    gap: 4,
    marginBottom: -6,
  },
  statLabel: {
    ...sans('regular', 13.5),
    color: velvet.label,
  },
  statValue: {
    ...sans('regular', 18),
    color: velvet.text,
    textShadowColor: 'rgba(255,255,255,0.22)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  statMax: {
    ...serif(30, 'regular'),
    color: velvet.text,
    lineHeight: 36,
    textShadowColor: 'rgba(255,255,255,0.28)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  buyWrap: {
    marginTop: 33,
    height: 66,
  },
  buyRow: {
    height: 66,
  },
  bug: {
    position: 'absolute',
    right: 1,
    top: 20,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: velvet.surface,
    borderWidth: 1,
    borderColor: '#1D2A4A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    marginTop: 9,
    marginHorizontal: 21,
    height: 62,
    borderRadius: 31,
    backgroundColor: velvet.tabBar,
    borderWidth: 1,
    borderColor: velvet.tabBorder,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  tabPill: {
    position: 'absolute',
    top: 6,
    height: 50,
    borderRadius: 25,
    backgroundColor: velvet.tabActive,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 50,
  },
  tabLabel: {
    ...sans('regular', 12),
    color: '#D9DDE6',
  },
  pressed: {
    opacity: 0.72,
  },
  placeholderTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 8,
  },
  placeholderTitle: {
    ...serif(28),
    color: velvet.text,
  },
  placeholderBody: {
    ...sans('regular', 15),
    color: velvet.label,
    textAlign: 'center',
  },
});
