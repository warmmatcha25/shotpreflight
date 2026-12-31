import { afterEach, describe, expect, it, vi } from 'vitest';
import { articles, guidePages, renderGuide } from './guides';
import { sizeLabel, sizesFor, specs, targets } from './preflight';
import { pageTitle, publicPaths, siteOrigin, sitemapEntries, updatePageMetadata } from './seo';
import { siteFooter, siteHeader } from './siteLayout';

describe('screenshot guides', () => {
  it('links the index in both navigation regions and links every article from the index', () => {
    expect(siteHeader).toContain('href="/guides">Guides');
    expect(siteFooter('support@example.com')).toContain('href="/guides">Guides');
    const index = renderGuide(guidePages[0]);
    expect(articles.map(article => article.path)).toEqual([
      '/guides/app-store-screenshot-sizes',
      '/guides/fix-alpha-channel-rejection',
      '/guides/iphone-duo-screenshots-2027',
      '/guides/ipad-screenshot-sizes',
      '/guides/app-store-screenshot-localization-checklist',
      '/guides/fastlane-deliver-screenshot-errors',
      '/guides/png-vs-jpeg-app-store-screenshots',
    ]);
    for (const article of articles) {
      expect(index).toContain('href="' + article.path + '"');
      const html = renderGuide(article);
      expect(html).toContain('<article><h1>' + article.title + '</h1>');
      expect(html).toContain('href="/guides"');
      expect(html).toContain('<aside class="tldr"');
      expect(html).toContain('href="/#check">Fix in 10 seconds → Open ShotPreflight');
      const diagrams = article.body.match(/<svg viewBox="0 0 400 \d+" role="img" aria-label="[^"]+"/g) ?? [];
      expect(diagrams.length).toBeGreaterThanOrEqual(2);
      expect(diagrams.length).toBeLessThanOrEqual(3);
      // Every word a reader sees, diagram labels included.
      const words = article.body.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word));
      expect(words.length, article.path).toBeGreaterThanOrEqual(320);
      expect(words.length, article.path).toBeLessThanOrEqual(450);
    }
  });

  it('renders well-formed, self-contained markup', () => {
    const voids = new Set(['br', 'img', 'input', 'meta', 'link', 'hr', 'wbr']);
    for (const page of guidePages) {
      const html = renderGuide(page);
      const open: string[] = [];
      for (const [, closing, tag, attributes] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)([^<>]*)>/gi)) {
        if (closing) expect(open.pop(), page.path).toBe(tag);
        else if (!voids.has(tag) && !attributes.endsWith('/')) open.push(tag);
      }
      expect(open, page.path).toEqual([]);
      expect(html).not.toMatch(/<img|<image|<style|\sstyle=|url\(|NaN|undefined/);
    }
    expect((renderGuide(guidePages[0]).match(/<svg /g) ?? []).length).toBe(articles.length);
  });

  it('pairs every official tracked size with its matching landscape orientation', () => {
    const reference = articles[0].body;
    expect(reference).toContain(specs.sourceUrl);
    expect(reference).toContain(specs.verifiedAt);
    for (const target of targets) {
      const landscape = sizesFor(target, true);
      for (const [index, portrait] of sizesFor(target, false).entries()) {
        const row = '<th scope="row">' + target.label + '</th><td>' + sizeLabel(portrait) + '</td><td>' + sizeLabel(landscape[index]) + '</td>';
        expect(reference).toContain(row);
        expect(articles[2].body.includes(row)).toBe(Boolean(target.duo));
      }
    }
    expect(articles[2].body).toMatch(/April 2027.*iOS 27\.1 SDK or later/);
  });
});

describe('search metadata', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('assigns unique titles and descriptions and updates social metadata', () => {
    expect(new Set(guidePages.map(page => page.title)).size).toBe(guidePages.length);
    expect(new Set(guidePages.map(page => page.description)).size).toBe(guidePages.length);
    const fields = new Map<string, string>();
    const doc = {
      title: '',
      querySelector: (selector: string) => ({ setAttribute: (_attribute: string, value: string) => fields.set(selector, value) }),
    };
    vi.stubGlobal('document', doc);
    for (const { title, description } of guidePages) {
      updatePageMetadata(title, description);
      expect(doc.title).toBe(pageTitle(title));
      expect(fields.get('meta[name="description"]')).toBe(description);
      expect(fields.get('meta[property="og:title"]')).toBe(doc.title);
      expect(fields.get('meta[property="og:description"]')).toBe(description);
    }
  });

  it('generates absolute sitemap locations only for a configured HTTPS origin', () => {
    expect(siteOrigin('')).toBeUndefined();
    expect(() => siteOrigin('https://example.com/guides')).toThrow(/HTTPS origin/);
    expect(() => siteOrigin('http://example.com')).toThrow(/HTTPS origin/);
    const origin = siteOrigin('https://shotpreflight.example/')!;
    const entries = [...sitemapEntries(origin).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, location]) => location);
    expect(entries).toEqual(publicPaths.map(path => origin + path));
    expect(new Set(entries).size).toBe(entries.length);
    const lastModified = [...sitemapEntries(origin).matchAll(/<lastmod>(.*?)<\/lastmod>/g)]
      .map(([, date]) => date);
    expect(lastModified).toHaveLength(8);
    for (const date of lastModified) {
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
    }
    expect(articles).toHaveLength(7);
    for (const article of articles) {
      expect(entries).toContain(origin + article.path);
    }
  });
});
