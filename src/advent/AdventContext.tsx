import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { advent } from '@/content/advent';

type AdventState = {
  today: number;
  opened: ReadonlySet<number>;
  isOpened: (day: number) => boolean;
  /** Days that can be opened right now. Future days stay locked unless the rest was bought. */
  isUnlocked: (day: number) => boolean;
  openDay: (day: number) => void;
  openAll: () => void;
};

const AdventContext = createContext<AdventState | null>(null);

export function AdventProvider({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState<ReadonlySet<number>>(() => new Set(advent.openedBefore));

  const openDay = useCallback((day: number) => {
    setOpened((prev) => {
      const next = new Set(prev);
      next.add(day);
      return next;
    });
  }, []);

  const openAll = useCallback(() => {
    setOpened(new Set(Array.from({ length: 24 }, (_, i) => i + 1)));
  }, []);

  const value = useMemo<AdventState>(
    () => ({
      today: advent.today,
      opened,
      isOpened: (day) => opened.has(day),
      isUnlocked: (day) => opened.has(day) || day <= advent.today,
      openDay,
      openAll,
    }),
    [opened, openDay, openAll],
  );

  return <AdventContext.Provider value={value}>{children}</AdventContext.Provider>;
}

export function useAdvent(): AdventState {
  const value = useContext(AdventContext);
  if (!value) throw new Error('useAdvent must be used inside AdventProvider');
  return value;
}
