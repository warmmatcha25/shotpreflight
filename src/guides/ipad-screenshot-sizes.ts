import { arrow, box, figure, fix, label, muted, rect, tldr, tones } from './ui';

const frame = (x: number, w: number, h: number, name: string, size: string, tone: 'good' | 'warn') => {
  const s = 0.06;
  const width = Math.round(w * s);
  const height = Math.round(h * s);
  return box(x, 176 - height, width, height, tone, { width: 3, rx: 9 })
    + label(x + width / 2, 196, name, { weight: 800 })
    + label(x + width / 2, 214, size, { mono: true, fill: muted });
};

const frames = figure(306, 'Proportional frames for 2064×2752, 2048×2732 and 1668×2388 iPad screenshots',
  frame(8, 2064, 2752, '13″', '2064×2752', 'good')
  + frame(144, 2048, 2732, '13″ / 12.9″', '2048×2732', 'good')
  + frame(284, 1668, 2388, '11″', '1668×2388', 'warn')
  + box(8, 228, 384, 70, 'warn') + label(200, 254, '⚠ Only 16 px narrower, 20 px shorter', { weight: 800, fill: tones.warn.text })
  + label(200, 282, 'Both 13″ sizes pass. 2064×2732 does not.'),
  'Frames are drawn to scale. Never mix numbers from two sizes.');

const flow = figure(350, 'Decision flow: choose the slot, then an accepted size, then swap width and height for landscape',
  box(100, 4, 200, 42, 'plain') + label(200, 30, 'Which slot?', { weight: 800, size: 15 })
  + arrow(150, 46, 101, 76) + arrow(250, 46, 299, 76)
  + box(8, 80, 186, 118, 'good') + label(101, 104, '13″ (required)', { weight: 800 })
  + label(101, 134, '2064×2752', { mono: true }) + label(101, 156, '2048×2732', { mono: true })
  + label(101, 184, 'either passes', { fill: muted })
  + box(206, 80, 186, 118, 'warn') + label(299, 104, '11″ (optional)', { weight: 800 })
  + ['1488×2266', '1512×2316', '1668×2420', '1668×2388', '1640×2360'].map((v, i) => label(299, 124 + i * 17, v, { mono: true })).join('')
  + arrow(101, 198, 160, 230) + arrow(299, 198, 240, 230)
  + box(60, 232, 280, 48, 'plain') + label(200, 261, 'Landscape? Swap W × H', { weight: 800 })
  + rect(8, 296, 384, 48, { dash: true }) + label(200, 325, '11″ empty → Apple can scale your 13″ set'),
  'Pick the slot first, then the pixel pair, then the orientation.');

export const ipadScreenshotSizes = `${tldr([
  ['good', '2064 × 2752', '13″ portrait'],
  ['good', '2048 × 2732', 'Also accepted for 13″'],
  ['warn', '11″ is separate', 'Its own five sizes; optional'],
])}
<p>An iPad capture can look right and still be <strong>rejected for the slot</strong>. Match the file to the slot first.</p>
${frames}
<h2>Accepted iPad dimensions</h2>
<div class="table-wrap" tabindex="0" role="region" aria-label="iPad screenshot dimensions"><table><thead><tr><th scope="col">Slot</th><th scope="col">Portrait</th><th scope="col">Landscape</th></tr></thead><tbody>
<tr><th scope="row">13-inch</th><td>2064 × 2752</td><td>2752 × 2064</td></tr><tr><th scope="row">13-inch</th><td>2048 × 2732</td><td>2732 × 2048</td></tr><tr><th scope="row">11-inch</th><td>1488 × 2266</td><td>2266 × 1488</td></tr><tr><th scope="row">11-inch</th><td>1512 × 2316</td><td>2316 × 1512</td></tr><tr><th scope="row">11-inch</th><td>1668 × 2420</td><td>2420 × 1668</td></tr><tr><th scope="row">11-inch</th><td>1668 × 2388</td><td>2388 × 1668</td></tr><tr><th scope="row">11-inch</th><td>1640 × 2360</td><td>2360 × 1640</td></tr>
</tbody></table></div>
<p>The 13″ set is <strong>required if your app runs on iPad</strong>. Apple also lists 2048 × 2732 for the 12.9″ slot, so size alone doesn’t tell you which slot you chose. <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/">Apple’s screenshot specifications</a></p>
<h2>Which way, which size?</h2>
${flow}
<h2>Capture it right</h2>
<p>Set the Simulator’s orientation, then use its <strong>built-in screenshot</strong>. A Mac screenshot of the window can include borders or a scaled size.</p>
<pre><code>sips -g pixelWidth -g pixelHeight \\
     -g hasAlpha screenshot.png</code></pre>
<p>Run the check again on the final framed or captioned file.</p>
<h2>Fix a rejection</h2>
<ol class="steps">
<li><strong>Slot:</strong> did it land in 13″, 12.9″ or 11″ for the right localization?</li>
<li><strong>Frame:</strong> export the outer frame at 1×, at an exact accepted size.</li>
<li><strong>Contents:</strong> scale proportionally onto an opaque background. Recapture if text gets too small.</li>
<li><strong>Encoder:</strong> remove alpha with the <a href="/guides/fix-alpha-channel-rejection">alpha-channel fix</a>.</li>
</ol>
<h2>Need a dedicated 11″ set?</h2>
<p>Preview your first two 13″ shots at the smaller size. Capture 11″ separately if captions get hard to read or the split view differs.</p>
<p>Also see <a href="/guides/app-store-screenshot-sizes">iPhone screenshot sizes</a> and <a href="/guides/png-vs-jpeg-app-store-screenshots">PNG vs JPEG</a>.</p>
${fix('Drop your iPad exports in to see their <strong>actual pixels and alpha status</strong>.')}`;
