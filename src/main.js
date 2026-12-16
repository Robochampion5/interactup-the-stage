import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/limelight';
import '@fontsource-variable/fraunces/wght-italic.css';
import './styles.css';
import './cards.css';
import './theme.css';
import './networking.css';
import './bench.css';
import './header.css';
import './sec-doors.css';
import './sec-map.css';
import './sec-initiatives.css';
import './sec-colleges.css';
import './sec-close.css';
import './motion.css';
import './booth.css';
import './loader.css';
import './ui/side-scroller.css';
import './pages-1.css';
import './pages-2.css';
import './pages-3.css';
import './pages-4.css';
import './pages-5.css';
import './states.css';
import './mobile-390.css';
import './mobile-360.css';
import './desktop-fixes/nav.css';
import './desktop-fixes/sections-desktop.css';
import './mobile/index.css';
import site from '../data/site.json';
import { initBooth } from './booth.js';
import { initMotion } from './motion.js';
import { initCard } from './networking/card.js';
import { initIntro } from './networking/intro.js';
import { initBuilders } from './networking/builder.js';
import { initGraph } from './networking/graph.js';
import { initJoin } from './networking/join.js';
import { initPeople } from './networking/people.js';
import { initPitch } from './networking/pitch.js';
import { initTicker } from './networking/ticker.js';
import { initRoulette } from './networking/roulette.js';
import { initSwap } from './networking/swap.js';
import { initFx } from './fx.js';
import { initBench } from './networking/bench.js';
import { initSideScroller } from './ui/side-scroller.js';
import { initHeader } from './ui/header.js';
import { startScroll, wireAnchors } from './scroll.js';
import { isStill, note, state } from './state.js';
import { initAudience, initChrome, initCities, initFilters, initImmersion, initLadder, initExpand, initPosts, initQuiz } from './ui.js';

const root = document.documentElement;
const stops = [...document.querySelectorAll('[data-cam]')];

initChrome();
initHeader();
initExpand();
initPeople(site);
initCard(site);
initIntro(site);
initSwap(site);
initRoulette(site);
initBench(); // after the tools, so their first paint happens while every panel is laid out
initGraph(site);
initBuilders(site);
initPitch(site);
initJoin(site);
initTicker(site);
initAudience(site);
initBooth(site);
initLadder(site);
initPosts(site);
initQuiz(site);
initFilters();
initCities(site);
initImmersion(site);
initFx();
wireAnchors();
initSideScroller();
initMotion();
const scroll = startScroll(stops, document.body.dataset.scene && +document.body.dataset.scene);

// A browser that cannot draw 3D gets the still version: say so beside the motion switch.
const no3d = Object.assign(document.createElement('p'), { className: 'fine', role: 'status' });
document.querySelector('.footer__base')?.append(no3d);
const sayNo3d = () => note(no3d, '3D is not available in this browser, so you are seeing the still version. Everything else works.', 'error');

// The 3D stage loads after first paint, so every module above works before (and without) it.
function fallback(err) {
  if (err) console.warn('3D stage unavailable, showing the still version.', err);
  root.classList.replace('has-3d', 'no-3d');
  document.getElementById('stage')?.remove();
  sayNo3d();
}
if (!root.classList.contains('has-3d')) {
  if (!isStill()) requestAnimationFrame(sayNo3d); // still by choice needs no notice
} else {
  const load = () => import('./scene/index.js').then((m) => m.startScene({ site, scroll, state, onLost: fallback })).catch(fallback);
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 300));
  // phones see the still first; building the scene waits for the first touch, scroll or key press
  if (matchMedia('(max-width: 768px)').matches && !scrollY) {
    const wake = new AbortController();
    for (const type of ['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel']) {
      addEventListener(type, () => { wake.abort(); idle(); }, { passive: true, signal: wake.signal });
    }
  } else idle();
}
