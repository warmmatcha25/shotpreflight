import { describe, expect, it } from 'vitest';
import { unzipSync, zipSync } from 'fflate';
import { exportPath, parseCaptions, uniquePath } from './captions';
import { wrapText } from './images';
import { fileFormat, hasTransparentPixels, pngHasAlpha, targets, validate } from './preflight';

const phone = targets[0];
const duo = targets.find(target => target.id === 'duo-outer')!;
const shot = { format: 'PNG' as const, width: 1290, height: 2796, alphaChannel: false, transparent: false };
const png = (type: number, transparency = false) => {
  const bytes = new Uint8Array(transparency ? 47 : 33);
  bytes.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);
  bytes[25] = type;
  if (transparency) bytes.set([0,0,0,2,116,82,78,83], 33);
  return bytes;
};

describe('pixel and format validation', () => {
  it('passes exact portrait dimensions', () => expect(validate(shot, phone).pass).toBe(true));
  it('fails a 1px width difference with a signed delta', () => {
    expect(validate({ ...shot, width: 1291 }, phone)).toMatchObject({ pass: false, errors: [expect.stringContaining('Off by +1px width')] });
  });
  it('passes exact swapped landscape dimensions', () => expect(validate({ ...shot, width: 2796, height: 1290 }, phone).pass).toBe(true));
  it('warns when a standard iPhone screenshot is checked against Duo', () => {
    expect(validate(shot, duo).warning).toContain('Duo simulator');
    expect(validate({ ...shot, width: 1398, height: 2034 }, duo)).toMatchObject({ pass: true, warning: '' });
  });
  it('rejects a correctly sized WebP file', () => {
    const format = fileFormat(new TextEncoder().encode('RIFFabcdWEBP'));
    expect(format).toBe('WebP');
    expect(validate({ ...shot, format }, phone).errors[0]).toContain('Unsupported format');
  });
});

describe('alpha', () => {
  it('identifies RGBA, grayscale alpha and tRNS, and passes opaque RGB headers', () => {
    expect(pngHasAlpha(png(6))).toBe(true);
    expect(pngHasAlpha(png(4))).toBe(true);
    expect(pngHasAlpha(png(3, true))).toBe(true);
    expect(pngHasAlpha(png(2))).toBe(false);
  });
  it('scans only alpha samples and treats partially transparent pixels as transparent', () => {
    expect(hasTransparentPixels(Uint8ClampedArray.of(0, 4, 7, 255))).toBe(false);
    expect(hasTransparentPixels(Uint8ClampedArray.of(0, 4, 7, 255, 0, 4, 7, 254))).toBe(true);
    expect(validate({ ...shot, alphaChannel: true }, phone).errors).toContain('Alpha channel detected');
  });
});

describe('caption CSV and ZIP paths', () => {
  it('reads BOM, CRLF, escaped quotes, multiline fields and commas', () => {
    expect(parseCaptions('\uFEFFlocale,slide1,slide2\r\nen-US,"Hi, \"\"team\"\"","Line 1\r\nLine 2"', 2)).toEqual([
      { locale: 'en-US', slides: ['Hi, "team"', 'Line 1\nLine 2'] },
    ]);
  });
  it('rejects duplicate locales, malformed quoting and column count mismatches', () => {
    expect(() => parseCaptions('locale,slide1\nen-US,First\nen-us,Second', 1)).toThrow(/Duplicate locale/);
    expect(() => parseCaptions('locale,slide1\nen-US,"Bad', 1)).toThrow(/closing quote/);
    expect(() => parseCaptions('locale,slide1\nen-US,One,Two', 1)).toThrow(/exactly 1/);
  });
  it('archives files under device and locale/device paths without overwriting duplicates', () => {
    const used = new Set<string>();
    const paths = [
      uniquePath(exportPath('iphone-69', 'Dashboard.jpeg', 0), used),
      uniquePath(exportPath('iphone-69', 'Dashboard.png', 1), used),
      uniquePath(exportPath('duo-inner', 'Dashboard.jpeg', 0, 'ja'), used),
    ];
    const zip = zipSync(Object.fromEntries(paths.map(path => [path, Uint8Array.of(1)])));
    expect(Object.keys(unzipSync(zip))).toEqual(['iphone-69/Dashboard.png', 'iphone-69/Dashboard-2.png', 'ja/duo-inner/01.png']);
  });
});

describe('unicode text and file names', () => {
  const ctx = { measureText: (text: string) => ({ width: Array.from(new Intl.Segmenter().segment(text)).length * 10 }) } as CanvasRenderingContext2D;
  it('never splits an emoji sequence across lines', () => {
    expect(wrapText(ctx, '👨‍👩‍👧🇰🇷👨‍👩‍👧', 20)).toEqual(['👨‍👩‍👧🇰🇷', '👨‍👩‍👧']);
  });
  it('does not start a line with Japanese punctuation', () => {
    expect(wrapText(ctx, 'あいう。', 30)).toEqual(['あい', 'う。']);
  });
  it('parses Korean, Japanese and emoji captions', () => {
    expect(parseCaptions('locale,slide1\nko,"안녕, 세상 🚀"\nja,一日を計画', 1).map(row => row.slides[0])).toEqual(['안녕, 세상 🚀', '一日を計画']);
  });
  it('keeps decomposed macOS file names intact', () => {
    expect(exportPath('iphone-69', 'ガイド.png'.normalize('NFD'), 0)).toBe('iphone-69/ガイド.png');
  });
});
