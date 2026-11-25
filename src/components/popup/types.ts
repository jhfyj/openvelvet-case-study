import type { ImageProps } from 'expo-image';

/**
 * Colors a campaign can override. Omitted fields fall back to the ivory theme.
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
  image?: PopupImage;
  cta?: PopupCta;
  theme?: Partial<PopupTheme>;
  /** Omitted flags default to on. */
  dismiss?: Partial<PopupDismissOptions>;
  /**
   * `standard` is the original card. `campaign` is the landing layout:
   * artwork on top, title, subtitle, capsule CTA, circular close.
   */
  variant?: 'standard' | 'campaign';
  /** Built-in artwork id. Campaigns stay data; the popup maps the id to art. */
  artwork?: 'holiday-collage';
};
