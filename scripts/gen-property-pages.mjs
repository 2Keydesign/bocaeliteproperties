/**
 * Emits one real, crawlable HTML page per listing (property-<id>.html) so every
 * home has its own URL, <title>, meta description, OG tags and JSON-LD.
 * Runs from the `dev` and `build` npm scripts, before vite starts.
 */
import { writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { PROPERTIES, STATUSES, fmtPrice, fmtSpec } from '../src/data/properties.js';
import { getPropertyExperience } from '../src/data/property-experiences.js';
import { SITE, pendingSiteFields } from '../src/data/site.js';
import { HEAD_COMMON, BACKDROP, nav, FOOTER, CHAT_WIDGET } from './partials.mjs';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const typeLabel = {
  'single-family': 'Single-family home',
  condo: 'Condominium',
  waterfront: 'Waterfront estate',
  land: 'Land',
};

function jsonLd(p) {
  const node = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.name,
    description: p.summary,
    url: `${SITE.url}/property-${p.id}.html`,
    datePosted: `${SITE.foundedYear}-01-01`,
    ...(p.heroImage ? { image: `${SITE.url}${p.heroImage}` } : {}),
    about: {
      '@type': 'SingleFamilyResidence',
      name: p.name,
      ...(p.sqft
        ? { floorSize: { '@type': 'QuantitativeValue', value: p.sqft, unitCode: 'FTK' } }
        : {}),
      ...(p.beds ? { numberOfBedrooms: p.beds } : {}),
      ...(p.baths ? { numberOfBathroomsTotal: p.baths } : {}),
      ...(p.yearBuilt ? { yearBuilt: p.yearBuilt } : {}),
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'FL',
        addressCountry: 'US',
        ...(p.neighborhood ? { addressLocality: p.neighborhood } : {}),
      },
    },
    // Price is deliberately omitted when unknown — never emit a fabricated offer.
    ...(p.price != null
      ? {
          offers: {
            '@type': 'Offer',
            price: p.price,
            priceCurrency: 'USD',
            availability:
              p.status === 'available'
                ? 'https://schema.org/InStock'
                : 'https://schema.org/PreOrder',
          },
        }
      : {}),
  };
  return JSON.stringify(node, null, 2);
}

function factsStrip(p) {
  const rows = [
    ['Price', fmtPrice(p.price)],
    ['Bedrooms', fmtSpec(p.beds)],
    ['Bathrooms', fmtSpec(p.baths)],
    ['Interior', p.sqft ? `${fmtSpec(p.sqft)} sq ft` : '—'],
    ['Lot', p.lotSqft ? `${fmtSpec(p.lotSqft)} sq ft` : '—'],
    ['Year built', p.yearBuilt ?? '—'],
    ['Type', typeLabel[p.type] || '—'],
    ['Status', STATUSES[p.status]?.label ?? '—'],
  ];
  return rows
    .map(
      ([k, v]) =>
        `        <div class="factstrip__item"><span class="factstrip__k">${esc(k)}</span><span class="factstrip__v">${esc(v)}</span></div>`
    )
    .join('\n');
}

function galleryBlock(p) {
  if (!p.photos.length) return '';
  return `
    <section id="gallery" class="section section--blobs">
      <div class="full-gallery__head">
        <p class="eyebrow reveal-line">Complete Photo Tour</p>
        <h2 class="h2 reveal-line">Every room, top to bottom</h2>
        <p class="deck reveal-line">The full walkthrough — ${p.photos.length} photographs of the actual house.</p>
      </div>
      <div class="full-gallery__filters reveal-line" id="gallery-filters"></div>
      <div class="full-gallery__grid" id="gallery-grid"></div>
    </section>`;
}

