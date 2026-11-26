import { vaultArrival } from './vault-arrival';

/** Campaigns on the shared popup. The advent drop has its own full-height takeover in components/advent. */
export const campaigns = {
  'vault-arrival': vaultArrival,
} as const;

export type CampaignId = keyof typeof campaigns;

export { vaultArrival };
