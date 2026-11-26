import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { JewelryGift } from '@/content/gifts';

export type GiftSchedule = {
  year: number;
  month: number;
  day: number;
  time: string;
  label: string;
};

export type GiftBox = { id: string; name: string; price: number };
export type Paper = 'ivory' | 'blush' | 'sage' | 'midnight';

type GiftFlowValue = {
  giftBox: GiftBox | null;
  setGiftBox: (box: GiftBox) => void;
  recipient: string;
  setRecipient: (name: string) => void;
  paper: Paper;
  setPaper: (paper: Paper) => void;
  selected: JewelryGift | null;
  note: string;
  schedule: GiftSchedule | null;
  kept: boolean;
  setSelected: (gift: JewelryGift) => void;
  setNote: (note: string) => void;
  setSchedule: (schedule: GiftSchedule | null) => void;
  setKept: (kept: boolean) => void;
  reset: () => void;
};

const GiftFlowContext = createContext<GiftFlowValue | null>(null);

export function GiftFlowProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<JewelryGift | null>(null);
  const [note, setNote] = useState('');
  const [schedule, setSchedule] = useState<GiftSchedule | null>(null);
  const [kept, setKept] = useState(false);
  const [giftBox, setGiftBox] = useState<GiftBox | null>(null);
  const [recipient, setRecipient] = useState('');
  const [paper, setPaper] = useState<Paper>('ivory');

  const value = useMemo(
    () => ({
      giftBox,
      setGiftBox,
      recipient,
      setRecipient,
      paper,
      setPaper,
      selected,
      note,
      schedule,
      kept,
      setSelected,
      setNote,
      setSchedule,
      setKept,
      reset: () => {
        setSelected(null);
        setNote('');
        setSchedule(null);
        setKept(false);
        setGiftBox(null);
        setRecipient('');
        setPaper('ivory');
      },
    }),
    [giftBox, kept, note, paper, recipient, schedule, selected],
  );

  return <GiftFlowContext.Provider value={value}>{children}</GiftFlowContext.Provider>;
}

export function useGiftFlow(): GiftFlowValue {
  const value = useContext(GiftFlowContext);
  if (!value) {
    throw new Error('useGiftFlow must be used inside GiftFlowProvider');
  }
  return value;
}
