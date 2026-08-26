import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import {
  resolvePublicAsset,
  validateReadyTourManifests,
  validateTourAsset,
} from '../scripts/tour-asset-policy.mjs';

let tempRoot;
let publicRoot;
let desktop;
let mobile;

const asset = (src, buffer) => ({
  src,
  bytes: buffer.byteLength,
  sha256: createHash('sha256').update(buffer).digest('hex'),
});

before(() => {
  tempRoot = mkdtempSync(join(tmpdir(), 'boca-tour-policy-'));
  publicRoot = join(tempRoot, 'public');
  mkdirSync(join(publicRoot, 'assets', 'tour'), { recursive: true });
  desktop = Buffer.from('desktop-sog-fixture');
  mobile = Buffer.from('mobile-sog-fixture');
  writeFileSync(join(publicRoot, 'assets', 'tour', 'scene-desktop.sog'), desktop);
  writeFileSync(join(publicRoot, 'assets', 'tour', 'scene-mobile.sog'), mobile);
});

after(() => rmSync(tempRoot, { recursive: true, force: true }));

function readyTour() {
  return {
    propertyId: 'meridian-house',
    status: 'ready',
    budgets: { desktopZoneBytes: 25_000_000, mobileZoneBytes: 12_000_000 },
    zones: [
      {
        id: 'exterior-entry',
        status: 'ready',
        desktop: asset('/assets/tour/scene-desktop.sog', desktop),
        mobile: asset('/assets/tour/scene-mobile.sog', mobile),
      },
    ],
  };
}

test('ready tours require verified, distinct desktop and mobile SOG files', () => {
  const ready = validateReadyTourManifests([readyTour()], { publicRoot });
  assert.equal(ready.length, 1);

  const missingMobile = readyTour();
  missingMobile.zones[0].mobile = null;
  assert.throws(
    () => validateReadyTourManifests([missingMobile], { publicRoot }),
    /desktop and mobile SOG variants/
  );
});

test('SOG validator enforces path confinement, exact checksum and byte budget', () => {
  assert.throws(() => resolvePublicAsset('/../outside.sog', publicRoot), /inside public/);

  const checksumMismatch = asset('/assets/tour/scene-desktop.sog', desktop);
  checksumMismatch.sha256 = '0'.repeat(64);
  assert.throws(
    () => validateTourAsset(checksumMismatch, 'desktop', { publicRoot }),
    /SHA-256 does not match/
  );

  assert.throws(
    () =>
      validateTourAsset(asset('/assets/tour/scene-desktop.sog', desktop), 'desktop', {
        publicRoot,
        byteLimit: desktop.byteLength - 1,
      }),
    /exceeds/
  );
});
