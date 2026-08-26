export const KNOWN_DEPLOYMENT_SCOPES = Object.freeze(['local', 'staging', 'production']);

export function getDeploymentScope(documentRef = document) {
  const value = documentRef
    ?.querySelector('meta[name="boca-deployment-scope"]')
    ?.getAttribute('content')
    ?.trim()
    .toLowerCase();
  return KNOWN_DEPLOYMENT_SCOPES.includes(value) ? value : 'unknown';
}

export function canPlayTeaser(teaser, scope) {
  if (!teaser?.webSrc || teaser.status !== 'approved') return false;
  if (scope === 'production') return teaser.productionApproval === true;
  if (scope === 'staging') return ['staging', 'production'].includes(teaser.approvalScope);
  if (scope === 'local') return ['local', 'staging', 'production'].includes(teaser.approvalScope);
  return false;
}
