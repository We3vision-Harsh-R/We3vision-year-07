// One place that sends an event to Google Analytics. Nothing happens until the visitor has accepted (components/site/tracking.tsx).
export function track(event: string, params: Record<string, string> = {}) {
  (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", event, params);
}
