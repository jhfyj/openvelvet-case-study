export type JewelryGift = {
  id: string;
  name: string;
  designer: string;
  detail: string;
  metal: string;
};

/** Pieces inside the holiday box. A shop edit, not the Showroom tab. */
export const holidayGifts: JewelryGift[] = [
  {
    id: 'solitaire-hoops',
    name: 'Solitaire hoops',
    designer: 'Atelier Lune',
    detail: '18k gold hoops, each set with a single brilliant.',
    metal: '18k gold',
  },
  {
    id: 'noir-signet',
    name: 'Noir signet',
    designer: 'Maison Cendre',
    detail: 'A polished onyx face on a slim signet band.',
    metal: 'Sterling and onyx',
  },
  {
    id: 'pearl-station',
    name: 'Pearl station',
    designer: 'Isle & Co.',
    detail: 'A fine chain with three evenly spaced pearls.',
    metal: '14k gold',
  },
  {
    id: 'garnet-drops',
    name: 'Garnet drops',
    designer: 'Rouge Studio',
    detail: 'Deep garnets on a short gold wire.',
    metal: '14k gold',
  },
  {
    id: 'ivory-cuff',
    name: 'Ivory cuff',
    designer: 'OpenVelvet',
    detail: 'A wide cuff in cream enamel with a gold rim.',
    metal: 'Enamel and gold',
  },
  {
    id: 'line-bracelet',
    name: 'Line bracelet',
    designer: 'Field & Gold',
    detail: 'A single row of small stones on a flexible line.',
    metal: '18k gold',
  },
];
