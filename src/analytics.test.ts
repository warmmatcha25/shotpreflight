import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from './analytics';

describe('trackEvent', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('calls window.gtag("event", name, params) with the exact payload shape', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackEvent('screenshot_upload', { file_count: 2, device_preset: 'iphone-69', source: 'upload' });
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'screenshot_upload', {
      file_count: 2,
      device_preset: 'iphone-69',
      source: 'upload',
    });
  });

  it('defaults params to {} when omitted', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackEvent('export_download');
    expect(gtag).toHaveBeenCalledWith('event', 'export_download', {});
  });

  it('never throws when gtag is absent, not a function, or window is undefined', () => {
    vi.stubGlobal('window', {});
    expect(() => trackEvent('screenshot_upload', { file_count: 1 })).not.toThrow();
    vi.stubGlobal('window', { gtag: 'blocked' });
    expect(() => trackEvent('screenshot_upload', { file_count: 1 })).not.toThrow();
    vi.stubGlobal('window', undefined);
    expect(() => trackEvent('screenshot_upload', { file_count: 1 })).not.toThrow();
  });

  it('never throws when gtag itself throws (ad-blocker interference)', () => {
    vi.stubGlobal('window', {
      gtag: () => {
        throw new Error('blocked');
      },
    });
    expect(() => trackEvent('guide_cta_click', { guide_slug: 'sizes', destination: '/#check' })).not.toThrow();
  });

  it('forwards only the given privacy-safe params — no filenames or image data', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackEvent('preflight_check_complete', {
      file_count: 2,
      pass_count: 1,
      fail_count: 3,
      has_alpha_issue: true,
      has_size_issue: true,
    });
    const payload = JSON.stringify(gtag.mock.calls);
    expect(payload).not.toContain('.png');
    expect(payload).not.toContain('.jpeg');
    expect(payload).not.toContain('filename');
    expect(Object.keys(gtag.mock.calls[0][2]).sort()).toEqual([
      'fail_count',
      'file_count',
      'has_alpha_issue',
      'has_size_issue',
      'pass_count',
    ]);
  });
});

describe('public/ga.js guide CTA listener (CSP-safe, no inline handlers)', () => {
  const gaJs = readFileSync(new URL('../public/ga.js', import.meta.url), 'utf8');

  it('registers a delegated guide_cta_click listener', () => {
    expect(gaJs).toContain("addEventListener('click'");
    expect(gaJs).toContain("'guide_cta_click'");
    expect(gaJs).toContain("gtag('event'");
    expect(gaJs).toContain('guide_slug');
    expect(gaJs).toContain('destination');
    expect(gaJs).toContain('data-guide-cta');
  });

  it('contains no inline-handler or filename/PII plumbing', () => {
    expect(gaJs).not.toContain('onclick');
    expect(gaJs).not.toContain('file.name');
    expect(gaJs).not.toContain('FileReader');
  });
});
