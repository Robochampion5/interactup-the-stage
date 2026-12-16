import { buildPost, estimate, inr, LADDER_START, ladderStep, proposalMessage, recommend, waLink } from './logic.js';
import { circleCard, dayPanel, esc, gameDetail, headline, link, paths, trackDetail } from './render.js';
import { set, store } from './state.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/** Pressed-state group: one button on, the rest off. */
function pressGroup(btns, onPick, attr = 'aria-pressed') {
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute(attr, String(x === b)));
    onPick(b);
  }));
}
/** Chip filter: show list items whose data attribute matches, or all. */
function filter(chips, items, key) {
  pressGroup(chips, (c) => items.forEach((li) => { li.hidden = c.dataset[key] !== 'all' && li.dataset[key] !== c.dataset[key]; }));
}

/** Audience doors: one choice rewires the pathway panel and the CTAs; persisted. */
export function initAudience(site) {
  const select = $('#audience');
  const apply = (key, save = true) => {
    const a = site.audiences[key];
    if (!a || key[0] === '_') return;
    set('audience', key);
    if (save) store.set('iu-audience', key);
    select.value = key;
    $$('[data-door]').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.door === key)));
    $('[data-aud-cta]').innerHTML = link(a.navCta, 'btn btn--small');
    if ($('#paths')) $('#paths').innerHTML = paths(a);
    if ($('#h-hero')) {
      $('#h-hero').innerHTML = headline(a.headline);
      $('#hero-lead').textContent = a.lead;
      $('#hero-ctas').innerHTML = a.ctas.map((c) => link(c)).join('');
    }
    // forms: hints follow the audience, typed values are never touched
    $$('[data-builder] [name=contact]').forEach((i) => { i.placeholder = a.contact; });
    $$('.join [name=why]').forEach((i) => { i.placeholder = a.why; });
    const goal = $('#people-form [name=goal]');
    if (goal) goal.value = a.goal;
  };
  select.addEventListener('change', () => apply(select.value));
  $$('[data-door]').forEach((d) => d.addEventListener('click', () => apply(d.dataset.door)));
  const saved = store.get('iu-audience');
  if (saved && site.audiences[saved]) apply(saved, false);
}

/** Streak simulator with the live site's rules and feed lines. */
export function initLadder(site) {
  const { levels, start } = site.ladder;
  const steps = $$('.arena__tiers li');
  const feed = $('#st-feed');
  const lines = {
    promoted: (s) => `Win streak continues! Promoted to ${levels[s.level].name}. Streak: ${s.streak}`,
    'held-max': (s) => `Excellent! Win streak continues at maximum level: ${levels[s.level].name}. Streak: ${s.streak}`,
    reclaimed: (s) => `Rank reclaimed! You have defended your level: ${levels[s.level].name}. Streak: ${s.streak}`,
    defended: (s) => `Defeat! Streak count reset. Win your next match to defend and reclaim your rank of ${levels[s.level].name}!`,
    'lost-newcomer': () => `Challenge lost! Consistent preparation is key. Level remains at ${start}.`,
  };
  let s = LADDER_START;
  $$('[data-sim]').forEach((b) => b.addEventListener('click', () => {
    s = ladderStep(s, b.dataset.sim, levels.length);
    steps.forEach((li, i) => {
      li.classList.toggle('is-lit', i <= s.level && !(s.reclaim && i === s.level));
      li.classList.toggle('is-paused', s.reclaim && i === s.level);
    });
    $('#st-level').textContent = s.level < 0 ? start : levels[s.level].name;
    $('#st-streak').textContent = s.streak;
    if (s.event === 'reset') feed.innerHTML = `<li>${esc(site.ladder.welcome)}</li>`;
    else {
      feed.insertAdjacentHTML('beforeend', `<li class="feed--${b.dataset.sim}"><strong>${b.dataset.sim === 'win' ? 'Win' : 'Loss'}:</strong> ${esc(lines[s.event](s))}</li>`);
      feed.scrollTop = feed.scrollHeight;
    }
    // The 3D staircase lights one step per level reached; a pending reclaim dims the top step.
    set('paused', s.reclaim);
    set('streak', s.level + 1);
  }));
}

/** LinkedIn post builder: the live templates, copied to the clipboard on request. */
export function initPosts(site) {
  const form = $('#posts'), out = $('#post-out'), text = $('#post-text'), note = $('#post-copied');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = site.posts.milestones.find((x) => x.id === $('#post-milestone').value);
    text.textContent = buildPost(m.template, $('#post-win').value, site.posts.fallbackWin);
    note.textContent = '';
    out.hidden = false;
  });
  $('#post-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text.textContent); note.textContent = 'Copied.'; } catch { note.textContent = 'Copy blocked. Select the text above instead.'; }
  });
}

