import essential from '../../assets/home/box-essential.png';
import grove from '../../assets/home/box-grove.png';
import atelier from '../../assets/home/box-atelier.png';
import maison from '../../assets/home/box-maison.png';
import heirloom from '../../assets/home/box-heirloom.png';

import { advent } from './advent';

export type BoxTier = {
  id: string;
  name: string;
  /** Buy price shown on the primary button. */
  price: number;
  minValue: number;
  maxValue: number;
  bestThisWeek: number;
  /** Box art. The advent calendar is drawn live instead, so it has none. */
  image?: number;
  /**
   * Essential and the Velvet Advent are real tiers. The others are stand-ins so the
   * carousel, dots, and stats can move. Their names, prices, and colors are not final.
   */
  placeholder: boolean;
};

export const tiers: BoxTier[] = [
  {
    id: 'essential',
    name: 'Essential',
    price: 50,
    minValue: 24,
    maxValue: 1000,
    bestThisWeek: 68,
    image: essential,
    placeholder: false,
  },
  {
    id: 'grove',
    name: 'Grove',
    price: 90,
    minValue: 36,
    maxValue: 1800,
    bestThisWeek: 110,
    image: grove,
    placeholder: true,
  },
  {
    id: 'atelier',
    name: 'Atelier',
    price: 180,
    minValue: 70,
    maxValue: 4000,
    bestThisWeek: 220,
    image: atelier,
    placeholder: true,
  },
  {
    id: 'maison',
    name: 'Maison',
    price: 350,
    minValue: 120,
    maxValue: 8000,
    bestThisWeek: 410,
    image: maison,
    placeholder: true,
  },
  {
    id: 'heirloom',
    name: 'Heirloom',
    price: 700,
    minValue: 240,
    maxValue: 15000,
    bestThisWeek: 860,
    image: heirloom,
    placeholder: true,
  },
  {
    id: 'advent',
    name: advent.name,
    price: advent.pricePerDay,
    minValue: 44,
    maxValue: 1000,
    bestThisWeek: 460,
    placeholder: false,
  },
];

/** Essential is the slide on launch, first in the row like the screenshot. The Velvet Advent is last. */
const requestedTier =
  typeof window !== 'undefined' ? /[?&]tier=([a-z-]+)/.exec(window.location?.search ?? '')?.[1] : undefined;

/** On web, ?tier=advent lands on another slide, for screenshots. */
export const landingTierIndex = Math.max(
  0,
  tiers.findIndex((tier) => tier.id === (requestedTier ?? 'essential')),
);

export function formatDollars(value: number): string {
  return `$${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
