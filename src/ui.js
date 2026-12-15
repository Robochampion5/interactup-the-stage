import { campusRequest, ladderStep, levelFor, partnerBrief, recommend } from './logic.js';
import { esc, isConfirmed, paths } from './render.js';
import { set, store } from './state.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const ctaLink = (l, cls = 'btn') => `<a class="${cls}" href="${esc(l.href)}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a>`;

/** Audience doors: one choice rewires headline copy, pathways and CTAs; persisted. */
export function initAudience(site) {
  const select = $('#audience');
  const apply = (key, save = true) => {
    const a = site.audiences[key];
    if (!a) return;
    set('audience', key);
    if (save) store.set('iu-audience', key);
    select.value = key;
    $$('[data-door]').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.door === key)));
    $$('[data-aud]').forEach((n) => { n.textContent = a[n.dataset.aud]; });
    $('[data-aud-cta]').innerHTML = ctaLink(a.navCta, 'btn btn--small');
    $('[data-aud-close]').innerHTML = ctaLink(a.closeCta);
    $('#paths').innerHTML = paths(a);
  };
  select.addEventListener('change', () => apply(select.value));
  $$('[data-door]').forEach((d) => d.addEventListener('click', () => apply(d.dataset.door)));
  const saved = store.get('iu-audience');
  if (saved && site.audiences[saved]) apply(saved, false);
}

export function initLadder(site) {
  const { levels, certificateEvery, steps } = site.ladder;
  const lis = $$('.streak__steps li');
  lis.forEach((li, i) => li.style.setProperty('--h', 18 + (i * 82) / (steps - 1)));
  let s = { streak: 0, paused: false, history: [] };
  const lines = {
    win: (x) => `Win. You're on step ${x.streak}.`,
    loss: (x) => (x.streak ? `Loss. Your streak is paused at ${x.streak}, not lost. The next win continues from here.` : 'Loss. Nothing to lose yet, so nothing changes.'),
    reset: () => 'Back to the start.',
  };
  $$('[data-sim]').forEach((b) =>
    b.addEventListener('click', () => {
      const action = b.dataset.sim;
      s = ladderStep(s, action);
      const top = Math.min(s.streak, steps);
      lis.forEach((li, i) => {
        li.classList.toggle('is-lit', i < top && !(s.paused && i === top - 1));
        li.classList.toggle('is-paused', s.paused && i === top - 1);
      });
      $('#st-streak').textContent = s.streak;
      $('#st-level').textContent = levelFor(levels, s.streak).name;
      $('#st-certs').textContent = Math.floor(s.streak / certificateEvery);
      $('#st-state').textContent = lines[action](s);
      set('paused', s.paused);
      set('streak', s.streak);
    }),
  );
}

export function initQuiz(site) {
  const form = $('#quiz');
  const qs = $$('.quiz__q', form);
  const out = $('#quiz-result');
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const i = qs.indexOf(e.target.closest('.quiz__q'));
    if (i < qs.length - 1) {
      qs[i + 1].hidden = false;
      return;
    }
    const answers = qs.map((q) => $('input:checked', q)?.value);
    const picks = recommend(site.initiatives, answers);
    out.hidden = false;
    out.innerHTML = `<h4 class="label">Start with these</h4><ol>${picks
      .map((p) => `<li><h4>${esc(p.name)}</h4><p>${esc(p.line)}</p></li>`)
      .join('')}</ol><p class="panel__actions">${ctaLink({ label: 'Join and ask for these circles', href: site.links.whatsappCommunity })}<button type="button" class="textlink" id="quiz-restart">Start again</button></p>`;
    $('#quiz-restart').addEventListener('click', () => {
      form.reset();
      qs.forEach((q, j) => { q.hidden = j > 0; });
      out.hidden = true;
      $('input', qs[0]).focus();
    });
  });
}

export function initProgramme() {
  const chips = $$('#programme .chip');
  chips.forEach((c) =>
    c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      $$('.programme__list li').forEach((li) => { li.hidden = c.dataset.cat !== 'all' && li.dataset.cat !== c.dataset.cat; });
    }),
  );
}

export function initCities(site) {
  const detail = $('#city-detail');
  const btns = $$('.city');
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      const c = site.cities.find((x) => x.id === b.dataset.city);
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      set('city', c.id);
      const ask = `${site.links.whatsappTeam}?text=${encodeURIComponent(`Hi, I'd like to join InteractUp work in ${c.name}.`)}`;
      detail.innerHTML = `<h3>${esc(c.name)}</h3><ul class="ticks">${c.runs.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>${ctaLink({ label: `Ask about ${c.name}`, href: ask }, 'textlink')}`;
    }),
  );
}

