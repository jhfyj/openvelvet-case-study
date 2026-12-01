import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlossyPlus } from '@/components/boxes/icons';
import { BackIcon, CircleButton, GlossyButton, Hairline } from '@/components/brand/Controls';
import { VelvetHalo } from '@/components/brand/VelvetHalo';
import { BoxReflection } from '@/components/brand/BoxReflection';
import { GiftNoteSheet } from '@/components/holiday/GiftNoteSheet';
import { ScheduleSendSheet, scheduleChip } from '@/components/holiday/ScheduleSendSheet';
import { SlideInScreen, useSlideIn } from '@/components/holiday/SlideInScreen';
import {
  ClaimSegment,
  QuietButton,
  RULE,
  RULE_H,
  RecipientSheet,
  SendPages,
  type ClaimWindow,
  type SendResult,
} from '@/components/holiday/SendGiftFlow';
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
// Box stage is a bit shorter than Frame 4 so the time limit row, Send gift, or Schedule send and the
// refund line all fit on one screen.
const STAGE = 282;
// The box's base sat on the ring's front edge, so it looked like it floated (Jen, Dec 1). Dropping the
// ring this much puts the base inside the ring, at the same spot as on the Holiday Box screen.
const RING_DROP = 13;
const ROOM = ['#0E0408', '#14050A', '#22070E', '#3A0C15', '#5E1520', '#2A0A12', '#0D0407', '#0B0306'] as const;
const ROOM_AT = [0, 0.16, 0.23, 0.31, 0.4, 0.5, 0.59, 1] as const;

// Only the Holiday Box can be gifted from here (Jen, Dec 1), so there is no carousel or page dots.
const giftBox = tiers.find((t) => t.id === holidayBox.id)!;

