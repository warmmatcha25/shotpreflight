import { ipadScreenshotSizes } from './ipad-screenshot-sizes';
import { appStoreScreenshotLocalizationChecklist } from './app-store-screenshot-localization-checklist';
import { fastlaneDeliverScreenshotErrors } from './fastlane-deliver-screenshot-errors';
import { pngVsJpegAppStoreScreenshots } from './png-vs-jpeg-app-store-screenshots';
import { alphaRejection } from './alpha';
import { duoScreenshots } from './duo';
import { screenshotSizes } from './sizes';

type GuidePage = {
  path: string;
  title: string;
  description: string;
  body: string;
};

export const articles: GuidePage[] = [
  {
    path: '/guides/app-store-screenshot-sizes',
    title: 'Complete App Store Connect Screenshot Dimensions Reference (2026–2027)',
    description: 'Find exact portrait and landscape pixel sizes for iPhone 6.9″, 6.5″, iPhone Duo and iPad 13″, plus PNG and JPEG export checks.',
    body: screenshotSizes,
  },
  {
    path: '/guides/fix-alpha-channel-rejection',
    title: 'How to Fix “Screenshots Can’t Contain Alpha Channels or Transparencies”',
    description: 'Diagnose App Store Connect alpha rejections and repair exports from Figma, Xcode and macOS Preview, or flatten files locally.',
    body: alphaRejection,
  },
  {
    path: '/guides/iphone-duo-screenshots-2027',
    title: 'Preparing iPhone Duo Screenshots for April 2027',
    description: 'Check the iOS 27.1 SDK requirement, look up exact iPhone Duo Outer and Inner sizes, and capture both display states in Simulator.',
    body: duoScreenshots,
  },
  {
    path: "/guides/ipad-screenshot-sizes",
    title: "iPad 13-Inch & 11-Inch App Store Screenshot Sizes (2064×2752 vs 2048×2732 Explained)",
    description: "Find accepted iPad screenshot dimensions for the 13-inch and 11-inch slots, choose a simulator, and diagnose pixel-size rejections.",
    body: ipadScreenshotSizes,
  },
  {
    path: "/guides/app-store-screenshot-localization-checklist",
    title: "App Store Connect Screenshot Localization Checklist (Avoid Broken RTL, CJK & Truncated Captions)",
    description: "Check store locales, right-to-left rendering, CJK line breaks, caption fit, screenshot order and final export dimensions.",
    body: appStoreScreenshotLocalizationChecklist,
  },
  {
    path: "/guides/fastlane-deliver-screenshot-errors",
    title: "Fixing Fastlane deliver Screenshot Upload Failures (Alpha, Naming & Folder Structure)",
    description: "Diagnose missing, misordered or rejected Fastlane deliver screenshots by checking locale folders, filename order, dimensions and alpha.",
    body: fastlaneDeliverScreenshotErrors,
  },
  {
    path: "/guides/png-vs-jpeg-app-store-screenshots",
    title: "PNG vs JPEG for App Store Screenshots: Transparency, Color Profile (sRGB/Display P3) & File Size",
    description: "Choose PNG or JPEG for App Store Connect screenshots, remove transparency, preserve intended color, and check compression artifacts.",
    body: pngVsJpegAppStoreScreenshots,
  },
];

const index: GuidePage = {
  path: '/guides',
  title: 'App Store Screenshot Guides',
  description: 'Troubleshoot App Store Connect screenshot sizes, alpha-channel errors and iPhone Duo captures with practical guides and exact pixel tables.',
  body: `<p>Look up exact pixel sizes, track down alpha-channel errors, and prepare captures for both iPhone Duo displays.</p>
<ul class="guide-list">${articles.map(article => `<li><h2><a href="${article.path}">${article.title}</a></h2><p>${article.description}</p></li>`).join('')}</ul>`,
};

export const guidePages = [index, ...articles];

export function renderGuide(page: GuidePage) {
  if (page === index) {
    return `<main id="main" class="shell standalone guide"><h1>${page.title}</h1>${page.body}</main>`;
  }
  return `<main id="main" class="shell standalone guide"><nav class="guide-breadcrumb" aria-label="Breadcrumb"><a href="/guides">All guides</a></nav>
<article><h1>${page.title}</h1>${page.body}</article></main>`;
}
