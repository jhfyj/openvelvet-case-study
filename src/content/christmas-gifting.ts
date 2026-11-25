import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

/** Landing campaign. Claim opens the holiday box. */
export const christmasGifting: PopupConfig = {
  id: 'christmas-gifting',
  title: 'New holiday boxes drop',
  body: 'Our gift to you',
  variant: 'campaign',
  artwork: 'holiday-collage',
  cta: {
    label: 'Claim your free box',
    action: 'claim-free-box',
  },
  theme: {
    ...popupThemes.velvet,
    background: '#101624',
    foreground: '#F6F1EA',
    muted: '#C6A36A',
    ctaBackground: '#8E2436',
    ctaForeground: '#F6F1EA',
  },
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: true,
  },
};
