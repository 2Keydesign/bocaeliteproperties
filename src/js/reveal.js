import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initReveals() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.reveal-line').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: reduced ? 0.3 : 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });

  const imgs = gsap.utils.toArray('.property-card__media img');
  if (imgs.length) {
    gsap.set(imgs, { clipPath: 'inset(0% 0 100% 0)' });
    ScrollTrigger.batch(imgs, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          clipPath: 'inset(0% 0 0% 0)',
          duration: reduced ? 0.3 : 1.1,
          ease: 'power4.out',
          stagger: 0.08,
        }),
    });
  }
}
