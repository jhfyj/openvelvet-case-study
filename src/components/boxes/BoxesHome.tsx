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
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { Snow } from '@/components/holiday/Snow';
import { Popup } from '@/components/popup';
import { campaigns, type CampaignId } from '@/content';
import { holidayBox } from '@/content/holiday-box';
import { formatDollars, landingTierIndex, tiers, type BoxTier } from '@/content/tiers';
import { sans, serif } from '@/theme/type';

import {
  BoxesIcon,
  BugIcon,
  CollectionIcon,
  CommunityIcon,
  GlossyPlus,
  PersonIcon,
  ShowroomIcon,
} from './icons';

const BG = '#080C16';
const FRAME = 393;
/** Reference frame includes a status bar. On web, reserve that band so 393×852 matches. */
const WEB_STATUS_BAND = 54;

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
  const [openId, setOpenId] = useState<CampaignId | null>('christmas-gifting');
  const [mountedId, setMountedId] = useState<CampaignId | null>('christmas-gifting');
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
      <View style={[styles.frame, { width: frameWidth }]}>
        <LinearGradient
          colors={['#0A0E1A', '#0D1525', '#141F33', '#20304B', '#364F7B', '#172237', '#080C16', '#080C16']}
          locations={[0, 0.16, 0.23, 0.31, 0.4, 0.5, 0.59, 1]}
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
            if (action === 'claim-free-box') {
              requestClose();
              router.push('/holiday' as Href);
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
        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
        >
          <PersonIcon />
        </Pressable>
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
        <Pressable
          accessibilityRole="button"
          onPress={onInside}
          style={({ pressed }) => [styles.inside, pressed && styles.pressed]}
          testID="whats-inside"
        >
          <Text style={styles.insideText}>What’s inside?</Text>
        </Pressable>
        <Stats tier={tier} />
        <BuyRow
          onBug={onBug}
          onBuy={
            tier.id === holidayBox.id ? () => router.push('/holiday' as Href) : undefined
          }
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
  const boxWidth = 246 * scale;
  const boxHeight = boxWidth * (554 / 727);
  const stride = boxWidth + 38 * scale;
  const sideInset = (frameWidth - boxWidth) / 2;
  const scrollX = useSharedValue(landingTierIndex * stride);
  const lastIndex = useSharedValue(landingTierIndex);
  const listRef = useAnimatedRef<Animated.ScrollView>();
  const drag = useRef({ x: 0, scroll: 0, active: false });
  const [heroHeight, setHeroHeight] = useState(280);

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

  return (
    <View
      style={styles.hero}
      onLayout={(event) => setHeroHeight(event.nativeEvent.layout.height)}
    >
      <Halo width={frameWidth} height={heroHeight} sparkles={tiers[tierIndex]?.id !== holidayBox.id} />
      {tiers[tierIndex]?.id === holidayBox.id ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.snowClip]}>
          <Snow count={16} />
        </View>
      ) : null}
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
}: {
  tier: BoxTier;
  index: number;
  scrollX: SharedValue<number>;
  stride: number;
  boxWidth: number;
  boxHeight: number;
}) {
  const style = useAnimatedStyle(() => {
    const distance = Math.min(1, Math.abs(scrollX.value / stride - index));
    return {
      opacity: 1 - distance * 0.34,
      transform: [{ scale: 1 - distance * 0.06 }],
    };
  });

  return (
    <View style={[styles.slide, { width: stride, height: boxHeight + 24 }]}>
      <Animated.View style={style}>
        <Image
          accessibilityLabel={tier.placeholder ? `${tier.name} placeholder box` : `${tier.name} velvet box`}
          contentFit="contain"
          source={tier.image}
          style={{ width: boxWidth, height: boxHeight }}
        />
      </Animated.View>
    </View>
  );
}

function Halo({ width, height, sparkles }: { width: number; height: number; sparkles: boolean }) {
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id="halo" cx="50%" cy="58%" rx="50%" ry="42%">
          <Stop offset="0" stopColor="#E7F1FF" stopOpacity="1" />
          <Stop offset="0.18" stopColor="#B7CEF4" stopOpacity="0.9" />
          <Stop offset="0.42" stopColor="#7E9ED4" stopOpacity="0.55" />
          <Stop offset="0.7" stopColor="#3C5688" stopOpacity="0.22" />
          <Stop offset="1" stopColor="#364F7B" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={width * 0.5} cy={height * 0.58} rx={width * 0.52} ry={height * 0.4} fill="url(#halo)" />
      {sparkles ? (
        <>
          <Circle cx={width * 0.535} cy={height * 0.08} r={3.5} fill="#F7FBFF" opacity={0.95} />
          <Circle cx={width * 0.535} cy={height * 0.08} r={10} fill="#D5E4FF" opacity={0.4} />
          <Circle cx={width * 0.07} cy={height * 0.2} r={1.8} fill="#B7C9EE" />
          <Circle cx={width * 0.86} cy={height * 0.18} r={2} fill="#D5E2F8" />
          <Circle cx={width * 0.8} cy={height * 0.28} r={1.4} fill="#8FA6D0" />
          <Circle cx={width * 0.64} cy={height * 0.08} r={1.3} fill="#E7F0FF" />
        </>
      ) : null}
    </Svg>
  );
}

