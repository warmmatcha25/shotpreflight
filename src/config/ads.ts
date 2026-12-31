import { supportEmailFor } from './support';

export type AdPlacement = 'top' | 'bottom';
export type AdSlot =
  | { network: 'adsense'; client: string; slot: string }
  | { network: 'ethicalads'; publisher: string }
  | { network: 'custom'; html: string };

export function readAdConfig(env: Record<string, string | undefined>) {
  const value = (name: string) => env[name]?.trim() || '';
  const client = value('VITE_ADSENSE_CLIENT');
  const publisher = value('VITE_ETHICALADS_PUBLISHER');
  const custom = value('VITE_CUSTOM_AD_HTML');
  const getGoogleSlot = (placement: AdPlacement): AdSlot | undefined => {
    const slot = value('VITE_ADSENSE_SLOT_' + placement.toUpperCase());
    if (/^ca-pub-\d+$/.test(client) && /^\d+$/.test(slot)) return { network: 'adsense', client, slot };
  };
  const top = getGoogleSlot('top');
  const bottom = getGoogleSlot('bottom');
  const fallback: AdSlot | undefined = /^[a-z0-9][a-z0-9_-]*$/i.test(publisher)
    ? { network: 'ethicalads', publisher }
    : custom ? { network: 'custom', html: custom } : undefined;
  return {
    // One contextual or house placement is enough when a Google unit is absent.
    slots: { top, bottom: bottom ?? fallback },
    supportEmail: supportEmailFor(env.VITE_SUPPORT_EMAIL),
  };
}

export const adConfig = readAdConfig(import.meta.env);
