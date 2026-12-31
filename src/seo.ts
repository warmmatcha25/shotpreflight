import { guidePages } from './guides';
import { escapeHtml } from './escape';
import { policyLinks } from './pages';

export { escapeHtml };

export const marketingMetadata = {
  title: 'Press / Slides',
  description: 'Download six vertical ShotPreflight slides about screenshot rejection, iPhone Duo captures, and batch exports.',
};

export const policyDescriptions: Record<string, string> = {
  '/privacy': 'Learn how ShotPreflight processes screenshots locally and how advertising, cookies and privacy choices work.',
  '/terms': 'Read ShotPreflight’s terms for using the free screenshot checker and exporting images for App Store Connect.',
  '/about': 'Learn what ShotPreflight checks and how its local screenshot and export workflow works.',
  '/contact': 'Contact ShotPreflight for screenshot troubleshooting, bug reports, privacy questions or advertising inquiries.',
};

export const publicPaths = ['/', ...guidePages.map(page => page.path), ...policyLinks.map(link => link.path), '/marketing'];
export const pageTitle = (title: string) => title + ' — ShotPreflight';

export function siteOrigin(input?: string) {
  if (!input?.trim()) return undefined;
  const url = new URL(input.trim());
  if (url.protocol !== 'https:' || url.href !== url.origin + '/' || url.username || url.password) {
    throw new Error('SITE_URL must be an HTTPS origin such as https://your-project.pages.dev');
  }
  return url.origin;
}

export function sitemapEntries(origin: string) {
  const updatedOn = '2026-12-31';
  const updatedGuidePaths = new Set([
    '/guides',
    '/guides/app-store-screenshot-sizes',
    '/guides/fix-alpha-channel-rejection',
    '/guides/iphone-duo-screenshots-2027',
    '/guides/ipad-screenshot-sizes',
    '/guides/app-store-screenshot-localization-checklist',
    '/guides/fastlane-deliver-screenshot-errors',
    '/guides/png-vs-jpeg-app-store-screenshots',
  ]);
  return publicPaths.map(path => {
    const lastmod = updatedGuidePaths.has(path) ? '<lastmod>' + updatedOn + '</lastmod>' : '';
    return '  <url><loc>' + escapeHtml(origin + path) + '</loc>' + lastmod + '</url>';
  }).join('\n');
}

export function updatePageMetadata(title: string, description: string) {
  document.title = pageTitle(title);
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
}
