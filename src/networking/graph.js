import { bus, state } from '../state.js';
import { introGraph, introPath } from './match.js';

const a = (label) => `${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label.toLowerCase()}`;

/** The "Connections" view: swaps the city view for the role network; a role lights its shortest intro chain from you. */
export function initGraph(site) {
  const toggle = document.getElementById('graph-toggle');
  if (!toggle) return;
  const n = site.network, g = n.graph, edges = introGraph(n);
  const box = document.getElementById('rolegraph'), say = document.getElementById('rolegraph-say'), detail = document.getElementById('city-detail');
  const label = (id) => n.backgrounds.find((b) => b.id === id).label;
  const me = () => state.people?.bg || n.audienceBackground[state.audience] || 'student';

  const cities = document.getElementById('graph-cities');
  const view = (on) => {
    toggle.setAttribute('aria-pressed', String(on));
    cities.setAttribute('aria-pressed', String(!on));
    box.hidden = !on; detail.hidden = on;
    document.documentElement.classList.toggle('graph-on', on);
    mark();
  };
  toggle.addEventListener('click', () => view(true));
  cities.addEventListener('click', () => view(false));

  const mark = (to) => {
    const you = me();
    box.querySelectorAll('[data-role]').forEach((b) => {
      b.classList.toggle('is-you', b.dataset.role === you);
      b.classList.toggle('is-match', !!state.people?.people.some((m) => m.profile.bg === b.dataset.role));
    });
    const path = to ? introPath(edges, you, to) : null;
    const on = new Set(path ? path.slice(1).map((x, i) => [path[i], x].sort().join('|')) : []);
    box.querySelectorAll('line').forEach((l) => l.classList.toggle('is-on', on.has([l.dataset.a, l.dataset.b].sort().join('|'))));
    box.querySelectorAll('[data-role]').forEach((b) => b.classList.toggle('is-on', !!path?.includes(b.dataset.role)));
    if (!to) { say.textContent = g.hint; return; }
    if (to === you) { say.textContent = g.self; return; }
    const steps = path.length - 1, edge = edges.find((e) => [e.a, e.b].sort().join('|') === [path[0], path[1]].sort().join('|'));
    say.textContent = steps === 1
      ? g.one.replace('{who}', a(label(to))).replace('{offer}', n.goals.find((x) => x.id === edge.goals[0]).offer)
      : g.many.replace('{n}', steps).replace('{who}', a(label(to))).replace('{via}', path.slice(1, -1).map((x) => a(label(x))).join(', then '));
  };
  box.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-role]'); if (b) mark(b.dataset.role); });
  box.addEventListener('focusin', (e) => { const b = e.target.closest('[data-role]'); if (b) mark(b.dataset.role); });
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-role]'); if (b) mark(b.dataset.role); });
  bus.addEventListener('audience', () => mark());

  // Find your people: light the matched people's cities and roles
  bus.addEventListener('people', () => {
    const cities = new Set(state.people.people.map((m) => m.profile.city));
    document.querySelectorAll('.city[data-city], .city-chip[data-city]').forEach((c) => c.classList.toggle('is-match', cities.has(c.dataset.city)));
    mark();
  });
}
