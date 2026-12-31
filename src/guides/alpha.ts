import { specs } from '../preflight';
import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones, ink, type Tone } from './ui';

const stack = (x: number, layers: [name: string, color: string][]) =>
  layers.map(([name, color], i) => rect(x + i * 14, 40 + i * 30, 112, 52, { fill: color, stroke: '#fff', width: 2.5, rx: 8 })
    + label(x + i * 14 + 56, 64 + i * 30, name, { fill: '#fff', weight: 800, mono: true })).join('');

const channels: [string, string][] = [['R', '#c62828'], ['G', '#047857'], ['B', '#1d4ed8']];

const pixels = figure(300, 'A 4-channel RGBA pixel stack is rejected; a 3-channel RGB stack is accepted',
  label(91, 24, '4 channels (RGBA)', { weight: 800 }) + label(309, 24, '3 channels (RGB)', { weight: 800 })
  + stack(14, [...channels, ['A = 255', '#6b7280']])
  + stack(232, channels)
  + box(8, 232, 182, 58, 'bad') + label(99, 257, '✕ REJECTED', { size: 17, weight: 900, fill: tones.bad.text })
  + label(99, 277, '100% opaque, still alpha')
  + box(210, 232, 182, 58, 'good') + label(301, 257, '✓ ACCEPTED', { size: 17, weight: 900, fill: tones.good.text })
  + label(301, 277, 'no alpha channel'),
  '<strong>A = 255</strong> means fully opaque, but the fourth channel still exists.');

const step = (y: number, tone: Tone, number: string, title: string, detail: string) =>
  box(8, y, 384, 58, tone) + label(36, y + 36, number, { size: 20, weight: 900, fill: tones[tone].text })
  + label(66, y + 25, title, { anchor: 'start', weight: 800, size: 15 })
  + label(66, y + 45, detail, { anchor: 'start', fill: muted });

const pipeline = figure(344, 'Flatten pipeline: raw RGBA PNG, composite over a solid fill, save an opaque file, verify with sips',
  step(4, 'bad', '1', 'Raw RGBA PNG', 'alpha channel present')
  + arrow(200, 65, 200, 83)
  + step(86, 'warn', '2', 'Composite over a solid fill', 'you choose the background color')
  + arrow(200, 147, 200, 165)
  + step(168, 'good', '3', '24-bit opaque PNG or JPEG', 'RGB only, same pixel size')
  + arrow(200, 229, 200, 247)
  + rect(8, 250, 384, 90, { fill: ink, stroke: ink })
  + label(24, 280, '$ sips -g hasAlpha shot.png', { anchor: 'start', mono: true, fill: '#e6efe5' })
  + label(24, 308, 'hasAlpha: no', { anchor: 'start', mono: true, weight: 800, fill: tones.good.stroke })
  + label(24, 330, '“yes” means flatten again', { anchor: 'start', fill: '#c0d0c2' }),
  'Flatten first, then verify the <strong>written file</strong>.');

export const alphaRejection = `
${tldr([
  ['bad', 'RGBA = fail', 'Even when every pixel looks solid'],
  ['good', 'RGB = pass', 'Opaque PNG or any JPEG'],
  ['warn', 'hasAlpha: no', 'The line you want from <code>sips</code>'],
])}
<p>Apple disallows <strong>alpha channels and transparency</strong> in screenshots. Your preview can’t show you whether the channel is there. <a href="${specs.sourceUrl}">Apple’s file specifications</a></p>
<h2>Why opaque-looking PNGs fail</h2>
${pixels}
<p>A PNG can also carry transparency through a palette or color entry. Rounded corners and soft shadows are common hiding spots.</p>
<h2>Flatten it in 3 steps</h2>
${pipeline}
${fix('Load the file, choose a <strong>background color</strong> and exact size under <strong>Fix and export</strong>, then re-check the download. Everything runs in your browser.')}
<h2>Fix it at the source</h2>
<h3>Figma</h3>
<p>Give the <strong>outer export frame</strong> a 100% opaque Fill. Turn off outer corner rounding and check for hidden or gradient fills. <a href="https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma">Figma export guide</a></p>
<h3>Xcode / Simulator</h3>
<p>Capture with the <strong>device screenshot control</strong>, not a Mac desktop selection, which can add window shadows. Keep that original, then compare it with your framed copy. <a href="https://developer.apple.com/documentation/xcode/capturing-screenshots-and-videos-from-devices">Apple’s capture guide</a></p>
<h3>macOS Preview</h3>
<p>Use <strong>File → Export → JPEG</strong> at high quality under a new name. JPEG has no alpha channel. <a href="https://support.apple.com/guide/preview/convert-image-file-types-prvw1012/mac">Apple’s export instructions</a></p>
${compare(
  ['Do', ['Flatten onto your chosen background', 'Re-check dimensions against the <a href="/guides/app-store-screenshot-sizes">size table</a>', 'Replace the file in the right locale and slot']],
  ['Don’t', ['Re-save the same PNG and hope', 'Trust a checkerboard-free preview', 'Assume an alpha fix also fixes a size error']],
)}
<p>Still failing? Compare filenames to confirm which file you actually uploaded. Keep the layered design file so you can regenerate without recompressing a JPEG.</p>
`;
