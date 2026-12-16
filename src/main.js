import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/hanken-grotesk';
import './styles.css';
import './cards.css';
import site from '../data/site.json';
import { initBooth } from './booth.js';
import { startScroll, wireAnchors } from './scroll.js';
import { state } from './state.js';
import { actIndicator, initAudience, initChrome, initCities, initFilters, initImmersion, initLadder, initPosts, initQuiz } from './ui.js';

const root = document.documentElement;
const acts = [...document.querySelectorAll('[data-act]')];

initChrome();
initAudience(site);
initBooth(site);
initLadder(site);
initPosts(site);
initQuiz(site);
initFilters();
initCities(site);
initImmersion(site);
wireAnchors();
const scroll = startScroll(acts, actIndicator(site), document.body.dataset.scene && +document.body.dataset.scene);

// The 3D stage loads after first paint, so every module above works before (and without) it.
function fallback(err) {
  if (err) console.warn('3D stage unavailable, showing the still version.', err);
  root.classList.replace('has-3d', 'no-3d');
  document.getElementById('stage')?.remove();
}
if (root.classList.contains('has-3d')) {
  const load = () => import('./scene/index.js').then((m) => m.startScene({ site, scroll, state, onLost: fallback })).catch(fallback);
  'requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 300);
}
