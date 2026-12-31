import { specs, targets } from '../preflight';
import { screenshotTable } from './sizes';
import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones, ink } from './ui';

const row = (x: number, y: number, w: number, tone = '#d9e2d8') => rect(x, y, w, 20, { fill: tone, stroke: tone, rx: 5 });

const screens = figure(318, 'Outer display shows a single column; inner display may show a sidebar with a split view',
  rect(12, 50, 140, 204, { fill: ink, stroke: ink, rx: 18 }) + rect(19, 57, 126, 190, { rx: 12 })
  + row(29, 68, 70, ink) + [100, 128, 156, 184].map(y => row(29, y, 106)).join('') + row(29, 218, 106, '#a7e8cf')
  + rect(182, 18, 206, 292, { fill: ink, stroke: ink, rx: 18 }) + rect(189, 25, 192, 278, { rx: 12 })
  + rect(197, 34, 58, 260, { fill: '#e7f8f1', stroke: tones.good.stroke, rx: 7 })
  + [46, 74, 102, 130].map(y => row(204, y, 44, '#a7e8cf')).join('')
  + row(265, 40, 80, ink) + rect(265, 72, 108, 96, { fill: '#eef3ed', rx: 7 })
  + [182, 210, 238, 266].map(y => row(265, y, 108)).join('')
  + label(82, 20, 'OUTER (folded)', { weight: 800 }) + label(82, 40, '1398×2034', { mono: true, fill: muted })
  + label(82, 274, 'single column', { fill: muted })
  + label(285, 14, 'INNER 2007×2853', { weight: 800, mono: true }),
  'Same app, two layouts: the inner display <strong>may</strong> add a sidebar or columns.');

const timeline = figure(330, 'Starting April 2027, apps built with the iOS 27.1 SDK or later need iPhone Duo screenshots',
  `<line x1="56" y1="34" x2="344" y2="34" stroke="${muted}" stroke-width="3"/>`
  + [[56, tones.plain.stroke, 'Now', 'capture both'], [200, tones.warn.stroke, 'April 2027', 'requirement starts'], [344, tones.good.stroke, 'Release', 'verify slots']]
    .map(([x, color, title, detail]) => `<circle cx="${x}" cy="34" r="10" fill="${color}"/>`
      + label(Number(x), 66, String(title), { weight: 800 }) + label(Number(x), 85, String(detail), { fill: muted })).join('')
  + box(8, 102, 384, 58, 'warn') + label(200, 127, 'Applies to apps built with', { fill: tones.warn.text })
  + label(200, 148, 'iOS 27.1 SDK or later', { weight: 900, size: 16, fill: tones.warn.text })
  + ['Check the SDK of the archive you submit', 'Capture Outer 1398×2034', 'Capture Inner 2007×2853', 'Confirm slots in App Store Connect']
    .map((item, i) => box(8, 172 + i * 39, 384, 32, 'good', { rx: 8 }) + label(22, 193 + i * 39, '☐  ' + item, { anchor: 'start', weight: 700 })).join(''),
  'Deployment target (oldest supported OS) is a different setting from the build SDK.');

export const duoScreenshots = `
${tldr([
  ['good', '1398 × 2034', 'Outer display, portrait'],
  ['good', '2007 × 2853', 'Inner display, portrait'],
  ['warn', 'April 2027', 'Requirement starts for iOS 27.1 SDK+ builds'],
])}
<p>iPhone Duo needs <strong>separate captures</strong> for its outer and inner screens. Capture the real app in each state.</p>
<h2>Two displays, two layouts</h2>
${screens}
${screenshotTable(targets.filter(target => target.duo))}
<h2>What changes in April 2027</h2>
<p>Apple’s requirement starts in <strong>April 2027</strong> for apps built with the <strong>iOS 27.1 SDK or later</strong>. <a href="${specs.sourceUrl}">Screenshot specifications</a> · <a href="https://developer.apple.com/iphone-duo/prepare/">iPhone Duo preparation guide</a></p>
${timeline}
<h2>Don’t resize a standard iPhone shot</h2>
<p>A 1290 × 2796 capture has a width-to-height ratio of about <strong>0.46</strong>. Duo is about <strong>0.69</strong> outer and <strong>0.70</strong> inner.</p>
${compare(
  ['Capture natively', ['The UI matches the display', 'Text and icons keep their shape', 'A sidebar or split view shows up as customers see it']],
  ['Resize an old shot', ['Stretch: distorted text', 'Fill: clipped title or tab bar', 'Fit: side margins and the old layout']],
)}
<h2>Capture both states in Simulator</h2>
<ol class="steps">
<li><strong>Run the build you’ll ship</strong> on an iPhone Duo simulator with sample data.</li>
<li><strong>Outer first:</strong> set orientation, wait for transitions, then capture at full device resolution.</li>
<li><strong>Switch to inner:</strong> check for empty columns, clipped labels and moved dialogs.</li>
<li><strong>Name the originals</strong>, e.g. <code>duo-inner-portrait-en-US-02.png</code>.</li>
</ol>
<p>Save originals before adding frames or captions. <a href="https://developer.apple.com/documentation/xcode/capturing-screenshots-and-videos-from-devices">Apple’s capture documentation</a></p>
<p>Landscape swaps width and height, so capture in that orientation too. A correct size can’t prove the UI is right, so compare each file with the running app.</p>
${fix('Drop both originals in, pick the matching Duo display, and check the final <strong>size and alpha</strong>. See <a href="/guides/app-store-screenshot-sizes">all screenshot sizes</a>.')}
`;
