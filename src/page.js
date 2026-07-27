/** Entry for the simple content pages (about, areas, contact, legal, 404). */
import { initLenis } from './js/lenis-setup.js';
import { initMagnetic } from './js/cursor.js';
import { initNav } from './js/nav.js';
import { initReveals } from './js/reveal.js';
import { initContact } from './js/contact.js';
import { initChrome } from './js/chrome.js';

const lenis = initLenis();

initChrome();
initMagnetic();
initNav(lenis);
initReveals();
initContact();
