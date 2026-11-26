/**
 * OpenVelvet brand palette, sampled pixel by pixel from the Boxes home screenshot
 * (Figma: Open Velvet Feedback > Case Study > Flow > image 1, 393x852).
 * Use these instead of new hex values so every screen stays on the same palette.
 */
export const velvet = {
  /** Page background below the hero glow. */
  ink: '#080C16',
  /** Very top of the screen, above the glow. */
  inkTop: '#0A0E1A',
  /** Balance pill, avatar, small round controls. */
  chip: '#233259',
  chipBorder: '#2D3C64',
  chipBorderStrong: '#37476E',
  /** "What's inside?" pill, bug button, hairlines, cards. */
  surface: '#17213B',
  surfaceRaised: '#1C2847',
  surfaceBorder: '#24314F',
  hairline: '#17213B',
  /** Text. */
  text: '#FFFFFF',
  label: '#C7CAD1',
  muted: '#8E9AB4',
  /** Carousel dots. */
  dotIdle: '#4A6189',
  /** The light under the box: band color, ring rim, and its glow. */
  glowBand: '#364F7B',
  glowBandDeep: '#20304B',
  ring: '#BCD6FC',
  ringGlow: '#87A2DA',
  ringCore: '#E4EFFF',
  /** Periwinkle used on the add-funds button. */
  accent: '#B8C5E6',
  accentDeep: '#7E93CF',
  /** Tab bar. */
  tabBar: '#13151C',
  tabBorder: '#2D3343',
  tabActive: '#34373E',
  /** Dimmed layer behind popups and sheets. */
  scrim: 'rgba(4, 6, 12, 0.72)',
} as const;

/** The steel-blue glass of the Buy button, top to bottom. */
export const glossy = {
  colors: ['#DDE9F0', '#9BBFD2', '#79A1BB', '#4C7189', '#335165', '#365670', '#4F7690'] as const,
  locations: [0, 0.08, 0.2, 0.48, 0.66, 0.84, 1] as const,
  border: '#C5DCEC',
};

/** The same glass pill in holiday red, for the festive popup. */
export const glossyFestive = {
  colors: ['#FFD9D4', '#F29A92', '#D9606A', '#A82A39', '#7C1726', '#8A1E2E', '#B23A48'] as const,
  locations: [0, 0.08, 0.2, 0.48, 0.66, 0.84, 1] as const,
  sheen: 'rgba(255,196,188,',
};

/** Background of a full Velvet screen: the dark top, the blue band behind the box, then ink. */
export const screenGradient = {
  colors: ['#0A0E1A', '#0D1525', '#141F33', '#20304B', '#364F7B', '#172237', '#080C16', '#080C16'] as const,
  locations: [0, 0.16, 0.23, 0.31, 0.4, 0.5, 0.59, 1] as const,
};
