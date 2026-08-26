/**
 * Emits the static content pages from one shared chrome definition, so the nav,
 * footer and legal notices can never drift out of sync between pages.
 */
import { writeFileSync } from 'node:fs';
import { HEAD_COMMON, BACKDROP, nav, FOOTER, CHAT_WIDGET } from './partials.mjs';
import { SITE } from '../src/data/site.js';
import { NEIGHBOURHOODS } from '../src/data/neighborhoods.js';
import { PROPERTY_TYPES, PROPERTIES, STATUSES } from '../src/data/properties.js';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const shell = ({ file, title, desc, active, body, entry = '/src/page.js', noindex = false }) => `<!doctype html>
<html lang="en">
<head>
${HEAD_COMMON}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  ${noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${SITE.url}/${file}" />`}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${SITE.url}/${file}" />
</head>
<body>

${BACKDROP}

${nav(active)}

  <main id="main">
${body}
  </main>

${FOOTER}

  <script type="module" src="${entry}"></script>
${CHAT_WIDGET}
</body>
</html>
`;

const pageHead = (eyebrow, h1, deck) => `    <header class="page-head section">
      <p class="eyebrow reveal-line">${eyebrow}</p>
      <h1 class="page-head__title reveal-line">${h1}</h1>
      ${deck ? `<p class="deck reveal-line">${deck}</p>` : ''}
    </header>`;

// ---------------------------------------------------------------- listings --
const listings = shell({
  file: 'listings.html',
  title: `Homes for sale in Southeast Florida | ${SITE.brand}`,
  desc:
    'Every home BOCA ELITE PROPERTIES currently represents in Southeast Florida — shown with real photography, full specifications on request.',
  active: 'listings',
  entry: '/src/listings.js',
  body: `${pageHead(
    'The Portfolio',
    'Homes we currently represent',
    'A deliberately short list. Every home is photographed in full daylight before it is published — no renderings, no digitally staged rooms.'
  )}

    <section class="section listings">
      <form class="listings__filters glass-card" id="listings-filters" role="search" aria-label="Filter homes">
        <div class="listings__filter listings__filter--grow">
          <label for="f-q">Search</label>
          <input type="search" id="f-q" placeholder="Name, area, feature…" />
        </div>
        <div class="listings__filter">
          <label for="f-status">Status</label>
          <select id="f-status">
            <option value="all">Any status</option>
            <option value="available">Available now</option>
            <option value="coming-soon">Coming soon</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>
        </div>
        <div class="listings__filter">
          <label for="f-type">Type</label>
          <select id="f-type">
            <option value="all">Any type</option>
${PROPERTY_TYPES.map((t) => `            <option value="${t.key}">${esc(t.label)}</option>`).join('\n')}
          </select>
        </div>
        <div class="listings__filter">
          <label for="f-sort">Sort</label>
          <select id="f-sort">
            <option value="status">Availability</option>
            <option value="name">Name (A–Z)</option>
            <option value="price-asc">Price (low → high)</option>
            <option value="price-desc">Price (high → low)</option>
          </select>
        </div>
        <label class="listings__saved">
          <input type="checkbox" id="f-saved" /> <span>Saved only</span>
        </label>
        <button type="button" class="btn btn--outline btn--sm" id="f-reset">Reset</button>
      </form>

      <p class="listings__count" id="listings-count" aria-live="polite"></p>
      <div class="listings__grid" id="listings-grid"></div>

      <p class="listings__note">
        Prices and specifications are released on request for homes at this level. Ask and we will send
        the full written specification, survey and disclosures for any home listed here.
      </p>
    </section>`,
});

// ---------------------------------------------------------------- projects --
// The pipeline view: homes secured but not yet published. Derived from the same
// PROPERTIES source as /listings.html rather than a second list, so a project
// moves off this page the moment its status changes — no manual sync, and no
// chance of the two pages disagreeing about what is coming.
const pipeline = PROPERTIES.filter((p) => p.status === 'coming-soon');

const projectCard = (p) => {
  const status = STATUSES[p.status];
  const href = `/property-${p.id}.html`;
  const media = p.cardImage || p.heroImage;

  return `      <article class="listing-card glass-card reveal-line">
        <a class="listing-card__media" href="${href}" aria-label="${esc(p.name)}">
          ${
            media
              ? `<img src="${media}" alt="${esc(p.name)}" loading="lazy" decoding="async" />`
              : `<span class="listing-card__placeholder">Photography in progress</span>`
          }
          <span class="status-chip status-chip--${status.tone}">${esc(status.label)}</span>
        </a>
        <div class="listing-card__body">
          <h2 class="listing-card__title"><a href="${href}">${esc(p.name)}</a></h2>
          <p class="listing-card__loc">${esc(p.region)}${p.neighborhood ? ` · ${esc(p.neighborhood)}` : ''}</p>
          <p class="listing-card__specs listing-card__specs--muted">${esc(p.tagline)}</p>
          <p class="listing-card__type">${esc(p.addressPublic)}</p>
          <a class="listing-card__link" href="${href}">Register interest →</a>
        </div>
      </article>`;
};

const projects = shell({
  file: 'projects.html',
  title: `Projects in progress | ${SITE.brand}`,
  desc:
    'Homes we have secured but not yet published — each one is added to the portfolio once it has been photographed in full.',
  active: 'projects',
  body: `${pageHead(
    'The Pipeline',
    'Projects in progress',
    'Homes we have taken on but not yet published. Nothing goes into the portfolio until it has been photographed room by room, so until then there is little here beyond a name — deliberately. Register interest and we will send the full set the day it is ready.'
  )}

    <section class="section listings">
