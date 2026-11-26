/**
 * The Velvet Advent: a real advent calendar, not a box.
 * 24 numbered drawers of mixed sizes packed edge to edge in a bento grid,
 * velvet outside, a few steel-foil drawers, and VELVET spelled across six big drawers.
 * Reference: Jen's photo of the Armani beauty calendar (uploads/IMG_2830.jpeg).
 */

export type Rarity = 'Core' | 'Rare' | 'Exclusive' | 'Grail';
export type JewelKind = 'ring' | 'studs' | 'drops' | 'pendant' | 'bangle' | 'hoops';
export type Metal = 'silver' | 'gold' | 'rose';

export type AdventItem = {
  day: number;
  name: string;
  designer: string;
  kind: JewelKind;
  metal: Metal;
  gem: string;
  value: number;
  rarity: Rarity;
};

export type AdventDrawer = {
  day: number;
  /** Grid cell of the top-left corner, on a 6 x 10 grid. */
  col: number;
  row: number;
  /** Span in cells. */
  w: number;
  h: number;
  finish: 'velvet' | 'foil';
  letter?: string;
};

export const advent = {
  name: 'Velvet Advent',
  cols: 6,
  rows: 10,
  /** Demo date: Dec 6. Days 1 to 5 were opened earlier, one a day. */
  today: 6,
  openedBefore: [1, 2, 3, 4, 5],
  pricePerDay: 45,
  /** Per-drawer price when the rest of the calendar is opened at once. */
  priceAllPerDay: 40,
  month: 'Dec',
} as const;

/** Bento layout. Every cell of the 6 x 10 grid is covered exactly once. */
export const drawers: AdventDrawer[] = [
  { day: 10, col: 0, row: 0, w: 2, h: 1, finish: 'foil' },
  { day: 17, col: 2, row: 0, w: 1, h: 2, finish: 'velvet' },
  { day: 18, col: 3, row: 0, w: 3, h: 1, finish: 'velvet' },
  { day: 20, col: 0, row: 1, w: 2, h: 2, finish: 'velvet', letter: 'V' },
  { day: 1, col: 3, row: 1, w: 2, h: 2, finish: 'velvet', letter: 'E' },
  { day: 2, col: 5, row: 1, w: 1, h: 3, finish: 'foil' },
  { day: 21, col: 2, row: 2, w: 1, h: 2, finish: 'velvet' },
  { day: 4, col: 0, row: 3, w: 2, h: 1, finish: 'foil' },
  { day: 8, col: 3, row: 3, w: 1, h: 1, finish: 'velvet' },
  { day: 9, col: 4, row: 3, w: 1, h: 1, finish: 'velvet' },
  { day: 13, col: 0, row: 4, w: 1, h: 3, finish: 'velvet' },
  { day: 19, col: 1, row: 4, w: 2, h: 1, finish: 'velvet' },
  { day: 6, col: 3, row: 4, w: 1, h: 1, finish: 'foil' },
  { day: 15, col: 4, row: 4, w: 2, h: 2, finish: 'velvet', letter: 'L' },
  { day: 3, col: 1, row: 5, w: 2, h: 2, finish: 'velvet', letter: 'V' },
  { day: 16, col: 3, row: 5, w: 1, h: 2, finish: 'velvet' },
  { day: 22, col: 4, row: 6, w: 2, h: 2, finish: 'velvet', letter: 'E' },
  { day: 5, col: 0, row: 7, w: 2, h: 2, finish: 'velvet', letter: 'T' },
  { day: 24, col: 2, row: 7, w: 1, h: 3, finish: 'velvet' },
  { day: 7, col: 3, row: 7, w: 1, h: 2, finish: 'foil' },
  { day: 11, col: 4, row: 8, w: 2, h: 1, finish: 'foil' },
  { day: 23, col: 0, row: 9, w: 2, h: 1, finish: 'foil' },
  { day: 12, col: 3, row: 9, w: 1, h: 1, finish: 'velvet' },
  { day: 14, col: 4, row: 9, w: 2, h: 1, finish: 'velvet' },
];

