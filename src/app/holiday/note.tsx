import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, CircleButton, GlossyButton } from '@/components/brand/Controls';
import { Letter, PAPERS } from '@/components/holiday/Letter';
import { useGiftFlow, type Paper } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

/**
 * Draft custom note (Figma Case Study > Flow > Frame 5): the letter on its envelope at the top,
 * a choice of paper below it, then "To" and the message. Everything typed shows on the letter live.
 */

const FRAME = 393;
const MAX = 140;
/** Web draws a white focus ring on inputs; the field's own border is enough. */
const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as object;

export default function NoteScreen() {
  const insets = useSafeAreaInsets();
  const { width: ww } = useWindowDimensions();
  const fw = Math.min(ww, FRAME);
  const topBand = insets.top > 0 ? insets.top : 54;
  const { note, setNote, recipient, setRecipient, paper, setPaper } = useGiftFlow();

  return (
    <View style={styles.screen}>
      <View style={[styles.frame, { width: fw }]}>
        <LinearGradient colors={['#0E0408', '#1A060C', '#2A0A12', '#12050A', '#0B0306']} locations={[0, 0.25, 0.45, 0.75, 1]} style={StyleSheet.absoluteFill} />
        <View style={{ height: topBand }} />
        <View style={styles.header}>
          <CircleButton label="Back" onPress={() => router.back()} size={34} style={styles.back} testID="note-back">
            <BackIcon />
          </CircleButton>
          <Text style={styles.title}>Your note</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.letter}>
            <Letter message={note} paper={paper} recipient={recipient} width={fw - 60} />
          </View>

          <View style={styles.papers}>
            {(Object.keys(PAPERS) as Paper[]).map((key) => (
              <Pressable
                accessibilityLabel={`${PAPERS[key].label} paper`}
                accessibilityRole="button"
                accessibilityState={{ selected: paper === key }}
                hitSlop={6}
                key={key}
                onPress={() => setPaper(key)}
                style={[styles.swatchRing, paper === key && styles.swatchOn]}
                testID={`paper-${key}`}
              >
                <LinearGradient colors={PAPERS[key].paper} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={styles.swatch} />
              </Pressable>
            ))}
          </View>

          <TextInput
            maxLength={24}
            onChangeText={setRecipient}
            placeholder="To"
            placeholderTextColor="rgba(255,244,242,0.45)"
            style={styles.to}
            testID="note-to"
            value={recipient}
          />
          <View style={styles.messageBox}>
            <TextInput
              maxLength={MAX}
              multiline
              onChangeText={setNote}
              placeholder="Write your message"
              placeholderTextColor="rgba(255,244,242,0.45)"
              style={styles.message}
              testID="note-message"
              textAlignVertical="top"
              value={note}
            />
            <Text style={styles.count}>
              {note.length}/{MAX}
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 22) }]}>
          <GlossyButton height={55} label="Save note" onPress={() => router.back()} testID="save-note" tone="festive" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0306', alignItems: 'center' },
  frame: { flex: 1, maxWidth: FRAME, overflow: 'hidden' },
  header: { height: 44, marginTop: 6, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { ...serif(26), color: '#FFF4F2' },
  back: { backgroundColor: 'rgba(90,20,32,0.7)', borderColor: 'rgba(255,194,188,0.25)' },
  content: { paddingHorizontal: 22, paddingBottom: 20 },
  letter: { alignItems: 'center', marginTop: 18 },
  papers: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 22 },
  swatchRing: { width: 34, height: 34, borderRadius: 17, padding: 3, borderWidth: 1.5, borderColor: 'transparent' },
  swatchOn: { borderColor: '#FFC2BC' },
  swatch: { flex: 1, borderRadius: 14 },
  to: {
    ...sans('regular', 16),
    color: '#FFF4F2',
    height: 46,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginTop: 22,
    backgroundColor: 'rgba(255,244,242,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.2)',
    ...noOutline,
  },
  messageBox: {
    marginTop: 12,
    height: 150,
    borderRadius: 16,
    backgroundColor: 'rgba(255,244,242,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,194,188,0.2)',
  },
  message: { ...sans('regular', 16), color: '#FFF4F2', flex: 1, padding: 16, paddingTop: 14, ...noOutline },
  count: { ...sans('regular', 12), color: 'rgba(255,244,242,0.45)', position: 'absolute', right: 14, bottom: 10 },
  footer: { paddingHorizontal: 18 },
});