function outputBlock(site, out, title, rows, text) {
  const wa = `${site.links.whatsappTeam}?text=${encodeURIComponent(text)}`;
  const email = isConfirmed(site.links.email)
    ? `<a class="btn btn--ghost" href="mailto:${esc(site.links.email)}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}">Email it</a>`
    : '';
  out.hidden = false;
  out.innerHTML = `<article class="proposal"><h4>${esc(title)}</h4><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></article>
    <div class="output__actions">${email}<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">Send on WhatsApp</a><button type="button" class="btn btn--ghost" data-copy>Copy text</button><span class="fine" role="status" data-copied></span></div>`;
  $('[data-copy]', out).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); $('[data-copied]', out).textContent = 'Copied.'; } catch { $('[data-copied]', out).textContent = 'Copy blocked. Select the text above instead.'; }
  });
}

const checked = (form, name, list) => $$(`input[name="${name}"]:checked`, form).map((i) => list.find((x) => x.id === i.value).name);
const cityName = (site, id) => site.cities.find((c) => c.id === id)?.name || 'Another city';

export function initBuilders(site) {
  const campus = $('#campus-form');
  const brief = $('#brief-form');
  const syncCity = (sel, key) => { const v = $(sel).value; set(key, v === 'other' ? null : v); };
  $('#c-city').addEventListener('change', () => syncCity('#c-city', 'campusCity'));
  $('#b-city').addEventListener('change', () => syncCity('#b-city', 'briefCity'));
  syncCity('#b-city', 'briefCity');

  campus.addEventListener('submit', (e) => {
    e.preventDefault();
    syncCity('#c-city', 'campusCity');
    const f = new FormData(campus);
    const data = {
      college: f.get('college').trim(), city: cityName(site, f.get('city')), size: f.get('size'), contact: f.get('contact').trim(),
      interests: checked(campus, 'interests', site.categories), benefits: checked(campus, 'benefits', site.benefits),
    };
    outputBlock(site, $('#campus-out'), `Chapter request: ${data.college}`, [
      ['City', data.city], ['Campus size', data.size],
      ['Interests', data.interests.join(', ') || 'Not specified'], ['Benefits first', data.benefits.join(', ') || 'Happy to discuss'],
      ...(data.contact ? [['Contact', data.contact]] : []),
    ], campusRequest(data));
  });

  brief.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(brief);
    const data = {
      org: f.get('org').trim(), types: checked(brief, 'types', site.partnerTypes), city: cityName(site, f.get('city')),
      budget: f.get('budget'), when: f.get('when').trim(), note: f.get('note').trim(),
    };
    outputBlock(site, $('#brief-out'), `Partnership brief: ${data.org}`, [
      ['Looking for', data.types.join(', ') || 'Open to suggestions'], ['City', data.city], ['Budget band', data.budget],
      ['Timing', data.when || 'Flexible'], ...(data.note ? [['Notes', data.note]] : []),
    ], partnerBrief(data));
  });

  const boxes = $$('#launchpad input[name="ready"]');
  const total = boxes.length;
  const verdict = (n) =>
    n <= 2 ? `${n} of ${total}. Early days: test the idea with Blueprint Syndicate before you pitch.`
      : n <= 4 ? `${n} of ${total}. Close. Rehearse at a weekly check-in, then send your deck.`
        : `${n} of ${total}. Ready. Send your deck.`;
  $('#launchpad').addEventListener('change', () => {
    const n = boxes.filter((b) => b.checked).length;
    $('#ready-bar').style.width = `${(n / total) * 100}%`;
    $('#ready-text').textContent = verdict(n);
  });
}

/** Act indicator in the bar + aria-current on the matching nav link. */
export function actIndicator(site) {
  const segs = $$('[data-seg]');
  const n = $('.acts__n'), name = $('.acts__name');
  const links = $$('.bar__nav a');
  const navFor = { booth: '#booth', ladder: '#ladder', map: '#map', campus: '#campus', partners: '#campus' };
  return (i) => {
    segs.forEach((s, j) => { s.classList.toggle('is-now', j === i); s.classList.toggle('is-past', j < i); });
    n.textContent = `Act ${i + 1} of ${site.acts.length}`;
    name.textContent = site.acts[i].name;
    const href = navFor[site.acts[i].id];
    links.forEach((a) => (a.getAttribute('href') === href ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
}

export function initChrome() {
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
  t.textContent = off ? 'Turn on 3D' : 'Turn off 3D';
  if (reduced && !off) t.closest('li').hidden = true; // reduced motion already gives the still version
  t.addEventListener('click', () => { store.set('iu-3d', off ? 'on' : 'off'); location.reload(); });
}

