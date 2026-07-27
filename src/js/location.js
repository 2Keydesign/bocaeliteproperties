import { gsap } from 'gsap';

export function initLocation() {
  const section = document.getElementById('location-anim');
  const globeStage = document.getElementById('stage-globe');
  const mapStage = document.getElementById('stage-map');
  if (!section || !globeStage || !mapStage) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const earthImg = globeStage.querySelector('img');
  const pin = mapStage.querySelector('.location__pin');

  gsap.set(globeStage, { opacity: 1 });
  gsap.set(mapStage, { opacity: 0 });
  gsap.set(earthImg, { scale: 1, transformOrigin: '46% 66%' });
  if (pin) gsap.set(pin, { opacity: 0, scale: 0.4 });

  if (reduced) {
    gsap.set(globeStage, { opacity: 0 });
    gsap.set(mapStage, { opacity: 1 });
    if (pin) gsap.set(pin, { opacity: 1, scale: 1 });
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top 70%', once: true },
  });

  tl.to(earthImg, { scale: 4.2, duration: 1.6, ease: 'power2.in' })
    .to(globeStage, { opacity: 0, duration: 0.5 }, '-=0.5')
    .fromTo(mapStage, { opacity: 0 }, { opacity: 1, duration: 0.6 }, '-=0.35')
    .fromTo(mapStage.querySelector('img'), { scale: 1.15 }, { scale: 1, duration: 1, ease: 'power3.out' }, '-=0.6');

  if (pin) {
    tl.to(pin, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.3');
  }
}
