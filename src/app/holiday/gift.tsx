import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlossyPlus } from '@/components/boxes/icons';
import { BackIcon, CircleButton, GlossyButton, Hairline } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { GiftNoteSheet } from '@/components/holiday/GiftNoteSheet';
import { ScheduleSendSheet, scheduleChip } from '@/components/holiday/ScheduleSendSheet';
import { SlideInScreen, useSlideIn } from '@/components/holiday/SlideInScreen';
import { Snowflakes } from '@/components/holiday/Snowflakes';
import { holidayBox } from '@/content/holiday-box';
import { formatDollars, tiers } from '@/content/tiers';
import { useGiftFlow } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';
import { velvet } from '@/theme/velvet';

/**
 * "Choose a gift" (Figma Case Study > Flow > Frame 4): pick which box to send on the lit ring,
 * then draft a custom note and choose when it goes out. Same red holiday room as the Holiday Box.
 */

const FRAME = 393;
const ROOM = ['#0E0408', '#14050A', '#22070E', '#3A0C15', '#5E1520', '#2A0A12', '#0D0407', '#0B0306'] as const;
const ROOM_AT = [0, 0.16, 0.23, 0.31, 0.4, 0.5, 0.59, 1] as const;

const giftable = [tiers.find((t) => t.id === holidayBox.id)!, ...tiers.filter((t) => t.id !== holidayBox.id && !t.placeholder)];

