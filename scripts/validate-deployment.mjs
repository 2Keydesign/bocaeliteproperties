import { validateDeployment } from './deployment-policy.mjs';

try {
  const { scope } = validateDeployment(process.env.BOCA_DEPLOYMENT_SCOPE);
  console.log(`[deployment-policy] ${scope} gates passed`);
} catch (error) {
  console.error(`[deployment-policy] ${error.message}`);
  process.exitCode = 1;
}