function Dots({ count, index }: { count: number; index: number }) {
  return (
    <View style={styles.dots}>
      {Array.from({ length: count }, (_, dot) => (
        <View
          key={dot}
          style={[styles.dot, dot === index ? styles.dotActive : styles.dotIdle]}
        />
      ))}
    </View>
  );
}

function Stats({ tier }: { tier: BoxTier }) {
  return (
    <View style={styles.stats}>
      <View style={styles.hairline} />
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
      <View style={styles.hairline} />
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
      <Pressable
        accessibilityRole="button"
        onPress={onBuy}
        style={({ pressed }) => [styles.buyPress, pressed && styles.buyPressed]}
        testID="buy-button"
      >
        <LinearGradient
          colors={['#9BBFD2', '#7FA8C2', '#5C849C', '#3A5C72', '#2C4A5E', '#3E6278', '#6E96AE']}
          locations={[0, 0.12, 0.34, 0.55, 0.68, 0.82, 1]}
          style={styles.buyFill}
        >
          <LinearGradient
            colors={['rgba(232,244,250,0.55)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.16)']}
            locations={[0, 0.22, 1]}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['rgba(186,214,228,0.55)', 'rgba(186,214,228,0)', 'rgba(186,214,228,0)', 'rgba(186,214,228,0.5)']}
            end={{ x: 1, y: 0.5 }}
            locations={[0, 0.22, 0.78, 1]}
            start={{ x: 0, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.buyLabel}>Buy for {formatDollars(price)}</Text>
        </LinearGradient>
      </Pressable>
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
    marginTop: 8,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    ...serif(21),
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balance: {
    height: 32,
    borderRadius: 16,
    backgroundColor: '#233259',
    borderWidth: 1,
    borderColor: '#2D3C64',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 4,
    gap: 8,
  },
  balanceText: {
    ...sans('regular', 16),
    color: '#FFFFFF',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#233259',
    borderWidth: 1,
    borderColor: '#37476E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  hero: {
    flex: 1,
    minHeight: 220,
  },
  snowClip: {
    overflow: 'hidden',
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
    gap: 8,
    height: 10,
    marginBottom: 10,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 16,
    backgroundColor: '#FFFFFF',
  },
  dotIdle: {
    width: 6,
    backgroundColor: '#5F7493',
  },
  title: {
    ...serif(33),
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
  },
  placeholderTag: {
    ...sans('medium', 11),
    color: '#8EA0BE',
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  inside: {
    alignSelf: 'center',
    marginTop: 18,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#17213B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insideText: {
    ...sans('regular', 16),
    color: '#FFFFFF',
  },
  stats: {
    marginTop: 44,
  },
  hairline: {
    height: 1,
    backgroundColor: '#17213B',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 16,
    paddingBottom: 14,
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
    gap: 2,
    marginBottom: 2,
  },
  statLabel: {
    ...sans('regular', 13.5),
    color: '#C7CAD1',
  },
  statValue: {
    ...sans('regular', 18),
    color: '#FFFFFF',
    textShadowColor: 'rgba(255,255,255,0.22)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  statMax: {
    ...serif(28),
    color: '#FFFFFF',
    lineHeight: 34,
    textShadowColor: 'rgba(255,255,255,0.28)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  buyRow: {
    marginTop: 30,
    height: 64,
  },
  buyPress: {
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
  },
  buyPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  buyFill: {
    flex: 1,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#C5DCEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyLabel: {
    ...sans('semibold', 17),
    color: '#FFFFFF',
  },
  bug: {
    position: 'absolute',
    right: 0,
    top: 8,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#17213B',
    borderWidth: 1,
    borderColor: '#1D2A4A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    marginTop: 8,
    marginHorizontal: 21,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#13151C',
    borderWidth: 1,
    borderColor: '#2D3343',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  tabPill: {
    position: 'absolute',
    top: 6,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#34373E',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 50,
  },
  tabLabel: {
    ...sans('medium', 11.5),
    color: '#F1F3FA',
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
    color: '#FFFFFF',
  },
  placeholderBody: {
    ...sans('regular', 15),
    color: '#C7CAD1',
    textAlign: 'center',
  },
});