function calculatorBlock(p) {
  if (p.status !== 'available') return '';
  return `
    <section id="costs" class="section section--alt section--blobs">
      <div class="calc">
        <div class="calc__intro">
          <p class="eyebrow reveal-line">Before you offer</p>
          <h2 class="h2 reveal-line">What this home actually costs to own</h2>
          <p class="deck reveal-line">
            Most listing sites stop at the mortgage payment. In Florida that is the smaller half of the
            story — property insurance and taxes move the real monthly number substantially. Enter a
            purchase price to model the full picture.
          </p>
          <p class="calc__disclaimer">
            Estimates only, for orientation. Insurance and tax rates vary widely by county, elevation,
            flood zone, roof age and construction. Always obtain real quotes before relying on any figure.
          </p>
        </div>
        <form class="calc__panel glass-card" id="cost-calculator" novalidate>
          <div class="calc__row">
            <label for="calc-price">Purchase price</label>
            <div class="calc__input"><span>$</span><input type="number" id="calc-price" value="3500000" min="0" step="50000" inputmode="numeric" /></div>
          </div>
          <div class="calc__row">
            <label for="calc-down">Down payment <output id="calc-down-out">30%</output></label>
            <input type="range" id="calc-down" min="0" max="100" step="1" value="30" />
          </div>
          <div class="calc__row">
            <label for="calc-rate">Interest rate <output id="calc-rate-out">6.50%</output></label>
            <input type="range" id="calc-rate" min="0" max="12" step="0.05" value="6.5" />
          </div>
          <div class="calc__row">
            <label for="calc-term">Term <output id="calc-term-out">30 yrs</output></label>
            <input type="range" id="calc-term" min="5" max="40" step="5" value="30" />
          </div>
          <div class="calc__row">
            <label for="calc-ins">Property insurance / yr <output id="calc-ins-out">1.20%</output></label>
            <input type="range" id="calc-ins" min="0" max="4" step="0.05" value="1.2" />
          </div>
          <div class="calc__row">
            <label for="calc-tax">Property tax / yr <output id="calc-tax-out">1.10%</output></label>
            <input type="range" id="calc-tax" min="0" max="3" step="0.05" value="1.1" />
          </div>
          <div class="calc__row">
            <label for="calc-hoa">HOA / month</label>
            <div class="calc__input"><span>$</span><input type="number" id="calc-hoa" value="0" min="0" step="50" inputmode="numeric" /></div>
          </div>

          <div class="calc__result">
            <p class="calc__total-label">Estimated monthly total</p>
            <p class="calc__total" id="calc-total">—</p>
            <ul class="calc__breakdown">
              <li><span>Mortgage</span><b id="calc-b-mortgage">—</b></li>
              <li><span>Insurance</span><b id="calc-b-insurance">—</b></li>
              <li><span>Property tax</span><b id="calc-b-tax">—</b></li>
              <li><span>HOA</span><b id="calc-b-hoa">—</b></li>
            </ul>
            <p class="calc__note" id="calc-note"></p>
          </div>
        </form>
      </div>
    </section>`;
}

function experienceBlock(p, experience) {
  if (!experience || !p.heroImage) return '';

  return `
    <section class="property-experience" data-property-experience data-property-id="${esc(p.id)}"
             data-manifest-url="${esc(experience.tour.manifestUrl)}" aria-labelledby="experience-title">
      <div class="property-experience__stage">
        <div class="property-experience__poster">
          <img src="${esc(experience.poster.src)}" alt="${esc(experience.poster.alt)}"
               data-experience-poster fetchpriority="high" decoding="async" />
        </div>
        <div class="property-experience__video-slot" data-experience-video aria-hidden="true"></div>
        <div class="property-experience__scrim" aria-hidden="true"></div>
        <div class="property-experience__intro">
          <p class="eyebrow">Private presentation</p>
          <h1 class="property-experience__title" id="experience-title">${esc(p.name)}</h1>
          <p class="property-experience__deck">Florida light, open living and the complete home — presented from real property photography.</p>
          ${experience.intro.teaser.disclosure ? `<p class="property-experience__disclosure">${esc(experience.intro.teaser.disclosure)}</p>` : ''}
          <div class="property-experience__controls" data-experience-controls aria-hidden="true">
            <button type="button" class="btn magnetic" data-experience-primary>Continue to the photo tour</button>
            <button type="button" class="property-experience__replay" data-experience-replay>Replay introduction</button>
          </div>
          <p class="property-experience__status" data-experience-status role="status">${esc(experience.fallback.message)}</p>
        </div>
        <div class="property-experience__viewer" data-tour-viewer hidden>
          <div class="property-experience__viewer-bar">
            <div class="property-experience__zones" data-tour-zones aria-label="Tour zones"></div>
            <button type="button" class="property-experience__close" data-tour-close aria-label="Close interactive tour">Close tour</button>
          </div>
          <iframe data-tour-frame hidden title="${esc(p.name)} interactive tour" loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen; xr-spatial-tracking" allowfullscreen></iframe>
        </div>
      </div>
      <noscript><p class="property-experience__noscript"><a href="#gallery">Continue to the complete photo tour</a></p></noscript>
    </section>`;
}

