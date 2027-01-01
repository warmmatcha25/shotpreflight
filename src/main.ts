import './style.css';
import { adConfig } from './config/ads';
import { mountAdSlots } from './components/adSlots';
import { policyPages, pagePath } from './pages';
import { guidePages, renderGuide } from './guides';
import { marketingMetadata, policyDescriptions, updatePageMetadata } from './seo';
import { siteHeader, siteFooter } from './siteLayout';
import { exportPath, parseCaptions, uniquePath } from './captions';
import { demoFiles, download, inspect, renderShot, zipBuilder, type RenderOptions } from './images';
import { bindMarketing } from './marketing';
import { trackEvent } from './analytics';
import { duoWarning, sizeLabel, sizesFor, specs, targets, validate, type Inspection, type Size, type Target } from './preflight';

const html = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const path = pagePath(location.pathname);
const home = path === '/';
const marketing = path === '/marketing';
const guide = guidePages.find(page => page.path === path);
const pages = policyPages(adConfig.supportEmail);
const page = Object.hasOwn(pages, path) ? pages[path] : undefined;

get('#app').innerHTML = `
${siteHeader}
${home ? `
<main id="main">
  <section class="hero"><div class="shell hero-inner">
    <div class="hero-copy">
      <div class="trust"><span aria-hidden="true">●</span> 100% Free Forever</div>
      <h1>Catch screenshot errors <em>before you ship.</em></h1>
      <p>Check App Store Connect dimensions, find hidden alpha and export pixel-exact screenshots. Includes iPhone Duo and iPad.</p>
      <p>No signup. No watermark. Images and captions stay in your browser. Supported by lightweight, non-intrusive ads.</p>
      <a class="button primary" href="#check">Check screenshots <span aria-hidden="true">↓</span></a>
    </div>
    <div class="preview" aria-label="Example preflight report">
      <div class="preview-head"><span class="preview-icon" aria-hidden="true">✓</span><div><strong>Screenshot preflight</strong><small>iPhone 6.9″ · Example report</small></div></div>
      <div class="preview-item"><div><b>dashboard.png</b><small>1288 × 2796 · Alpha detected</small></div><span class="badge fail">FAIL</span></div>
      <div class="preview-item"><div><b>dashboard-fixed.png</b><small>1290 × 2796 · PNG · Opaque</small></div><span class="badge pass">PASS</span></div>
      <div class="preview-foot">Width correction <strong>+2 px</strong></div>
    </div>
  </div></section>
  <div id="ad-top"></div>
  <section id="check" class="shell workspace">
    <div class="section-head"><div><h2>Screenshot checker</h2><p>Compare your files against the display sizes you plan to submit.</p></div><button id="demo" class="button secondary">Load Demo Broken Screenshots</button></div>
    <div class="workflow">
      <div class="work-main">
        <div id="drop" class="drop">
          <span class="drop-icon" aria-hidden="true">↑</span><h3>Drop screenshots here</h3><p>PNG or JPEG · Select multiple files at once</p>
          <button id="choose" class="button dark">Choose files</button><input type="file" id="files" multiple hidden>
        </div>
        <p class="status" id="load-status" role="status"></p>
        <section id="report" class="panel report" hidden>
          <div class="panel-heading"><h3>Preflight report</h3><button id="clear" class="button quiet">Clear files</button></div>
          <p id="report-summary"></p><div class="table-wrap" tabindex="0" role="region" aria-label="Screenshot validation results">
          <table><thead><tr><th scope="col">File</th><th scope="col">Target</th><th scope="col">Result</th><th scope="col">Details</th></tr></thead><tbody id="results"></tbody></table>
          </div>
        </section>
      </div>
      <aside class="panel target-panel"><h3>Target displays</h3><fieldset id="targets"><legend class="sr">Select target displays</legend>
      <button id="select-all" type="button" class="button quiet">Select all displays</button>
      ${targets.map(target => '<label class="target"><input type="checkbox" name="targets" value="' + target.id + '"' + (target.id === 'iphone-69' || target.id === 'duo-outer' ? ' checked' : '') + '><span>' + html(target.label) + '</span><small>' + sizeLabel(sizesFor(target, false)[0]) + '</small></label>').join('')}
      </fieldset><p class="spec"><a href="${specs.sourceUrl}" target="_blank" rel="noopener">Apple screenshot specifications ↗</a><br>Verified ${specs.verifiedAt}</p></aside>
    </div>
    <section id="exports" class="panel exports" hidden>
      <h3>Fix and export</h3>
      <p>Exports use exact target dimensions and an opaque background. Review the resulting layout before submitting.</p>
      <div class="controls"><label>Screenshot<select id="source"></select></label><label>Target size<select id="size"></select></label>
      <label>Resize mode<select id="mode"><option value="fit">Fit · scale to show all</option><option value="pad">Pad · avoid upscaling</option><option value="cover">Cover · crop to fill</option></select></label>
      <label>Background<select id="background"><option value="solid">Solid</option><option value="gradient">Gradient</option></select></label><label>Base color<input type="color" id="color" value="#15221b"></label>
      <label>Format<select id="format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option></select></label></div>
      <p class="notice" id="export-warning" hidden></p>
      <button class="button dark" id="single">Download fixed image</button>
      <label class="inline"><input type="checkbox" id="frame" checked> Frame Duo screenshots with inset margins</label>
      <section class="batch-exports">
        <h4>Batch exports</h4>
        <p>Choose one or all resolutions for each selected display. Batch and localized ZIPs use the same selections.</p>
        <div class="controls" id="batch-targets"></div>
        <p class="notice">Use a matching Duo simulator capture for each Duo display. Framing preserves image proportions.</p>
        <button class="button dark" id="batch">Download batch ZIP</button>
        <h4>Localized caption ZIP</h4>
        <label>Caption CSV<textarea id="csv" rows="5" spellcheck="false"></textarea></label>
        <p>Screenshots follow their order in the picker above. Add a <code>locale</code> column and one <code>slide</code> column per screenshot.</p>
        <div class="export-actions"><label>Headline position<select id="position"><option value="top">Top</option><option value="bottom">Bottom</option></select></label><button class="button secondary" id="csv-example">Insert example CSV</button><button class="button dark" id="localized">Download localized ZIP</button></div>
      </section>
      <p id="export-status" class="status" role="status"></p>
    </section>
    <div class="duo-note"><strong>iPhone Duo screenshots</strong><p>${specs.duoRequirement} ${duoWarning}</p></div>
  </section>
  <div id="ad-bottom"></div>
