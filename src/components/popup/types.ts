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
};
