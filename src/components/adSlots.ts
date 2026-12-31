import type { AdPlacement, readAdConfig } from '../config/ads';

const scripts = new Set<string>();

function loadScript(src: string) {
  if (scripts.has(src)) return;
  scripts.add(src);
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.crossOrigin = 'anonymous';
  document.head.append(script);
}

export function mountAdSlots({ slots }: ReturnType<typeof readAdConfig>) {
  for (const placement of ['top', 'bottom'] as const satisfies readonly AdPlacement[]) {
    const slot = slots[placement];
    const host = document.getElementById('ad-' + placement);
    if (!slot || !host || host.childElementCount) continue;

    const region = document.createElement('aside');
    region.className = 'shell ad-slot ad-slot-' + slot.network;
    region.setAttribute('aria-label', 'Advertisement');
    host.append(region);

    if (slot.network === 'adsense') {
      const unit = document.createElement('ins');
      unit.className = 'adsbygoogle';
      unit.dataset.adClient = slot.client;
      unit.dataset.adSlot = slot.slot;
      region.append(unit);

      const google = window as Window & { adsbygoogle?: Record<string, never>[] };
      try {
        (google.adsbygoogle ??= []).push({});
        loadScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + slot.client);
      } catch {
        // Advertising failures must not interrupt the workspace.
      }
    } else if (slot.network === 'ethicalads') {
      const unit = document.createElement('div');
      unit.dataset.eaPublisher = slot.publisher;
      unit.dataset.eaType = 'text';
      region.append(unit);
      loadScript('https://media.ethicalads.io/media/client/ethicalads.min.js');
    } else {
      const banner = document.createElement('iframe');
      banner.title = 'Sponsored banner';
      banner.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
      banner.srcdoc = '<!doctype html><html lang="en"><meta charset="utf-8">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">' +
        '<style>body{margin:0;font:14px system-ui;color:#18251d}a{color:inherit}</style><p>Sponsored</p>' + slot.html;
      region.append(banner);
    }
  }
}
