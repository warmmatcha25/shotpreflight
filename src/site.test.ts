import { afterEach, describe, expect, it, vi } from 'vitest';
import { readAdConfig } from './config/ads';
import { mountAdSlots } from './components/adSlots';
import { pagePath, policyLinks, policyPages } from './pages';

function fakeElement(tag: string) {
  const children: unknown[] = [];
  return {
    tag, children, dataset: {}, setAttribute: vi.fn(),
    append: (child: unknown) => children.push(child),
    get childElementCount() { return children.length; },
  };
}

describe('optional advertising', () => {
  afterEach(() => vi.unstubAllGlobals());

  function fakeDocument() {
    const top = fakeElement('top');
    const bottom = fakeElement('bottom');
    const head = fakeElement('head');
    vi.stubGlobal('document', {
      getElementById: (id: string) => id === 'ad-top' ? top : bottom,
      createElement: fakeElement, head,
    });
    return { top, bottom, head };
  }

  it('renders no ad regions or requests without valid configuration', () => {
    const { top, bottom, head } = fakeDocument();
    const config = readAdConfig({ VITE_ADSENSE_CLIENT: ' ', VITE_ADSENSE_SLOT_TOP: '1' });
    expect(config.supportEmail).toBe('warmmatcha25@gmail.com');
    mountAdSlots(config);
    expect([top, bottom, head].map(element => element.childElementCount)).toEqual([0, 0, 0]);
  });

  it('mounts both Google units once and loads a single asynchronous script', () => {
    const { top, bottom, head } = fakeDocument();
    const google = { adsbygoogle: [] };
    vi.stubGlobal('window', google);
    const config = readAdConfig({
      VITE_ADSENSE_CLIENT: ' ca-pub-123 ',
      VITE_ADSENSE_SLOT_TOP: '111',
      VITE_ADSENSE_SLOT_BOTTOM: '222',
      VITE_ETHICALADS_PUBLISHER: 'shotpreflight',
    });
    mountAdSlots(config);
    mountAdSlots(config);
    expect(top.children).toMatchObject([{ children: [{ dataset: { adClient: 'ca-pub-123', adSlot: '111' } }] }]);
    expect(bottom.children).toMatchObject([{ children: [{ dataset: { adSlot: '222' } }] }]);
    expect(head.children).toMatchObject([{ tag: 'script', async: true, src: expect.stringContaining('client=ca-pub-123') }]);
    expect(google.adsbygoogle).toEqual([{}, {}]);
  });

  it('uses the bottom slot for EthicalAds or a sandboxed custom fallback', () => {
    const custom = '<a href="https://example.com" target="_blank">Sponsor</a>';
    const env = { VITE_CUSTOM_AD_HTML: custom, VITE_SUPPORT_EMAIL: ' help@example.com ' };
    const ethical = fakeDocument();
    mountAdSlots(readAdConfig({ ...env, VITE_ETHICALADS_PUBLISHER: 'shotpreflight' }));
    expect(ethical.bottom.children).toMatchObject([{ children: [{ dataset: { eaPublisher: 'shotpreflight', eaType: 'text' } }] }]);
    expect(ethical.head.children).toMatchObject([{ src: expect.stringContaining('media.ethicalads.io') }]);

    const fallback = fakeDocument();
    const config = readAdConfig({ ...env, VITE_ETHICALADS_PUBLISHER: '<invalid>' });
    expect(config.supportEmail).toBe('help@example.com');
    mountAdSlots(config);
    expect(fallback.head.children).toEqual([]);
    expect(fallback.bottom.children).toMatchObject([{ children: [{ tag: 'iframe', srcdoc: expect.stringContaining(custom) }] }]);
    const region = fallback.bottom.children[0] as ReturnType<typeof fakeElement>;
    const frame = region.children[0] as ReturnType<typeof fakeElement>;
    expect(frame.setAttribute).toHaveBeenCalledWith('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
  });
});

describe('public policies', () => {
  const pages = policyPages(readAdConfig({}).supportEmail);
  it('resolves all four footer links and accepts trailing slashes and index.html', () => {
    expect(policyLinks.map(({ path }) => path)).toEqual(['/privacy', '/terms', '/about', '/contact']);
    for (const { path } of policyLinks) {
      expect(pages[pagePath(path + '/')]?.title).toBeTruthy();
      expect(pages[pagePath(path + '/index.html')]?.body).toBeTruthy();
    }
  });

  it('discloses local processing, ad cookies and privacy choices, with contact information', () => {
    expect(pages['/privacy'].body).toMatch(/locally.*cookies.*My Ad Center.*EthicalAds Privacy Policy/s);
    expect(pages['/terms'].body).toContain('free to use');
    expect(pages['/about'].body).toContain('free forever');
    expect(pages['/contact'].body).toContain('mailto:warmmatcha25@gmail.com');
  });
});
