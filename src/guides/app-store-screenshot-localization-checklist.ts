import { arrow, box, compare, figure, fix, label, muted, rect, tldr, tones, ink, type Tone } from './ui';

// One caption safe zone (dashed) above a simplified app screen.
const locale = (x: number, y: number, name: string, tone: Tone, caption: string, note: string, rtl = false) =>
  label(x + 92, y + 14, name, { weight: 800 })
  + rect(x, y + 22, 184, 178, { stroke: ink, width: 3, rx: 16 })
  + box(x + 10, y + 32, 164, 68, tone, { dash: true, rx: 8 }) + caption
  + [112, 134, 156].map(top => rect(x + (rtl ? 44 : 14), y + top, 126, 14, { fill: '#e4ebe5', stroke: '#e4ebe5', rx: 4 })
    + rect(x + (rtl ? 156 : 146), y + top, 14, 14, { fill: '#a7e8cf', stroke: '#a7e8cf', rx: 4 })).join('')
  + label(x + 92, y + 191, note, { fill: tones[tone].text, weight: 700 });

const lines = (x: number, y: number, rows: string[], gap: number, rtl = false) => rows.map((value, i) =>
  label(x, y + i * gap, value, { size: 15, weight: 800, rtl, anchor: rtl ? 'start' : 'middle' })).join('');

const safeZones = figure(424, 'Caption safe zones for English, German, Japanese or Korean, and Arabic right-to-left',
  locale(8, 0, 'English', 'good', lines(100, 71, ['Track every run'], 20), 'short baseline')
  + locale(208, 0, 'German', 'warn', lines(300, 61, ['Behalte jeden', 'Lauf im Blick'], 22), 'often ~30% longer')
  + locale(8, 214, 'Japanese / Korean', 'warn', lines(100, 272, ['すべての記録を', '모든 기록 확인'], 27), 'taller lines, own breaks')
  + locale(208, 214, 'Arabic (RTL)', 'good', lines(372, 285, ['تتبّع كل جولة'], 20, true), 'mirrored layout', true),
  'Dashed area = caption safe zone. Test the longest and tallest strings, not only English.');

const step = (y: number, n: string, title: string, detail: string) =>
  box(8, y, 384, 56, 'good') + label(34, y + 35, n, { size: 20, weight: 900, fill: tones.good.text })
  + label(62, y + 24, title, { anchor: 'start', weight: 800, size: 15 })
  + label(62, y + 44, detail, { anchor: 'start', fill: muted });

const pipeline = figure(290, 'Four-step localization QA pipeline: manifest, render review, file check, upload and verify',
  step(4, '1', 'Manifest', 'locale · slot · orientation · slide order')
  + arrow(200, 61, 200, 78)
  + step(80, '2', 'Review rendered images', 'clipping, wrapping, RTL, glyphs')
  + arrow(200, 137, 200, 154)
  + step(156, '3', 'Check final files', 'width · height · alpha')
  + arrow(200, 213, 200, 230)
  + step(232, '4', 'Upload and reopen', 'confirm language, slot and order'),
  'Run all four before replacing a live set.');

export const appStoreScreenshotLocalizationChecklist = `${tldr([
  ['warn', '~30% longer', 'A common German buffer for captions'],
  ['bad', 'RTL ≠ flip', 'Mirroring a bitmap flips text and icons too'],
  ['good', '4 QA steps', 'Manifest → render → check → upload'],
])}
<p>Each localization has <strong>two layers of text</strong>: the app UI and your caption. Check both against the language you’re uploading to.</p>
<h2>Caption safe zones</h2>
${safeZones}
<h2>4-step pipeline</h2>
${pipeline}
<h2>1. Build the manifest</h2>
<p>List <strong>locale, display slot, orientation and slide order</strong>. Keep Simplified and Traditional Chinese as separate rows, and reuse the same slide IDs everywhere.</p>
<p>For CSV captions, save as <strong>UTF-8</strong> and quote cells containing commas or line breaks. Capture with matching in-app language, region and date formats.</p>
<h2>2. Arabic and Hebrew</h2>
${compare(
  ['Do', ['Set the base direction to right-to-left', 'Keep source text in logical order', 'Switch the app’s language before capturing']],
  ['Don’t', ['Just right-align an LTR string', 'Mirror a whole English bitmap', 'Skip a fluent reviewer for numbers and parentheses']],
)}
<p>Check letter joining and diacritics in the <strong>exported image</strong>.</p>
<h2>3. Chinese, Japanese and Korean</h2>
<p>Space-based wrapping can treat a Japanese or Chinese headline as <strong>one word</strong>. Use language-aware line breaking or reviewed manual breaks.</p>
<p>Check stranded punctuation, regional Han glyph forms and clipped tall characters at thumbnail size. If a caption won’t fit, shorten it, add a break or enlarge the caption area.</p>
<h2>4. Check the real upload</h2>
<ol class="steps">
<li>Open the <strong>first and last slide</strong> of every locale, plus long or mixed-direction captions.</li>
<li>Check size and alpha. Tablets: see <a href="/guides/ipad-screenshot-sizes">iPad slot sizes</a>.</li>
<li>Reopen App Store Connect and confirm order and scaled variants.</li>
<li>Automating? Verify the <a href="/guides/fastlane-deliver-screenshot-errors">Fastlane folder layout</a>.</li>
</ol>
<p><a href="https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/">Apple’s slot and scaling rules</a></p>
${fix('Export localized captions from a CSV and check every file’s <strong>size and alpha</strong> in your browser.')}`;
