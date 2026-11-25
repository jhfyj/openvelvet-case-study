import { christmasGifting } from './christmas-gifting';
import { vaultArrival } from './vault-arrival';

export const campaigns = {
  'christmas-gifting': christmasGifting,
  'vault-arrival': vaultArrival,
} as const;

export type CampaignId = keyof typeof campaigns;

export { christmasGifting, vaultArrival };