/** What sits in each drawer. Names and designers are placeholders for the case study. */
export const adventItems: AdventItem[] = [
  { day: 1, name: 'Pearl drop earrings', designer: 'Atelier Noor', kind: 'drops', metal: 'gold', gem: '#F3EEE6', value: 68, rarity: 'Core' },
  { day: 2, name: 'Moonstone studs', designer: 'Sora Studio', kind: 'studs', metal: 'silver', gem: '#DCE6F5', value: 52, rarity: 'Core' },
  { day: 3, name: 'Fine curb bangle', designer: 'Halden', kind: 'bangle', metal: 'silver', gem: '#C9D6EA', value: 74, rarity: 'Core' },
  { day: 4, name: 'Mini gold hoops', designer: 'Ore & Ash', kind: 'hoops', metal: 'gold', gem: '#F2D58A', value: 46, rarity: 'Core' },
  { day: 5, name: 'Opal pendant', designer: 'Lumen Row', kind: 'pendant', metal: 'rose', gem: '#E9D7F2', value: 96, rarity: 'Rare' },
  { day: 6, name: 'Sapphire halo ring', designer: 'Maison Ivo', kind: 'ring', metal: 'silver', gem: '#3D5FD1', value: 142, rarity: 'Rare' },
  { day: 7, name: 'Garnet studs', designer: 'Atelier Noor', kind: 'studs', metal: 'gold', gem: '#9B1C31', value: 58, rarity: 'Core' },
  { day: 8, name: 'Pavé tennis bangle', designer: 'Halden', kind: 'bangle', metal: 'silver', gem: '#F4F8FF', value: 420, rarity: 'Exclusive' },
  { day: 9, name: 'Emerald drops', designer: 'Sora Studio', kind: 'drops', metal: 'gold', gem: '#1E8A5A', value: 88, rarity: 'Rare' },
  { day: 10, name: 'Twisted hoops', designer: 'Ore & Ash', kind: 'hoops', metal: 'silver', gem: '#DCE6F5', value: 44, rarity: 'Core' },
  { day: 11, name: 'Initial pendant', designer: 'Lumen Row', kind: 'pendant', metal: 'gold', gem: '#F2D58A', value: 62, rarity: 'Core' },
  { day: 12, name: 'Rose quartz ring', designer: 'Maison Ivo', kind: 'ring', metal: 'rose', gem: '#F2B8C6', value: 70, rarity: 'Core' },
  { day: 13, name: 'Aquamarine pendant', designer: 'Halden', kind: 'pendant', metal: 'silver', gem: '#8FD3E8', value: 118, rarity: 'Rare' },
  { day: 14, name: 'Baroque pearl hoops', designer: 'Atelier Noor', kind: 'hoops', metal: 'gold', gem: '#F3EEE6', value: 64, rarity: 'Core' },
  { day: 15, name: 'Ruby cocktail ring', designer: 'Maison Ivo', kind: 'ring', metal: 'gold', gem: '#C2183B', value: 380, rarity: 'Exclusive' },
  { day: 16, name: 'Onyx studs', designer: 'Ore & Ash', kind: 'studs', metal: 'silver', gem: '#22252E', value: 48, rarity: 'Core' },
  { day: 17, name: 'Tanzanite drops', designer: 'Sora Studio', kind: 'drops', metal: 'silver', gem: '#5B4FC9', value: 132, rarity: 'Rare' },
  { day: 18, name: 'Gold signet ring', designer: 'Halden', kind: 'ring', metal: 'gold', gem: '#E2B860', value: 84, rarity: 'Core' },
  { day: 19, name: 'Chain bangle', designer: 'Lumen Row', kind: 'bangle', metal: 'rose', gem: '#F4CABA', value: 56, rarity: 'Core' },
  { day: 20, name: 'Solitaire pendant', designer: 'Maison Ivo', kind: 'pendant', metal: 'silver', gem: '#F4F8FF', value: 460, rarity: 'Exclusive' },
  { day: 21, name: 'Citrine studs', designer: 'Atelier Noor', kind: 'studs', metal: 'gold', gem: '#F0A928', value: 54, rarity: 'Core' },
  { day: 22, name: 'Sapphire hoops', designer: 'Sora Studio', kind: 'hoops', metal: 'silver', gem: '#2F4FBF', value: 112, rarity: 'Rare' },
  { day: 23, name: 'Pearl ring', designer: 'Lumen Row', kind: 'ring', metal: 'rose', gem: '#F3EEE6', value: 66, rarity: 'Core' },
  { day: 24, name: 'Diamond eternity ring', designer: 'Maison Ivo', kind: 'ring', metal: 'silver', gem: '#F4F8FF', value: 1000, rarity: 'Grail' },
];

export function itemForDay(day: number): AdventItem {
  return adventItems.find((item) => item.day === day) ?? adventItems[0];
}

/** Advent odds next to a regular box. Shown as "Exclusive drop rates". */
export const dropRates: { rarity: Rarity; advent: string; regular: string }[] = [
  { rarity: 'Grail', advent: '1%', regular: '0.2%' },
  { rarity: 'Exclusive', advent: '8%', regular: '2%' },
  { rarity: 'Rare', advent: '27%', regular: '18%' },
  { rarity: 'Core', advent: '64%', regular: '80%' },
];

export function remainingPrice(opened: number): number {
  return (24 - opened) * advent.priceAllPerDay;
}
