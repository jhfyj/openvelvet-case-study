import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { CalendarPicker, monthName } from '@/components/holiday/CalendarPicker';
import { PhoneFrame, PrimaryButton, ScreenHeader } from '@/components/holiday/PhoneFrame';
import { Sheet } from '@/components/holiday/Sheet';
import { useGiftFlow } from '@/gift/GiftFlowContext';
import { sans, serif } from '@/theme/type';

export default function GiftDetailsScreen() {
  const flow = useGiftFlow();
  const [noteOpen, setNoteOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [draft, setDraft] = useState(flow.note);
  const [year, setYear] = useState(flow.schedule?.year ?? 2026);
  const [month, setMonth] = useState(flow.schedule?.month ?? 12);
  const [day, setDay] = useState<number | null>(flow.schedule?.day ?? null);
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('PM');

  if (!flow.selected) {
    return (
      <PhoneFrame glow={false} testID="gift-details">
        <ScreenHeader title="Gift" onBack={() => router.back()} />
        <Text style={styles.missing}>Choose a piece first.</Text>
      </PhoneFrame>
    );
  }

  const gift = flow.selected;

  const saveNote = () => {
    flow.setNote(draft.trim());
    setNoteOpen(false);
  };

  const confirmSchedule = () => {
    if (day == null) return;
    const time = `${hour}:${minute.toString().padStart(2, '0')} ${period}`;
    const label = `${monthName(month)} ${day}, ${year} · ${time}`;
    flow.setSchedule({ year, month, day, time, label });
    setScheduleOpen(false);
  };

  const send = (kept: boolean) => {
    flow.setKept(kept);
    router.push('/holiday/sent' as Href);
  };

  return (
    <PhoneFrame glow={false} testID="gift-details">
      <ScreenHeader title="Your gift" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.giftCard}>
          <Text style={styles.kicker}>{gift.designer}</Text>
          <Text style={styles.name}>{gift.name}</Text>
          <Text style={styles.detail}>{gift.detail}</Text>
          <Text style={styles.metal}>{gift.metal}</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setDraft(flow.note);
            setNoteOpen(true);
          }}
          style={styles.row}
          testID="draft-note"
        >
          <View style={styles.rowCopy}>
            <Text style={styles.rowLabel}>Draft custom note</Text>
            <Text style={styles.rowValue} numberOfLines={2}>
              {flow.note ? flow.note : 'Write a line to go with the piece'}
            </Text>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setScheduleOpen(true)}
          style={styles.row}
          testID="schedule-send"
        >
          <View style={styles.rowCopy}>
            <Text style={styles.rowLabel}>Schedule send</Text>
            <Text style={styles.rowValue}>{flow.schedule ? flow.schedule.label : 'Choose a date and time'}</Text>
          </View>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton label="Send gift" onPress={() => send(false)} testID="send-gift" />
        <Pressable accessibilityRole="button" onPress={() => send(true)} style={styles.keep} testID="keep-gift">
          <Text style={styles.keepLabel}>Keep for myself</Text>
        </Pressable>
      </View>

      <Sheet onClose={() => setNoteOpen(false)} testID="note-sheet" title="A note" visible={noteOpen}>
        <TextInput
          multiline
          onChangeText={setDraft}
          placeholder="For the person who will open this."
          placeholderTextColor="#6E7C96"
          style={styles.input}
          testID="note-input"
          value={draft}
        />
        <PrimaryButton label="Save note" onPress={saveNote} testID="save-note" />
      </Sheet>

      <Sheet onClose={() => setScheduleOpen(false)} testID="schedule-sheet" title="Schedule send" visible={scheduleOpen}>
        <CalendarPicker
          day={day}
          month={month}
          onDay={setDay}
          onMonth={(nextYear, nextMonth) => {
            setYear(nextYear);
            setMonth(nextMonth);
            setDay(null);
          }}
          year={year}
        />
        <Text style={styles.timeLabel}>Time</Text>
        <View style={styles.timeRow}>
          <Stepper
            label="Hour"
            onPress={() => setHour((value) => (value === 12 ? 1 : value + 1))}
            value={String(hour)}
          />
          <Stepper
            label="Minute"
            onPress={() => setMinute((value) => (value + 15) % 60)}
            value={minute.toString().padStart(2, '0')}
          />
          <Stepper label="Period" onPress={() => setPeriod((value) => (value === 'AM' ? 'PM' : 'AM'))} value={period} />
        </View>
        <PrimaryButton
          disabled={day == null}
          label="Confirm time"
          onPress={confirmSchedule}
          testID="confirm-schedule"
        />
      </Sheet>
    </PhoneFrame>
  );
}

function Stepper({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <Text style={styles.stepperValue}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  missing: {
    ...sans('regular', 16),
    color: '#C7CAD1',
    padding: 20,
  },
  giftCard: {
    backgroundColor: '#17213B',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#24314F',
    padding: 18,
    gap: 6,
  },
  kicker: {
    ...sans('medium', 12),
    color: '#B8C5E6',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  name: {
    ...serif(28),
    color: '#FFFFFF',
  },
  detail: {
    ...sans('regular', 15),
    color: '#E6EAF2',
  },
  metal: {
    ...sans('regular', 13),
    color: '#8EA0BE',
  },
  row: {
    backgroundColor: '#17213B',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#24314F',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowCopy: {
    gap: 4,
  },
  rowLabel: {
    ...sans('medium', 16),
    color: '#FFFFFF',
  },
  rowValue: {
    ...sans('regular', 14),
    color: '#C7CAD1',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  keep: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  keepLabel: {
    ...sans('medium', 15),
    color: '#B8C5E6',
  },
  input: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2D3C64',
    backgroundColor: '#0E1528',
    color: '#FFFFFF',
    padding: 14,
    textAlignVertical: 'top',
    ...sans('regular', 16),
    marginBottom: 14,
  },
  timeLabel: {
    ...sans('medium', 13),
    color: '#C7CAD1',
    marginTop: 12,
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  stepper: {
    flex: 1,
    backgroundColor: '#0E1528',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2D3C64',
    paddingVertical: 10,
    alignItems: 'center',
  },
  stepperLabel: {
    ...sans('regular', 11),
    color: '#8EA0BE',
  },
  stepperValue: {
    ...serif(20),
    color: '#FFFFFF',
  },
});
