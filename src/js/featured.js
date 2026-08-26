import { gsap } from 'gsap';
import { trackEvent } from './analytics.js';

const CAPTIONS = [
  'Arrival, dusk',
  'Living Room, open to the pool',
  'Kitchen',
  'Primary Suite',
  'Pool & Backyard',
  'Meridian House, blue hour',
];

function initMeridianNavigation(scrub, enter, reduced) {
  const link = enter?.querySelector('a');
  const finalImage = scrub.querySelector('.featured__layer--transition img');
  if (!link || !finalImage) return;

  link.addEventListener('click', (event) => {
    trackEvent('meridian_enter', { property_id: 'meridian-house', mode: 'featured_story' });
    const nativeTransition = 'onpageswap' in window && 'onpagereveal' in window;
    if (reduced || nativeTransition || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const rect = finalImage.getBoundingClientRect();
    const overlay = document.createElement('div');
    const clone = finalImage.cloneNode();
    overlay.className = 'featured-transition-overlay';
    Object.assign(overlay.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
    clone.removeAttribute('view-transition-name');
    overlay.append(clone);
    document.body.append(overlay);

    gsap.to(overlay, {
      left: 0,
      top: 0,
      width: '100vw',
      height: '100vh',
      duration: 0.9,
      ease: 'power3.inOut',
      onComplete: () => window.location.assign(link.href),
    });
  });
}

export function initFeatured() {
  const scrub = document.getElementById('featured-scrub');
  if (!scrub) return;
  const layers = gsap.utils.toArray('.featured__layer', scrub);
  const numEl = document.getElementById('featured-num');
  const textEl = document.getElementById('featured-text');
  const introOverlay = document.getElementById('featured-intro-overlay');
  const enter = document.getElementById('featured-enter');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initMeridianNavigation(scrub, enter, reduced);

  if (introOverlay && reduced) gsap.set(introOverlay, { opacity: 1 });

  if (reduced) {
    scrub.classList.add('is-reduced');
    layers.forEach((layer, i) => gsap.set(layer, { opacity: i === layers.length - 1 ? 1 : 0 }));
    if (enter) gsap.set(enter, { autoAlpha: 1 });
    return;
  }

  const n = layers.length;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: scrub,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
      onUpdate: (self) => {
        const idx = Math.min(n - 1, Math.floor(self.progress * n));
        numEl.textContent = String(idx + 1).padStart(2, '0');
        textEl.textContent = CAPTIONS[idx] || '';
      },
    },
  });

  layers.forEach((layer, i) => {
    const media = layer.querySelector('img, video');
    const seg = 1 / n;
    const start = i * seg;

    gsap.set(layer, { opacity: i === 0 ? 1 : 0 });
    gsap.set(media, { scale: 1.12 });

    if (i > 0) tl.to(layer, { opacity: 1, duration: seg * 0.16, ease: 'none' }, start - seg * 0.08);
    tl.to(media, { scale: 1.0, duration: seg, ease: 'none' }, start);
    if (i < n - 1) tl.to(layer, { opacity: 0, duration: seg * 0.16, ease: 'none' }, start + seg - seg * 0.08);
  });

  if (introOverlay) {
    tl.to(introOverlay, { opacity: 0, duration: 0.12, ease: 'none' }, 0.05);
  }

  if (enter) {
    gsap.set(enter, { autoAlpha: 0 });
    tl.to(enter, { autoAlpha: 1, duration: 0.09, ease: 'none' }, 0.89);
  }
}
