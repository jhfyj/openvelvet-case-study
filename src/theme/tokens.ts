/**
 * Shared tokens for OpenVelvet. Colors come from the brand palette in ./velvet.ts,
 * which was sampled from the real Boxes screen. Swap values there, not here.
 */
import { velvet } from './velvet';

export const colors = {
  ink: velvet.ink,
  surface: velvet.surface,
  surfaceRaised: velvet.surfaceRaised,
  chip: velvet.chip,
  line: velvet.surfaceBorder,
  text: velvet.text,
  label: velvet.label,
  muted: velvet.muted,
  accent: velvet.accent,
  overlay: velvet.scrim,
} as const;

export const typography = {
  size: {
    display: 34,
    title: 28,
    body: 16,
    label: 15,
    caption: 13,
  },
  lineHeight: {
    display: 40,
    title: 34,
    body: 22,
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
  lg: 28,
  pill: 999,
} as const;

/**
 * Popup themes. `midnight` is the app's own look. `frost` keeps the same layout
 * but cools the rim light, for campaigns that want a lighter, wintry feel.
 */
export const popupThemes = {
  midnight: {
    background: '#0B1122',
    foreground: velvet.text,
    muted: velvet.label,
    accent: velvet.ring,
    ctaBackground: velvet.chip,
    ctaForeground: velvet.text,
  },
  frost: {
    background: '#0B1426',
    foreground: velvet.text,
    muted: '#CFD8EA',
    accent: '#DDEBFF',
    ctaBackground: velvet.chip,
    ctaForeground: velvet.text,
  },
} as const;
