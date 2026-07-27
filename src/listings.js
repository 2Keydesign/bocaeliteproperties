import { initLenis } from './js/lenis-setup.js';
import { initMagnetic } from './js/cursor.js';
import { initNav } from './js/nav.js';
import { initReveals } from './js/reveal.js';
import { initListings } from './js/listings.js';
import { initSaveButtons } from './js/favorites.js';
import { initChrome } from './js/chrome.js';

const lenis = initLenis();

initChrome();
initMagnetic();
initNav(lenis);
initListings();
initSaveButtons();
initReveals();
