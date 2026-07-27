/**
 * Area guides for the Southeast Florida markets BOCA ELITE PROPERTIES works in.
 *
 * FAIR HOUSING NOTE — read before editing:
 * Under the U.S. Fair Housing Act, marketing copy must not steer buyers using
 * protected characteristics. These descriptions are deliberately limited to
 * physical, geographic and architectural character (water access, tree canopy,
 * building styles, commute geography). Do NOT add language about who lives in an
 * area, "family-friendly", "safe"/"crime", religious institutions, or school
 * quality — those are classic steering signals. Point buyers to official sources
 * for schools and public-safety data instead.
 */

export const NEIGHBOURHOODS = [
  {
    id: 'miami-beach',
    name: 'Miami Beach',
    county: 'Miami-Dade County',
    image: '/assets/images/areas/miami-beach.webp',
    character: 'Barrier island · oceanfront · art deco',
    body:
      'A barrier island between the Atlantic and Biscayne Bay, reached by causeway from ' +
      'mainland Miami. Housing runs from restored art-deco and MiMo-era buildings to ' +
      'contemporary oceanfront towers and bayfront homes with private dockage. Beach access ' +
      'and walkable commercial streets are the defining geography.',
    facts: [
      ['Setting', 'Atlantic barrier island'],
      ['Typical stock', 'Condominiums, bayfront homes'],
      ['Water access', 'Ocean frontage and bay dockage'],
    ],
  },
  {
    id: 'coral-gables',
    name: 'Coral Gables',
    county: 'Miami-Dade County',
    image: '/assets/images/areas/coral-gables.webp',
    character: 'Mature canopy · Mediterranean revival',
    body:
      'A planned 1920s city south-west of downtown Miami, laid out with wide boulevards and ' +
      'a mature banyan and oak canopy. Architectural review is unusually strict, which is why ' +
      'the Mediterranean-revival character — coral stone, stucco, barrel-tile roofs — is so ' +
      'consistent street to street. Larger lots than most of the county.',
    facts: [
      ['Setting', 'Inland, canopied streets'],
      ['Typical stock', 'Single-family estates'],
      ['Note', 'Strict architectural review board'],
    ],
  },
  {
    id: 'fort-lauderdale',
    name: 'Fort Lauderdale',
    county: 'Broward County',
    image: '/assets/images/areas/fort-lauderdale.webp',
    character: 'Navigable canals · deep-water dockage',
    body:
      'Built around a grid of navigable canals connecting to the Intracoastal Waterway and out ' +
      'to the Atlantic. The defining feature is deep-water access: many single-family lots carry ' +
      'private dockage able to take a sizeable vessel, with no fixed bridges on certain runs. ' +
      'Housing ranges from mid-century ranches to new waterfront construction.',
    facts: [
      ['Setting', 'Canal grid + Intracoastal'],
      ['Typical stock', 'Waterfront single-family'],
      ['Water access', 'Private dockage, ocean access'],
    ],
  },
  {
    id: 'palm-beach',
    name: 'Palm Beach',
    county: 'Palm Beach County',
    image: '/assets/images/areas/palm-beach.webp',
    character: 'Island estates · oceanfront promenade',
    body:
      'A narrow barrier island separated from West Palm Beach by the Lake Worth Lagoon. ' +
      'Low-rise by ordinance, with estate lots running ocean-to-lake in places, clipped hedging ' +
      'and a long-established landmark-preservation regime. Inventory is limited by the size of ' +
      'the island itself.',
    facts: [
      ['Setting', 'Barrier island, ocean-to-lake'],
      ['Typical stock', 'Estates, low-rise condominiums'],
      ['Note', 'Landmark preservation controls'],
    ],
  },
];

export function getNeighbourhood(id) {
  return NEIGHBOURHOODS.find((n) => n.id === id) || null;
}