export default function ChooseGiftScreen() {
  const insets = useSafeAreaInsets();
  const { width: ww } = useWindowDimensions();
  const fw = Math.min(ww, FRAME);
  const topBand = insets.top > 0 ? insets.top : 54;
  const { note, recipient, paper, schedule, setGiftBox, setSchedule, setNote, setRecipient, setPaper, reset } = useGiftFlow();
  // The note is a sheet that slides up over this screen (Figma Frame 5), not its own page.
  const [noteOpen, setNoteOpen] = useState(false);
  // Schedule send opens its own sheet with a calendar and time.
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const box = giftBox;
  // Page slides in from the right when Gift is tapped, and back out on Back.
  const slide = useSlideIn();

  const boxW = 210 * (fw / FRAME);
  const boxH = boxW * (594 / 727);

  // The app's own send steps, in the holiday red. "Your gift is ready" is folded into this screen
  // (Jen, Dec 1): the claim window sits on the row where Schedule send was, and the footer is
  // Send gift OR Schedule send. Both go to Choose a recipient, then Gift sent.
  const [step, setStep] = useState<'choose' | 'sent'>('choose');
  const [claim, setClaim] = useState<ClaimWindow | null>(7); // 7 days is preselected (Jen, Dec 1)
  const [recipientOpen, setRecipientOpen] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);

  const send = () => {
    setGiftBox({ id: box.id, name: box.name, price: box.price });
    setRecipientOpen(true);
  };
  const price = formatDollars(box.price);
  const goHome = () => slide.exit(() => (router.canGoBack() ? router.back() : router.replace('/' as Href)));

  return (
    <SlideInScreen slide={slide}>
    <View style={styles.screen}>
      <View style={[styles.frame, { width: fw }]}>
        <LinearGradient colors={[...ROOM]} locations={[...ROOM_AT]} style={StyleSheet.absoluteFill} />
        <Snowflakes count={30} paused={noteOpen || scheduleOpen || recipientOpen || step === 'sent'} />
        <View style={{ height: topBand }} />
        <View style={styles.header}>
          <CircleButton label="Back" onPress={() => slide.exit(() => (router.canGoBack() ? router.back() : router.replace('/' as Href)))} size={34} style={styles.back} testID="gift-back">
            <BackIcon />
          </CircleButton>
          <Text style={styles.title}>Customize gift</Text>
          <View style={styles.balance}>
            <Text style={styles.balanceText}>$947.30</Text>
            <GlossyPlus />
          </View>
        </View>

        <View style={styles.stage}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <VelvetHalo cx={fw / 2} cy={(STAGE + 176 * (fw / FRAME) * (210 / 250)) / 2 - 15 - 36 + RING_DROP} height={STAGE} rx={126} ry={48} tone="festive" width={fw} />
          </View>
          <View style={[styles.slide, { width: fw }]} testID="gift-box">
            <View style={{ width: boxW, height: boxH }}>
              <BoxReflection height={boxH} inset={boxH * 0.018} source={box.image} width={boxW} />
              <Image contentFit="contain" source={box.image} style={{ width: boxW, height: boxH }} />
            </View>
          </View>
        </View>

        <Text style={styles.boxName}>{box.name}</Text>

        <View style={styles.rows}>
          <Hairline style={styles.rule} />
          <Pressable accessibilityRole="button" onPress={() => setNoteOpen(true)} style={({ pressed }) => [styles.row, pressed && styles.pressed]} testID="draft-note">
            <Text style={styles.rowLabel}>Draft custom note</Text>
            <View style={styles.rowValue}>
              <Text numberOfLines={1} style={[styles.rowValueText, !note && !recipient && styles.rowValueEmpty]}>
                {note || recipient ? `To ${recipient || 'someone'}: ${note || '...'}` : 'Write a note'}
              </Text>
            </View>
          </Pressable>
          <Hairline style={styles.rule} />
          <View style={styles.row} testID="time-limit">
            <Text style={styles.rowLabel}>Time limit</Text>
            <ClaimSegment onChange={setClaim} value={claim} />
          </View>
          <Hairline style={styles.rule} />
        </View>

        <View style={{ flex: 1, minHeight: 14 }} />
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 18) }]}>
          <GlossyButton
            disabled={claim == null}
            height={55}
            label={claim == null ? 'Choose a time limit' : `Send gift for ${price}`}
            onPress={() => {
              setSchedule(null);
              send();
            }}
            testID="send-gift"
            tone="festive"
          />
          {/* No "or" divider between the two buttons (Jen, Dec 1: too many lines on this screen). */}
          <View style={{ height: 12 }} />
          <QuietButton disabled={claim == null} label="Schedule send" onPress={() => setScheduleOpen(true)} testID="schedule-send" />
          <Text style={styles.fine}>Gifts can’t be canceled once purchased. If yours isn’t claimed in time, you’ll get an automatic refund.</Text>
        </View>
        <SendPages
          box={box}
          onDone={() => {
            reset();
            goHome();
          }}
          result={result}
          schedule={schedule}
          step={step}
        />
      </View>
      <RecipientSheet
        onClose={() => setRecipientOpen(false)}
        onSend={(r) => {
          setResult(r);
          setRecipientOpen(false);
          setStep('sent');
        }}
        scheduled={!!schedule}
        suggested={recipient}
        visible={recipientOpen}
      />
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
        onSave={(s) => {
          // Confirm time (or "Send now instead") goes straight on to Choose a recipient once the
          // calendar sheet has slid away.
          setSchedule(s);
          setTimeout(send, 340);
        }}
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
  // Balance pill is the app's own blue pill, outline included (Jen, Nov 28: the outline stays blue, not red).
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
  balanceText: { ...sans('regular', 15), color: '#FFF4F2' },
  stage: { height: STAGE, marginTop: 4, justifyContent: 'center' },
  slide: { height: STAGE, alignItems: 'center', justifyContent: 'center', paddingBottom: 30 },
  boxName: { ...serif(32), color: '#FFF4F2', textAlign: 'center', marginTop: 12 },
  rows: { marginTop: 16, marginHorizontal: 20 },
  row: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  // Divider lines go holiday red (Jen, Nov 28). Solid, not see-through (Jen, Nov 30): the faded red
  // picked up the room's gradient behind it, so the top line read brighter than the others.
  rule: { backgroundColor: RULE, height: RULE_H },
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
  fine: { ...sans('regular', 12), color: '#A7787E', textAlign: 'center', marginTop: 10, lineHeight: 17, paddingHorizontal: 8 },
  pressed: { opacity: 0.72 },
});
