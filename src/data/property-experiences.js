/**
 * Progressive property-experience configuration.
 *
 * This file is the canonical source for the public manifests emitted by
 * scripts/gen-experience-assets.mjs. A tour or teaser is never considered
 * usable merely because a URL exists: its status must also be explicitly
 * promoted to `ready` / `approved` after human review.
 */

export const PROPERTY_EXPERIENCE_SCHEMAS = Object.freeze({
  experience: 'property-experience.v1',
  tour: 'tour-manifest.v1',
  media: 'media-manifest.v1',
  listing: 'listing-source.v1',
});

const MERIDIAN_MANIFEST_BASE = '/assets/manifests/meridian-house';

export const PROPERTY_EXPERIENCES = [
  {
    schema: PROPERTY_EXPERIENCE_SCHEMAS.experience,
    propertyId: 'meridian-house',
    version: '2026-08-26.1',
    status: 'gallery_fallback',
    poster: {
      src: '/assets/images/meridian-house/hero-dusk-exterior.webp',
      alt: 'The Meridian House exterior at dusk',
      mediaId: 'meridian-poster-dusk',
    },
    intro: {
      playOncePerSession: true,
      sessionKey: 'boca:meridian:intro-seen:v1',
      teaser: {
        status: 'approved',
        approvalScope: 'staging',
        productionApproval: false,
        webSrc: '/assets/video/meridian-house/meridian-intro-16x9.mp4',
        mimeType: 'video/mp4',
        durationSeconds: 6,
        bytes: 3_625_803,
        sha256: '326695bd62db0db4d715944c847c604e121198bf6e9b221a59dcbfc03809557b',
        disclosure: 'AI-assisted cinematic presentation created from real property photography.',
      },
    },
    tour: {
      manifestUrl: `${MERIDIAN_MANIFEST_BASE}/tour-manifest.v1.json`,
    },
    mediaManifestUrl: `${MERIDIAN_MANIFEST_BASE}/media-manifest.v1.json`,
    listingSourceUrl: `${MERIDIAN_MANIFEST_BASE}/listing-source.v1.json`,
    fallback: {
      mode: 'verified_photo_gallery',
      anchor: '#gallery',
      message:
        'The interactive tour is awaiting a continuous source capture. The complete real-photo tour remains available below.',
    },
  },
];

export const TOUR_MANIFESTS = [
  {
    schema: PROPERTY_EXPERIENCE_SCHEMAS.tour,
    id: 'meridian-house-tour',
    propertyId: 'meridian-house',
    version: '2026-08-26.1',
    status: 'needs_capture',
    format: 'sog',
    viewer: {
      implementation: '@playcanvas/supersplat-viewer',
      version: '1.30.2',
      lazy: true,
    },
    budgets: {
      desktopZoneBytes: 25_000_000,
      mobileZoneBytes: 12_000_000,
    },
    zones: [
      {
        id: 'exterior-entry',
        label: 'Exterior & Entry',
        status: 'needs_capture',
        desktop: null,
        mobile: null,
        poster: '/assets/images/meridian-house/hero-dusk-exterior.webp',
        settings: null,
        entryCamera: null,
        hotspots: [],
      },
      {
        id: 'ground-floor',
        label: 'Ground Floor',
        status: 'needs_capture',
        desktop: null,
        mobile: null,
        poster: '/assets/images/meridian-house/living-room-main.webp',
        settings: null,
        entryCamera: null,
        hotspots: [],
      },
      {
        id: 'upper-floor',
        label: 'Upper Floor',
        status: 'needs_capture',
        desktop: null,
        mobile: null,
        poster: '/assets/images/meridian-house/primary-bedroom.webp',
        settings: null,
        entryCamera: null,
        hotspots: [],
      },
      {
        id: 'pool-rooftop',
        label: 'Pool & Rooftop',
        status: 'needs_capture',
        desktop: null,
        mobile: null,
        poster: '/assets/images/meridian-house/pool-backyard.webp',
        settings: null,
        entryCamera: null,
        hotspots: [],
      },
    ],
  },
];

