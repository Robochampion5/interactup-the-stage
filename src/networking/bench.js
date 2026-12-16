// Tab-and-preview benches (the networking table, the campus requests): one panel visible per tablist.
import { scrollToTarget } from '../scroll.js';
import { isStill } from '../state.js';

const shows = [];
const show = (id) => shows.forEach((f) => f(id));

/** Opens a tool and brings its bench into view. */
export function openTool(id) {
  show(id);
  const bar = document.querySelector('.bar');
  const under = bar && bar.offsetWidth > innerWidth / 2;
  const bench = document.getElementById(id).closest('.bench');
  scrollToTarget(under ? bench : bench.closest('.workbench') || bench, under ? -bar.offsetHeight - 8 : 0);
}

export function initBench() {
  document.querySelectorAll('.bench').forEach(wire);
}

function wire(bench) {
  const tabs = [...bench.querySelectorAll('[role=tab]')];
  const ids = tabs.map((t) => t.getAttribute('aria-controls')), strip = tabs[0].parentElement;
  // the example profiles drift unless motion is off; CSS also stops them for reduced motion
  bench.parentElement.querySelector('.peers')?.classList.toggle('float', !isStill());
  const narrow = matchMedia('(max-width: 1023px)');
  const orient = () => strip.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
  narrow.addEventListener('change', orient);
  orient();
  // on a phone the card and intro previews sit right under the tabs; swap and roulette keep their controls first.
  // Moved in the DOM so tab order matches
  if (bench.closest('#meet')) {
    const phone = matchMedia('(max-width: 760px)');
    const place = () => ids.forEach((id) => {
      const panel = document.getElementById(id), out = panel.querySelector('.bench__out');
      if (phone.matches && id !== 'swap' && id !== 'roulette') panel.prepend(out); else panel.append(out);
    });
    phone.addEventListener('change', place);
    place();
  }

  const open = (id) => {
    if (!ids.includes(id)) return;
    tabs.forEach((t, i) => {
      const on = ids[i] === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(ids[i]).hidden = !on;
      // the segmented control scrolls sideways on a phone: keep the chosen tool in view
      if (on && narrow.matches) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2 });
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => open(ids[i]));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = (to + tabs.length) % tabs.length;
      open(ids[next]);
      tabs[next].focus();
    });
  });
  shows.push(open);
  // a link to #intro and friends has to open the tab before anything scrolls to it
  document.addEventListener('click', (e) => show(e.target.closest('a[href^="#"]')?.getAttribute('href').slice(1)));
  const fromHash = () => { if (ids.includes(location.hash.slice(1))) openTool(location.hash.slice(1)); };
  addEventListener('hashchange', fromHash);
  open(ids[0]);
  if (ids.includes(location.hash.slice(1))) addEventListener('load', fromHash, { once: true });
}
