import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isTrustedViewerMessage,
  selectViewerVariant,
  viewerUrlForZone,
} from '../src/js/viewer-handshake.js';

const zone = {
  viewerUrls: {
    desktop: '/tour-viewer-meridian-house-exterior-entry-desktop.html',
    mobile: '/tour-viewer-meridian-house-exterior-entry-mobile.html',
  },
};

test('viewer chooses a real mobile/desktop variant before iframe navigation', () => {
  assert.equal(selectViewerVariant({ matchMedia: () => ({ matches: false }) }), 'desktop');
  assert.equal(selectViewerVariant({ matchMedia: () => ({ matches: true }) }), 'mobile');
  assert.deepEqual(viewerUrlForZone(zone, { matchMedia: () => ({ matches: true }) }), {
    variant: 'mobile',
    url: zone.viewerUrls.mobile,
  });
});

test('viewer ready/error messages require same origin, iframe source and exact route metadata', () => {
  const frameWindow = {};
  const expected = {
    expectedOrigin: 'https://staging.example.test',
    frameWindow,
    propertyId: 'meridian-house',
    zoneId: 'exterior-entry',
    variant: 'desktop',
  };
  const event = {
    origin: expected.expectedOrigin,
    source: frameWindow,
    data: {
      schema: 'boca-viewer.v1',
      type: 'viewer_ready',
      propertyId: expected.propertyId,
      zoneId: expected.zoneId,
      variant: expected.variant,
    },
  };

  assert.equal(isTrustedViewerMessage(event, expected), true);
  assert.equal(isTrustedViewerMessage({ ...event, origin: 'https://evil.example' }, expected), false);
  assert.equal(isTrustedViewerMessage({ ...event, source: {} }, expected), false);
  assert.equal(
    isTrustedViewerMessage({ ...event, data: { ...event.data, type: 'viewer_loaded' } }, expected),
    false
  );
});
