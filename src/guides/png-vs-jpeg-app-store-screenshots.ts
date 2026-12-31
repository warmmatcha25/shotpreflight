import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones } from './ui';

const rows: [string, string, 'good' | 'warn' | 'bad', string, 'good' | 'warn' | 'bad'][] = [
  ['Alpha risk', 'can carry alpha', 'warn', 'none possible', 'good'],
  ['UI text', 'crisp, lossless', 'good', 'may ring or blur', 'warn'],
  ['Photo / gradient', 'larger file', 'warn', 'usually smaller', 'good'],
  ['sRGB / P3', 'ICC profile ok', 'good', 'ICC profile ok', 'good'],
];

const card = figure(330, 'PNG compared with JPEG: alpha risk, UI text sharpness, photo file size and color profiles',
  label(101, 24, 'PNG', { size: 19, weight: 900 }) + label(299, 24, 'JPEG', { size: 19, weight: 900 })
  + rows.map(([name, png, pngTone, jpeg, jpegTone], i) => {
    const y = 36 + i * 74;
    return label(200, y + 16, name, { weight: 800, fill: muted })
      + box(8, y + 24, 186, 40, pngTone) + label(101, y + 49, png, { weight: 700 })
      + box(206, y + 24, 186, 40, jpegTone) + label(299, y + 49, jpeg, { weight: 700 });
  }).join(''),
  'Green = safe by default. Amber = check the exported file.');

const question = (y: number, text: string, detail: string) =>
  box(8, y, 240, 62, 'plain') + label(128, y + 27, text, { weight: 800 }) + label(128, y + 47, detail, { fill: muted });
const answer = (y: number, text: string) =>
  box(292, y, 100, 62, 'good') + label(342, y + 37, text, { weight: 900, size: 15, fill: tones.good.text });
const branch = (y: number, text: string) =>
  arrow(250, y + 31, 290, y + 31) + label(270, y + 22, text, { fill: muted });
const down = (y: number, text: string) =>
  arrow(128, y + 63, 128, y + 101) + label(140, y + 87, text, { anchor: 'start', fill: muted });

const flow = figure(368, 'Three questions: heavy UI text means PNG; no photos means PNG; a clean smaller JPEG means JPEG, otherwise PNG',
  question(4, 'UI text heavy?', 'small type, icons, hairlines') + answer(4, 'PNG') + branch(4, 'yes') + down(4, 'no')
  + question(106, 'Photo heavy?', 'photos, grain, rich gradients') + answer(106, 'PNG') + branch(106, 'no') + down(106, 'yes')
  + question(208, 'JPEG smaller and clean?', 'checked at full size') + answer(208, 'JPEG') + branch(208, 'yes') + down(208, 'no')
  + answer(310, 'PNG').replace('x="292"', 'x="78"').replace('x="342"', 'x="128"')
  + rect(196, 310, 196, 52, { dash: true }) + label(294, 341, 'either way: no alpha'),
  'When in doubt, export both and compare.');

export const pngVsJpegAppStoreScreenshots = `${tldr([
  ['good', 'PNG', 'For text-heavy UI'],
  ['warn', 'JPEG', 'Worth testing for photo-heavy slides'],
  ['bad', 'No alpha', 'Required for both, at exact slot size'],
])}
<p>Apple accepts <strong>both PNG and JPEG</strong> and rejects alpha or transparency. Neither format rescues a wrong size. <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/">Apple’s screenshot specifications</a></p>
<h2>Side by side</h2>
${card}
<h2>Which one should you export?</h2>
${flow}
<h2>PNG: sharp, but watch alpha</h2>
<p>PNG is <strong>lossless</strong>, so lettering and flat colors stay clean. It can’t restore detail already lost in a compressed source.</p>
<p>An encoder can keep a fully opaque alpha channel. Composite onto a solid color, save as <strong>opaque PNG</strong>, and see the <a href="/guides/fix-alpha-channel-rejection">alpha-channel fix</a>.</p>
<h2>JPEG: smaller, but watch edges</h2>
${compare(
  ['Do', ['Export once from the master', 'Start at your editor’s high-quality setting', 'Pick a background for transparent areas']],
  ['Watch for', ['Ringing or blocks around captions', 'Soft thin colored icons', 'Fringes on rounded corners and shadows']],
)}
<h2>sRGB or Display P3?</h2>
<p>P3 holds <strong>colors sRGB can’t</strong>. An embedded ICC profile tells viewers how to read the pixels.</p>
<p>For a consistent baseline, <strong>convert</strong> to sRGB in a color-managed editor. Assigning or stripping a profile doesn’t convert, and can shift colors.</p>
<p>Using P3 on purpose? Keep a tagged master, compare both renders, and recheck after any Canvas or CI re-encode.</p>
<h2>Before upload</h2>
<ol class="steps">
<li>Test both formats from one source at the <a href="/guides/app-store-screenshot-sizes">exact target size</a>.</li>
<li>Verify format, dimensions and opacity on the final files.</li>
<li>Keep the smallest file that still looks right, and check small localized captions.</li>
<li>Keep the design master for later re-exports.</li>
</ol>
${fix('Export <strong>PNG or JPEG</strong> at exact dimensions, with alpha removed, without uploading anything.')}`;
