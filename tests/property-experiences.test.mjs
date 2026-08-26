import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getProperty } from '../src/data/properties.js';
import {
  getListingSourceManifest,
  getMediaManifest,
  getPropertyExperience,
  getReadyTourZones,
  getTourManifest,
} from '../src/data/property-experiences.js';

const rootText = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('pending Zillow/MLS facts cannot enter the public property record', () => {
  const property = getProperty('meridian-house');
  const source = getListingSourceManifest('meridian-house');

  assert.equal(source.status, 'pending_confirmation');
  assert.equal(source.publicDisplay, false);
  assert.equal(source.source.url, null);
  assert.deepEqual(source.excludedFields, ['streetAddress', 'coordinates']);
  assert.equal(source.pendingFacts.askingPriceUsd, 6_475_000);

  assert.equal(property.price, null);
  assert.equal(property.beds, null);
  assert.equal(property.baths, null);
  assert.equal(property.sqft, null);
  assert.equal(property.yearBuilt, null);
});

test('tour remains fail-closed until capture zones are approved', () => {
  const experience = getPropertyExperience('meridian-house');
  const tour = getTourManifest('meridian-house');

  assert.equal(experience.status, 'gallery_fallback');
  assert.equal(tour.status, 'needs_capture');
  assert.equal(tour.zones.length, 4);
  assert.deepEqual(getReadyTourZones('meridian-house'), []);
  assert.ok(tour.zones.every((zone) => zone.status === 'needs_capture' && zone.desktop === null));
});

test('staging teaser stays labeled, within budget and matches its provenance hash', async () => {
  const experience = getPropertyExperience('meridian-house');
  const media = getMediaManifest('meridian-house');
  const teaser = experience.intro.teaser;
  const webAsset = media.assets.find((item) => item.id === 'meridian-teaser-web');

  assert.equal(teaser.approvalScope, 'staging');
  assert.equal(teaser.productionApproval, false);
  assert.ok(teaser.disclosure.includes('AI-assisted'));
  assert.ok(teaser.bytes <= 8_000_000);
  assert.equal(webAsset.humanApprovedForProduction, false);
  assert.equal(webAsset.provenanceStatus, 'pending_reference_checksum');
  assert.match(webAsset.checksum, /^[a-f0-9]{64}$/);

  const video = await readFile(
    new URL('../public/assets/video/meridian-house/meridian-intro-16x9.mp4', import.meta.url)
  );
  assert.equal(video.byteLength, webAsset.bytes);
  assert.equal(createHash('sha256').update(video).digest('hex'), webAsset.checksum);

  const socialAsset = media.assets.find((item) => item.id === 'meridian-teaser-social');
  const socialVideo = await readFile(
    new URL('../public/assets/video/meridian-house/meridian-social-9x16.mp4', import.meta.url)
  );
  assert.equal(socialVideo.byteLength, socialAsset.bytes);
  assert.equal(createHash('sha256').update(socialVideo).digest('hex'), socialAsset.checksum);
  assert.equal(socialAsset.durationSeconds, 6);
  assert.equal(socialAsset.freezeTailReview, 'pass');
});

test('generated property page contains progressive experience and honest lead form', async () => {
  const html = await rootText('property-meridian-house.html');

  assert.match(html, /data-property-experience/);
  assert.match(html, /data-experience-replay/);
  assert.match(html, /AI-assisted cinematic presentation/);
  assert.match(html, /action="\/api\/leads"/);
  assert.match(html, /name="property_id" value="meridian-house"/);
  assert.match(html, /id="contact-error"/);
  assert.doesNotMatch(html, /\$6,475,000/);
  assert.doesNotMatch(html, /245 NE 6th/i);
});

test('generated public manifests are versioned and address-free', async () => {
  const manifest = JSON.parse(
    await rootText('public/assets/manifests/meridian-house/listing-source.v1.json')
  );
  const serialized = JSON.stringify(manifest);

  assert.equal(manifest.schema, 'listing-source.v1');
  assert.equal(manifest.publicDisplay, false);
  assert.equal(manifest.source.url, null);
  assert.doesNotMatch(serialized, /245 NE 6th|Boca Raton, FL 33432/i);
});

test('homepage closes the existing photo story with the Meridian entry CTA', async () => {
  const html = await rootText('index.html');
  assert.match(html, /featured__layer--transition/);
  assert.match(html, />Enter Meridian House<\/a>/);
});
