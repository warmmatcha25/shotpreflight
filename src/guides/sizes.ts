import { sizeLabel, sizesFor, specs, targets, type Target } from '../preflight';
import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones, ink } from './ui';

export function screenshotTable(displays: Target[]) {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Screenshot dimensions">
<table><caption>Accepted screenshot sizes in pixels (width × height)</caption>
<thead><tr><th scope="col">Display</th><th scope="col">Portrait</th><th scope="col">Landscape</th></tr></thead>
<tbody>${displays.map(display => {
  const landscape = sizesFor(display, true);
  return sizesFor(display, false).map((portrait, index) =>
    `<tr><th scope="row">${display.label}</th><td>${sizeLabel(portrait)}</td><td>${sizeLabel(landscape[index])}</td></tr>`).join('');
}).join('')}</tbody></table></div>`;
}

// Every silhouette uses the same pixel scale, so relative sizes are true.
const device = (x: number, bottom: number, w: number, h: number, name: string, size: string) => {
  const s = 0.07;
  const width = Math.round(w * s);
  const height = Math.round(h * s);
  const center = x + width / 2;
  return rect(x, bottom - height, width, height, { fill: ink, stroke: ink, rx: 13 })
    + rect(x + 4, bottom - height + 4, width - 8, height - 8, { fill: '#e7f8f1', stroke: tones.good.stroke, rx: 9 })
    + label(center, bottom + 19, name, { weight: 800 })
    + label(center, bottom + 36, size, { mono: true, fill: muted });
};

const silhouettes = figure(510, 'Device silhouettes drawn to the same pixel scale with portrait sizes',
  device(8, 212, 1320, 2868, 'iPhone 6.9″', '1320×2868')
  + device(144, 212, 1284, 2778, 'iPhone 6.5″', '1284×2778')
  + device(284, 212, 1398, 2034, 'Duo Outer', '1398×2034')
  + device(30, 466, 2007, 2853, 'Duo Inner', '2007×2853')
  + device(226, 466, 2064, 2752, 'iPad 13″', '2064×2752'),
  'One portrait size per display, drawn to the same scale.');

const mismatch = figure(372, 'Portrait and landscape swap width and height; mixed pairs and wrong slots are rejected',
  box(20, 26, 78, 130, 'good') + label(59, 88, '1320', { mono: true, weight: 700 }) + label(59, 106, '×2868', { mono: true, weight: 700 })
  + label(59, 178, 'Portrait ✓', { weight: 800, fill: tones.good.text })
  + arrow(120, 91, 222, 91) + label(171, 80, 'rotate', { fill: muted }) + label(171, 112, 'swap W × H', { fill: muted })
  + box(246, 52, 134, 78, 'good') + label(313, 96, '2868×1320', { mono: true, weight: 700 })
  + label(313, 178, 'Landscape ✓', { weight: 800, fill: tones.good.text })
  + box(8, 204, 384, 74, 'bad') + label(24, 232, '✕ Mixed pair: 1290×2868', { anchor: 'start', weight: 800, fill: tones.bad.text })
  + label(24, 258, 'Width from one row, height from another', { anchor: 'start' })
  + box(8, 290, 384, 74, 'bad') + label(24, 318, '✕ Wrong slot', { anchor: 'start', weight: 800, fill: tones.bad.text })
  + label(24, 344, '2064×2752 iPad file → iPhone 6.9″ slot', { anchor: 'start' }),
  'Both orientations are valid. Both numbers must come from the same row.');

export const screenshotSizes = `
${tldr([
  ['good', '1320 × 2868', 'iPhone 6.9″ portrait (1290 × 2796 and 1260 × 2736 also pass)'],
  ['good', '2064 × 2752', 'iPad 13″ portrait (2048 × 2732 also passes)'],
  ['bad', '1 px off', 'Wrong size fails. So does any alpha channel.'],
])}
<p>App Store Connect checks the <strong>exported file’s pixels</strong> against the slot you picked. A design that looks perfect can still fail.</p>
${silhouettes}
<h2>Every accepted size</h2>
<p>These are the display groups ShotPreflight checks, from Apple’s spec snapshot of <time datetime="${specs.verifiedAt}">${specs.verifiedAt}</time>. Read each pair as <strong>width × height</strong>.</p>
${screenshotTable(targets)}
<p>Apple lists more device categories and may scale some sets, so check the slot in App Store Connect. <a href="${specs.sourceUrl}">Apple’s screenshot specifications</a></p>
<h2>Why uploads bounce</h2>
${mismatch}
${compare(
  ['Upload-ready', ['PNG or JPEG (<code>.png</code>, <code>.jpg</code>, <code>.jpeg</code>)', 'Both numbers from <strong>one row</strong>', '<strong>No alpha</strong> or transparency']],
  ['Rejected or risky', ['A 2× export of a frame already sized in pixels', 'WebP or HEIC renamed to <code>.png</code>', 'Stretching one device’s UI to fit another']],
)}
<h2>Fix a failed upload</h2>
<ol class="steps">
<li><strong>Test one file.</strong> Export it fresh for the right device and locale.</li>
<li><strong>Check size, format and alpha</strong> on that exact file.</li>
<li><strong>Fit or Pad</strong> keeps the whole image. <strong>Cover</strong> can crop labels.</li>
<li><strong>Wrong layout?</strong> Recapture instead of stretching, especially for <a href="/guides/iphone-duo-screenshots-2027">iPhone Duo</a>.</li>
</ol>
<p>Size fine but still failing? See the <a href="/guides/fix-alpha-channel-rejection">alpha-channel fix</a>. Passing a file check doesn’t guarantee App Review approval.</p>
${fix('Drop a screenshot, pick the display, and read the <strong>pixel delta and alpha result</strong>. Files stay in your browser.')}
`;
