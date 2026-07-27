/**
 * Brand / business configuration.
 *
 * ⚠️ EVERY VALUE MARKED `TODO` MUST BE REPLACED WITH REAL DETAILS BEFORE LAUNCH.
 * Florida real-estate advertising rules require a licensee's advertising to identify
 * the brokerage by its registered name. A brokerage/licence number and a real
 * contact address are also expected on a production site. Placeholders are used
 * here rather than invented values so nothing false can ship by accident.
 */
export const SITE = {
  brand: 'BOCA ELITE PROPERTIES',
  tagline: 'Florida homes, shown as they are',
  // Production domain — used for canonical URLs, sitemap and OG tags.
  url: 'https://bocaeliteproperties.com',

  // TODO: real brokerage details required by Florida advertising rules.
  legalName: 'TODO — registered brokerage name',
  licenceNumber: 'TODO — Florida brokerage licence #',

  // TODO: real contact details.
  email: 'TODO@example.com',
  phone: 'TODO',
  officeAddress: 'TODO — office address',

  regionServed: 'Southeast Florida',
  foundedYear: 2026,
};

/** Values still containing TODO — surfaced as a build-time warning. */
export function pendingSiteFields() {
  return Object.entries(SITE)
    .filter(([, v]) => typeof v === 'string' && v.includes('TODO'))
    .map(([k]) => k);
}