/** Find your circle: three questions, the live matching rule, live apply links. */
export function initQuiz(site) {
  const form = $('#quiz');
  if (!form) return;
  const qs = $$('.quiz__q', form);
  const out = $('#quiz-result');
  form.addEventListener('submit', (e) => e.preventDefault());
  const next = $('#quiz-next'), back = $('#quiz-back');
  const dots = $$('.steps li', form), nodes = $$('[data-orbit]');
  let at = 0;
  const answer = (id) => $(`input[name="q-${id}"]:checked`, form)?.value;
  const show = (i) => {
    at = i;
    qs.forEach((q, j) => { q.hidden = j !== i; });
    dots.forEach((d, j) => d.classList.toggle('on', j <= i));
    back.hidden = i <= 0;
    next.hidden = i < 0 || !$('input:checked', qs[i]);
    next.textContent = i === qs.length - 1 ? 'Show my circles' : 'Next';
  };
  const finish = () => {
    const picks = recommend(site.quiz, site.circles, { profile: answer('profile'), priority: answer('priority') });
    qs.forEach((q) => { q.hidden = true; });
    next.hidden = back.hidden = true;
    out.hidden = false;
    out.innerHTML = `<h2 class="label">Your curated initiatives match</h2><ol>${picks.map((p) => `<li>${circleCard(p)}</li>`).join('')}</ol>
      <p class="panel__actions">${link({ label: 'Join the WhatsApp community', href: site.links.whatsappCommunity })}<button type="button" class="textlink" id="quiz-restart">Restart quiz</button></p>`;
    nodes.forEach((n) => n.classList.toggle('hit', picks.some((p) => p.id === n.dataset.orbit)));
    nodes[0]?.closest('.orbit').classList.add('is-matched');
    $('#quiz-restart').addEventListener('click', () => {
      form.reset();
      out.hidden = true;
      nodes.forEach((n) => n.classList.remove('hit'));
      nodes[0]?.closest('.orbit').classList.remove('is-matched');
      show(0);
      $('input', qs[0]).focus();
    });
  };
  const forward = () => (at < qs.length - 1 ? show(at + 1) : finish());
  form.addEventListener('change', () => { next.hidden = false; });
  // a tap moves straight on; keyboard users (click.detail 0) choose with arrows, then press Next
  form.addEventListener('click', (e) => { if (e.detail && e.target.matches('input[type="radio"]')) setTimeout(forward, 180); });
  next.addEventListener('click', forward);
  back.addEventListener('click', () => show(at - 1));
}

export function initFilters() {
  // committee tenure tabs: only the current roster is published
  pressGroup($$('[data-tenure]'), (b) => {
    const now = b.dataset.tenure === '0';
    $('.members').hidden = !now;
    $('#tenure-empty').hidden = now;
  });
  // gallery lightbox
  const box = $('#lightbox');
  $$('.gallery__open').forEach((o) => o.addEventListener('click', () => {
    const img = $('img', o), big = $('img', box);
    big.src = img.src; big.alt = img.alt;
    box.showModal();
  }));
  box?.addEventListener('click', (e) => e.target === box && box.close());
  filter($$('#programme .chip'), $$('.programme__list li'), 'cat');
  filter($$('#gallery .chip'), $$('.gallery li'), 'gal');
  $('#gallery .chips')?.addEventListener('click', () => { $('#gallery-empty').hidden = $$('.gallery li:not([hidden])').length > 0; });
  // Mind games: filter the list, keep a visible game selected.
  const games = $$('#games .tracks li');
  pressGroup($$('#games .chip'), (c) => {
    games.forEach((li) => { li.hidden = c.dataset.gcat !== 'all' && li.dataset.gcat !== c.dataset.gcat; });
    const on = games.find((li) => !li.hidden && $('[aria-pressed="true"]', li)) || games.find((li) => !li.hidden);
    $('button', on).click();
  });
  const linked = location.hash && document.getElementById(location.hash.slice(1));
  if (linked?.tagName === 'DETAILS') linked.open = true;
  // Opening a circle from a hero question link should show it expanded.
  addEventListener('hashchange', () => { const d = document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') d.open = true; });
  $$('a[href^="#circle-"]').forEach((a) => a.addEventListener('click', () => { document.getElementById(a.hash.slice(1)).open = true; }));
}

/** Live projects: city pick + track spotlight. */
export function initCities(site) {
  const detail = $('#city-detail');
  const lp = site.liveProjects;
  // map labels and the city buttons are one choice: press either, both show it
  const all = $$('.city, .city-chip');
  pressGroup(all, (b) => {
    const n = site.network, t = n.cityDetail;
    const c = site.cities.find((x) => x.id === b.dataset.city) || n.hubs;
    if (c !== n.hubs) set('city', c.id);
    const ask = waLink(site.links.teamNumber, `${lp.waMessage} (City: ${c.name})`);
    const people = n.profiles.filter((p) => p.city === c.id);
    // what runs there: the pan-India tracks, and the example profiles based in this city
    detail.innerHTML = `<h3>${esc(c.name)}</h3><p>${esc(lp.cityNote)}</p>
      <p class="label">${esc(t.tracks)}</p><p>${esc(lp.tracks.map((x) => x.name).join(' · '))}</p>
      <p class="label">${esc(t.people)}</p>${people.length ? `<ul class="city-detail__people">${people.map((p) => `<li><span class="tag">${esc(n.exampleLabel)}</span> ${esc(p.role)}</li>`).join('')}</ul>` : `<p class="fine">${esc(t.none)}</p>`}
      <a class="textlink" href="${esc(ask)}" target="_blank" rel="noopener">${esc(t.ask.replace('{city}', c.name))}</a>`;
  });
  // registered after pressGroup so it has the last word: every button for the picked city reads pressed
  all.forEach((x) => x.addEventListener('click', () => all.forEach((y) => y.setAttribute('aria-pressed', String(y.dataset.city === x.dataset.city)))));
  pressGroup($$('[data-track]'), (b) => { $('#track-detail').innerHTML = trackDetail(lp.tracks.find((t) => t.id === b.dataset.track)); });
  pressGroup($$('[data-game]'), (b) => { $('#game-detail').innerHTML = gameDetail(site.immersion.games.items[+b.dataset.game]); });
}

/** Immersion: itinerary tabs, cohort estimator, proposal to WhatsApp. */
export function initImmersion(site) {
  if (!$('#estimator')) return;
  const im = site.immersion;
  const tabs = $$('#itinerary [role="tab"]');
  const show = (t) => {
    tabs.forEach((x) => { x.setAttribute('aria-selected', String(x === t)); x.tabIndex = x === t ? 0 : -1; });
    const p = $('#day-panel');
    p.innerHTML = dayPanel(im.itinerary.days.find((d) => d.id === t.dataset.day));
    p.setAttribute('aria-labelledby', t.id);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length];
      n.focus(); show(n);
    });
  });

  const students = $('#est-students'), days = $('#est-days');
  const update = () => {
    const { perStudent, total } = estimate(im.estimator.rate, +students.value, +days.value);
    $('#est-students-val').textContent = `${students.value} students`;
    $('#est-days-val').textContent = `${days.value} days`;
    $('#est-per').textContent = inr(perStudent);
    $('#est-total').textContent = inr(total);
    $('#p-cohort').value = students.value;
  };
  students.addEventListener('input', update);
  days.addEventListener('input', update);

  const form = $('#proposal');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const text = proposalMessage({ ...f, cohort: +f.cohort || 20, days: +days.value }, im.estimator.rate);
    const url = waLink(site.links.teamNumber, text);
    const opened = window.open(url, '_blank', 'noopener');
    $('#proposal-note').innerHTML = opened ? 'Opening WhatsApp with your details.' : `If WhatsApp did not open, <a class="textlink" href="${esc(url)}" target="_blank" rel="noopener">send your details here</a>.`;
  });
}