${
  pipeline.length
    ? `      <div class="listings__grid">
${pipeline.map(projectCard).join('\n')}
      </div>`
    : `      <p class="listings-empty">Nothing in the pipeline right now — every home we represent is published on <a href="/listings.html">the portfolio page</a>.</p>`
}

      <p class="listings__note">
        A project listed here is not yet on the market and no specification has been confirmed. Dates,
        prices and figures are released in writing once they are confirmed — we do not publish estimates
        in the meantime. Registering interest places you under no obligation.
      </p>
    </section>`,
});

// ----------------------------------------------------------- neighbourhoods --
const areas = shell({
  file: 'neighborhoods.html',
  title: `Southeast Florida area guides | ${SITE.brand}`,
  desc:
    'Plain-language guides to the Southeast Florida markets we work in — Miami Beach, Coral Gables, Fort Lauderdale and Palm Beach.',
  active: 'areas',
  body: `${pageHead(
    'Area Guides',
    'Southeast Florida, market by market',
    'What each area actually is, geographically and architecturally. We describe places, not the people who live in them — see the note at the foot of this page.'
  )}

    <section class="section areas">
${NEIGHBOURHOODS.map(
  (n, i) => `      <article class="area-card glass-card reveal-line${i % 2 ? ' area-card--flip' : ''}">
        <div class="area-card__media">
          <img src="${n.image}" alt="${esc(n.name)}, ${esc(n.county)}" loading="lazy" decoding="async" />
        </div>
        <div class="area-card__body">
          <p class="area-card__eyebrow">${esc(n.county)}</p>
          <h2 class="area-card__title">${esc(n.name)}</h2>
          <p class="area-card__character">${esc(n.character)}</p>
          <p class="area-card__text">${esc(n.body)}</p>
          <dl class="area-card__facts">
${n.facts.map(([k, v]) => `            <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
          </dl>
        </div>
      </article>`
).join('\n')}
    </section>

    <section class="section">
      <div class="callout glass-card">
        <h2 class="callout__title">How we write about areas</h2>
        <p>
          These guides describe geography, architecture and water access only. We do not characterise
          neighbourhoods by who lives there, and we do not rate schools or public safety — under the Fair
          Housing Act that kind of language can steer buyers, however well intentioned. For schools,
          consult the relevant county school district directly; for public-safety data, consult the local
          police department. We are glad to point you to the right office for either.
        </p>
        <p class="callout__fine">
          Area photography on this page is illustrative of each market's character and does not depict any
          home we represent.
        </p>
      </div>
    </section>`,
});

