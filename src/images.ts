import { Zip, ZipPassThrough, zlibSync } from 'fflate';
import { fileFormat, hasTransparentPixels, pngHasAlpha, type Inspection, type Size } from './preflight';

export function surface(width: number, height: number, alpha = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha, willReadFrequently: alpha });
  if (!ctx) throw new Error('Canvas is unavailable in this browser.');
  return { canvas, ctx };
}

export function canvasBlob(canvas: HTMLCanvasElement, type = 'image/png'): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob?.type === type) resolve(blob);
    else reject(new Error('Could not encode ' + type));
  }, type, 0.95));
}

export async function inspect(file: File): Promise<Inspection> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const format = fileFormat(bytes);
  const result: Inspection = { format, width: 0, height: 0, alphaChannel: pngHasAlpha(bytes), transparent: false };
  if (format === 'Unknown') return result;
  try {
    const image = await createImageBitmap(file);
    try {
      result.width = image.width;
      result.height = image.height;
      if (format === 'PNG') {
        const { canvas, ctx } = surface(image.width, Math.min(128, image.height), true);
        try {
          for (let y = 0; y < image.height && !result.transparent; y += canvas.height) {
            const height = Math.min(canvas.height, image.height - y);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, y, image.width, height, 0, 0, image.width, height);
            result.transparent = hasTransparentPixels(ctx.getImageData(0, 0, image.width, height).data);
          }
        } finally { canvas.width = 0; }
      }
    } finally { image.close(); }
  } catch {
    result.error = 'Image could not be decoded or inspected.';
  }
  return result;
}

export type RenderOptions = {
  size: Size; mode: 'fit' | 'pad' | 'cover'; background: 'solid' | 'gradient'; color: string;
  caption?: string; placement?: 'top' | 'bottom'; frame?: boolean; type?: 'image/png' | 'image/jpeg';
};

function chunk(type: string, data: Uint8Array) {
  const bytes = new Uint8Array(12 + data.length);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, data.length);
  bytes.set(new TextEncoder().encode(type), 4);
  bytes.set(data, 8);
  let crc = -1;
  for (const byte of bytes.subarray(4, bytes.length - 4)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(bytes.length - 4, crc ^ -1);
  return bytes;
}

