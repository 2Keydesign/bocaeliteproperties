import { GALLERY_FILTERS } from './gallery-data.js';

/**
 * Filterable photo grid + lightbox.
 * @param {Array<{src:string,label:string,cat:string}>} photos
 */
export function initFullGallery(photos) {
  const grid = document.getElementById('gallery-grid');
  const filtersEl = document.getElementById('gallery-filters');
  const lightbox = document.getElementById('lightbox');
  if (!grid || !filtersEl || !lightbox || !photos || !photos.length) return;

  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let currentIndex = 0;
  let lastFocused = null;

  // Only show filters that actually have photos behind them.
  const present = new Set(photos.map((p) => p.cat));
  const filters = GALLERY_FILTERS.filter((f) => f.key === 'all' || present.has(f.key));

  filtersEl.innerHTML = filters
    .map(
      (f, i) =>
        `<button type="button" class="filter-chip${i === 0 ? ' is-active' : ''}" data-filter="${f.key}">${f.label}<span class="filter-chip__n">${
          f.key === 'all' ? photos.length : photos.filter((p) => p.cat === f.key).length
        }</span></button>`
    )
    .join('');

  grid.innerHTML = photos
    .map(
      (p, i) => `<button type="button" class="gallery-item" data-cat="${p.cat}" data-index="${i}" aria-label="Open photo: ${p.label}">
      <img src="${p.src}" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <span class="gallery-item__label">${p.label}</span>
    </button>`
    )
    .join('');

  const items = Array.from(grid.querySelectorAll('.gallery-item'));
  let visible = items.slice();

  filtersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-chip');
    if (!btn) return;
    const activeFilter = btn.dataset.filter;
    filtersEl.querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('is-active', c === btn));
    items.forEach((item) => {
      const show = activeFilter === 'all' || item.dataset.cat === activeFilter;
      item.classList.toggle('is-hidden', !show);
    });
    visible = items.filter((i) => !i.classList.contains('is-hidden'));
  });

  function render() {
    const photo = photos[currentIndex];
    img.src = photo.src;
    img.alt = photo.label;
    // Position within the *filtered* set, no raw "5 of 81" source badge.
    caption.textContent = photo.label;
  }
  function open(index) {
    lastFocused = document.activeElement;
    currentIndex = index;
    render();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }
  /** Step through only what's currently filtered in. */
  function step(delta) {
    const order = visible.map((i) => Number(i.dataset.index));
    if (!order.length) return;
    const at = order.indexOf(currentIndex);
    const next = at === -1 ? 0 : (at + delta + order.length) % order.length;
    currentIndex = order[next];
    render();
  }

  items.forEach((item) => item.addEventListener('click', () => open(Number(item.dataset.index))));
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
    // keep focus inside the dialog
    if (e.key === 'Tab') {
      const f = [closeBtn, prevBtn, nextBtn];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
}