// -------------------------------------------------------------------- about --
const about = shell({
  file: 'about.html',
  title: `About | ${SITE.brand}`,
  desc:
    'BOCA ELITE PROPERTIES represents a small number of Southeast Florida homes and shows each one in full before a viewing is ever scheduled.',
  active: 'about',
  body: `${pageHead(
    'About',
    'A short list, shown honestly',
    'BOCA ELITE PROPERTIES exists because the gap between how a home is marketed and how it actually looks has become absurd.'
  )}

    <section class="section section--blobs">
      <div class="prose">
        <h2>What we do differently</h2>
        <p>
          Most listings show you eight photographs, three of them wide-angle enough to bend the walls, and
          save the rest for the viewing. We publish the entire house — every room, top to bottom, in
          daylight, in the order you would actually walk it. If a room is small, you will see that it is
          small before you get in the car.
        </p>
        <h2>Our standards</h2>
        <ul class="standards">
          <li><b>Real-property evidence first.</b> Every gallery photograph is the actual home, with no virtual staging. Any AI-assisted cinematic interlude is labeled and is never used as evidence of layout, condition or features.</li>
          <li><b>No invented numbers.</b> If a figure is not confirmed in writing, we mark it “on request” rather than estimating it. You will never see a square footage on this site that we cannot evidence.</li>
          <li><b>The full set, not the highlights.</b> Complete photo tours, including the utility rooms.</li>
          <li><b>Addresses on request.</b> Exact addresses are released when a viewing is booked, to protect the privacy of people currently living in the home.</li>
          <li><b>Costs before contract.</b> We publish a full cost-of-ownership model on each listing, including the Florida insurance and tax reality, not just a mortgage figure.</li>
        </ul>
        <h2>How a purchase runs</h2>
        <ol class="process-list">
          <li><b>Private viewing.</b> One accompanied showing, scheduled around your availability.</li>
          <li><b>Offer and negotiation.</b> Direct terms between principals. Financing and title run in parallel, not in sequence.</li>
          <li><b>Closing.</b> Escrow, inspection and closing coordinated end to end.</li>
          <li><b>Move-in.</b> Utilities and handover coordinated before you arrive.</li>
        </ol>
        <div class="callout callout--inline glass-card">
          <p><b>Brokerage details.</b> Registered brokerage name, licence number and office address are published on the <a href="/contact.html">contact page</a>. Ask us for anything you need in writing.</p>
        </div>
      </div>
    </section>`,
});

// ------------------------------------------------------------------ contact --
const contact = shell({
  file: 'contact.html',
  title: `Contact | ${SITE.brand}`,
  desc: 'Request a private viewing or ask for the full written specification on any home we represent.',
  active: 'contact',
  body: `${pageHead('Contact', 'Talk to us', 'A BOCA ELITE PROPERTIES associate replies within one business day.')}

    <section class="section section--night contact section--blobs">
      <div class="contact__grid">
        <div class="contact__content">
          <h2 class="h2 reveal-line">Request a viewing</h2>
          <p class="deck deck--on-dark reveal-line">
            Tell us which home you are interested in and roughly when suits. We will confirm availability,
            send the exact address, and include the written specification and disclosures in advance.
          </p>
          <figure class="contact__media reveal-line">
            <img src="/assets/images/location/florida-coastal.webp"
                 alt="Aerial view of a Southeast Florida coastal waterway at sunset, lined with waterfront homes and moored boats."
                 loading="lazy" decoding="async" width="2400" height="1340" />
            <figcaption>Southeast Florida — illustrative, not a listed property</figcaption>
          </figure>
          <dl class="contact__details">
            <div><dt>Brokerage</dt><dd>${esc(SITE.legalName)}</dd></div>
            <div><dt>Licence</dt><dd>${esc(SITE.licenceNumber)}</dd></div>
            <div><dt>Email</dt><dd>${esc(SITE.email)}</dd></div>
            <div><dt>Phone</dt><dd>${esc(SITE.phone)}</dd></div>
            <div><dt>Office</dt><dd>${esc(SITE.officeAddress)}</dd></div>
            <div><dt>Serving</dt><dd>${esc(SITE.regionServed)}</dd></div>
          </dl>
        </div>
        <div>
          <form class="contact__form" id="contact-form" action="/api/leads" method="post" novalidate>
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
            <div class="field">
              <select id="property" name="property_id">
                <option value="general">Property of interest</option>
                <option value="meridian-house">The Meridian House</option>
                <option value="second-project">Second Project (coming soon)</option>
                <option value="third-project">Third Project (coming soon)</option>
                <option value="general">Other / not sure yet</option>
              </select>
            </div>
            <div class="field field--textarea">
              <textarea id="message" name="message" rows="3" placeholder=" "></textarea>
              <label for="message">Message (optional)</label>
            </div>
            <label class="contact__consent">
              <input type="checkbox" name="consent" value="yes" required />
              <span>I agree that BOCA ELITE PROPERTIES may use these details to respond to my enquiry.</span>
            </label>
            <button type="submit" class="btn magnetic">Send request</button>
            <p class="contact__error" id="contact-error" role="alert" tabindex="-1" hidden></p>
          </form>
          <div class="contact__success" id="contact-success" role="status" tabindex="-1" hidden>
            <p>Request received. A BOCA ELITE PROPERTIES associate will follow up within one business day.</p>
          </div>
          <p class="contact__privacy">
            We use what you send here only to answer your enquiry. See the
            <a href="/legal.html#privacy">privacy notice</a>.
          </p>
        </div>
      </div>
    </section>`,
});

