import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  deploymentHeadTags,
  injectDeploymentHead,
  productionBlockers,
  resolveDeploymentScope,
  validateDeployment,
} from '../scripts/deployment-policy.mjs';
import { canPlayTeaser, getDeploymentScope } from '../src/js/deployment-scope.js';

const sha256 = 'a'.repeat(64);

const approvedProductionData = {
  site: {
    legalName: 'Seabreeze Licensed Realty LLC',
    licenceNumber: 'BK1234567',
    email: 'broker@seabreeze-realty.us',
    phone: '+1 561 234 9876',
    officeAddress: '100 Ocean Avenue, Florida',
  },
  properties: [
    {
      id: 'meridian-house',
      status: 'available',
      dataComplete: true,
      price: 1,
      beds: 1,
      baths: 1,
      sqft: 1,
      yearBuilt: 2023,
    },
  ],
  experiences: [
    {
      propertyId: 'meridian-house',
      intro: { teaser: { webSrc: '/teaser.mp4', productionApproval: true } },
    },
  ],
  listings: [
    {
      propertyId: 'meridian-house',
      status: 'confirmed',
      publicDisplay: true,
      confirmedFacts: { askingPriceUsd: 1 },
    },
  ],
  mediaManifests: [
    {
      propertyId: 'meridian-house',
      rightsStatus: 'confirmed',
      assets: [
        {
          id: 'teaser',
          kind: 'ai_assisted_video',
          status: 'approved_for_production',
          checksum: sha256,
          humanApprovedForProduction: true,
          provenanceStatus: 'complete',
          referenceChecksums: [sha256],
          promptSha256: sha256,
        },
      ],
    },
  ],
};

test('production build gate is fail-closed for current unconfirmed data', () => {
  const blockers = productionBlockers();
  assert.ok(blockers.some((item) => item.startsWith('brokerage.legalName')));
  assert.ok(blockers.some((item) => item.includes('listing.meridian-house.price')));
  assert.ok(blockers.some((item) => item.includes('source.status')));
  assert.ok(blockers.some((item) => item.includes('rightsStatus')));
  assert.ok(blockers.some((item) => item.includes('provenance')));
  assert.ok(blockers.some((item) => item.includes('teaser.productionApproval')));
  assert.throws(() => validateDeployment('production'), /Production deployment blocked/);
  assert.doesNotThrow(() => validateDeployment('staging'));
});

test('production gate can pass only with complete brokerage, listing and media approvals', () => {
  assert.deepEqual(productionBlockers(approvedProductionData), []);
  assert.deepEqual(validateDeployment('production', approvedProductionData), {
    scope: 'production',
    blockers: [],
  });
});

test('deployment scope is explicit and non-production output is noindex', () => {
  assert.equal(resolveDeploymentScope(undefined), 'staging');
  assert.throws(() => resolveDeploymentScope('preview'), /Invalid BOCA_DEPLOYMENT_SCOPE/);
  assert.match(deploymentHeadTags('staging'), /noindex,nofollow,noarchive/);
  assert.match(deploymentHeadTags('staging'), /boca-deployment-scope" content="staging/);
  assert.match(deploymentHeadTags('production'), /index,follow/);

  const html = injectDeploymentHead(
    '<!doctype html><html><head><meta name="robots" content="index"></head><body></body></html>',
    'staging'
  );
  assert.equal((html.match(/name="robots"/g) || []).length, 1);
  assert.match(html, /content="noindex,nofollow,noarchive"/);
});

test('staging-approved teaser is refused in production runtime', () => {
  const teaser = {
    status: 'approved',
    approvalScope: 'staging',
    productionApproval: false,
    webSrc: '/teaser.mp4',
  };
  assert.equal(canPlayTeaser(teaser, 'staging'), true);
  assert.equal(canPlayTeaser(teaser, 'local'), true);
  assert.equal(canPlayTeaser(teaser, 'production'), false);
  assert.equal(canPlayTeaser(teaser, 'unknown'), false);

  const documentRef = {
    querySelector: () => ({ getAttribute: () => 'production' }),
  };
  assert.equal(getDeploymentScope(documentRef), 'production');
});
