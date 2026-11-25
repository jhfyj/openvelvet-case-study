import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

import { holidayBox } from './holiday-box';

/** Landing campaign. Claim opens the holiday box. */
export const christmasGifting: PopupConfig = {
  id: 'christmas-gifting',
  variant: 'campaign',
  eyebrow: 'Holiday drop',
  title: 'New holiday boxes drop',
  body: 'Our gift to you',
  image: {
    source: holidayBox.image,
    alt: 'Red velvet holiday box tied with a white satin ribbon',
  },
  ambient: 'snow',
  cta: {
    label: 'Claim your free box',
    action: 'claim-free-box',
  },
  theme: { ...popupThemes.frost },
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: true,
  },
};