export default function ChooseGiftScreen() {
  const insets = useSafeAreaInsets();
  const { width: ww } = useWindowDimensions();
  const fw = Math.min(ww, FRAME);
  const topBand = insets.top > 0 ? insets.top : 54;
  const { note, recipient, paper, schedule, setGiftBox, setSchedule, setNote, setRecipient, setPaper } = useGiftFlow();
  // The note is a sheet that slides up over this screen (Figma Frame 5), not its own page.
  const [noteOpen, setNoteOpen] = useState(false);
  const [index, setIndex] = useState(0);
  // Schedule send opens its own sheet with a calendar and time.
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const box = giftable[index];
  // Page slides in from the right when Gift is tapped, and back out on Back.
  const slide = useSlideIn();

  const boxW = 230 * (fw / FRAME);
  const boxH = boxW * (594 / 727);

  const send = () => {
    setGiftBox({ id: box.id, name: box.name, price: box.price });
    router.push('/holiday/sent' as Href);
  };

  return (
    <SlideInScreen slide={slide}>
    <View style={styles.screen}>
      <View style={[styles.frame, { width: fw }]}>
        <LinearGradient colors={[...ROOM]} locations={[...ROOM_AT]} style={StyleSheet.absoluteFill} />
        <Snowflakes count={30} />
        <View style={{ height: topBand }} />
        <View style={styles.header}>
          <CircleButton label="Back" onPress={() => slide.exit(() => (router.canGoBack() ? router.back() : router.replace('/' as Href)))} size={34} style={styles.back} testID="gift-back">
            <BackIcon />
          </CircleButton>
          <Text style={styles.title}>Choose a gift</Text>
          <View style={styles.balance}>
            <Text style={styles.balanceText}>$947.30</Text>
            <GlossyPlus />
          </View>
        </View>

        <View style={styles.stage}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <VelvetHalo cx={fw / 2} cy={(330 + 176 * (fw / FRAME) * (230 / 250)) / 2 - 15 - 36} height={330} rx={136} ry={52} tone="festive" width={fw} />
          </View>
          <ScrollView
            decelerationRate="fast"
            horizontal
            onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / fw))}
            onScroll={(e) => setIndex(Math.max(0, Math.min(giftable.length - 1, Math.round(e.nativeEvent.contentOffset.x / fw))))}
            pagingEnabled
            scrollEventThrottle={32}
            showsHorizontalScrollIndicator={false}
            style={{ width: fw }}
          >
            {giftable.map((t) => (
              <View key={t.id} style={[styles.slide, { width: fw }]}>
                <Image contentFit="contain" source={t.image} style={{ width: boxW, height: boxH }} />
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.dots}>
          {giftable.map((t, i) => (
            <View key={t.id} style={[styles.dot, i === index ? styles.dotOn : styles.dotOff]} />
          ))}
        </View>
        <Text style={styles.boxName}>{box.name}</Text>

        <View style={styles.rows}>
          <Hairline />
          <Pressable accessibilityRole="button" onPress={() => setNoteOpen(true)} style={({ pressed }) => [styles.row, pressed && styles.pressed]} testID="draft-note">
            <Text style={styles.rowLabel}>Draft custom note</Text>
            <View style={styles.rowValue}>
              <Text numberOfLines={1} style={[styles.rowValueText, !note && !recipient && styles.rowValueEmpty]}>
                {note || recipient ? `To ${recipient || 'someone'}: ${note || '...'}` : 'Write a note'}
              </Text>
            </View>
          </Pressable>
          <Hairline />
          <Pressable accessibilityRole="button" onPress={() => setScheduleOpen(true)} style={({ pressed }) => [styles.row, pressed && styles.pressed]} testID="schedule-send">
            <Text style={styles.rowLabel}>Schedule send</Text>
            <View style={styles.rowValue}>
              <Text numberOfLines={1} style={styles.rowValueText}>{schedule ? scheduleChip(schedule) : 'Now'}</Text>
            </View>
          </Pressable>
          <Hairline />
        </View>

        <View style={{ flex: 1 }} />
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 22) }]}>
          <GlossyButton height={55} label={`Send gift for ${formatDollars(box.price)}`} onPress={send} testID="send-gift" tone="festive" />
        </View>
      </View>
      <GiftNoteSheet
        initial={{ design: paper, to: recipient, message: note }}
        onClose={() => setNoteOpen(false)}
        onSave={(n) => {
          setPaper(n.design);
          setRecipient(n.to);
          setNote(n.message);
        }}
        visible={noteOpen}
      />
      <ScheduleSendSheet
        initial={schedule}
        onClose={() => setScheduleOpen(false)}
        onSave={setSchedule}
        visible={scheduleOpen}
      />
    </View>
    </SlideInScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0306', alignItems: 'center' },
  frame: { flex: 1, maxWidth: FRAME, overflow: 'hidden' },
  header: { height: 44, marginTop: 6, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { ...serif(26), color: '#FFF4F2', flex: 1 },
  back: { backgroundColor: 'rgba(90,20,32,0.7)', borderColor: 'rgba(255,194,188,0.25)' },
  // Balance pill keeps the app's navy fill on the gift screen; only the outline goes holiday red.
  balance: {
    height: 32,
    borderRadius: 16,
    backgroundColor: velvet.chip,
    borderWidth: 1,
    borderColor: '#C2283E',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 4,
    gap: 8,
  },
  balanceText: { ...sans('regular', 15), color: '#FFF4F2' },
  stage: { height: 330, marginTop: 8, justifyContent: 'center' },
  slide: { height: 330, alignItems: 'center', justifyContent: 'center', paddingBottom: 30 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginTop: -6 },
  dot: { height: 5, borderRadius: 2.5 },
  dotOn: { width: 16, backgroundColor: '#FFF4F2' },
  dotOff: { width: 5, backgroundColor: 'rgba(255,194,188,0.35)' },
  boxName: { ...serif(32), color: '#FFF4F2', textAlign: 'center', marginTop: 14 },
  rows: { marginTop: 22, marginHorizontal: 20 },
  row: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  rowLabel: { ...sans('regular', 16), color: '#F0CFCB' },
  rowValue: {
    flexShrink: 1,
    maxWidth: 200,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,244,242,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.22)',
    justifyContent: 'center',
  },
  rowValueText: { ...sans('regular', 14.5), color: '#FFF4F2' },
  rowValueEmpty: { color: 'rgba(255,244,242,0.55)' },
  footer: { paddingHorizontal: 18 },
  pressed: { opacity: 0.72 },
});