</main>` : marketing ? `
<main id="main" class="shell standalone"><h1>Press / Slides</h1><p>Promotional slides about ShotPreflight, free to share. Download a six-slide set as 1080 × 1920 PNGs.</p>
<div class="export-actions"><label>Slide set<select id="campaign"></select></label><button class="button dark" id="slide-zip">Download six PNGs (ZIP)</button></div><p id="slide-status" role="status"></p><div id="slides" class="slides"></div></main>` : guide ? renderGuide(guide) : `
<main id="main" class="shell standalone policy"><h1>${page?.title ?? 'Page not found'}</h1>${page?.body ?? '<p><a href="/">Return to ShotPreflight</a></p>'}</main>`}
${siteFooter(adConfig.supportEmail)}`;

if (guide) updatePageMetadata(guide.title, guide.description);
else if (marketing) updatePageMetadata(marketingMetadata.title, marketingMetadata.description);
else if (page) updatePageMetadata(page.title, policyDescriptions[path]);
else if (!home) updatePageMetadata('Page not found', 'Return to ShotPreflight or browse its App Store screenshot guides.');
if (marketing) bindMarketing();
if (home) {
  bindWorkspace();
  mountAdSlots(adConfig);
}

type Row = { file: File; info: Inspection };

function bindWorkspace() {
  const rows: Row[] = [];
  let busy = false;
  const input = get<HTMLInputElement>('#files');
  const checked = () => targets.filter(target => document.querySelector<HTMLInputElement>('input[value="' + target.id + '"]')!.checked);
  const source = get<HTMLSelectElement>('#source');
  const size = get<HTMLSelectElement>('#size');
  const status = get('#export-status');
  const loadStatus = get('#load-status');
  const frame = get<HTMLInputElement>('#frame');
  const mode = get<HTMLSelectElement>('#mode');
  const value = (id: string) => get<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(id).value;
  const screenshot = () => source.value === "" ? undefined : rows[Number(source.value)];
  const sizeValue = (id: string, dimensions: Size) => id + ':' + dimensions.join(',');
  const outputSize = (raw: string) => {
    const [id, pixels] = raw.split(':');
    return { target: targets.find(target => target.id === id)!, dimensions: pixels.split(',').map(Number) as Size };
  };
  const selectedBatchSize = new Map<string, string>();

  function setBusy(active: boolean) {
    busy = active;
    document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('#check button, #check input, #check select, #csv').forEach(control => { control.disabled = active; });
    if (!active) {
      get<HTMLButtonElement>('#single').disabled = !size.value;
      for (const id of ['#batch', '#localized']) get<HTMLButtonElement>(id).disabled = !checked().length;
    }
  }

  function showWarning() {
    const warning = get('#export-warning');
    const chosen = size.value ? outputSize(size.value) : null;
    const info = screenshot()?.info;
    if (!info || !chosen) { warning.hidden = true; return; }
    const ratio = info.width / info.height;
    const [w, h] = chosen.dimensions;
    const mismatch = Math.abs(ratio / (w / h) - 1) > 0.02;
    warning.textContent = chosen.target.duo ? duoWarning : 'Aspect ratio differs from this output size. Fit and Pad add margins when needed. Cover crops the image.';
    warning.hidden = !chosen.target.duo && !mismatch;
  }

  function showSizes(keep = true) {
    const previous = keep ? size.value : '';
    const current = screenshot()?.info;
    size.replaceChildren();
    if (current) {
      for (const target of checked()) {
        const group = document.createElement('optgroup');
        group.label = target.label;
        for (const dimensions of [...sizesFor(target, current.width > current.height), ...sizesFor(target, current.width <= current.height)]) {
          group.append(new Option(sizeLabel(dimensions), sizeValue(target.id, dimensions)));
        }
        size.add(group);
      }
      if (Array.from(size.options).some(option => option.value === previous)) size.value = previous;
      else {
        const exact = Array.from(size.options).find(option => {
          const { dimensions: [w, h] } = outputSize(option.value);
          return current.width === w && current.height === h;
        });
        if (exact) size.value = exact.value;
        else if (checked().length) {
          const target = checked()[0];
          const nearest = sizesFor(target, current.width > current.height).sort(([aw, ah], [bw, bh]) =>
            Math.abs(aw - current.width) + Math.abs(ah - current.height) - Math.abs(bw - current.width) - Math.abs(bh - current.height))[0];
          size.value = sizeValue(target.id, nearest);
        }
      }
    }
    showWarning();
  }

  function render() {
    const picked = checked();
    get('#report').hidden = !rows.length;
    get('#report-summary').textContent = rows.length + ' file' + (rows.length === 1 ? '' : 's') + ' · ' + (picked.length ? picked.length + ' selected display' + (picked.length === 1 ? '' : 's') : 'Select a target to see results.');
    get('#results').innerHTML = rows.flatMap(({ file, info }) => picked.map(target => {
      const result = validate(info, target);
      return '<tr><th scope="row">' + html(file.name) + '<small>' + html(info.format) + (info.width ? ' · ' + sizeLabel([info.width, info.height]) : '') + '</small></th><td>' + html(target.label) + '</td><td><span class="badge ' + (result.pass ? 'pass">PASS' : 'fail">FAIL') + '</span></td><td>' + (result.pass ? 'Matches this display size.' : '<strong>App Store Connect will reject:</strong> ' + html(result.errors.join(' · '))) + (result.warning ? '<p class="warning">' + html(result.warning) + '</p>' : '') + '</td></tr>';
    })).join('');
    const previous = source.value;
    source.replaceChildren(...rows.flatMap(({ file, info }, i) =>
      info.width && !info.error ? [new Option(file.name, String(i))] : []));
    if (Array.from(source.options).some(option => option.value === previous)) source.value = previous;
    get('#exports').hidden = !source.options.length;
    get('#batch-targets').replaceChildren(...picked.map(target => {
      const label = document.createElement('label');
      label.textContent = target.label;
      const select = document.createElement('select');
      const sizes = sizesFor(target, false);
      select.replaceChildren(...sizes.map((dimensions, i) => new Option(sizeLabel(dimensions), String(i))));
      if (sizes.length > 1) select.add(new Option('All resolutions', 'all'));
      select.value = selectedBatchSize.get(target.id) ?? '0';
      select.addEventListener('change', () => selectedBatchSize.set(target.id, select.value));
      label.append(select);
      return label;
    }));
    showSizes();
    setBusy(busy);
  }

  async function load(make: () => Promise<File[]>, demo = false) {
    if (busy) return;
    setBusy(true);
    loadStatus.textContent = 'Inspecting screenshots…';
    try {
      const files = await make();
      if (demo) {
        document.querySelectorAll<HTMLInputElement>('#targets input').forEach(box => { box.checked = ['iphone-69', 'duo-outer'].includes(box.value); });
      }
      // Privacy-safe funnel: counts and preset ids only, never file names or bytes.
      trackEvent('screenshot_upload', {
        file_count: files.length,
        device_preset: checked()[0]?.id ?? 'none',
        source: demo ? 'sample' : 'upload',
      });
      const additions: Row[] = [];
      for (const file of files) additions.push({ file, info: await inspect(file) });
      if (demo) { rows.length = 0; source.replaceChildren(); size.replaceChildren(); }
      rows.push(...additions);
      if (additions.length) {
        let passCount = 0;
        let failCount = 0;
        let hasAlphaIssue = false;
        let hasSizeIssue = false;
        for (const { info } of additions) {
          if (info.alphaChannel || info.transparent) hasAlphaIssue = true;
          for (const target of checked()) {
            const result = validate(info, target);
            if (result.pass) passCount++;
            else failCount++;
            if (result.errors.some(error => error.startsWith('Invalid dimensions'))) hasSizeIssue = true;
          }
        }
        trackEvent('preflight_check_complete', {
          file_count: additions.length,
          pass_count: passCount,
          fail_count: failCount,
          has_alpha_issue: hasAlphaIssue,
          has_size_issue: hasSizeIssue,
        });
      }
      loadStatus.textContent = files.length ? (demo ? 'Two demo screenshots loaded.' : 'Files inspected locally.') : '';
      status.textContent = '';
    } catch (error) { loadStatus.textContent = message(error); }
    finally { input.value = ''; setBusy(false); render(); }
  }

  const drop = get('#drop');
  let dragDepth = 0;
  drop.addEventListener('dragenter', event => { event.preventDefault(); dragDepth++; drop.classList.add('dragging'); });
  drop.addEventListener('dragover', event => event.preventDefault());
  drop.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; drop.classList.remove('dragging'); } });
  drop.addEventListener('drop', event => {
    event.preventDefault();
    dragDepth = 0;
    drop.classList.remove('dragging');
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length) void load(async () => files);
  });
  window.addEventListener('dragover', event => { if (event.dataTransfer?.types.includes('Files')) event.preventDefault(); });
  window.addEventListener('drop', event => { if (event.dataTransfer?.types.includes('Files')) event.preventDefault(); });
  get('#choose').addEventListener('click', () => input.click());
  input.addEventListener('change', () => { const files = Array.from(input.files ?? []); if (files.length) void load(async () => files); });
  get('#demo').addEventListener('click', () => void load(demoFiles, true));
  get('#clear').addEventListener('click', () => {
    rows.length = 0; source.replaceChildren(); size.replaceChildren(); loadStatus.textContent = ''; status.textContent = ''; render(); get('#choose').focus();
  });
  get('#targets').addEventListener('change', render);
  get('#select-all').addEventListener('click', () => {
    document.querySelectorAll<HTMLInputElement>('#targets input').forEach(box => { box.checked = true; });
    render();
  });
  source.addEventListener('change', () => showSizes(false));
  size.addEventListener('change', showWarning);

  // Exports always render to the exact target size on an opaque background,
  // so they both resize and flatten alpha when the source needs either.
  function fixTypeFor(info: Inspection, dimensions: Size): 'flatten_alpha' | 'resize' | 'all' {
    const alpha = info.alphaChannel || info.transparent;
    const resize = !info.width || !info.height || info.width !== dimensions[0] || info.height !== dimensions[1];
    return alpha && resize ? 'all' : alpha ? 'flatten_alpha' : 'resize';
  }

  function options(dimensions: Size, target: Target): RenderOptions {
    return {
      size: dimensions, mode: mode.value as RenderOptions['mode'],
      background: value('#background') as RenderOptions['background'], color: value('#color'),
      frame: Boolean(target.duo && frame.checked),
    };
  }

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    status.textContent = 'Preparing export…';
    try { await action(); status.textContent = 'Your download is ready.'; }
    catch (error) { status.textContent = message(error); }
    finally { setBusy(false); }
  }

  get('#single').addEventListener('click', () => void run(async () => {
    if (!size.value) return;
    const { target, dimensions } = outputSize(size.value);
    const row = screenshot();
    if (!row) return;
    const image = await createImageBitmap(row.file);
    const type = value('#format') as RenderOptions['type'];
    try {
      const blob = await renderShot(image, { ...options(dimensions, target), type });
      download(blob, 'shotpreflight-' + target.id + '-' + dimensions.join('x') + (type === 'image/jpeg' ? '.jpg' : '.png'));
      trackEvent('auto_fix_applied', { fix_type: fixTypeFor(row.info, dimensions), file_count: 1, device_preset: target.id });
      trackEvent('export_download', { export_format: 'single_png', file_count: 1, device_preset: target.id });
    } finally { image.close(); }
  }));

  async function batch(localized: boolean) {
    const picked = checked();
    if (!picked.length) throw new Error('Choose at least one display.');
    if (rows.some(row => !row.info.width || row.info.error)) throw new Error('The batch includes unreadable files. Clear the list and re-add the readable screenshots.');
    const locales = localized ? parseCaptions(value('#csv'), rows.length) : [{ locale: '', slides: [] }];
    const zip = zipBuilder();
    const used = new Set<string>();
    let done = 0;
    const total = rows.length * locales.length * picked.reduce((count, target) =>
      count + (selectedBatchSize.get(target.id) === 'all' ? sizesFor(target, false).length : 1), 0);
    for (const [index, row] of rows.entries()) {
      const image = await createImageBitmap(row.file);
      try {
        for (const target of picked) {
          const sizes = sizesFor(target, row.info.width > row.info.height);
          const selection = selectedBatchSize.get(target.id) ?? '0';
          for (const dimensions of selection === 'all' ? sizes : [sizes[Number(selection)]]) {
            const folder = selection === 'all' ? target.id + '/' + dimensions.join('x') : target.id;
            for (const { locale, slides } of locales) {
              status.textContent = 'Rendering ' + (++done) + ' of ' + total + '…';
              const blob = await renderShot(image, { ...options(dimensions, target), caption: slides[index], placement: value('#position') as 'top' | 'bottom' });
              await zip.add(uniquePath(exportPath(folder, row.file.name, index, locale), used), blob);
            }
          }
        }
      } finally { image.close(); }
    }
    download(zip.finish(), localized ? 'shotpreflight-localized.zip' : 'shotpreflight-batch.zip');
    const anyAlpha = rows.some(row => row.info.alphaChannel || row.info.transparent);
    const anyResize = rows.some(row => !picked.some(target =>
      sizesFor(target, row.info.width > row.info.height).some(([w, h]) => w === row.info.width && h === row.info.height)));
    trackEvent('auto_fix_applied', {
      fix_type: anyAlpha && anyResize ? 'all' : anyAlpha ? 'flatten_alpha' : 'resize',
      file_count: rows.length,
      device_preset: picked[0]?.id ?? 'none',
    });
    trackEvent('export_download', { export_format: 'batch_zip', file_count: rows.length, device_preset: picked[0]?.id ?? 'none' });
  }

  get('#batch').addEventListener('click', () => void run(() => batch(false)));
  get('#localized').addEventListener('click', () => void run(() => batch(true)));
  get('#csv-example').addEventListener('click', () => {
    get<HTMLTextAreaElement>('#csv').value = [
      ['locale', ...rows.map((_, i) => 'slide' + (i + 1))],
      ['en-US', ...rows.map((_, i) => ['Plan your day', 'Save what matters', 'See your progress'][i % 3])],
      ['ko', ...rows.map((_, i) => ['하루를 계획하세요', '중요한 것만 저장', '진행 상황 확인'][i % 3])],
      ['ja', ...rows.map((_, i) => ['一日を計画しよう', '大切なものを保存', '進み具合を確認'][i % 3])],
    ].map(row => row.join(',')).join('\n');
  });

  render();
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}
