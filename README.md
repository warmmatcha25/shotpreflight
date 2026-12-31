# ShotPreflight

ShotPreflight is a free browser utility for App Store Connect screenshot checks, exact-size PNG and JPEG downloads, batch and localized caption ZIPs, and iPhone Duo framing. All screenshot and caption processing is local. Exports have no watermark and require no signup.

## Local development

Use Node 22.12+ and run:

```sh
npm install
npm test
npm run build
npm run dev
```

“Load Demo Broken Screenshots” creates two synthetic PNGs. Use `npm run preview` to preview the production build.

## Deployment

For Cloudflare Pages, use `npm run build` and deploy `dist`. Keep the default SPA fallback so direct visits to `/privacy`, `/terms`, `/about`, `/contact` and `/marketing` resolve. Configure Vite variables in the build environment or copy `.env.example` to `.env.local` before building. These variables are public. Set `VITE_SUPPORT_EMAIL` to a monitored inbox if different from `warmmatcha25@gmail.com`.

## Optional advertising

Without configuration, the tool renders no ad slots or third-party ad scripts. On the tool page, valid AdSense display units take precedence for their respective positions. When the bottom unit is absent, one EthicalAds placement or a custom banner can occupy that position, in that order. Ad inventory is reserved before the provider loads. No ads appear on the policy or marketing pages.

- **AdSense:** Set `VITE_ADSENSE_CLIENT` to the publisher ID (`ca-pub-` followed by digits) and set either or both of `VITE_ADSENSE_SLOT_TOP` and `VITE_ADSENSE_SLOT_BOTTOM` to numeric display-unit IDs. Disable Auto ads and mobile auto-sizing in the provider dashboard to keep ads within the two intended placements. Publish the Google-certified consent messages and applicable regional privacy choices before enabling the IDs. Confirm consent, opt-out and revocation on the deployed origin with the configured CMP. Google documents a [nonce-based CSP](https://support.google.com/adsense/answer/16283098) for production hosts that can generate request-specific nonces. The static header allowlists known provider domains, so check for CSP blocking with the live program and CMP before enabling traffic.
- **EthicalAds:** Set `VITE_ETHICALADS_PUBLISHER` to your approved publisher slug. The bottom placement uses the provider’s text format.
- **Custom:** Set `VITE_CUSTOM_AD_HTML` to a trusted, static banner fragment. It runs in a sandboxed iframe with scripts, forms and network subresources blocked. Use an HTTPS link with `target="_blank"` and `rel="noopener sponsored"` for an affiliate banner. Embedded images must use data URLs.

Replace the comment in `public/ads.txt` with the authorized seller records supplied by your network, and verify `/ads.txt` on the deployed domain. Provider approval, account settings, live ad fill and consent checks are deployment steps.

## ZIP exports

Use **Select all displays** for a batch covering every supported device, or select a subset. Choose a single resolution or all resolutions per selected display. When exporting all resolutions, each size gets its own subfolder. Batch export follows each input’s orientation and groups PNGs by display, adding a numeric suffix on filename collisions. Localized export uses paths such as `en-US/iphone-69/01.png`. CSV rows use a `locale,slide1,slide2,...` header and one caption column per file in picker order. Use the Duo simulator for the correct UI on each display.

## Guides and search indexing

The build writes HTML for the guides index and all three articles. Cloudflare Pages serves them at extensionless URLs, with the site navigation and full article available before JavaScript runs. Keep filenames under `dist` as generated.

Set `SITE_URL` in the Cloudflare production build environment or in `.env.local` to the final HTTPS origin, such as `https://your-project.pages.dev`. Use the actual public hostname and omit any path. The build adds canonical links to the guide pages, absolute URLs to `dist/sitemap.xml`, and a Sitemap directive to `dist/robots.txt`. Without the variable, the sitemap remains a commented template and robots.txt permits crawling without advertising an unset sitemap. After deployment, fetch both files on the production hostname and submit that sitemap URL in Search Console.
