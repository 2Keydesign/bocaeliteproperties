import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';

export const TOUR_ASSET_LIMITS = Object.freeze({ desktop: 25_000_000, mobile: 12_000_000 });

const SAFE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHA_256 = /^[a-f0-9]{64}$/;

function assertInside(root, candidate, label) {
  const pathFromRoot = relative(root, candidate);
  if (!pathFromRoot || pathFromRoot.startsWith('..') || isAbsolute(pathFromRoot)) {
    throw new Error(`${label}: asset path must resolve to a file inside public/`);
  }
}

export function resolvePublicAsset(assetUrl, publicRoot = resolve(process.cwd(), 'public')) {
  if (typeof assetUrl !== 'string' || !assetUrl.startsWith('/') || assetUrl.includes('?') || assetUrl.includes('#')) {
    throw new Error(`Invalid public asset URL: ${String(assetUrl)}`);
  }

  let decoded;
  try {
    decoded = decodeURIComponent(assetUrl);
  } catch {
    throw new Error(`Invalid encoded public asset URL: ${assetUrl}`);
  }

  const root = realpathSync(resolve(publicRoot));
  const candidate = resolve(root, `.${decoded}`);
  assertInside(root, candidate, assetUrl);
  const actual = realpathSync(candidate);
  assertInside(root, actual, assetUrl);
  return actual;
}

export function validateTourAsset(asset, variant, {
  publicRoot = resolve(process.cwd(), 'public'),
  byteLimit = TOUR_ASSET_LIMITS[variant],
  label = variant,
} = {}) {
  if (!asset || typeof asset !== 'object') throw new Error(`${label}: asset metadata is missing`);
  if (!asset.src?.endsWith('.sog')) throw new Error(`${label}: src must point to a .sog file`);
  if (!SHA_256.test(asset.sha256 || '')) throw new Error(`${label}: a lowercase SHA-256 is required`);
  if (!Number.isInteger(asset.bytes) || asset.bytes <= 0) {
    throw new Error(`${label}: positive integer bytes metadata is required`);
  }

  const file = resolvePublicAsset(asset.src, publicRoot);
  const stats = statSync(file);
  if (!stats.isFile()) throw new Error(`${label}: SOG asset is not a regular file`);
  if (stats.size !== asset.bytes) {
    throw new Error(`${label}: declared ${asset.bytes} bytes but file is ${stats.size} bytes`);
  }
  if (stats.size > byteLimit) {
    throw new Error(`${label}: ${stats.size} bytes exceeds the ${byteLimit}-byte budget`);
  }
  const checksum = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (checksum !== asset.sha256) throw new Error(`${label}: SHA-256 does not match the SOG file`);

  return { ...asset, bytes: stats.size, sha256: checksum };
}

export function validateReadyTourManifests(tours, options = {}) {
  const ready = [];
  for (const tour of tours) {
    if (!SAFE_ID.test(tour.propertyId || '')) throw new Error(`Invalid tour propertyId: ${tour.propertyId}`);
    for (const zone of tour.zones || []) {
      if (zone.status !== 'ready') continue;
      if (tour.status !== 'ready') {
        throw new Error(`${tour.propertyId}/${zone.id}: ready zone requires a ready tour manifest`);
      }
      if (!SAFE_ID.test(zone.id || '')) throw new Error(`Invalid tour zone id: ${zone.id}`);
      if (!zone.desktop || !zone.mobile) {
        throw new Error(`${tour.propertyId}/${zone.id}: desktop and mobile SOG variants are both required`);
      }
      if (zone.desktop.src === zone.mobile.src) {
        throw new Error(`${tour.propertyId}/${zone.id}: desktop and mobile must use distinct SOG variants`);
      }

      const desktopLimit = Math.min(
        Number(tour.budgets?.desktopZoneBytes) || TOUR_ASSET_LIMITS.desktop,
        TOUR_ASSET_LIMITS.desktop
      );
      const mobileLimit = Math.min(
        Number(tour.budgets?.mobileZoneBytes) || TOUR_ASSET_LIMITS.mobile,
        TOUR_ASSET_LIMITS.mobile
      );
      validateTourAsset(zone.desktop, 'desktop', {
        ...options,
        byteLimit: desktopLimit,
        label: `${tour.propertyId}/${zone.id}/desktop`,
      });
      validateTourAsset(zone.mobile, 'mobile', {
        ...options,
        byteLimit: mobileLimit,
        label: `${tour.propertyId}/${zone.id}/mobile`,
      });
      ready.push({ tour, zone });
    }
  }
  return ready;
}
