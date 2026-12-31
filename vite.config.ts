import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { supportEmailFor } from './src/config/support';
import { guidePages, renderGuide } from './src/guides';
import { escapeHtml, pageTitle, siteOrigin, sitemapEntries } from './src/seo';
import { siteFooter, siteHeader } from './src/siteLayout';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['SITE_URL', 'VITE_SUPPORT_EMAIL']);
  const origin = siteOrigin(process.env.SITE_URL ?? env.SITE_URL);
  const supportEmail = supportEmailFor(env.VITE_SUPPORT_EMAIL);
  return {
    plugins: [{
      name: 'shotpreflight-guide-pages',
      apply: 'build',
      async writeBundle(output) {
        const root = output.dir ?? 'dist';
        const indexFile = resolve(root, 'index.html');
        const template = await readFile(indexFile, 'utf8');
        const canonical = (path: string) => origin
          ? '<link rel="canonical" href="' + escapeHtml(origin + path) + '">'
          : '';
        if (origin) {
          await writeFile(indexFile, template.replace('</head>', canonical('/') + '</head>'));
        }
        // Dedicated guide HTML gives readers and crawlers the full article without requiring JS.
        for (const page of guidePages) {
          const title = escapeHtml(pageTitle(page.title));
          const description = escapeHtml(page.description);
          const html = template
            .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
            .replace(/(name="description" content=")[^"]*/, (_, prefix) => prefix + description)
            .replace(/(property="og:title" content=")[^"]*/, (_, prefix) => prefix + title)
            .replace(/(property="og:description" content=")[^"]*/, (_, prefix) => prefix + description)
            .replace('</head>', canonical(page.path) + '</head>')
            .replace(/<script\b[^>]*type="module"[^>]*><\/script>/g, '')
            .replace(/<noscript>[\s\S]*?<\/noscript>/, '')
            .replace('<div id="app"></div>', () => siteHeader + renderGuide(page) + siteFooter(supportEmail));
          const file = resolve(root, '.' + page.path + '.html');
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, html);
        }
        if (origin) {
          const sitemapFile = resolve(root, 'sitemap.xml');
          const robotsFile = resolve(root, 'robots.txt');
          const robots = await readFile(robotsFile, 'utf8');
          const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
            + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + sitemapEntries(origin) + '\n</urlset>\n';
          await Promise.all([
            writeFile(sitemapFile, sitemap, 'utf8'),
            writeFile(robotsFile, robots.replace(/^# Set SITE_URL.*$/m, 'Sitemap: ' + origin + '/sitemap.xml')),
          ]);
        }
      },
    }],
  };
});
