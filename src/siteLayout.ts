import { policyLinks, supportLink } from './pages';

export const siteHeader = `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="shell header-inner">
  <a class="brand" href="/"><span class="mark" aria-hidden="true">✓</span> ShotPreflight</a>
  <nav aria-label="Main"><a href="/#check">Preflight</a><a href="/guides">Guides</a><a href="/about">About</a></nav>
</div></header>`;

export function siteFooter(email: string) {
  return `<footer class="site-footer"><div class="shell footer-inner">
<div><a class="brand" href="/"><span class="mark" aria-hidden="true">✓</span> ShotPreflight</a><p>${supportLink(email)}</p><p>Independent tool. Not affiliated with or endorsed by Apple.</p></div>
<nav aria-label="Footer">${policyLinks.map(({ path, label }) => '<a href="' + path + '">' + label + '</a>').join('')}<a href="/guides">Guides</a><a href="/marketing">Press / Slides</a></nav>
</div></footer>`;
}
