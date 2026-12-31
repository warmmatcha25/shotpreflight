import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones, ink, type Tone } from './ui';

const node = (y: number, x: number, value: string, tone?: Tone, note = '') =>
  (tone ? box(x - 6, y - 17, 398 - x, 25, tone, { rx: 6, width: 1 }) : '')
  + label(x, y, value, { anchor: 'start', mono: true, weight: tone ? 500 : 800 })
  + (tone ? label(382, y, note, { anchor: 'end', weight: 800, fill: tones[tone].text }) : '');

const tree = figure(326, 'fastlane screenshots folder tree: locale folders hold images; wrong depth, locale name or format fail',
  node(22, 8, 'fastlane/screenshots/')
  + node(52, 28, '├─ en-US/')
  + node(82, 56, 'home_01.png', 'good', '✓')
  + node(112, 56, 'search_02.png', 'good', '✓')
  + node(142, 28, '├─ fr-FR/')
  + node(172, 56, 'home_01.png', 'good', '✓')
  + node(202, 28, '├─ en_US/', 'bad', '✕ underscore')
  + node(232, 28, '├─ export/en-US/a.png', 'bad', '✕ too deep')
  + node(262, 28, '├─ home_01.png', 'bad', '✕ no locale')
  + node(292, 28, '└─ fr-FR/home.webp', 'bad', '✕ format')
  + label(8, 318, 'Pattern: <locale>/<prefix>_<index>.png', { anchor: 'start', mono: true, weight: 700 }),
  'A sortable naming pattern, not a Fastlane requirement. Zero-pad the index so 10 sorts after 02.');

const gate = figure(372, 'CI preflight gate: isolate one file, check it with sips, then re-run deliver',
  box(8, 4, 384, 58, 'plain') + label(200, 29, '1 · Isolate one rejected file', { weight: 800, size: 15 })
  + label(200, 49, 'take it from the CI artifact', { fill: muted })
  + arrow(200, 63, 200, 85)
  + rect(8, 88, 384, 100, { fill: ink, stroke: ink })
  + label(22, 114, '2 · Check it', { anchor: 'start', weight: 800, fill: '#fff' })
  + label(22, 140, 'sips -g format -g pixelWidth \\', { anchor: 'start', mono: true, fill: '#c4f29f' })
  + label(22, 158, '  -g pixelHeight -g hasAlpha \\', { anchor: 'start', mono: true, fill: '#c4f29f' })
  + label(22, 176, '  home_01.png', { anchor: 'start', mono: true, fill: '#c4f29f' })
  + arrow(105, 189, 105, 236, tones.bad.stroke) + arrow(295, 189, 295, 236, tones.good.stroke)
  + box(8, 240, 186, 58, 'bad') + label(101, 265, '✕ Bad size / alpha', { weight: 800, fill: tones.bad.text }) + label(101, 286, 'fix, then check again')
  + box(206, 240, 186, 58, 'good') + label(299, 265, '✓ Matches slot', { weight: 800, fill: tones.good.text }) + label(299, 286, 'alpha: no')
  + arrow(299, 299, 299, 318, tones.good.stroke)
  + box(100, 322, 292, 44, 'good') + label(246, 349, '3 · Re-run deliver', { weight: 800, size: 15 }),
  'Gate the lane: no file reaches <code>deliver</code> until it passes.');

export const fastlaneDeliverScreenshotErrors = `${tldr([
  ['good', '&lt;locale&gt;/', 'One folder per language under <code>screenshots_path</code>'],
  ['bad', 'hasAlpha: yes', 'Opaque-looking files still get rejected'],
  ['warn', 'overwrite_<wbr>screenshots', 'Can replace existing sets. Check before retrying.'],
])}
<p>Find the <strong>first specific error</strong> in the log. A missing file, a bad size and a rejected upload fail at different stages.</p>
<h2>Check the folder Fastlane reads</h2>
${tree}
<p><a href="https://docs.fastlane.tools/actions/deliver/">deliver</a> reads one subfolder per language and detects the device from <strong>image resolution</strong>. A device name in the filename can’t fix wrong pixels.</p>
<pre><code>fastlane/screenshots/
  en-US/
    01-home.png
    02-search.png</code></pre>
<p>Numbers first works too. If your export is <code>locale/device/file</code>, stage a flat <code>locale/file</code> tree and rename collisions.</p>
<h2>Gate uploads in CI</h2>
${gate}
<h2>Read the result</h2>
${compare(
  ['Passes', ['An accepted width × height for that orientation', '<code>hasAlpha: no</code>', 'Extension matches the real format']],
  ['Fails', ['2× export of a pixel-sized frame', 'Fourth channel on an opaque-looking PNG', 'Trailing spaces or wrong working directory in CI']],
)}
<p>Compare sizes with <a href="https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/">Apple’s screenshot table</a> or the <a href="/guides/ipad-screenshot-sizes">iPad breakdown</a>. For alpha, use the <a href="/guides/fix-alpha-channel-rejection">flatten guide</a>.</p>
<h2>Client problem or image problem?</h2>
<ol class="steps">
<li>Run <code>bundle exec fastlane --version</code> in CI. A new size accepted on the web may be <strong>unknown to an older client</strong>.</li>
<li>Upload the same file in the web interface. If both reject it, <strong>fix the image</strong>.</li>
<li>Before retrying, check what already landed, plus app, version and locale.</li>
<li>Never debug with a lane that also <strong>submits for review</strong>.</li>
</ol>
<p>Then expand one locale at a time using the <a href="/guides/app-store-screenshot-localization-checklist">localization checklist</a>. Save the upload log with the exact rejected filenames.</p>
${fix('Drop the CI artifact in to check <strong>size, format and alpha</strong> before the next run.')}`;
