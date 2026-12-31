import { canvasBlob, download, surface, wrapText, zipBuilder } from './images';

type Slide = { title: string; detail: string; diagram?: 'fail' | 'pass' | 'ratio' | 'frame' | 'csv' | 'zip' };
const campaigns: { id: string; name: string; slides: Slide[] }[] = [
  { id: 'rejection', name: 'Rejection Hook', slides: [
    { title: 'Your screenshots were rejected.', detail: 'App Store Connect says the dimensions are wrong.', diagram: 'fail' },
    { title: 'Off by two pixels.', detail: '1288 × 2796 uploaded. 1290 × 2796 expected.' },
    { title: 'Exact sizes. Zero alpha.', detail: 'Even a fully opaque PNG can still contain an alpha channel.' },
    { title: 'Drop your files.', detail: 'See the exact pixel difference and alpha status.', diagram: 'fail' },
    { title: 'Fix and recheck.', detail: 'Export an opaque screenshot at the exact size.', diagram: 'pass' },
    { title: '100% Free in your browser.', detail: 'Zero signup. Link in bio.' },
  ] },
  { id: 'duo', name: 'Duo April 2027 Hook', slides: [
    { title: 'New screenshots by April 2027?', detail: 'Starting April 2027, apps built with the iOS 27.1 SDK or later need iPhone Duo screenshots.' },
    { title: 'Two displays. Two new sizes.', detail: 'Outer: 1398 × 2034. Inner: 2007 × 2853.' },
    { title: 'Stretching breaks the layout.', detail: 'Capture your app in the matching Duo simulator.' },
    { title: 'The ratios are different.', detail: 'Standard iPhone ≈ 0.46. Duo ≈ 0.69–0.70.', diagram: 'ratio' },
    { title: 'Frame your Duo capture.', detail: 'Keep the original proportions and export the exact pixels.', diagram: 'frame' },
    { title: '100% Free in your browser.', detail: 'Zero signup. Link in bio.' },
  ] },
  { id: 'exports', name: '120-Exports Time Hook', slides: [
    { title: '5 screenshots × 4 sizes × 6 languages', detail: 'One launch. A lot of combinations.' },
    { title: '= 120 exports', detail: 'Every size and language needs its own files.' },
    { title: 'Stop repeating the same export.', detail: 'Set your targets and add your translated headlines once.' },
    { title: 'Paste your caption CSV.', detail: 'One row per locale. One column per screenshot.', diagram: 'csv' },
    { title: 'Download one ZIP.', detail: 'Files arrive sorted by locale, device and slide.', diagram: 'zip' },
    { title: '100% Free in your browser.', detail: 'Zero signup. Link in bio.' },
  ] },
];

function draw(canvas: HTMLCanvasElement, slide: Slide, index: number) {
  const ctx = canvas.getContext('2d')!;
  const palette = index % 2 ? ['#e1f0dc', '#14241b', '#27563c'] : ['#13231b', '#f0f6ec', '#bded99'];
  const [bg, fg, accent] = palette;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.12;
  for (let x = 86; x < 1000; x += 92) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 1730); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = accent;
  ctx.font = '700 36px monospace';
  ctx.fillText('SHOT/PREFLIGHT', 100, 300);
  ctx.fillText(String(index + 1).padStart(2, '0') + ' / 06', 100, 1580);
  ctx.fillStyle = fg;
  ctx.font = '800 108px system-ui';
  const title = wrapText(ctx, slide.title, 860);
  title.forEach((line, i) => ctx.fillText(line, 100, 470 + i * 122));
  ctx.font = '500 52px system-ui';
  const detailY = 500 + title.length * 122;
  wrapText(ctx, slide.detail, 850).forEach((line, i) => ctx.fillText(line, 100, detailY + i * 70));

  if (slide.diagram === 'ratio' || slide.diagram === 'frame') {
    ctx.fillStyle = accent;
    ctx.fillRect(130, 1100, 156, 340);
    ctx.fillRect(480, 1100, 234, 340);
    ctx.fillStyle = bg;
    ctx.fillRect(493, 1113, 208, 314);
    if (slide.diagram === 'frame') { ctx.fillStyle = fg; ctx.fillRect(520, 1150, 154, 240); }
    ctx.font = '700 40px monospace';
    ctx.fillStyle = fg;
    ctx.fillText('STANDARD', 130, 1490);
    ctx.fillText('DUO', 480, 1490);
    return;
  }
  if (slide.diagram) {
    const labels = {
      fail: ['FAIL   Invalid dimensions', '+2px required · Alpha detected'],
      pass: ['PASS   1290 × 2796', 'PNG · no alpha channel'],
      csv: ['locale,slide1,slide2', 'en-US,Plan your day,Focus now'],
      zip: ['shotpreflight-localized.zip', 'en-US/iphone-69/01.png'],
    };
    ctx.fillStyle = accent;
    ctx.fillRect(100, 1120, 880, 240);
    ctx.fillStyle = bg;
    ctx.font = '700 40px monospace';
    // maxWidth squeezes a long label instead of letting it run out of the panel.
    labels[slide.diagram].forEach((line, i) => ctx.fillText(line, 135, 1220 + i * 80, 810));
  }
}

export function bindMarketing() {
  const select = document.querySelector<HTMLSelectElement>('#campaign')!;
  const grid = document.querySelector<HTMLElement>('#slides')!;
  const button = document.querySelector<HTMLButtonElement>('#slide-zip')!;
  const status = document.querySelector<HTMLElement>('#slide-status')!;
  select.replaceChildren(...campaigns.map((campaign, i) => new Option(campaign.name, String(i))));
  const render = () => {
    const campaign = campaigns[Number(select.value)];
    grid.replaceChildren(...campaign.slides.map((slide, i) => {
      const { canvas } = surface(1080, 1920);
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', slide.title + ' ' + slide.detail);
      draw(canvas, slide, i);
      return canvas;
    }));
  };
  select.addEventListener('change', render);
  button.addEventListener('click', async () => {
    button.disabled = select.disabled = true;
    status.textContent = 'Creating six PNGs…';
    try {
      const zip = zipBuilder();
      const campaign = campaigns[Number(select.value)];
      const slides = Array.from(grid.querySelectorAll('canvas'));
      for (const [i, canvas] of slides.entries()) await zip.add(campaign.id + '/' + String(i + 1).padStart(2, '0') + '.png', await canvasBlob(canvas));
      download(zip.finish(), campaign.id + '.zip');
      status.textContent = 'Your ZIP is ready.';
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'Export failed.';
    } finally { button.disabled = select.disabled = false; }
  });
  render();
}
