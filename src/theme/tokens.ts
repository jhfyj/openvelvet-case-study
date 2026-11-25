/**
 * Placeholder brand tokens for OpenVelvet.
 * Swap these for the real palette and type once they are decided.
 * Nothing here is final.
 */

export const colors = {
  velvet: '#4A1228',
  velvetDeep: '#2C0B18',
  gold: '#B9925A',
  goldSoft: '#E4D2B0',
  cream: '#F7F1EA',
  ivory: '#FFFBF7',
  ink: '#1C1416',
  muted: '#7A656A',
  line: '#E6D9D2',
  overlay: 'rgba(28, 20, 22, 0.56)',
} as const;

export const typography = {
  family: {
    /** Placeholder serif. Replace with the brand display face. */
    display: 'Georgia',
    /** Placeholder. `undefined` uses the platform sans. */
    body: undefined,
  },
  size: {
    display: 34,
    title: 26,
    body: 16,
    label: 15,
    caption: 13,
  },
  lineHeight: {
    display: 40,
    title: 32,
    body: 23,
    label: 20,
    caption: 18,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

/** Two starter popup themes. Campaigns pick one, or pass their own overrides. */
export const popupThemes = {
  ivory: {
    background: colors.ivory,
    foreground: colors.ink,
    muted: colors.muted,
    accent: colors.velvet,
    ctaBackground: colors.velvet,
    ctaForeground: colors.cream,
  },
  velvet: {
    background: colors.velvet,
    foreground: colors.cream,
    muted: colors.goldSoft,
    accent: colors.gold,
    ctaBackground: colors.gold,
    ctaForeground: colors.velvetDeep,
  },
} as const;
