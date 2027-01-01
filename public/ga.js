window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-W3JF1QV87W');
// Guide CTA funnel (CSP-safe: this external script registers a delegated
// listener, so static guide pages need no inline handlers). Privacy-safe:
// only the guide slug and the internal destination path are sent.
try {
  document.addEventListener('click', function (event) {
    try {
      var path = window.location.pathname;
      if (path.indexOf('/guides') !== 0) return;
      var target = event.target;
      var anchor = target && typeof target.closest === 'function' ? target.closest('a') : null;
      if (!anchor) return;
      var isCta = anchor.hasAttribute('data-guide-cta') ||
        (anchor.getAttribute('href') === '/#check' && /(?:^|\s)button(?:\s|$)/.test(anchor.className || ''));
      if (!isCta) return;
      var slug = path.replace(/\/+$/, '').split('/').pop() || 'guides';
      var destination = anchor.pathname && anchor.hash
        ? anchor.pathname + anchor.hash
        : (anchor.getAttribute('href') || '/#check');
      if (typeof gtag === 'function') {
        gtag('event', 'guide_cta_click', { guide_slug: slug, destination: destination });
      }
    } catch (e) { /* ignore analytics errors */ }
  });
} catch (e) { /* ignore analytics errors */ }
