import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

import velvetGiftBox from '../../assets/placeholders/velvet-gift-box.png';

/** First use case: a holiday velvet gift box. The unwrap action is only an id for now. */
export const christmasGifting: PopupConfig = {
  id: 'christmas-gifting',
  title: 'A velvet box, tied for the holidays',
  body: 'A sealed velvet box, wrapped for the season. Open it to reveal a real jewelry piece. Ship it home, or sell it back.',
  image: {
    source: velvetGiftBox,
    alt: 'A closed velvet gift box with a gold ribbon',
  },
  cta: {
    label: 'Unwrap the gift',
    action: 'unwrap-gift',
  },
  theme: { ...popupThemes.velvet },
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: true,
  },
};
