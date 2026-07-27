import { PROPERTIES, STATUSES, PROPERTY_TYPES, fmtPrice, fmtSpec } from '../data/properties.js';
import { isSaved, savedIds } from './favorites.js';

const typeLabel = Object.fromEntries(PROPERTY_TYPES.map((t) => [t.key, t.label]));

function card(p) {
  const status = STATUSES[p.status];
  const href = `/property-${p.id}.html`;
  const media = p.cardImage || p.heroImage;

  const specs = [
    p.beds != null ? `${fmtSpec(p.beds)} bd` : null,
    p.baths != null ? `${fmtSpec(p.baths)} ba` : null,
    p.sqft != null ? `${fmtSpec(p.sqft)} sq ft` : null,
  ].filter(Boolean);

  return `<article class="listing-card glass-card" data-id="${p.id}">
    <a class="listing-card__media" href="${href}" aria-label="${p.name}">
      ${
        media
          ? `<img src="${media}" alt="${p.name}" loading="lazy" decoding="async" />`
          : `<span class="listing-card__placeholder">Photography in progress</span>`
      }
      <span class="status-chip status-chip--${status.tone}">${status.label}</span>
    </a>
    <button type="button" class="listing-card__save" data-save-btn="${p.id}"
            aria-pressed="false" aria-label="Save ${p.name}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
    </button>
    <div class="listing-card__body">
      <h3 class="listing-card__title"><a href="${href}">${p.name}</a></h3>
      <p class="listing-card__loc">${p.region}${p.neighborhood ? ` · ${p.neighborhood}` : ''}</p>
      <p class="listing-card__price">${fmtPrice(p.price)}</p>
      ${specs.length ? `<p class="listing-card__specs">${specs.join(' · ')}</p>` : `<p class="listing-card__specs listing-card__specs--muted">Full specification on request</p>`}
      <p class="listing-card__type">${typeLabel[p.type] || ''}</p>
      <a class="listing-card__link" href="${href}">View home →</a>
    </div>
  </article>`;
}

export function initListings() {
  const grid = document.getElementById('listings-grid');
  if (!grid) return;

  const q = document.getElementById('f-q');
  const fStatus = document.getElementById('f-status');
  const fType = document.getElementById('f-type');
  const fSort = document.getElementById('f-sort');
  const fSavedOnly = document.getElementById('f-saved');
  const countEl = document.getElementById('listings-count');
  const resetBtn = document.getElementById('f-reset');

  function apply() {
    const term = (q?.value || '').trim().toLowerCase();
    const status = fStatus?.value || 'all';
    const type = fType?.value || 'all';
    const sort = fSort?.value || 'status';
    const onlySaved = !!fSavedOnly?.checked;
    const saved = savedIds();

    let rows = PROPERTIES.filter((p) => {
      if (status !== 'all' && p.status !== status) return false;
      if (type !== 'all' && p.type !== type) return false;
      if (onlySaved && !saved.includes(p.id)) return false;
      if (term) {
        const hay = `${p.name} ${p.region} ${p.neighborhood || ''} ${p.summary} ${p.features.join(' ')}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });

    const statusRank = { available: 0, reserved: 1, 'coming-soon': 2, sold: 3 };
    rows = rows.slice().sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'price-asc' || sort === 'price-desc') {
        // Unknown prices always sort last, never treated as 0.
        if (a.price == null && b.price == null) return 0;
        if (a.price == null) return 1;
        if (b.price == null) return -1;
        return sort === 'price-asc' ? a.price - b.price : b.price - a.price;
      }
      return (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9);
    });

    grid.innerHTML = rows.length
      ? rows.map(card).join('')
      : `<p class="listings-empty">No homes match these filters. <button type="button" class="linkish" id="empty-reset">Clear filters</button></p>`;

    countEl.textContent =
      rows.length === PROPERTIES.length
        ? `${rows.length} ${rows.length === 1 ? 'home' : 'homes'}`
        : `${rows.length} of ${PROPERTIES.length} ${PROPERTIES.length === 1 ? 'home' : 'homes'}`;

    document.dispatchEvent(new CustomEvent('vesper:saved-changed'));
    document.getElementById('empty-reset')?.addEventListener('click', reset);
  }

  function reset() {
    if (q) q.value = '';
    if (fStatus) fStatus.value = 'all';
    if (fType) fType.value = 'all';
    if (fSort) fSort.value = 'status';
    if (fSavedOnly) fSavedOnly.checked = false;
    apply();
  }

  [q, fStatus, fType, fSort, fSavedOnly].forEach((el) => {
    el?.addEventListener('input', apply);
    el?.addEventListener('change', apply);
  });
  resetBtn?.addEventListener('click', reset);
  document.addEventListener('vesper:saved-changed', () => {
    if (fSavedOnly?.checked) apply();
  });

  apply();
}
