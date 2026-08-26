/**
 * Shared page chrome. Kept as real markup (not JS-injected) so every link is
 * crawlable — this matters for property SEO.
 */

export const HEAD_COMMON = `  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script>document.documentElement.classList.add('js-ready')</script>
  <link rel="icon" href="data:," />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,300..600,0,0&family=Hanken+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/src/css/tokens.css" />
  <link rel="stylesheet" href="/src/css/base.css" />
  <link rel="stylesheet" href="/src/css/components.css" />
  <link rel="stylesheet" href="/src/css/sections.css" />
  <link rel="stylesheet" href="/src/css/pages.css" />`;

export const BACKDROP = `  <div class="ocean-bg" aria-hidden="true"></div>
  <div class="ocean-sparkle" aria-hidden="true"></div>`;

/** @param {string} active - which top-level nav item to mark current */
export const nav = (active = '') => `  <div class="topnav-dock topnav-dock--inline">
    <header class="topnav">
      <a href="/" class="topnav__logo">BOCA ELITE PROPERTIES</a>
      <ul class="topnav__links">
        <li><a href="/listings.html"${active === 'listings' ? ' aria-current="page"' : ''}>Homes</a></li>
        <li><a href="/projects.html"${active === 'projects' ? ' aria-current="page"' : ''}>Projects</a></li>
        <li><a href="/neighborhoods.html"${active === 'areas' ? ' aria-current="page"' : ''}>Areas</a></li>
        <li><a href="/about.html"${active === 'about' ? ' aria-current="page"' : ''}>About</a></li>
        <li><a href="/contact.html"${active === 'contact' ? ' aria-current="page"' : ''}>Contact</a></li>
      </ul>
      <div class="topnav__right">
        <a href="/contact.html" class="btn btn--sm magnetic">Request a Viewing</a>
        <button class="topnav__menu-btn magnetic" id="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="menu-overlay">
          <span></span><span></span>
        </button>
      </div>
    </header>
  </div>

  <div class="menu-overlay" id="menu-overlay">
    <ul class="menu-overlay__list">
      <li><a href="/listings.html" data-menu-link>Homes</a></li>
      <li><a href="/projects.html" data-menu-link>Projects</a></li>
      <li><a href="/neighborhoods.html" data-menu-link>Areas</a></li>
      <li><a href="/about.html" data-menu-link>About</a></li>
      <li><a href="/contact.html" data-menu-link>Contact</a></li>
    </ul>
    <a href="/contact.html" class="btn menu-overlay__cta magnetic" data-menu-link>Request a Viewing</a>
  </div>`;

export const FOOTER = `  <footer class="site-footer section--night">
    <div class="site-footer__grid">
      <div class="site-footer__brand">
        <p class="site-footer__logo">BOCA ELITE PROPERTIES</p>
        <p class="site-footer__line">Florida homes, shown as they are.</p>
        <p class="site-footer__line site-footer__muted">Serving Southeast Florida.</p>
      </div>
      <nav class="site-footer__col" aria-label="Properties">
        <p class="site-footer__head">Properties</p>
        <a href="/listings.html">All homes</a>
        <a href="/property-meridian-house.html">The Meridian House</a>
        <a href="/projects.html">Projects in progress</a>
        <a href="/neighborhoods.html">Area guides</a>
      </nav>
      <nav class="site-footer__col" aria-label="Company">
        <p class="site-footer__head">Company</p>
        <a href="/about.html">About BOCA ELITE PROPERTIES</a>
        <a href="/contact.html">Contact</a>
        <a href="/legal.html">Privacy &amp; terms</a>
      </nav>
      <div class="site-footer__col">
        <p class="site-footer__head">Enquiries</p>
        <p class="site-footer__line site-footer__muted">Brokerage details and direct contact are listed on the contact page.</p>
        <a href="/contact.html">Get in touch →</a>
      </div>
    </div>

    <div class="site-footer__legal">
      <p class="fair-housing">
        <span class="fair-housing__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-6 9 6"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/><path d="M2 22h20"/></svg>
        </span>
        <span><strong>Equal Housing Opportunity.</strong> BOCA ELITE PROPERTIES supports the Fair Housing Act and the
        Equal Opportunity Act. We do not discriminate on the basis of race, colour, religion, sex,
        handicap, familial status or national origin.</span>
      </p>
      <p class="site-footer__fine">
        All property information is provided for general reference, is subject to change, and should be
        independently verified. Photographs show the actual property as listed; decorative background
        and area imagery on this site is illustrative and does not depict any listed property.
        Nothing on this site is an offer to sell where prior registration is required.
        Brokerage name and licence number: see <a href="/contact.html">contact</a>.
      </p>
      <p class="site-footer__fine">© <span data-year>2026</span> BOCA ELITE PROPERTIES. All rights reserved.</p>
    </div>
  </footer>`;

export const SIDE_NAV_HOME = ''; // side nav is home-page only

/**
 * BOCA ELITE PROPERTIES chat assistant — the same brain that answers the phone,
 * embedded here as text. Rendered on every page immediately before `</body>`.
 *
 * SINGLE SOURCE: defined once here and pulled into gen-pages.mjs and
 * gen-property-pages.mjs. `index.html` is hand-written and carries its own copy —
 * if the token or origin ever changes, BOTH must change. There is no third place.
 *
 * The `data-tenant-token` is a SIGNED IDENTITY token, not a secret: the server
 * resolves the business from its HMAC signature, never from anything the page
 * claims. It is safe in public HTML — that is what it was designed for. It grants
 * no read or write access to anything beyond starting a chat with this business.
 *
 * `data-accent` matches --marine (#065C6E), the site's own CTA colour, so the
 * assistant looks like part of BOCA ELITE PROPERTIES rather than a bolted-on
 * third-party tool.
 *
 * The script is `async` and self-contained: no framework, no external requests,
 * styles isolated in a Shadow DOM. If it fails to load, the page is unaffected.
 */
export const CHAT_WIDGET = `  <script src="https://vytvjjucamxe6o9wz3u504i8.84.46.255.141.sslip.io/widget/widget.js"
          data-tenant-token="a8ab110d-6046-4ee4-a545-77b16702d96e.5bf4fa26c20823e2cec71b6f1b94020b312ba4683f20ec2d9d803bc5e6e9f777"
          data-api-base="https://awowt8edbdlgl3eg0h849v2r.84.46.255.141.sslip.io"
          data-accent="#065C6E"
          data-label="Ask about this home"
          async></script>`;
