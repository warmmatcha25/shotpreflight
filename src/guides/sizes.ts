import { sizeLabel, sizesFor, specs, targets, type Target } from '../preflight';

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

export const screenshotSizes = `
<p>A screenshot can look perfect in a design file and still fail at upload. App Store Connect checks the exported file’s pixel dimensions against the display category you selected. A canvas that is two pixels too narrow, a JPEG with the wrong target dimensions, and an otherwise correct PNG carrying an alpha channel are separate problems. Diagnose the final file before you change your design.</p>

<h2>Exact portrait and landscape dimensions</h2>
<p>This 2026–2027 reference covers the display groups ShotPreflight checks: iPhone 6.9″ and 6.5″, iPhone Duo Outer and Inner, and iPad 13″. The 6.9″ and 6.5″ labels correspond to Apple’s large Dynamic Island and large Face ID groups, respectively. Each row pairs an accepted portrait size with its landscape equivalent. Read every value as width by height. The table follows the Apple specification snapshot dated <time datetime="${specs.verifiedAt}">${specs.verifiedAt}</time>.</p>
${screenshotTable(targets)}
<p>Apple’s reference lists additional device categories and current submission requirements. A supported export size alone does not determine which screenshots your app version must supply. Open the media section for the version and localization you intend to submit, and check the actual slot you need to fill. Apple may scale screenshots from another display group; use dedicated captures when your UI changes materially between sizes. <a href="${specs.sourceUrl}">Apple’s App Store Connect screenshot specifications</a></p>

<h2>Pick a slot before exporting a file</h2>
<p>Choose the device group, orientation and localization first. Then pick one pair from the matching row. For example, 1290×2796 and 1320×2868 are both iPhone 6.9″ portrait options, but 1290×2868 mixes dimensions from two rows. An iPad capture at 2048×2732 belongs with the 13″ portrait entries shown here. A rotated iPad screen should instead measure 2732×2048. Keep the original capture orientation and verify the rendered file; a rotation flag or a thumbnail can make its orientation less obvious.</p>
<p>In Figma or another design editor, measure the outer export frame rather than an image layer inside it. Set the frame to the target pixel pair and export at 1× when it is already sized in pixels for that target. An incorrectly selected layer, a fractional export boundary, or a 2× multiplier can change the output. Inspect the saved file’s dimensions in an image viewer and compare both numbers against one row.</p>

<h2>PNG or JPEG?</h2>
<p>Apple accepts PNG and JPEG files with the <code>.png</code>, <code>.jpg</code> or <code>.jpeg</code> extension for screenshots. Images must have no alpha channels or transparency. Use an opaque PNG when small type, icons or flat gradients need crisp edges. A high-quality JPEG can work for mostly photographic imagery, but reopen it to check for ringing near labels or gradients. Export JPEG once from the editable source to avoid repeated compression. Renaming a WebP or HEIC file with a supported extension does not convert its underlying encoding.</p>
<p>Review every pixel edge when you flatten a transparent design. A solid background placed under the whole frame lets you control how shadows and antialiased text blend. Fixing alpha does not change an off-by-one dimension. If your PNG still fails while the dimensions match, follow the <a href="/guides/fix-alpha-channel-rejection">alpha-channel troubleshooting guide</a>.</p>

<h2>Isolate a failed upload</h2>
<ol>
  <li><strong>Compare one file to one slot.</strong> If App Store Connect flags an entire set, try a single fresh export in the correct device category and locale. Check that it came from your latest build rather than a visually similar older export.</li>
  <li><strong>Check the file bytes and dimensions.</strong> Drop that file into <a href="/#check">ShotPreflight</a>, select the intended display, and read the pixel delta, detected format and alpha result together. The checker runs in your browser.</li>
  <li><strong>Choose the least disruptive correction.</strong> For slight edge differences, Fit or Pad can preserve the full image; Cover can crop labels or controls. If the capture has the wrong device layout, take a new capture rather than stretching it. This matters especially for <a href="/guides/iphone-duo-screenshots-2027">iPhone Duo’s two displays</a>.</li>
  <li><strong>Check the exported copy again.</strong> Inspect the final PNG or JPEG at full size, then drag that exact file into the intended slot. When replacing a set, compare the thumbnail order and locale before submitting.</li>
</ol>
<p>Passing a file check confirms the size and image properties the checker inspected. Review the screenshot content against Apple’s requirements before submitting the app.</p>
`;
