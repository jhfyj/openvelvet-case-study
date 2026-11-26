import type { ImageProps } from 'expo-image';

/**
 * Colors a campaign can override. Omitted fields fall back to the midnight theme.
 * `accent` tints the light rim under the box art.
 */
export type PopupTheme = {
  background: string;
  foreground: string;
  muted: string;
  accent: string;
  ctaBackground: string;
  ctaForeground: string;
  /** Five-stop top-to-bottom gradient behind the art. */
  stage?: readonly string[];
  /** Card outline. */
  border?: string;
  /** The dim layer over the app while the popup is open. */
  scrim?: string;
  /**
   * A colored glow that washes over the whole screen as the popup opens, so the
   * app's atmosphere shifts with the campaign. Three stops, top to bottom.
   */
  atmosphere?: readonly string[];
  /** Color of the main button. Defaults to the steel-blue glass pill. */
  ctaTone?: 'velvet' | 'festive';
};

export type PopupImage = {
  source: NonNullable<ImageProps['source']>;
  /** Spoken name for the image, and the fallback label if it fails to load. */
  alt: string;
};

/**
 * What the button does. This is an id, not a function, so a config can stay
 * plain data. The screen that opens the popup decides what the id means.
 */
export type PopupCta = {
  label: string;
  action: string;
};

export type PopupDismissOptions = {
  /** Tap the dimmed backdrop. */
  backdrop: boolean;
  /** Show a Close control. */
  closeButton: boolean;
  /** Drag the card downward. */
  swipe: boolean;
};

/**
 * Everything the popup needs to render one campaign.
 * Add fields here when a campaign needs them. Keep behavior in the component.
 */
export type PopupConfig = {
  id: string;
  title: string;
  body: string;
  /** Small pill above the title, like "Holiday drop". */
  eyebrow?: string;
  /** Box or product art. In the campaign layout it sits on the lit platform. */
  image?: PopupImage;
  cta?: PopupCta;
  theme?: Partial<PopupTheme>;
  /** Omitted flags default to on. */
  dismiss?: Partial<PopupDismissOptions>;
  /**
   * `campaign` is the branded layout: art on the lit platform, eyebrow, serif title,
   * glossy CTA, round close. `standard` is a plain text card.
   */
  variant?: 'standard' | 'campaign';
  /** Extra motion behind the art. */
  ambient?: 'snow' | 'sparkles';
  /** Jewelry pieces drifting around the art, like the gift box popup. */
  floatingJewelry?: boolean;
  /** Color of the lit platform under the art. Defaults to the brand's steel blue. */
  halo?: 'velvet' | 'festive';
};