// -------------------------------------------------------------------- legal --
const legal = shell({
  file: 'legal.html',
  title: `Privacy, terms & fair housing | ${SITE.brand}`,
  desc: 'Privacy notice, terms of use, fair housing commitment and accessibility statement for BOCA ELITE PROPERTIES.',
  active: '',
  body: `${pageHead('Legal', 'Privacy, terms & fair housing', '')}

    <section class="section">
      <div class="prose">
        <h2 id="fair-housing">Fair housing</h2>
        <p>
          BOCA ELITE PROPERTIES supports and complies with the federal Fair Housing Act and the Equal Opportunity Act, and
          with Florida fair-housing law. We do not discriminate, and will not assist any party in
          discriminating, on the basis of race, colour, religion, sex, disability, familial status or
          national origin. If you believe you have been treated unfairly, you may file a complaint with the
          U.S. Department of Housing and Urban Development.
        </p>
        <p>
          Our area guides deliberately describe geography and architecture only. We will not answer
          questions about the demographic makeup of a neighbourhood — not because we are unhelpful, but
          because doing so is unlawful steering. We will always point you to objective public sources.
        </p>

        <h2 id="privacy">Privacy notice</h2>
        <p><b>What we collect.</b> An enquiry contains what you type: your name, email, optional phone number, the property you named, your message and consent. For security and rate limiting, the service may also retain a salted one-way network identifier and a limited browser user-agent string; it does not retain the raw network address in the lead record.</p>
        <p><b>Why.</b> To respond to your enquiry and arrange a viewing. We do not sell personal data, and we do not use it for unrelated marketing without asking you first.</p>
        <p><b>Notifications.</b> Internal Telegram alerts contain only the lead ID, property, timestamp and contact initials. Email, phone and message content remain in the protected lead database.</p>
        <p><b>Experience measurement.</b> The site defines first-party, non-identifying journey events such as starting a tour or a viewing request. No analytics endpoint is enabled unless it is separately configured.</p>
        <p><b>Saved homes.</b> If you save a home, the identifier is stored in your own browser's local storage. It never leaves your device and we cannot see it. Clearing your browser data removes it.</p>
        <p><b>Retention.</b> Enquiry correspondence is kept only as long as needed to serve you and to meet record-keeping obligations that apply to licensed brokerages.</p>
        <p><b>Your rights.</b> Ask us and we will tell you what we hold, correct it, or delete it.</p>

        <h2 id="terms">Terms of use</h2>
        <p>
          Property information on this site is provided for general reference. It is believed accurate but
          is not warranted, may change without notice, and must be independently verified — including by
          survey, inspection and title search — before you rely on it. Measurements and figures marked “on
          request” are released in writing on enquiry precisely so that nothing unverified is published here.
        </p>
        <p>
          Nothing on this site constitutes an offer to sell, or a solicitation of an offer to buy, where
          prior registration or licensing is required and has not been completed. Nothing here is legal,
          tax or financial advice.
        </p>
        <p>
          <b>Cost calculator.</b> The cost-of-ownership tool produces illustrative estimates from figures you
          enter. It is not a quotation, a pre-approval, or advice. Insurance and tax outcomes in Florida vary
          substantially with county, elevation, flood zone, roof age and construction type. Obtain real
          quotes before making any decision.
        </p>
        <p>
          <b>Imagery.</b> Photographs of homes we represent are genuine photographs of those homes.
          Decorative background imagery and the area-guide photographs are illustrative and do not depict
          any listed property.
        </p>

        <h2 id="accessibility">Accessibility</h2>
        <p>
          We aim to meet WCAG 2.2 AA. The site is keyboard navigable, respects reduced-motion preferences,
          and provides text alternatives for meaningful imagery. If any part of this site is a barrier for
          you, tell us and we will fix it and provide the information you need another way.
        </p>
      </div>
    </section>`,
});

// ---------------------------------------------------------------------- 404 --
const notFound = shell({
  file: '404.html',
  title: `Page not found | ${SITE.brand}`,
  desc: 'That page does not exist.',
  active: '',
  noindex: true,
  body: `    <section class="section notfound">
      <p class="eyebrow">404</p>
      <h1 class="page-head__title">That page has drifted off</h1>
      <p class="deck">The link may be old, or the home may have been withdrawn from the market.</p>
      <div class="notfound__actions">
        <a href="/listings.html" class="btn magnetic">See the homes</a>
        <a href="/" class="btn btn--outline magnetic">Back to start</a>
      </div>
    </section>`,
});

const files = {
  'listings.html': listings,
  'projects.html': projects,
  'neighborhoods.html': areas,
  'about.html': about,
  'contact.html': contact,
  'legal.html': legal,
  '404.html': notFound,
};

for (const [name, html] of Object.entries(files)) writeFileSync(name, html, 'utf8');
console.log(`[gen-pages] wrote ${Object.keys(files).length} pages`);
