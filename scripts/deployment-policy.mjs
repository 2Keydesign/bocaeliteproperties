import { PROPERTY_EXPERIENCES, LISTING_SOURCE_MANIFESTS, MEDIA_MANIFESTS } from '../src/data/property-experiences.js';
import { PROPERTIES } from '../src/data/properties.js';
import { SITE } from '../src/data/site.js';

export const DEPLOYMENT_SCOPES = Object.freeze(['local', 'staging', 'production']);

const isMissingText = (value) =>
  typeof value !== 'string' ||
  !value.trim() ||
  /\b(?:todo|tbd|placeholder|example)\b/i.test(value);

export function resolveDeploymentScope(value = process.env.BOCA_DEPLOYMENT_SCOPE) {
  const scope = String(value || 'staging').trim().toLowerCase();
  if (!DEPLOYMENT_SCOPES.includes(scope)) {
    throw new Error(
      `Invalid BOCA_DEPLOYMENT_SCOPE "${scope}". Expected one of: ${DEPLOYMENT_SCOPES.join(', ')}`
    );
  }
  return scope;
}

function brokerageBlockers(site) {
  const blockers = [];
  const required = [
    ['legalName', 'registered brokerage legal name'],
    ['licenceNumber', 'Florida brokerage license number'],
    ['email', 'brokerage email'],
    ['phone', 'brokerage phone'],
    ['officeAddress', 'brokerage office address'],
  ];

  for (const [key, label] of required) {
    if (isMissingText(site[key])) blockers.push(`brokerage.${key}: ${label} is missing`);
  }

  if (!isMissingText(site.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) {
    blockers.push('brokerage.email: invalid email address');
  }
  if (!isMissingText(site.phone) && site.phone.replace(/\D/g, '').length < 7) {
    blockers.push('brokerage.phone: invalid phone number');
  }

  return blockers;
}

function listingBlockers(properties, listings) {
  const blockers = [];
  const published = properties.filter((property) => property.status === 'available');
  const requiredFacts = ['price', 'beds', 'baths', 'sqft', 'yearBuilt'];

  for (const property of published) {
    if (property.dataComplete !== true) {
      blockers.push(`listing.${property.id}.dataComplete: must be true`);
    }
    for (const key of requiredFacts) {
      if (property[key] == null || property[key] === '') {
        blockers.push(`listing.${property.id}.${key}: confirmed public fact is missing`);
      }
    }

    const source = listings.find((item) => item.propertyId === property.id);
    if (!source) {
      blockers.push(`listing.${property.id}.source: listing-source.v1 manifest is missing`);
      continue;
    }
    if (source.status !== 'confirmed') {
      blockers.push(`listing.${property.id}.source.status: must be confirmed`);
    }
    if (source.publicDisplay !== true) {
      blockers.push(`listing.${property.id}.source.publicDisplay: must be true`);
    }
    if (!source.confirmedFacts || Object.keys(source.confirmedFacts).length === 0) {
      blockers.push(`listing.${property.id}.source.confirmedFacts: confirmed facts are missing`);
    }
  }

  return blockers;
}

function mediaBlockers(properties, experiences, mediaManifests) {
  const blockers = [];
  const publishedIds = new Set(
    properties.filter((property) => property.status !== 'sold').map((property) => property.id)
  );

  for (const experience of experiences.filter((item) => publishedIds.has(item.propertyId))) {
    const media = mediaManifests.find((item) => item.propertyId === experience.propertyId);
    if (!media) {
      blockers.push(`media.${experience.propertyId}: media-manifest.v1 is missing`);
      continue;
    }
    if (!['confirmed', 'licensed', 'approved_for_production'].includes(media.rightsStatus)) {
      blockers.push(`media.${experience.propertyId}.rightsStatus: usage rights are not confirmed`);
    }

    for (const asset of media.assets || []) {
      if (asset.status !== 'approved_for_production') {
        blockers.push(`media.${experience.propertyId}.${asset.id}.status: production approval is missing`);
      }
      if (!/^[a-f0-9]{64}$/.test(asset.checksum || '')) {
        blockers.push(`media.${experience.propertyId}.${asset.id}.checksum: verified SHA-256 is missing`);
      }
      if (asset.kind === 'ai_assisted_video' && asset.humanApprovedForProduction !== true) {
        blockers.push(`media.${experience.propertyId}.${asset.id}.humanApproval: required`);
      }
      if (asset.kind === 'ai_assisted_video') {
        if (asset.provenanceStatus !== 'complete') {
          blockers.push(`media.${experience.propertyId}.${asset.id}.provenance: incomplete`);
        }
        if (!Array.isArray(asset.referenceChecksums) || asset.referenceChecksums.length === 0) {
          blockers.push(`media.${experience.propertyId}.${asset.id}.references: checksums are missing`);
        }
        if (!/^[a-f0-9]{64}$/.test(asset.promptSha256 || '')) {
          blockers.push(`media.${experience.propertyId}.${asset.id}.prompt: SHA-256 is missing`);
        }
      }
    }

    const teaser = experience.intro?.teaser;
    if (teaser?.webSrc && teaser.productionApproval !== true) {
      blockers.push(`media.${experience.propertyId}.teaser.productionApproval: required`);
    }
  }

  return blockers;
}

export function productionBlockers({
  site = SITE,
  properties = PROPERTIES,
  experiences = PROPERTY_EXPERIENCES,
  listings = LISTING_SOURCE_MANIFESTS,
  mediaManifests = MEDIA_MANIFESTS,
} = {}) {
  return [
    ...brokerageBlockers(site),
    ...listingBlockers(properties, listings),
    ...mediaBlockers(properties, experiences, mediaManifests),
  ];
}

export function validateDeployment(scopeValue, data) {
  const scope = resolveDeploymentScope(scopeValue);
  const blockers = scope === 'production' ? productionBlockers(data) : [];
  if (blockers.length > 0) {
    throw new Error(
      `Production deployment blocked by ${blockers.length} unresolved gate(s):\n${blockers
        .map((item) => `- ${item}`)
        .join('\n')}`
    );
  }
  return { scope, blockers };
}

export function deploymentHeadTags(scopeValue) {
  const scope = resolveDeploymentScope(scopeValue);
  const robots =
    scope === 'production'
      ? '<meta name="robots" content="index,follow" />'
      : '<meta name="robots" content="noindex,nofollow,noarchive" />';
  return `${robots}\n  <meta name="boca-deployment-scope" content="${scope}" />`;
}

export function injectDeploymentHead(html, scopeValue) {
  const tags = deploymentHeadTags(scopeValue);
  const withoutPrevious = html
    .replace(/\s*<meta\s+name=["']robots["'][^>]*>/gi, '')
    .replace(/\s*<meta\s+name=["']boca-deployment-scope["'][^>]*>/gi, '');
  return withoutPrevious.replace(/<head([^>]*)>/i, `<head$1>\n  ${tags}`);
}
