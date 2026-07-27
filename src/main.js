import { initLenis } from './js/lenis-setup.js';
import { initMagnetic } from './js/cursor.js';
import { initReveals } from './js/reveal.js';
import { initNav } from './js/nav.js';
import { initSideNav } from './js/side-nav.js';
import { initFeatured } from './js/featured.js';
import { initFullGallery } from './js/gallery-full.js';
import { initLocation } from './js/location.js';
import { initProcess } from './js/process.js';
import { initGeography } from './js/geography.js';
import { initContact } from './js/contact.js';
import { initChrome } from './js/chrome.js';
import { getProperty } from './data/properties.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const lenis = initLenis();

initChrome();
initMagnetic();
initNav(lenis);
initSideNav(lenis);
initReveals();
initFeatured();
initFullGallery(getProperty('meridian-house')?.photos ?? []);
initLocation();
initProcess();
initGeography();
initContact();

window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
