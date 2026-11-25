import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

import essential from '../../assets/home/box-essential.png';

/**
 * Second config on the same popup: a non-holiday announcement with different art,
 * copy, CTA, light, and dismissal rules (no swipe, so it has to be closed on purpose).
 */
export const vaultArrival: PopupConfig = {
  id: 'vault-arrival',
  variant: 'campaign',
  eyebrow: 'New in the vault',
  title: 'A new piece is waiting',
  body: 'Open a velvet box and reveal a designer piece. Wear it, or sell it back.',
  image: {
    source: essential,
    alt: 'Blue-grey velvet Essential box',
  },
  ambient: 'sparkles',
  cta: {
    label: 'Open a box',
    action: 'open-box',
  },
  theme: { ...popupThemes.midnight },
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: false,
  },
};