async function opaquePng(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const blob = await canvasBlob(canvas);
  if (!pngHasAlpha(new Uint8Array(await blob.arrayBuffer()))) return blob;
  const { width, height } = canvas;
  const rgb = new Uint8Array((width * 3 + 1) * height);
  // Read in strips: one getImageData call per row is very slow on GPU-backed canvases.
  for (let top = 0; top < height; top += 256) {
    const rows = Math.min(256, height - top);
    const rgba = ctx.getImageData(0, top, width, rows).data;
    for (let row = 0, x = 0; row < rows; row++) {
      let out = (top + row) * (width * 3 + 1) + 1;
      for (let column = 0; column < width; column++, x += 4) {
        rgb[out++] = rgba[x]; rgb[out++] = rgba[x + 1]; rgb[out++] = rgba[x + 2];
      }
    }
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = 8;
  header[9] = 2;
  return new Blob([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
    chunk('IDAT', zlibSync(rgb, { level: 3 })), chunk('IEND', new Uint8Array()),
  ], { type: 'image/png' });
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  return text.split('\n').flatMap(paragraph => {
    const lines: string[] = [];
    let line = '';
    for (const token of paragraph.split(/(\s+)/u)) {
      if (line && ctx.measureText(line + token).width > width) { lines.push(line.trimEnd()); line = ''; }
      if (ctx.measureText(token).width <= width) { line += line ? token : token.trimStart(); continue; }
      // Split by grapheme so emoji sequences and combined characters stay whole.
      for (const { segment } of new Intl.Segmenter().segment(token)) {
        if (line && ctx.measureText(line + segment).width > width) {
          // Japanese and Chinese punctuation must not start a line: carry the previous character with it.
          const carried = /^[、。，．！？：；）」』】ー]/u.test(segment) ? Array.from(new Intl.Segmenter().segment(line), part => part.segment).slice(-1)[0] : '';
          lines.push(line.slice(0, line.length - carried.length).trimEnd());
          line = carried;
        }
        line += segment;
      }
    }
    return [...lines, line.trimEnd()];
  });
}

export async function renderShot(image: ImageBitmap, options: RenderOptions) {
  const [w, h] = options.size;
  const { canvas, ctx } = surface(w, h);
  try {
    ctx.fillStyle = options.color;
    if (options.background === 'gradient') {
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, options.color);
      gradient.addColorStop(1, '#32594d');
      ctx.fillStyle = gradient;
    }
    ctx.fillRect(0, 0, w, h);
    const shortSide = Math.min(w, h);
    const bar = options.caption ? Math.round(shortSide * 0.27) : 0;
    const topBar = options.placement === 'bottom' ? 0 : bar;
    const inset = options.frame ? shortSide * 0.07 : 0;
    const cw = w - inset * 2, ch = h - bar - inset * 2;
    const sx = cw / image.width, sy = ch / image.height;
    const mode = options.frame ? 'fit' : options.mode;
    const scale = mode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy, mode === 'pad' ? 1 : Infinity);
    const dw = image.width * scale, dh = image.height * scale;
    const dx = (w - dw) / 2, dy = topBar + (h - bar - dh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(inset, topBar + inset, cw, ch);
    ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, dx, dy, dw, dh);
    ctx.restore();
    if (options.caption) {
      const y = topBar ? 0 : h - bar;
      ctx.fillStyle = '#101916';
      ctx.fillRect(0, y, w, bar);
      let size = Math.round(shortSide * 0.076);
      let lines: string[];
      do {
        ctx.font = '700 ' + size + 'px system-ui, sans-serif';
        lines = wrapText(ctx, options.caption, w * 0.88);
        if (lines.length * size * 1.16 <= bar * 0.84) break;
        size = Math.floor(size * 0.9);
      } while (size > shortSide * 0.022);
      if (lines.length * size * 1.16 > bar * 0.84) throw new Error('A caption is too long for the headline bar. Shorten the text.');
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = /[\u0590-\u08ff]/u.test(options.caption[0]) ? 'rtl' : 'ltr';
      lines.forEach((line, i) => ctx.fillText(line, w / 2, y + bar / 2 + (i - (lines.length - 1) / 2) * size * 1.16));
    }
    return options.type === 'image/jpeg' ? await canvasBlob(canvas, options.type) : await opaquePng(canvas, ctx);
  } finally { canvas.width = 0; }
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function zipBuilder() {
  const chunks: BlobPart[] = [];
  let failure: Error | null = null;
  let bytes = 0;
  let entries = 0;
  const zip = new Zip((error, chunk) => {
    if (error) failure = error;
    else { chunks.push(new Uint8Array(chunk)); bytes += chunk.length; }
  });
  return {
    async add(path: string, blob: Blob) {
      if (bytes + blob.size > 512 * 1024 * 1024 || entries >= 65534) throw new Error('This ZIP exceeds the browser export limit. Export fewer files at a time.');
      const entry = new ZipPassThrough(path);
      zip.add(entry);
      entry.push(new Uint8Array(await blob.arrayBuffer()), true);
      entries++;
      if (failure) throw failure;
    },
    finish() {
      zip.end();
      if (failure) throw failure;
      return new Blob(chunks, { type: 'application/zip' });
    },
  };
}

export async function demoFiles() {
  const files: File[] = [];
  for (const demo of [
    { name: 'dashboard-2px-off.png', width: 1288, height: 2796, alpha: true },
    { name: 'standard-phone-for-duo.png', width: 1290, height: 2796, alpha: false },
  ]) {
    const { canvas, ctx } = surface(demo.width, demo.height, demo.alpha);
    ctx.fillStyle = '#101e19';
    ctx.fillRect(0, 0, demo.width, demo.height);
    ctx.fillStyle = '#b8ed8f';
    ctx.fillRect(100, 200, demo.width - 200, 620);
    ctx.fillStyle = '#18231d';
    ctx.font = 'bold 134px system-ui';
    ctx.fillText('Fieldnotes', 155, 510);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#2f5041' : '#233b31';
      ctx.fillRect(100, 930 + i * 355, demo.width - 200, 270);
      ctx.fillStyle = '#dbefe1';
      ctx.font = '64px system-ui';
      ctx.fillText(['Today’s overview', 'Saved collections', 'Recent activity', 'Weekly progress'][i], 158, 1090 + i * 355);
    }
    if (demo.alpha) ctx.clearRect(0, 0, 48, 48);
    const blob = await (demo.alpha ? canvasBlob(canvas) : opaquePng(canvas, ctx));
    files.push(new File([blob], demo.name, { type: 'image/png' }));
    canvas.width = 0;
  }
  return files;
}
