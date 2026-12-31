import specs from './data/specs.json';

export type Size = [number, number];
export type Target = { id: string; label: string; duo?: boolean; portrait: number[][] };
export type Format = 'PNG' | 'JPEG' | 'WebP' | 'AVIF' | 'GIF' | 'Unknown';
export type Inspection = { format: Format; width: number; height: number; alphaChannel: boolean; transparent: boolean; error?: string };

export const targets: Target[] = specs.targets;
export { specs };
export const sizeLabel = ([w, h]: Size) => w + '×' + h;
export const duoWarning = 'Standard iPhone screenshots are about 0.46 width-to-height, while Duo is about 0.69–0.70. Avoid stretching or cropping a standard capture to simulate Duo. Capture your app in the matching Duo simulator for the actual layout.';

export function sizesFor(target: Target, landscape: boolean): Size[] {
  return target.portrait.map(([w, h]) => landscape ? [h, w] : [w, h]);
}

export function fileFormat(bytes: Uint8Array): Format {
  const ascii = (offset: number, length: number) => String.fromCharCode(...bytes.subarray(offset, offset + length));
  if ([137,80,78,71,13,10,26,10].every((byte, i) => bytes[i] === byte)) return 'PNG';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'JPEG';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') return 'WebP';
  if (ascii(4, 4) === 'ftyp') {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 8; i + 4 <= Math.min(bytes.length, view.getUint32(0)); i += 4) {
      if (i !== 12 && ['avif', 'avis'].includes(ascii(i, 4))) return 'AVIF';
    }
  }
  if (['GIF87a', 'GIF89a'].includes(ascii(0, 6))) return 'GIF';
  return 'Unknown';
}

export function pngHasAlpha(bytes: Uint8Array): boolean {
  if (fileFormat(bytes) !== 'PNG' || bytes.length < 33) return false;
  if (bytes[25] === 4 || bytes[25] === 6) return true;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let start = 8; start + 12 <= bytes.length;) {
    const length = view.getUint32(start);
    const type = view.getUint32(start + 4);
    if (start + 12 + length > bytes.length || type === 0x49444154) break;
    if (type === 0x74524e53) return true;
    start += 12 + length;
  }
  return false;
}

export function hasTransparentPixels(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i] < 255) return true;
  return false;
}

export function validate(image: Inspection, target: Target) {
  const errors: string[] = [];
  if (image.format !== 'PNG' && image.format !== 'JPEG') errors.push('Unsupported format (' + image.format + '). Use PNG or JPEG.');
  if (image.alphaChannel) errors.push('Alpha channel detected' + (image.transparent ? ' (transparent pixels found)' : ''));
  else if (image.transparent) errors.push('Transparent pixels detected');
  if (image.error) errors.push(image.error);
  const sizes = sizesFor(target, image.width > image.height);
  const { width: w, height: h } = image;
  const ratio = Math.min(w, h) / Math.max(w, h);
  const aspectMismatch = w > 0 && h > 0 && sizes.every(([x, y]) => Math.abs(ratio / (Math.min(x,y) / Math.max(x,y)) - 1) > 0.02);
  if (w && h && !sizes.some(([x, y]) => w === x && h === y)) {
    const nearest = sizes.reduce((a, b) => Math.abs(w - a[0]) + Math.abs(h - a[1]) <= Math.abs(w - b[0]) + Math.abs(h - b[1]) ? a : b);
    const delta = (n: number, axis: string) => n ? (n > 0 ? '+' : '') + n + 'px ' + axis : '';
    errors.push('Invalid dimensions ' + sizeLabel([w, h]) + '. Off by ' + [delta(w - nearest[0], 'width'), delta(h - nearest[1], 'height')].filter(Boolean).join(', ') + ' vs ' + sizeLabel(nearest));
  }
  return { pass: !errors.length, errors, warning: aspectMismatch ? target.duo ? duoWarning : 'Aspect ratio differs from this target. Fitting adds margins and covering crops edges.' : '' };
}
