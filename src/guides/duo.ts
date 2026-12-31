import { specs, targets } from '../preflight';
import { screenshotTable } from './sizes';

export const duoScreenshots = `
<p>Plan separate screenshots for iPhone Duo’s outer and inner displays. The inner display can change the layout enough to affect what a customer sees: a sidebar may appear, a list can gain columns, and a toolbar may move. Start with your actual app running in the matching display state and keep a native capture as a reference while you prepare the store artwork.</p>

<h2>What changes in April 2027</h2>
<p>Apple’s screenshot specifications say the iPhone Duo requirement starts in April 2027 for apps built with the iOS 27.1 SDK or later. Check the SDK used by the archive you intend to submit. The deployment target, which sets the oldest supported OS for your app, answers a different question. Confirm the screenshot slots in App Store Connect for that version before scheduling the release. <a href="${specs.sourceUrl}">Apple’s screenshot specifications</a> · <a href="https://developer.apple.com/iphone-duo/prepare/">Apple’s iPhone Duo preparation guide</a></p>
${screenshotTable(targets.filter(target => target.duo))}
<p>The landscape entries swap width and height. Capture in the orientation you intend to present so that the app lays out its controls for that orientation. Rotating the exported artwork in an editor rotates whatever layout was already shown.</p>

<h2>Why resizing a standard iPhone screenshot falls short</h2>
<p>A typical 1290×2796 iPhone capture has a portrait width-to-height ratio of about 0.46. The Duo outer display is about 0.69 and the inner display is about 0.70. Stretching a standard capture independently on each axis distorts text and icons. Filling the larger proportions while keeping the original ratio means losing pixels at the top and bottom, possibly trimming a title or tab bar. Fitting it inside the canvas preserves its contents but leaves side margins and still shows the original iPhone layout. The two Duo ratios are close to each other, but they represent distinct displays with different dimensions and can show distinct layouts.</p>
<p>If a ratio warning appears, treat it as a signal to locate the right original. If a file already has the exact Duo size but shows the wrong UI, a dimension check alone cannot identify that content problem. Compare the screenshot with the app running in the intended state.</p>

<h2>Capture both display states in Simulator</h2>
<ol>
  <li><strong>Run the intended build.</strong> Use an Xcode and Simulator runtime with iPhone Duo support. Select an iPhone Duo simulated device and run the version you plan to ship. Navigate to a screen that demonstrates a real feature, using sample data without personal information.</li>
  <li><strong>Set the outer state first.</strong> Switch to the outer display in the simulator, set the desired orientation, and wait for transitions and loading indicators to finish. Check that titles, safe areas and navigation controls have settled. Capture from Xcode’s device interface at full device resolution instead of drawing a rectangle around the window.</li>
  <li><strong>Repeat on the inner display.</strong> Switch to the inner display and verify that the same workflow still tells the same story. Look for empty columns, clipped labels, overlays and dialogs that now sit in different places. A different screen may communicate the feature more clearly here.</li>
  <li><strong>Label the original captures.</strong> Keep the display, orientation, locale and sequence in the filename or folder. A filename such as <code>duo-inner-portrait-en-US-02.png</code> makes the intended destination clear before you inspect the pixels.</li>
</ol>
<p>Save a device-resolution original before applying any frame or caption. <a href="https://developer.apple.com/documentation/xcode/capturing-screenshots-and-videos-from-devices">Apple’s device capture documentation</a></p>

<h2>Check the files you will actually upload</h2>
<p>Drop the originals into <a href="/#check">ShotPreflight</a> and select the corresponding Duo display. If you add inset framing, use the capture for that display and check the exported PNG or JPEG again; framing preserves proportions but does not recreate the running UI. Inspect text and controls at full size, then confirm that any margins or captions are intentional. If you export with captions, inspect a long translation as well as the shortest locale. Recheck the exact output size, opaque background and final format before uploading.</p>
<p>Upload each set to its matching display and locale. Compare the thumbnails and order with your originals, especially if you are replacing previously scaled or localized assets. Passing a file preflight does not guarantee App Review approval. <a href="/guides/app-store-screenshot-sizes">Review all supported screenshot dimensions</a>.</p>
`;
