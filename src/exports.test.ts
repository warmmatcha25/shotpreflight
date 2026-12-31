import { afterEach, describe, expect, it, vi } from 'vitest';
import { unzipSync } from 'fflate';
import { exportPath, parseCaptions } from './captions';
import { renderShot, zipBuilder } from './images';
import { sizesFor, targets } from './preflight';

describe('free exports', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['duo-outer', [1398, 2034], 'image/png'],
    ['duo-inner', [2007, 2853], 'image/jpeg'],
  ] as const)('renders %s at the exact output size, preserving proportions and adding no watermark', async (id, dimensions, type) => {
    const ctx = { fillRect: vi.fn(), beginPath: vi.fn(), rect: vi.fn(), clip: vi.fn(), save: vi.fn(), restore: vi.fn(), drawImage: vi.fn(), fillText: vi.fn() };
    const canvas = {
      width: 0, height: 0, getContext: vi.fn(() => ctx),
      toBlob: (callback: (blob: Blob) => void, mime: string) => {
        expect([canvas.width, canvas.height]).toEqual(dimensions);
        callback(new Blob(['test'], { type: mime }));
      },
    };
    vi.stubGlobal('document', { createElement: () => canvas });
    const image = { width: 500, height: 700 } as ImageBitmap;
    const size = sizesFor(targets.find(target => target.id === id)!, false)[0];
    const blob = await renderShot(image, { size, mode: 'cover', background: 'solid', color: '#000000', frame: true, type });
    expect(blob.type).toBe(type);
    expect(ctx.rect.mock.calls[0][0]).toBeGreaterThan(0);
    const [, , , width, height] = ctx.drawImage.mock.calls[0];
    expect(width / height).toBeCloseTo(500 / 700);
    expect(ctx.fillText).not.toHaveBeenCalled();
  });

  it('creates batch and localized ZIPs with entries for every supported display', async () => {
    const batch = zipBuilder();
    const localized = zipBuilder();
    const png = new Blob([Uint8Array.of(1)], { type: 'image/png' });
    const captions = parseCaptions('locale,slide1\nen-US,Welcome\nko,환영합니다', 1);
    for (const target of targets) {
      await batch.add(exportPath(target.id, 'shot.png', 0), png);
      for (const { locale } of captions) {
        await localized.add(exportPath(target.id, 'shot.png', 0, locale), png);
      }
    }
    const entries = async (blob: Blob) => Object.keys(unzipSync(new Uint8Array(await blob.arrayBuffer())));
    expect(await entries(batch.finish())).toEqual(targets.map(({ id }) => id + '/shot.png'));
    expect(await entries(localized.finish())).toEqual(targets.flatMap(({ id }) => captions.map(({ locale }) => locale + '/' + id + '/01.png')));
  });
});
