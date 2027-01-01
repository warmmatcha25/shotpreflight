// Privacy-safe: callers must only pass counts, preset ids and enum-like
// labels here — never filenames, image bytes, captions or other PII.
export function trackEvent(name: string, params?: Record<string, string | number | boolean>) {
  try {
    const g = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (typeof g === "function") g("event", name, params ?? {});
  } catch {
    // ignore analytics errors (e.g. gtag blocked by an ad blocker)
  }
}
