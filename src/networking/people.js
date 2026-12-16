import { esc, peerShape } from '../render.js';
import { bus, set, state } from '../state.js';
import { findPeople, rankInitiatives } from './match.js';

/** Find your people: background + goal + city → initiatives, three example profiles, the city lit on the map. */
export function initPeople(site) {
  const form = document.getElementById('people-form');
  if (!form) return;
  const net = site.network, t = net.people, out = document.getElementById('people-out');
  const prefill = () => { form.bg.value = net.audienceBackground[state.audience] || form.bg.value; };
  prefill();
  bus.addEventListener('audience', prefill);

  const phone = matchMedia('(max-width: 760px)'); // phones get an avatar, so each profile reads as a compact row
  const refresh = () => out.children.length && form.requestSubmit();
  phone.addEventListener('change', refresh);
  form.addEventListener('change', refresh);
  bus.addEventListener('audience', () => queueMicrotask(refresh)); // after the form is prefilled
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pick = { bg: form.bg.value, goal: form.goal.value, city: form.city.value };
    const people = findPeople(net, site.cities, pick);
    const inits = rankInitiatives(net, site.programme.items, pick);
    set('city', pick.city === net.online.id ? null : pick.city); // the 3D map lights it
    set('people', { ...pick, people });
    out.innerHTML = `
      <h3 class="label">${esc(t.inits)}</h3>
      <ol class="people__inits">${inits.map((i) => `<li><a class="textlink" href="#init-${i.id}">${esc(i.name)}</a><span>${esc(i.short)}</span></li>`).join('')}</ol>
      <h3 class="label">${esc(t.profiles)}</h3>
      <ul class="people__list">${people.map(({ profile: p, reason, city }) => `
        <li class="person">${phone.matches ? peerShape(p.id) : ''}<p class="tag">${esc(net.exampleLabel)}</p><h4>${esc(p.role)}</h4><p class="fine">${esc(city)}</p>
        <p class="person__why">${esc(reason)}</p><button type="button" class="textlink" data-intro="${p.id}">${esc(t.intro)}</button></li>`).join('')}</ul>
      <h3 class="label">${esc(t.cities)}</h3>
      <ul class="people__cities">${site.cities.map((c) => `<li${c.id === pick.city ? ' class="is-lit" aria-current="true"' : ''}>${esc(c.name)}</li>`).join('')}<li${pick.city === net.online.id ? ' class="is-lit" aria-current="true"' : ''}>${esc(net.online.name)}</li></ul>
      ${pick.city !== net.online.id ? `<p><a class="textlink" href="#map">${esc(t.map)}</a></p>` : ''}`;
  });
}
