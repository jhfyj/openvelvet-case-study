import type { PopupConfig } from '@/components/popup/types';
import { popupThemes } from '@/theme/tokens';

import vaultPendant from '../../assets/placeholders/vault-pendant.png';

/** Second config, so the same popup can show a non-holiday campaign. */
export const vaultArrival: PopupConfig = {
  id: 'vault-arrival',
  title: 'A new piece is waiting in the vault',
  body: 'Something new is sitting in the vault. Open a velvet box and reveal a designer jewelry piece. Wear it, or sell it back.',
  image: {
    source: vaultPendant,
    alt: 'A simple sketch of a pendant on a chain',
  },
  cta: {
    label: 'Open a box',
    action: 'open-box',
  },
  theme: { ...popupThemes.ivory },
  dismiss: {
    backdrop: true,
    closeButton: true,
    swipe: false,
  },
};
