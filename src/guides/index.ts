import { ipadScreenshotSizes } from './ipad-screenshot-sizes';
import { appStoreScreenshotLocalizationChecklist } from './app-store-screenshot-localization-checklist';
import { fastlaneDeliverScreenshotErrors } from './fastlane-deliver-screenshot-errors';
import { pngVsJpegAppStoreScreenshots } from './png-vs-jpeg-app-store-screenshots';
import { alphaRejection } from './alpha';
import { duoScreenshots } from './duo';
import { screenshotSizes } from './sizes';
import { escapeHtml } from '../escape';
import { box, fix, label, rect, tones, ink, type Tone } from './ui';

type GuidePage = {
  path: string;
  title: string;
  description: string;
  body: string;
};

type Card = { summary: string; tag: string; tone: Tone; icon: string };

// 96×64 card illustrations.
const art = (content: string) => `<svg viewBox="0 0 96 64" aria-hidden="true" focusable="false" font-family="system-ui,sans-serif">${content}</svg>`;
const phone = (x: number, y: number, w: number, h: number, tone: Tone = 'good') => box(x, y, w, h, tone, { width: 2.5, rx: 6 });
const chip = (x: number, y: number, w: number, value: string, tone: Tone) =>
  box(x, y, w, 24, tone, { rx: 6 }) + label(x + w / 2, y + 16, value, { size: 11, weight: 800, fill: tones[tone].text });
const bar = (x: number, y: number, w: number, color = ink) => rect(x, y, w, 7, { fill: color, stroke: color, rx: 3 });

export const articles: (GuidePage & Card)[] = [
  {
    path: '/guides/app-store-screenshot-sizes',
    title: 'Complete App Store Connect Screenshot Dimensions Reference (2026–2027)',
    description: 'Find exact portrait and landscape pixel sizes for iPhone 6.9″, 6.5″, iPhone Duo and iPad 13″, plus PNG and JPEG export checks.',
    body: screenshotSizes,
    summary: 'Every accepted iPhone, Duo and iPad pixel size at a glance.',
    tag: '1320×2868',
    tone: 'good',
    icon: art(phone(8, 6, 24, 52) + phone(38, 18, 22, 40) + phone(66, 10, 24, 48)),
  },
  {
    path: '/guides/fix-alpha-channel-rejection',
    title: 'How to Fix “Screenshots Can’t Contain Alpha Channels or Transparencies”',
    description: 'Diagnose App Store Connect alpha rejections and repair exports from Figma, Xcode and macOS Preview, or flatten files locally.',
    body: alphaRejection,
    summary: 'Why solid-looking PNGs fail, and how to flatten them.',
    tag: 'RGBA → RGB',
    tone: 'bad',
    icon: art(chip(2, 20, 40, 'RGBA', 'bad') + label(48, 37, '→', { size: 16 }) + chip(54, 20, 40, 'RGB', 'good')),
  },
  {
    path: '/guides/iphone-duo-screenshots-2027',
    title: 'Preparing iPhone Duo Screenshots for April 2027',
    description: 'Check the iOS 27.1 SDK requirement, look up exact iPhone Duo Outer and Inner sizes, and capture both display states in Simulator.',
    body: duoScreenshots,
    summary: 'Capture outer and inner displays before April 2027.',
    tag: '1398×2034',
    tone: 'warn',
    icon: art(phone(8, 14, 28, 42, 'warn') + phone(46, 4, 42, 58) + bar(52, 14, 9, tones.good.stroke) + bar(66, 14, 16)),
  },
  {
    path: "/guides/ipad-screenshot-sizes",
    title: "iPad 13-Inch & 11-Inch App Store Screenshot Sizes (2064×2752 vs 2048×2732 Explained)",
    description: "Find accepted iPad screenshot dimensions for the 13-inch and 11-inch slots, choose a simulator, and diagnose pixel-size rejections.",
    body: ipadScreenshotSizes,
    summary: 'Match 13″ and 11″ slots without pixel rejections.',
    tag: '2064×2752',
    tone: 'good',
    icon: art(phone(12, 4, 42, 57) + phone(60, 14, 30, 47, 'warn')),
  },
  {
    path: "/guides/app-store-screenshot-localization-checklist",
    title: "App Store Connect Screenshot Localization Checklist (Avoid Broken RTL, CJK & Truncated Captions)",
    description: "Check store locales, right-to-left rendering, CJK line breaks, caption fit, screenshot order and final export dimensions.",
    body: appStoreScreenshotLocalizationChecklist,
    summary: 'Fit German, CJK and right-to-left captions before upload.',
    tag: '4-step QA',
    tone: 'warn',
    icon: art(chip(6, 6, 38, 'DE', 'warn') + chip(52, 6, 38, '日本', 'good') + chip(6, 34, 38, '한글', 'good') + chip(52, 34, 38, 'ع', 'warn')),
  },
  {
    path: "/guides/fastlane-deliver-screenshot-errors",
    title: "Fixing Fastlane deliver Screenshot Upload Failures (Alpha, Naming & Folder Structure)",
    description: "Diagnose missing, misordered or rejected Fastlane deliver screenshots by checking locale folders, filename order, dimensions and alpha.",
    body: fastlaneDeliverScreenshotErrors,
    summary: 'Fix folder layout, filenames and alpha in your release lane.',
    tag: '<locale>/*.png',
    tone: 'bad',
    icon: art(bar(8, 10, 46) + bar(22, 26, 52, tones.good.stroke) + bar(22, 40, 52, tones.good.stroke) + bar(22, 54, 52, tones.bad.stroke)),
  },
  {
    path: "/guides/png-vs-jpeg-app-store-screenshots",
    title: "PNG vs JPEG for App Store Screenshots: Transparency, Color Profile (sRGB/Display P3) & File Size",
    description: "Choose PNG or JPEG for App Store Connect screenshots, remove transparency, preserve intended color, and check compression artifacts.",
    body: pngVsJpegAppStoreScreenshots,
    summary: 'Pick a format by content, then check color and alpha.',
    tag: 'No alpha',
    tone: 'good',
    icon: art(chip(2, 20, 42, 'PNG', 'good') + chip(52, 20, 42, 'JPEG', 'warn')),
  },
];

const index: GuidePage = {
  path: '/guides',
  title: 'App Store Screenshot Guides',
  description: 'Troubleshoot App Store Connect screenshot sizes, alpha-channel errors and iPhone Duo captures with practical guides and exact pixel tables.',
  body: `<p class="lead">Exact pixel sizes, alpha-channel fixes and iPhone Duo captures, <strong>in diagrams</strong>.</p>
<ul class="guide-grid">${articles.map(article => `<li class="tone-${article.tone}"><div class="card-art">${article.icon}<span class="card-tag">${escapeHtml(article.tag)}</span></div><h2><a href="${article.path}">${article.title}</a></h2><p>${article.summary}</p></li>`).join('')}</ul>
${fix('Already have a screenshot? Check its <strong>size and alpha</strong> in your browser.')}`,
};

export const guidePages = [index, ...articles];

export function renderGuide(page: GuidePage) {
  if (page === index) {
    return `<main id="main" class="shell standalone guide guide-index"><h1>${page.title}</h1>${page.body}</main>`;
  }
  return `<main id="main" class="shell standalone guide"><nav class="guide-breadcrumb" aria-label="Breadcrumb"><a href="/guides">All guides</a></nav>
<article><h1>${page.title}</h1>${page.body}</article></main>`;
}
