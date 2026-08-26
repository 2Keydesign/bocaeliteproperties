/**
 * Emits public, versioned property manifests and (only when approved SOG assets
 * exist and pass integrity/budget checks) self-hosted SuperSplat viewer pages.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderViewerHtml } from '@playcanvas/supersplat-viewer';
import {
  PROPERTY_EXPERIENCES,
  TOUR_MANIFESTS,
  MEDIA_MANIFESTS,
  LISTING_SOURCE_MANIFESTS,
  getReadyTourZones,
} from '../src/data/property-experiences.js';
import { validateReadyTourManifests } from './tour-asset-policy.mjs';

const outRoot = join(process.cwd(), 'public', 'assets', 'manifests');
mkdirSync(outRoot, { recursive: true });

const validatedReadyZones = validateReadyTourManifests(TOUR_MANIFESTS);
const writeJson = (path, value) =>
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');

for (const experience of PROPERTY_EXPERIENCES) {
  const propertyDir = join(outRoot, experience.propertyId);
  mkdirSync(propertyDir, { recursive: true });

  const tour = TOUR_MANIFESTS.find((item) => item.propertyId === experience.propertyId);
  const media = MEDIA_MANIFESTS.find((item) => item.propertyId === experience.propertyId);
  const listing = LISTING_SOURCE_MANIFESTS.find(
    (item) => item.propertyId === experience.propertyId
  );

  const readyZones = getReadyTourZones(experience.propertyId);
  const publicTour = tour
    ? {
        ...tour,
        zones: tour.zones.map((zone) => ({
          ...zone,
          viewerUrls: readyZones.find((item) => item.id === zone.id)?.viewerUrls ?? null,
        })),
      }
    : null;

  writeJson(join(propertyDir, 'property-experience.v1.json'), experience);
  if (publicTour) writeJson(join(propertyDir, 'tour-manifest.v1.json'), publicTour);
  if (media) writeJson(join(propertyDir, 'media-manifest.v1.json'), media);
  if (listing) writeJson(join(propertyDir, 'listing-source.v1.json'), listing);
}

// Remove only files owned by this generator so revoked tour variants cannot linger.
for (const filename of readdirSync(process.cwd())) {
  if (/^tour-viewer-[a-z0-9-]+\.html$/.test(filename)) {
    rmSync(join(process.cwd(), filename));
  }
}

function bridgeScript({ propertyId, zoneId, variant }) {
  const metadata = JSON.stringify({
    schema: 'boca-viewer.v1',
    propertyId,
    zoneId,
    variant,
  }).replace(/</g, '\\u003c');

  return `<script>
  (() => {
    const metadata = ${metadata};
    let settled = false;
    let timeout;
    const send = (type, code) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      window.parent.postMessage({ ...metadata, type, ...(code ? { code } : {}) }, window.location.origin);
    };
    window.firstFrame = () => send('viewer_ready');
    window.addEventListener('error', () => send('viewer_error', 'runtime_error'));
    window.addEventListener('unhandledrejection', () => send('viewer_error', 'load_rejected'));
    document.addEventListener('DOMContentLoaded', () => {
      const canvas = document.getElementById('application-canvas');
      if (!canvas) return send('viewer_error', 'canvas_missing');
      canvas.addEventListener('webglcontextlost', () => send('viewer_error', 'webgl_context_lost'));
    }, { once: true });
    timeout = window.setTimeout(() => send('viewer_error', 'viewer_timeout'), 18000);
  })();
  </script>`;
}

let viewerCount = 0;
for (const { tour, zone } of validatedReadyZones) {
  const experience = PROPERTY_EXPERIENCES.find((item) => item.propertyId === tour.propertyId);
  for (const variant of ['desktop', 'mobile']) {
    const contentUrl = zone[variant].src;
    const html = renderViewerHtml({
      bootstrap: {
        contentUrl,
        contentFilename: contentUrl.split('/').pop(),
        posterUrl: zone.poster || experience.poster.src,
        ...(zone.settings?.src ? { settingsUrl: zone.settings.src } : {}),
      },
      baseHref: '/',
      backgroundColor: [0.078, 0.071, 0.11],
      headExtras: `<meta name="robots" content="noindex" /><meta name="boca-viewer-handshake" content="v1" /><title>Meridian House interactive tour</title>${bridgeScript(
        { propertyId: tour.propertyId, zoneId: zone.id, variant }
      )}`,
      inlineCss: true,
      inlineJs: true,
    });

    const filename = `tour-viewer-${tour.propertyId}-${zone.id}-${variant}.html`;
    writeFileSync(join(process.cwd(), filename), html, 'utf8');
    viewerCount += 1;
  }
}

console.log(
  `[gen-experience-assets] wrote ${PROPERTY_EXPERIENCES.length * 4} manifest(s), ${viewerCount} approved viewer page(s)`
);
