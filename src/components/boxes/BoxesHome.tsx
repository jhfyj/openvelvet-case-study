import { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  runOnJS,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChipButton, CircleButton, GlossyButton, Hairline } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { AdventTakeover } from '@/components/advent/AdventTakeover';
import { TiltedCalendar } from '@/components/advent/TiltedCalendar';
import { Popup } from '@/components/popup';
import { campaigns, type CampaignId } from '@/content';
import { formatDollars, landingTierIndex, tiers, type BoxTier } from '@/content/tiers';
import { sans, serif } from '@/theme/type';
import { screenGradient, velvet } from '@/theme/velvet';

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
const FRAME = 393;
/** Reference frame includes a status bar. On web, reserve that band so 393×852 matches. */
const WEB_STATUS_BAND = 54;

/** Box art width at 393 wide. The cutout is 727x554 with a thin transparent margin. */
const BOX_W = 250;
/** The art sits this far above the hero's center in the screenshot. */
const BOX_LIFT = 9.5;
const BOX_ASPECT = 554 / 727;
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
  const [openId, setOpenId] = useState<CampaignId | null>(null);
  const [mountedId, setMountedId] = useState<CampaignId | null>(null);
  // The advent drop is the launch popup on this branch.
  const [adventOpen, setAdventOpen] = useState(startsWithPopup);
  const [adventMounted, setAdventMounted] = useState(startsWithPopup);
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

  const openAdvent = () => {
    setAdventMounted(true);
    setAdventOpen(true);
  };
  const closeAdvent = () => setAdventOpen(false);
  const adventExited = useCallback(() => setAdventMounted(false), []);
  const openFromBug = openAdvent;

  const requestClose = () => setOpenId(null);

  const handleExited = useCallback((fromTicket: number) => {
    if (session.current !== fromTicket) return;
    setMountedId(null);
  }, []);

  return (
    <View style={styles.screen}>
      <View style={[styles.frame, { width: frameWidth }]}>
        <LinearGradient
          colors={[...screenGradient.colors]}
          locations={[...screenGradient.locations]}
          style={StyleSheet.absoluteFill}
        />
        <View style={{ height: topBand }} />
        <Header />
        {tab === 'boxes' ? (
          <BoxesBody
            frameWidth={frameWidth}
            tier={tier}
            tierIndex={tierIndex}
            onTierIndex={setTierIndex}
            onBug={openFromBug}
            onInside={() => openDemo('vault-arrival')}
          />
        ) : (
          <PlaceholderTab label={tabs.find((item) => item.id === tab)?.label ?? ''} />
        )}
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
            if (action === 'open-box') {
              requestClose();
            }
          }}
          onExited={handleExited}
          visible={openId != null}
        />
      ) : null}

      {adventMounted ? (
        <AdventTakeover
          onClose={closeAdvent}
          onExited={adventExited}
          onOpenAll={() => {
            closeAdvent();
            router.push('/advent?go=all' as Href);
          }}
          onOpenToday={() => {
            closeAdvent();
            router.push('/advent?go=today' as Href);
          }}
          visible={adventOpen}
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
  onBug,
  onInside,
}: {
  frameWidth: number;
  tier: BoxTier;
  tierIndex: number;
  onTierIndex: (index: number) => void;
  onBug: () => void;
  onInside: () => void;
}) {
  return (
    <View style={styles.body}>
      <Hero frameWidth={frameWidth} tierIndex={tierIndex} onTierIndex={onTierIndex} />
      <View style={styles.copy}>
        <Dots count={tiers.length} index={tierIndex} />
        <Text style={styles.title}>{tier.name}</Text>
        {tier.placeholder ? <Text style={styles.placeholderTag}>Placeholder tier</Text> : null}
        <ChipButton label="What’s inside?" onPress={onInside} style={styles.inside} testID="whats-inside" />
        <Stats tier={tier} />
        <BuyRow
          onBug={onBug}
          onBuy={tier.id === 'advent' ? () => router.push('/advent' as Href) : undefined}
          price={tier.price}
        />
      </View>
    </View>
  );
}

function Hero({
  frameWidth,
  tierIndex,
  onTierIndex,
}: {
  frameWidth: number;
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

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
      const next = Math.max(0, Math.min(tiers.length - 1, Math.round(event.contentOffset.x / stride)));
      if (next !== lastIndex.value) {
        lastIndex.value = next;
        runOnJS(onTierIndex)(next);
      }
    },
  });

  const isAdvent = tiers[tierIndex]?.id === 'advent';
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
      <VelvetHalo
        width={frameWidth}
        height={lightHeight}
        cx={frameWidth / 2}
        cy={boxBottom - RING.aboveBoxBottom * scale}
        rx={RING.rx * scale}
        ry={RING.ry * scale}
        orb={isAdvent ? undefined : { x: ORB.x * scale, y: boxTop + ORB.dy * scale }}
        sparkles={
          SPARKLES.map((s) => ({ x: s.x * scale, y: boxTop + s.dy * scale, r: s.r, opacity: s.opacity }))
        }
      />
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
        {tier.image != null ? (
          <Image
            accessibilityLabel={tier.placeholder ? `${tier.name} placeholder box` : `${tier.name} velvet box`}
            contentFit="contain"
            source={tier.image}
            style={{ width: boxWidth, height: boxHeight }}
          />
        ) : (
          <View accessibilityLabel={`${tier.name}, a velvet advent calendar`} style={{ width: boxWidth, height: boxHeight }}>
            <TiltedCalendar boxHeight={boxHeight} width={boxWidth * 0.68} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}

function Dots({ count, index }: { count: number; index: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: count }, (_, dot) => (
        <View key={dot} style={[styles.dot, dot === index ? styles.dotActive : styles.dotIdle]} />
      ))}
    </View>
  );
}

function Stats({ tier }: { tier: BoxTier }) {
  return (
    <View style={styles.stats}>
      <Hairline />
      <View style={styles.statRow}>
        <View style={styles.statSide}>
          <Text style={styles.statLabel}>Min Value</Text>
          <Text style={styles.statValue}>{formatDollars(tier.minValue)}</Text>
        </View>
        <View style={styles.statCenter}>
          <Text style={styles.statLabel}>Max Value</Text>
          <Text style={styles.statMax}>{formatDollars(tier.maxValue)}</Text>
        </View>
        <View style={[styles.statSide, styles.statRight]}>
          <Text style={styles.statLabel}>Best This Week</Text>
          <Text style={styles.statValue}>{formatDollars(tier.bestThisWeek)}</Text>
        </View>
      </View>
      <Hairline />
    </View>
  );
}

function BuyRow({
  price,
  onBug,
  onBuy,
}: {
  price: number;
  onBug: () => void;
  onBuy?: () => void;
}) {
  return (
    <View style={styles.buyRow}>
      <GlossyButton label={`Buy for ${formatDollars(price)}`} onPress={onBuy} height={55} testID="buy-button" />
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
  carousel: {
    flex: 1,
    zIndex: 2,
  },
  slide: {
    justifyContent: 'center',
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
  buyRow: {
    marginTop: 33,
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
