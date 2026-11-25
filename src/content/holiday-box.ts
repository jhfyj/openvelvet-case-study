import image from '../../assets/home/box-holiday.png';

/** Display name, price, and art for the seasonal box. Alternates are noted, not shown. */
export const holidayBox = {
  id: 'holiday-box',
  name: 'Holiday Box',
  price: 40,
  minValue: 22,
  maxValue: 1200,
  bestThisWeek: 84,
  /** Same cutout slot as the other tiers: 727×554, transparent ground. */
  image,
  /** Velvet Noel, Rouge Ribbon, Winter Keepsake, Frosted Vault, Ivory Bow. */
  alternates: ['Velvet Noel', 'Rouge Ribbon', 'Winter Keepsake', 'Frosted Vault', 'Ivory Bow'],
} as const;
