import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

import { holidayBox } from './holiday-box';

/** Landing campaign. Claim opens the holiday box. */
export const christmasGifting: PopupConfig = {
  id: 'christmas-gifting',
  variant: 'campaign',
  title: 'New holiday boxes drop',
  body: 'Our gift to you',
  image: {
    source: holidayBox.image,
    alt: 'Red velvet holiday box tied with a white satin ribbon',
  },
  ambient: 'snow',
  halo: 'festive',
  cta: {
    label: 'Claim your free box',
    action: 'claim-free-box',
  },
  theme: { ...popupThemes.festive },
  // A centered popover, not a sheet: no grab bar and no drag to dismiss.
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: false,
  },
};
