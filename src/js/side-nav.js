export function initSideNav(lenis) {
  const nav = document.getElementById('side-nav');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll('[data-side-link]'));
  let sections = [];

  function measure() {
    sections = links
      .map((link) => {
        const el = document.querySelector(link.getAttribute('href'));
        return el ? { link, top: el.getBoundingClientRect().top + window.scrollY } : null;
      })
      .filter(Boolean);
  }

  function setActive() {
    const y = window.scrollY + window.innerHeight * 0.4;
    let current = sections[0];
    for (const s of sections) {
      if (s.top <= y) current = s;
    }
    links.forEach((l) => l.classList.toggle('is-active', !!current && l === current.link));
  }

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.2 });
    });
  });

  measure();
  setActive();
  window.addEventListener('scroll', setActive, { passive: true });
  window.addEventListener('resize', () => { measure(); setActive(); });
  window.addEventListener('load', () => { measure(); setActive(); });
}
