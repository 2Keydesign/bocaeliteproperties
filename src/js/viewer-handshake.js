export const VIEWER_MESSAGE_SCHEMA = 'boca-viewer.v1';
export const VIEWER_MESSAGE_TYPES = Object.freeze(['viewer_ready', 'viewer_error']);

export function selectViewerVariant(windowRef = window) {
  return windowRef.matchMedia?.('(max-width: 720px)').matches ? 'mobile' : 'desktop';
}

export function viewerUrlForZone(zone, windowRef = window) {
  const variant = selectViewerVariant(windowRef);
  const url = zone?.viewerUrls?.[variant];
  return url ? { variant, url } : null;
}

export function isTrustedViewerMessage(event, {
  expectedOrigin,
  frameWindow,
  propertyId,
  zoneId,
  variant,
}) {
  const data = event?.data;
  return Boolean(
    event?.origin === expectedOrigin &&
      event?.source === frameWindow &&
      data?.schema === VIEWER_MESSAGE_SCHEMA &&
      VIEWER_MESSAGE_TYPES.includes(data.type) &&
      data.propertyId === propertyId &&
      data.zoneId === zoneId &&
      data.variant === variant
  );
}