export const MEDIA_MANIFESTS = [
  {
    schema: PROPERTY_EXPERIENCE_SCHEMAS.media,
    id: 'meridian-house-media',
    propertyId: 'meridian-house',
    version: '2026-08-26.1',
    rightsStatus: 'pending_confirmation',
    publicDisclosure:
      'Property photographs depict the actual home. The labeled cinematic introduction is AI-assisted and approved for staging review only.',
    assets: [
      {
        id: 'meridian-poster-dusk',
        role: 'experience_poster',
        kind: 'property_photograph',
        src: '/assets/images/meridian-house/hero-dusk-exterior.webp',
        status: 'in_use_pending_rights_confirmation',
        checksum: null,
      },
      {
        id: 'meridian-teaser-web',
        role: 'cinematic_teaser_16_9',
        kind: 'ai_assisted_video',
        src: '/assets/video/meridian-house/meridian-intro-16x9.mp4',
        status: 'approved_for_staging',
        model: 'seedance_2_5',
        prompt: null,
        referenceChecksums: [],
        jobId: '70878a87-ef39-466a-8392-443ccd7b7427',
        sourceMediaId: 'eab2d967-8d5b-4806-959f-fb012b8b2055',
        promptSha256: '00664938d0d52c020d7bb7608af3df28c68f53aa59e8b176fb13bd094b659870',
        provenanceStatus: 'pending_reference_checksum',
        checksum: '326695bd62db0db4d715944c847c604e121198bf6e9b221a59dcbfc03809557b',
        bytes: 3_625_803,
        durationSeconds: 6,
        freezeTailReview: 'pass',
        humanApprovedForProduction: false,
        disclosure: 'AI-assisted cinematic presentation created from real property photography.',
      },
      {
        id: 'meridian-teaser-social',
        role: 'social_teaser_9_16',
        kind: 'ai_assisted_video',
        src: '/assets/video/meridian-house/meridian-social-9x16.mp4',
        status: 'approved_for_staging',
        model: 'seedance_2_5',
        prompt: null,
        referenceChecksums: [],
        jobId: '2d610d41-02d6-41a0-8f81-beeba1da8657',
        sourceMediaId: 'eab2d967-8d5b-4806-959f-fb012b8b2055',
        promptSha256: '00664938d0d52c020d7bb7608af3df28c68f53aa59e8b176fb13bd094b659870',
        provenanceStatus: 'pending_reference_checksum',
        checksum: 'f2396239622aed6421147ca3b630821595a4e55602f3053327a8d76423e7b098',
        bytes: 3_945_438,
        durationSeconds: 6,
        freezeTailReview: 'pass',
        humanApprovedForProduction: false,
        disclosure: 'AI-assisted cinematic presentation created from real property photography.',
      },
    ],
  },
];

/**
 * Pending listing facts are provenance metadata only. The property record keeps
 * its public values null until a human confirms them in writing. Exact address
 * and source URL are intentionally absent from this public manifest.
 */
export const LISTING_SOURCE_MANIFESTS = [
  {
    schema: PROPERTY_EXPERIENCE_SCHEMAS.listing,
    id: 'meridian-house-zillow-mls',
    propertyId: 'meridian-house',
    version: '2026-08-26.1',
    source: {
      name: 'Zillow / MLS',
      url: null,
      privateReference: 'Stored in the private project vault',
      checkedAt: '2026-08-26',
    },
    status: 'pending_confirmation',
    publicDisplay: false,
    pendingFacts: {
      photoCount: 85,
      askingPriceUsd: 6_475_000,
      bedrooms: 6,
      fullBathrooms: 6,
      halfBathrooms: 1,
      interiorSqft: 4_916,
      yearBuilt: 2023,
    },
    confirmedFacts: {},
    excludedFields: ['streetAddress', 'coordinates'],
  },
];

export function getPropertyExperience(propertyId) {
  return PROPERTY_EXPERIENCES.find((item) => item.propertyId === propertyId) || null;
}

export function getTourManifest(propertyId) {
  return TOUR_MANIFESTS.find((item) => item.propertyId === propertyId) || null;
}

export function getMediaManifest(propertyId) {
  return MEDIA_MANIFESTS.find((item) => item.propertyId === propertyId) || null;
}

export function getListingSourceManifest(propertyId) {
  return LISTING_SOURCE_MANIFESTS.find((item) => item.propertyId === propertyId) || null;
}

export function tourViewerUrl(propertyId, zoneId, variant) {
  return `/tour-viewer-${propertyId}-${zoneId}-${variant}.html`;
}

export function getReadyTourZones(propertyId) {
  const manifest = getTourManifest(propertyId);
  if (!manifest || manifest.status !== 'ready') return [];

  return manifest.zones
    .filter((zone) => zone.status === 'ready' && zone.desktop?.src && zone.mobile?.src)
    .map((zone) => ({
      ...zone,
      viewerUrls: {
        desktop: tourViewerUrl(propertyId, zone.id, 'desktop'),
        mobile: tourViewerUrl(propertyId, zone.id, 'mobile'),
      },
    }));
}
