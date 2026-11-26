import essential from '../../assets/home/box-essential.png';
import grove from '../../assets/home/box-grove.png';
import atelier from '../../assets/home/box-atelier.png';
import maison from '../../assets/home/box-maison.png';
import heirloom from '../../assets/home/box-heirloom.png';

import { holidayBox } from './holiday-box';

export type BoxTier = {
  id: string;
  name: string;
  /** Buy price shown on the primary button. */
  price: number;
  minValue: number;
  maxValue: number;
  bestThisWeek: number;
  image: number;
  /**
   * Essential and Holiday Box are real tiers. The others are stand-ins so the
   * carousel, dots, and stats can move. Their names, prices, and colors are not final.
   */
  placeholder: boolean;
};

export const tiers: BoxTier[] = [
  {
    id: holidayBox.id,
    name: holidayBox.name,
    price: holidayBox.price,
    minValue: holidayBox.minValue,
    maxValue: holidayBox.maxValue,
    bestThisWeek: holidayBox.bestThisWeek,
    image: holidayBox.image,
    placeholder: false,
  },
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
];

/** Essential is the slide on launch. Holiday Box sits just to its left, where Claim in the popup takes you. */
export const landingTierIndex = Math.max(
  0,
  tiers.findIndex((tier) => tier.id === 'essential'),
);

export function formatDollars(value: number): string {
  return `$${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
