import { gsap } from 'gsap';

export function initNav(lenis) {
  const menuBtn = document.getElementById('menu-toggle');
  const overlay = document.getElementById('menu-overlay');
  const overlayLinks = overlay.querySelectorAll('[data-menu-link]');
  const navLinks = document.querySelectorAll('.topnav__links a, .topnav__right a[href^="#"]');
  let open = false;

  function closeMenu() {
    open = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    overlay.classList.remove('is-open');
    gsap.to(overlay, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'power3.inOut' });
  }

  function smoothJump(e) {
    const href = e.currentTarget.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.2 });
  }

  navLinks.forEach((link) => link.addEventListener('click', smoothJump));

  menuBtn.addEventListener('click', () => {
    open = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    overlay.classList.toggle('is-open', open);
    if (open) {
      gsap.fromTo(
        overlay,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power4.inOut' }
      );
    } else {
      gsap.to(overlay, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'power3.inOut' });
    }
  });

  overlayLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const target = href && href.startsWith('#') ? document.querySelector(href) : null;
      closeMenu();
      if (target) {
        e.preventDefault();
        gsap.delayedCall(0.3, () => lenis.scrollTo(target, { duration: 1.2 }));
      }
    });
  });
}
