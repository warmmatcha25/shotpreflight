import { specs } from '../preflight';

export const alphaRejection = `
<p>If App Store Connect rejects a PNG for an alpha channel, the preview can be misleading. A dark image viewer may hide transparent edges, and an image may carry an alpha channel even if every pixel is currently opaque. Start by checking the exported file, then correct the export pipeline that produced it. Replacing transparent pixels with a solid background and saving without transparency are two distinct steps.</p>

<h2>Find out what the file contains</h2>
<p>PNG can store transparency information alongside color values. That may mean a per-pixel alpha channel or a transparency entry attached to a palette or color. Even a PNG that looks solid can retain the channel. Conversely, a small area outside rounded corners can be transparent while the center looks fine. Apple disallows alpha channels and transparency in App Store Connect screenshots. <a href="${specs.sourceUrl}">Apple’s screenshot file specifications</a></p>
<p>Drop the final file into <a href="/#check">ShotPreflight</a> and select its destination display. An alpha-channel finding with no transparent pixels means the file carries transparency information without visible holes. If it also reports transparent pixels, decide what color should sit behind those pixels before re-exporting. Check the dimensions separately; fixing the channel does not automatically fix a one-pixel size error.</p>

<h2>Figma: export an opaque frame, not a floating layer</h2>
<p>Open the outer export frame and confirm that its Fill covers the entire canvas at full opacity. Look for hidden fills, export settings that omit the fill, transparent gradients, or corner rounding on the outermost frame. A screenshot placed inside a larger frame can leave pixels around the border transparent. Set a solid base fill first, then keep any inset device image or decorative rounding above it. Check the frame dimensions and export the frame at the intended scale. <a href="https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma">Figma’s static export guide</a></p>
<p>Open the result against a contrasting background and inspect corners and thin shadows. Check the file again for an alpha channel. For a PNG that still declares alpha, flatten and export as opaque RGB PNG or choose JPEG if its compression looks acceptable. Keep the layered design file so you can regenerate without recompressing a JPEG.</p>

<h2>Xcode and Simulator: compare the raw and edited copies</h2>
<p>Capture straight from the simulated device using Xcode’s screenshot controls and save that original separately. Screenshots taken with the Mac’s desktop selection tools can capture window chrome or shadows and can have dimensions unrelated to the simulated display. Xcode’s device capture uses the device’s full resolution. If the original passes but a later file fails, check the tool that cropped, framed, or composited it. If the original already carries alpha, flatten the original on the intended background and check the result. <a href="https://developer.apple.com/documentation/xcode/capturing-screenshots-and-videos-from-devices">Apple’s Xcode capture guide</a></p>

<h2>macOS Preview: convert a copy without resizing</h2>
<p>Open the screenshot in Preview, choose <strong>File → Export</strong>, select JPEG, and save it under a new name. Use a high quality setting and check the measured dimensions. JPEG has no alpha channel. If your design has transparency and the background color matters, flatten it onto the chosen background in the source editor before converting. Opening and saving a PNG again can preserve its channel. When you need PNG for sharp text, use an export option that explicitly disables transparency or creates an RGB PNG, then verify the result. <a href="https://support.apple.com/guide/preview/convert-image-file-types-prvw1012/mac">Apple’s Preview export instructions</a></p>

<h2>Fix it locally in ShotPreflight</h2>
<ol>
  <li>Load the failing image and choose the App Store Connect display group. Compare the detected size with the <a href="/guides/app-store-screenshot-sizes">dimension table</a> if you are unsure which target to pick.</li>
  <li>Under <strong>Fix and export</strong>, pick the exact output size and a solid background color. Fit preserves the entire capture; Pad avoids enlarging it; Cover may crop edges. For a correctly sized file that just needs alpha removed, keep the corresponding size and check the edges against the chosen background.</li>
  <li>Download the fixed PNG or JPEG. You can also export a PNG batch when several captures need the same treatment. The image processing happens locally in your browser.</li>
  <li>Drop the downloaded copy back into the checker, confirm that the report clears both size and alpha, and replace the failed file in the intended locale and display slot. If the warning persists, compare filenames to confirm which file was uploaded.</li>
</ol>
`;
