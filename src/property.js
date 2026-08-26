import { initLenis } from './js/lenis-setup.js';
import { initMagnetic } from './js/cursor.js';
import { initNav } from './js/nav.js';
import { initReveals } from './js/reveal.js';
import { initFullGallery } from './js/gallery-full.js';
import { initCalculator } from './js/calculator.js';
import { initContact } from './js/contact.js';
import { initSaveButtons } from './js/favorites.js';
import { initChrome } from './js/chrome.js';
import { getProperty } from './data/properties.js';
import { getPropertyExperience } from './data/property-experiences.js';
import { initPropertyExperience } from './js/property-experience.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const lenis = initLenis();
const property = getProperty(document.body.dataset.propertyId);
const experience = property ? getPropertyExperience(property.id) : null;

initChrome();
initMagnetic();
initNav(lenis);
initReveals();
initSaveButtons();
if (property) initFullGallery(property.photos);
if (property && experience) initPropertyExperience(property, experience);
initCalculator();
initContact();

window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
