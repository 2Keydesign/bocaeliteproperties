import { MERIDIAN_HOUSE_PHOTOS } from '../js/gallery-data.js';

/**
 * BOCA ELITE PROPERTIES — single source of truth for every listing on the site.
 *
 * RULES FOR THIS FILE (do not break these):
 * 1. Never invent a number. price / beds / baths / sqft / yearBuilt stay `null`
 *    until the agent confirms them. `null` renders as "On request" everywhere,
 *    which is both honest and normal practice for off-market luxury listings.
 * 2. `features` may only list things that are visible in the actual photography
 *    or otherwise confirmed — never aspirational marketing copy.
 * 3. `dataComplete: false` makes the listing show an internal "needs data" badge
 *    in dev builds so incomplete listings can't quietly ship.
 */

export const PROPERTY_TYPES = [
  { key: 'single-family', label: 'Single-family home' },
  { key: 'condo', label: 'Condominium' },
  { key: 'waterfront', label: 'Waterfront estate' },
  { key: 'land', label: 'Land' },
];

export const STATUSES = {
  available: { key: 'available', label: 'Available now', tone: 'live' },
  'coming-soon': { key: 'coming-soon', label: 'Coming soon', tone: 'soon' },
  reserved: { key: 'reserved', label: 'Reserved', tone: 'soon' },
  sold: { key: 'sold', label: 'Sold', tone: 'past' },
};

export const PROPERTIES = [
  {
    id: 'meridian-house',
    name: 'The Meridian House',
    status: 'available',
    type: 'single-family',
    tagline: 'A glass-walled contemporary home built for Florida light.',
    summary:
      'Two storeys of open-plan living wrapped in floor-to-ceiling glass, with marble ' +
      'interiors, a private pool, a covered lanai and a rooftop terrace. Photographed in ' +
      'full daylight — every gallery photograph shows the actual house, with no virtual staging.',
    // Location — deliberately imprecise in public until a viewing is scheduled.
    region: 'Southeast Florida',
    neighborhood: null,
    addressPublic: 'Exact address shared once a private viewing is scheduled',
    // Facts — NULL UNTIL CONFIRMED BY THE AGENT. Do not fill these in by guessing.
    price: null,
    beds: null,
    baths: null,
    sqft: null,
    lotSqft: null,
    yearBuilt: null,
    hoaMonthly: null,
    // Verifiable from the photography.
    features: [
      'Private pool',
      'Covered lanai',
      'Rooftop terrace',
      'Floor-to-ceiling glass',
      'Open-plan living & dining',
      'Marble surfaces throughout',
      "Butler's pantry",
      'Outdoor kitchen',
      'Dedicated office',
      'Loft with wet bar',
      'Two-car garage',
      'Outdoor shower',
    ],
    heroImage: '/assets/images/meridian-house/hero-dusk-exterior.webp',
    cardImage: '/assets/images/meridian-house/aerial-01.webp',
    photos: MERIDIAN_HOUSE_PHOTOS,
    dataComplete: false,
  },
  {
    id: 'second-project',
    name: 'Second Project',
    status: 'coming-soon',
    type: 'single-family',
    tagline: 'Details released when photography is complete.',
    summary:
      'The second of three homes BOCA ELITE PROPERTIES is bringing to market. Full photography and ' +
      'specifications will be published here before release.',
    region: 'Southeast Florida',
    neighborhood: null,
    addressPublic: 'Announced at release',
    price: null,
    beds: null,
    baths: null,
    sqft: null,
    lotSqft: null,
    yearBuilt: null,
    hoaMonthly: null,
    features: [],
    heroImage: null,
    cardImage: null,
    photos: [],
    dataComplete: false,
  },
  {
    id: 'third-project',
    name: 'Third Project',
    status: 'coming-soon',
    type: 'single-family',
    tagline: 'Details released when photography is complete.',
    summary:
      'The third of three homes BOCA ELITE PROPERTIES is bringing to market. Full photography and ' +
      'specifications will be published here before release.',
    region: 'Southeast Florida',
    neighborhood: null,
    addressPublic: 'Announced at release',
    price: null,
    beds: null,
    baths: null,
    sqft: null,
    lotSqft: null,
    yearBuilt: null,
    hoaMonthly: null,
    features: [],
    heroImage: null,
    cardImage: null,
    photos: [],
    dataComplete: false,
  },
];

export function getProperty(id) {
  return PROPERTIES.find((p) => p.id === id) || null;
}

/** "On request" rather than a fabricated number. */
export function fmtPrice(value) {
  if (value == null) return 'Price on request';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function fmtSpec(value, suffix = '') {
  if (value == null) return '—';
  return `${new Intl.NumberFormat('en-US').format(value)}${suffix}`;
}
