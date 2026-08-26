export const ANALYTICS_EVENTS = Object.freeze([
  'meridian_enter',
  'teaser_complete',
  'tour_start',
  'tour_zone_enter',
  'viewing_request_start',
  'viewing_request_submitted',
]);

const ALLOWED_DETAILS = new Set(['property_id', 'zone_id', 'mode', 'reason']);

function safeDetails(details) {
  return Object.fromEntries(
    Object.entries(details || {})
      .filter(([key, value]) => ALLOWED_DETAILS.has(key) && value != null)
      .map(([key, value]) => [key, String(value).slice(0, 120)])
  );
}

/**
 * Emits a privacy-minimal first-party event. Persistence is opt-in: add
 * <meta name="boca-analytics-endpoint" content="/api/events"> when the API is
 * ready. Until then integrations can subscribe to `boca:analytics` without
 * producing failing network requests.
 */
export function trackEvent(name, details = {}) {
  if (!ANALYTICS_EVENTS.includes(name) || typeof window === 'undefined') return false;

  const payload = {
    schema: 'analytics-event.v1',
    event: name,
    event_id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    occurred_at: new Date().toISOString(),
    path: window.location.pathname,
    ...safeDetails(details),
  };

  window.dispatchEvent(new CustomEvent('boca:analytics', { detail: payload }));
  if (Array.isArray(window.dataLayer)) window.dataLayer.push(payload);

  const endpoint = document.querySelector('meta[name="boca-analytics-endpoint"]')?.content;
  if (!endpoint) return true;

  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' }));
  } else {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => {});
  }
  return true;
}