export function initChrome() {
  const setSide = (off) => {
    document.documentElement.classList.toggle('side-off', off);
    store.set('iu-side', off ? 'off' : 'on');
    dispatchEvent(new Event('resize')); // the 3D canvas and scroll positions follow the new width
    $(off ? '.side-open' : '.bar__hide').focus();
  };
  $('.bar__hide').addEventListener('click', () => setSide(true));
  $('.side-open').addEventListener('click', () => setSide(false));
  $(`#site-nav a[href="/${document.body.dataset.page.replace(/(index)?\.html$/, '')}"]`)?.setAttribute('aria-current', 'page');
  const menu = $('.bar__menu'), nav = $('#site-nav');
  const close = () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (e) => e.target.closest('a') && close());
  document.addEventListener('keydown', (e) => e.key === 'Escape' && nav.classList.contains('is-open') && (close(), menu.focus()));

  const t = $('#toggle-3d');
  const off = store.get('iu-3d') === 'off';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  t.textContent = off ? 'Turn motion and 3D back on' : 'Turn off motion and 3D';
  if (reduced && !off) t.closest('li').hidden = true; // reduced motion already gives the still version
  t.addEventListener('click', () => { store.set('iu-3d', off ? 'on' : 'off'); location.reload(); });
}

/** Hairline across the top: how far down the page, and which act is on stage (by its own name). */
export function initProgress(site) {
  const bar = $('.progress'), label = $('.progress__act');
  const acts = [...document.querySelectorAll('main [data-act]')];
  const name = (el) => site.acts[+el.dataset.act]?.name;
  label.hidden = acts.length < 2; // a sub-page is one act; its h1 already names it
  let queued = false;
  const update = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    const mid = innerHeight / 2;
    const i = acts.findLastIndex((el) => el.getBoundingClientRect().top <= mid);
    const now = acts[Math.max(0, i)];
    if (now && label.dataset.n !== String(i)) { label.dataset.n = i; label.textContent = `Act ${Math.max(0, i) + 1} · ${name(now)}`; }
  };
  addEventListener('scroll', () => queued || ((queued = true), requestAnimationFrame(update)), { passive: true });
  addEventListener('resize', update);
  update();
}

/** Summary cards: the button, or a click anywhere on its card, opens the full text. */
export function initExpand() {
  const toggle = (btn) => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.nodeValue = open ? 'Show less' : 'Read more'; // keeps the hidden card name after it
    document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.more-btn') || (!e.target.closest('a, button, input, select, textarea, label, form') && e.target.closest('li')?.querySelector(':scope > .more-btn'));
    if (btn) toggle(btn);
  });
}
