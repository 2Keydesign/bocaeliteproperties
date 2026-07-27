import { gsap } from 'gsap';

const CAPTIONS = [
  'Arrival, dusk',
  'Living Room, open to the pool',
  'Kitchen',
  'Primary Suite',
  'Pool & Backyard',
];

export function initFeatured() {
  const scrub = document.getElementById('featured-scrub');
  if (!scrub) return;
  const layers = gsap.utils.toArray('.featured__layer', scrub);
  const numEl = document.getElementById('featured-num');
  const textEl = document.getElementById('featured-text');
  const introOverlay = document.getElementById('featured-intro-overlay');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (introOverlay && reduced) gsap.set(introOverlay, { opacity: 1 });

  if (reduced) {
    layers.forEach((layer, i) => gsap.set(layer, { opacity: i === 0 ? 1 : 0 }));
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
}
