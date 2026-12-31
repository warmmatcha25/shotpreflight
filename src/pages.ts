export const policyLinks = [
  { path: '/privacy', label: 'Privacy Policy' },
  { path: '/terms', label: 'Terms of Use' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export const pagePath = (pathname: string) => pathname.replace(/\/index\.html$/, '').replace(/\/$/, '').replace(/\.html$/, '') || '/';

export const supportLink = (email: string) => '<a href="mailto:' + email + '">' + email + '</a>';

export function policyPages(email: string): Record<string, { title: string; body: string }> {
  const contact = supportLink(email);
  return {
    '/privacy': { title: 'Privacy Policy', body: `
      <h2>Files stay in your browser</h2>
      <p>ShotPreflight processes your screenshots, file names and caption CSV locally in your browser. We do not upload them or share them with advertisers.</p>
      <h2>Advertising and cookies</h2>
      <p>When Google AdSense is enabled, Google and its advertising partners may use cookies or similar technologies to serve, personalize and measure ads based on visits to this and other sites. Advertising requests may include your IP address, browser information and page URL.</p>
      <p>Use the privacy choices shown on this site where available, manage personalized ads in <a href="https://myadcenter.google.com/">Google My Ad Center</a>, or opt out with <a href="https://www.aboutads.info/choices/">Digital Advertising Alliance WebChoices</a>. Your browser settings also let you block or clear cookies. Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data on partner sites</a>.</p>
      <p>When EthicalAds is enabled, it selects ads by page context and approximate geography and does not use tracking cookies to follow you across sites. Read the <a href="https://www.ethicalads.io/privacy-policy/">EthicalAds Privacy Policy</a>. Sponsored links may take you to third-party sites with their own privacy policies.</p>
      <h2>Hosting and support</h2>
      <p>Our hosting provider processes standard request data, such as your IP address and browser type, to deliver and protect the site. If you contact us, we receive your email address and message so we can respond.</p>
      <p>For privacy questions or requests, email ${contact}.</p>` },
    '/terms': { title: 'Terms of Use', body: `
      <h2>Free access</h2>
      <p>ShotPreflight is free to use. Advertising helps support the site.</p>
      <h2>Using your screenshots</h2>
      <p>Use files you have permission to process. Review your exported files and follow App Store Connect and App Review requirements. ShotPreflight is independent of Apple, and passing these checks does not guarantee approval.</p>
      <h2>Availability</h2>
      <p>The tool is provided as is and may change over time. These terms do not limit your statutory rights.</p>
      <p>For questions about these terms, email ${contact}.</p>` },
    '/about': { title: 'About ShotPreflight', body: `
      <p>ShotPreflight helps app developers catch screenshot submission errors. Check display dimensions and alpha channels, fix individual images, or export batch ZIPs with localized captions. The tool also frames captures for the iPhone Duo Outer and Inner displays.</p>
      <p>Every feature is free forever with no signup or watermark. Your images and captions stay in your browser. Lightweight ads support the tool.</p>
      <p>ShotPreflight is an independent utility and is not affiliated with Apple.</p>` },
    '/contact': { title: 'Contact', body: `
      <p>For support, privacy questions, bug reports or advertising inquiries, email ${contact}.</p>
      <p>For a bug report, include your browser, the target display and the exact error you saw. Avoid sending screenshots that contain private information.</p>` },
  };
}