function page(p) {
  const title = `${p.name} — ${p.region} | ${SITE.brand}`;
  const desc = p.summary.slice(0, 180);
  const status = STATUSES[p.status];
  const hero = p.heroImage;
  const experience = getPropertyExperience(p.id);

  return `<!doctype html>
<html lang="en">
<head>
${HEAD_COMMON}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${SITE.url}/property-${p.id}.html" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${SITE.url}/property-${p.id}.html" />
${hero ? `  <meta property="og:image" content="${SITE.url}${hero}" />\n  <meta name="twitter:card" content="summary_large_image" />` : ''}
  <script type="application/ld+json">
${jsonLd(p)}
  </script>
</head>
<body data-property-id="${esc(p.id)}">

${BACKDROP}

${nav('listings')}

  <main id="main">

${experienceBlock(p, experience)}

    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span>
      <a href="/listings.html">Homes</a><span aria-hidden="true">/</span>
      <span aria-current="page">${esc(p.name)}</span>
    </nav>

    <section class="prop-hero${experience ? ' prop-hero--details' : ''}" id="property-details">
      ${experience ? '' : hero ? `<div class="prop-hero__media"><img src="${hero}" alt="${esc(p.name)}" fetchpriority="high" decoding="async" /></div>` : '<div class="prop-hero__media prop-hero__media--empty"><span>Photography in progress</span></div>'}
      <div class="prop-hero__body">
        <span class="status-chip status-chip--${esc(status.tone)}">${esc(status.label)}</span>
        <h1 class="prop-hero__title">${esc(p.name)}</h1>
        <p class="prop-hero__tagline">${esc(p.tagline)}</p>
        <p class="prop-hero__loc">${esc(p.region)} · ${esc(p.addressPublic)}</p>
        <div class="prop-hero__actions">
          <a href="#enquire" class="btn magnetic">Request a viewing</a>
          ${p.photos.length ? '<a href="#gallery" class="btn btn--outline magnetic">See all photos</a>' : ''}
        </div>
      </div>
    </section>

    <section class="section factstrip-section">
      <div class="factstrip glass-card">
${factsStrip(p)}
      </div>
      <p class="factstrip__note">
        Figures marked “—” have not yet been confirmed in writing and are shared on request rather than
        estimated. Nothing on this page is a substitute for a survey, inspection or title search.
      </p>
    </section>

    <section class="section section--blobs">
      <div class="prop-overview">
        <div>
          <p class="eyebrow reveal-line">The home</p>
          <h2 class="h2 reveal-line">Overview</h2>
          <p class="deck reveal-line">${esc(p.summary)}</p>
        </div>
        ${
          p.features.length
            ? `<div class="feature-grid">
${p.features.map((f) => `          <div class="feature-grid__item glass-pill">${esc(f)}</div>`).join('\n')}
        </div>`
            : ''
        }
      </div>
    </section>
${galleryBlock(p)}
${calculatorBlock(p)}

    <section class="section section--alt">
      <div class="location-text">
        <p class="eyebrow reveal-line">Location</p>
        <h2 class="h2 reveal-line">${esc(p.region)}</h2>
        <p class="deck reveal-line">${esc(p.addressPublic)}. Withholding the exact address until a viewing is
        booked is standard practice for homes at this level — it protects the current occupants' privacy.</p>
        <p class="location-note"><a href="/neighborhoods.html">Read the Southeast Florida area guides →</a></p>
      </div>
    </section>

    <section id="enquire" class="section section--night contact section--blobs">
      <div class="contact__grid">
        <div class="contact__content">
          <p class="eyebrow reveal-line">Enquire</p>
          <h2 class="h2 reveal-line">Arrange a private viewing</h2>
          <p class="deck deck--on-dark reveal-line">
            Tell us when suits and a BOCA ELITE PROPERTIES associate will confirm availability within one business day,
            along with the exact address and any documentation you need in advance.
          </p>
        </div>
        <div>
          <form class="contact__form" id="contact-form" action="/api/leads" method="post" novalidate>
            <input type="hidden" name="property_id" value="${esc(p.id)}" />
            <div class="contact__honeypot" aria-hidden="true">
              <label for="website">Website</label>
              <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" />
            </div>
            <div class="field">
              <input type="text" id="name" name="name" required autocomplete="name" placeholder=" " />
              <label for="name">Full name</label>
            </div>
            <div class="field">
              <input type="email" id="email" name="email" required autocomplete="email" placeholder=" " />
              <label for="email">Email</label>
            </div>
            <div class="field">
              <input type="tel" id="phone" name="phone" autocomplete="tel" placeholder=" " />
              <label for="phone">Phone (optional)</label>
            </div>
            <div class="field field--textarea">
              <textarea id="message" name="message" rows="3" placeholder=" "></textarea>
              <label for="message">Message (optional)</label>
            </div>
            <label class="contact__consent">
              <input type="checkbox" name="consent" value="yes" required />
              <span>I agree that BOCA ELITE PROPERTIES may use these details to respond to my enquiry.</span>
            </label>
            <button type="submit" class="btn magnetic">Request viewing</button>
            <p class="contact__error" id="contact-error" role="alert" tabindex="-1" hidden></p>
          </form>
          <div class="contact__success" id="contact-success" role="status" tabindex="-1" hidden>
            <p>Request received. A BOCA ELITE PROPERTIES associate will follow up within one business day.</p>
          </div>
        </div>
      </div>
    </section>

  </main>

${FOOTER}

  <div class="lightbox" id="lightbox" aria-hidden="true" role="dialog" aria-label="Photo viewer">
    <button class="lightbox__close" id="lightbox-close" aria-label="Close">✕</button>
    <button class="lightbox__nav lightbox__nav--prev" id="lightbox-prev" aria-label="Previous photo">‹</button>
    <button class="lightbox__nav lightbox__nav--next" id="lightbox-next" aria-label="Next photo">›</button>
    <figure class="lightbox__figure">
      <img class="lightbox__img" id="lightbox-img" src="" alt="" decoding="async" />
      <figcaption class="lightbox__caption" id="lightbox-caption"></figcaption>
    </figure>
  </div>

  <script type="module" src="/src/property.js"></script>
${CHAT_WIDGET}
</body>
</html>
`;
}

// --- run -------------------------------------------------------------------
for (const f of readdirSync(process.cwd())) {
  if (f.startsWith('property-') && f.endsWith('.html')) unlinkSync(f);
}

let n = 0;
for (const p of PROPERTIES) {
  writeFileSync(`property-${p.id}.html`, page(p), 'utf8');
  n++;
}

const pending = pendingSiteFields();
console.log(`[gen-property-pages] wrote ${n} listing page(s)`);
if (pending.length) {
  console.warn(
    `[gen-property-pages] ⚠ site.js still has placeholder values: ${pending.join(', ')}`
  );
}
const incomplete = PROPERTIES.filter((p) => !p.dataComplete).map((p) => p.id);
if (incomplete.length) {
  console.warn(`[gen-property-pages] ⚠ listings missing confirmed specs: ${incomplete.join(', ')}`);
}
