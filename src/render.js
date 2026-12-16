// Pure HTML-string renderers. Run at build time (vite.config.js replaces <!-- @name --> markers)
// and in the browser for re-renders, so they must not touch the DOM.

import { arrow, iconAt, iconFor, panelToggle, joinIcon, audienceIcon } from './icons.js';
import { introGraph } from './networking/match.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const isConfirmed = (v) => v != null && !String(v).startsWith('[confirm');
const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
export const link = (l, cls = 'btn') => `<a class="${l.ghost ? `${cls} btn--ghost` : cls}" href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)}</a>`;
export const wa = (s, text) => `https://wa.me/${s.links.teamNumber}?text=${encodeURIComponent(text)}`;
const list = (items, fn) => items.map(fn).join('');
const ticks = (items) => `<ul class="ticks">${list(items, (i) => `<li>${esc(i)}</li>`)}</ul>`;
// A one-line summary; the full text opens under it (ui.js initExpand makes the whole card the target).
const expand = (id, name, short, full) =>
  `<p class="sum">${esc(short)}</p><div class="more-body" id="${id}-more" hidden>${full}</div><button type="button" class="more-btn" aria-expanded="false" aria-controls="${id}-more">Read more<span class="sr-only"> about ${esc(name)}</span></button>`;
const kv = (items) => `<dl class="kv">${list(items, (i) => `<div><dt>${esc(i.k)}</dt><dd>${esc(i.v)}</dd></div>`)}</dl>`;

/** Lat/lon to 0–1 map space. Shared by the SVG map and the 3D map so they agree. */
export const BOUNDS = { lonMin: 64, lonMax: 96, latMin: 6, latMax: 35 }; // padded so edge labels fit
export function mapXY(lat, lon) {
  return {
    x: (lon - BOUNDS.lonMin) / (BOUNDS.lonMax - BOUNDS.lonMin),
    y: 1 - (lat - BOUNDS.latMin) / (BOUNDS.latMax - BOUNDS.latMin),
  };
}

/* ---------- chrome ---------- */
export const navLinks = (s) => list(s.nav, (n) => `<li><a href="${n.href}" aria-label="${esc(n.label)}">${iconFor(n.href)}<span class="bar__text">${esc(n.label)}</span></a></li>`);
export const navMore = (s) => list(s.navMore, (n) => `<li><a class="textlink" href="${n.href}">${esc(n.label)}</a></li>`);
export const audienceOptions = (s) => list(Object.entries(s.audiences).filter(([k]) => k[0] !== '_'), ([k, a]) => `<option value="${k}">${esc(a.label)}</option>`);
/** The header's one button: an icon when the sidebar is collapsed, words when it is open. */
export const navButton = (l) => link(l, 'btn btn--small').replace(/>([^<]*)<\/a>$/, ` aria-label="$1">${joinIcon()}<span class="bar__text">$1</span></a>`);
export const navCta = (s) => navButton(s.audiences.student.navCta);

/* ---------- hero + booth ---------- */
export const heroH1 = (s) => `${esc(s.hero.h1[0])} <span class="h1__second">${esc(s.hero.h1[1])}</span>`;
export const heroLead = (s) => esc(s.hero.lead);
export const headline = (h) => `${esc(h[0])} <span class="h1__second">${esc(h[1])}</span>`;
export const heroCtas = (s) => list(s.hero.ctas.slice(0, 2), (c) => link(c));
// the long description and the extra links wait below the fold, so the hero reads in five seconds
export const heroMore = (s) =>
  `<p class="eyebrow">${esc(s.hero.eyebrow)}</p><h2 class="panel__title">About InteractUp</h2><p>${esc(s.hero.sub)}</p><p class="panel__actions">${list(s.hero.ctas.slice(2), (c) => link({ ...c, ghost: false }, 'textlink'))}</p>`;
export const boothIntro = (s) =>
  `<h2 class="panel__h" id="h-booth-panel">${esc(s.booth.title)}</h2><p class="fine">${esc(s.booth.sub)}</p>`;
export const firstTopic = (s) => esc(s.booth.topics[0].text);

/* ---------- doors ---------- */
const audiences = (s) => Object.entries(s.audiences).filter(([k]) => k[0] !== '_');
export const doorButtons = (s) =>
  list(audiences(s), ([k, a]) => `<button type="button" class="door" data-door="${k}" aria-pressed="${k === 'student'}"><span class="door__plate"><span class="door__label">${esc(a.short)}</span><span class="door__line">${esc(a.door)}</span></span></button>`);
export const paths = (a) => `<h3 class="panel__title">${esc(a.title)}</h3><p class="panel__sub">${esc(a.door)}</p><p class="panel__body">${esc(a.body)}</p><ul class="ticks" id="aud-proof">${a.proof.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="panel__actions">${link(a.next)}</p>`;
export const pathsDefault = (s) => paths(s.audiences.student);
export const questions = (s) => list(s.hero.questions, (q) => `<li><a href="${q.href}"><strong>${esc(q.q)}</strong><span>${esc(q.sub)}</span></a></li>`);
export const stats = (s) => list(s.stats, (x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.num)}</dd></div>`);
export const competitions = (s) =>
  `<h3 class="panel__title">${esc(s.competitions.title)}</h3><p class="panel__sub">${esc(s.competitions.sub)}</p>` +
  `<ul class="rows">${list(s.competitions.items, (c) => `<li>${iconAt('comps', s.competitions.items.indexOf(c))}<p class="tag">${esc(c.badge)}</p><h4>${esc(c.title)}</h4><p>${esc(c.desc)}</p>${link(c.cta, 'textlink')}</li>`)}</ul>`;

/* ---------- ladder, posts, quiz, programme, circles ---------- */
export const ladderBullets = (s) => kv(s.ladder.bullets);
export const ladderWelcome = (s) => esc(s.ladder.welcome);
export const ladderStart = (s) => esc(s.ladder.start);
export const postsIntro = (s) => `<h3 class="panel__title" id="h-posts">${esc(s.posts.title)}</h3><p class="panel__sub">${esc(s.posts.sub)}</p>`;
export const postOptions = (s) => list(s.posts.milestones, (m) => `<option value="${m.id}">${esc(m.label)}</option>`);

export const quiz = (s) =>
  list(s.quiz.questions, (q, qi) => `<fieldset class="quiz__q" data-q="${q.id}"${qi ? ' hidden' : ''}>
      <legend><span class="quiz__count">Question ${qi + 1} of ${s.quiz.questions.length}</span> ${esc(q.q)}</legend>
      <div class="choices choices--stack">${list(q.options, (o) => `<label class="choice"><input type="radio" name="q-${q.id}" value="${o.value}"><span>${esc(o.label)}</span></label>`)}</div>
    </fieldset>`);
export const circleCard = (c) =>
  `<h4>${esc(c.name)} <span class="badge${c.paid ? ' badge--paid' : ''}">${esc(c.cost)}</span></h4><p>${esc(c.desc)} (Commitment: ${esc(c.duration)})</p><details class="more"><summary>How it works and what you get</summary><p>${esc(c.details)}</p><p>${esc(c.benefits)}</p></details><a class="textlink" href="${esc(c.applyUrl)}"${ext(c.applyUrl)}>Open the registration form</a>`;

export const categoryFilters = (s) =>
  `<button type="button" class="chip" aria-pressed="true" data-cat="all">All initiatives (${s.programme.items.length})</button>` +
  list(s.programme.categories, (c) => `<button type="button" class="chip" aria-pressed="false" data-cat="${c.id}">${esc(c.name)} (${s.programme.items.filter((i) => i.cat === c.id).length})</button>`);
export const programme = (s) =>
  list(s.programme.items, (i) => `<li data-cat="${i.cat}" id="init-${i.id}">${iconFor(i.id)}<p class="tag">${esc(i.tag)}</p><h4>${esc(i.name)}</h4>${expand(`init-${i.id}`, i.name, i.short, `<p>${esc(i.line)}</p>`)}</li>`);
export const circles = (s) =>
  `<div class="tickets">${list(s.circles, (c) => `<details id="circle-${c.id}" class="ticket"><summary>${iconFor(c.id)}<span class="ticket__name">${esc(c.name)}</span><span class="ticket__desc">${esc(c.desc)}</span>
    <span class="ticket__stub"><span class="badge${c.paid ? ' badge--paid' : ''}">${esc(c.cost)}</span><span class="ticket__when">${esc(c.duration)}</span><span class="ticket__more">Details</span></span></summary>
    <div class="details__body"><dl class="kv"><div><dt>How it works</dt><dd>${esc(c.details)}</dd></div><div><dt>What you get</dt><dd>${esc(c.benefits)}</dd></div></dl>
    <a class="btn btn--small" href="${esc(c.applyUrl)}"${ext(c.applyUrl)}>Open the sign-up link</a></div></details>`)}</div>`;

/* ---------- live projects ---------- */
export const mapIntro = (s) =>
  `<p class="eyebrow">${esc(s.liveProjects.eyebrow)} · ${esc(s.liveProjects.reach)}</p><h2 id="h-map">${esc(s.liveProjects.title)}</h2><p class="lede">${esc(s.liveProjects.sub)}</p>`;
export const cityButtons = (s) =>
  list(s.cities, (c) => {
    const { x, y } = mapXY(c.lat, c.lon);
    return `<button type="button" class="city${c.side === 'left' ? ' city--left' : ''}"${c.side ? ` data-side="${c.side}"` : ''} data-city="${c.id}" aria-pressed="false" style="--x:${(x * 100).toFixed(1)}%;--y:${(y * 100).toFixed(1)}%"><span class="city__dot" aria-hidden="true"></span><span class="city__name">${esc(c.name)}</span></button>`;
  });
/** Static map for the no-3D path: a graticule and the same nodes. No border is drawn on purpose. */
export function citySvg(s) {
  const lines = [];
  for (let lon = 65; lon <= 95; lon += 5) { const { x } = mapXY(20, lon); lines.push(`<line x1="${x * 100}" y1="0" x2="${x * 100}" y2="100"/>`); }
  for (let lat = 10; lat <= 35; lat += 5) { const { y } = mapXY(lat, 80); lines.push(`<line x1="0" y1="${y * 100}" x2="100" y2="${y * 100}"/>`); }
  const hub = s.cities[0];
  const h = mapXY(hub.lat, hub.lon);
  const arcs = s.cities.slice(1).map((c) => { const p = mapXY(c.lat, c.lon); const mx = (h.x + p.x) / 2 * 100, my = Math.min(h.y, p.y) * 100 - 8; return `<path d="M${h.x * 100} ${h.y * 100} Q${mx} ${my} ${p.x * 100} ${p.y * 100}"/>`; });
  return `<svg class="map2d" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g class="map2d__grid">${lines.join('')}</g><g class="map2d__arcs">${arcs.join('')}</g></svg>`;
}
export const trackButtons = (s) =>
  list(s.liveProjects.tracks, (t, i) => `<li><button type="button" class="track" data-track="${t.id}" aria-pressed="${i === 0}">${iconFor(t.id)}<strong>${esc(t.name)}</strong><span>${esc(t.kind)} · ${esc(t.line)}</span></button></li>`);
export const trackDetail = (t) => `<p class="tag">${esc(t.status)}</p><p class="label">${esc(t.cohort)}</p><h3>${esc(t.title || t.name)}</h3><p>${esc(t.desc)}</p>`;
export const trackDefault = (s) => trackDetail(s.liveProjects.tracks[0]);
export const liveProjectsWa = (s) => esc(wa(s, s.liveProjects.waMessage));

/* ---------- campus + immersion ---------- */
export const campusIntro = (s) => `<p class="eyebrow">${esc(s.campus.eyebrow)}</p><h2 id="h-campus">${esc(s.campus.title)}</h2><p class="lede">${esc(s.campus.sub)}</p>`;
export const campusWa = (s) => esc(wa(s, s.campus.waMessage));
export const campusBenefits = (s) =>
  `<h3 class="panel__title">${esc(s.campus.benefitsTitle)}</h3><p class="panel__sub">${esc(s.campus.benefitsSub)}</p><ol class="rows rows--num">${list(s.campus.benefits, (b, i) => `<li>${iconAt('benefits', i)}<p class="tag">${esc(b.tag)}</p><h4>${esc(b.title)}</h4>${expand(`benefit-${i}`, b.title, b.short, `<p>${esc(b.body)}</p>`)}</li>`)}</ol>`;
export const collab = (s) =>
  `<h3 class="panel__title" id="h-collab">${esc(s.collab.title)}</h3><p class="panel__sub">${esc(s.collab.sub)}</p><ul class="choices choices--stack collab">${list(s.collab.choices, (c) => `<li><a class="choice choice--rich" href="${esc(wa(s, c.wa))}" target="_blank" rel="noopener">${iconAt('collab', s.collab.choices.indexOf(c))}<span><strong>${esc(c.title)}</strong> ${esc(c.line)}</span>${arrow()}</a></li>`)}</ul><p class="fine">Each option opens WhatsApp (${esc(s.links.teamNumberDisplay)}) with a pre-filled message.</p>`;

const I = (s) => s.immersion;
export const immersionIntro = (s) =>
  `${kv(I(s).facts)}<p class="fine">${esc(I(s).tagline)} · Customizable per department · <a class="textlink" href="${esc(s.links.immersionPage)}" target="_blank" rel="noopener">Open the full immersion page</a></p>`;
export const immersionPedagogy = (s) => {
  const p = I(s).pedagogy;
  return `<p class="eyebrow">Pedagogical architecture</p><h3 class="panel__title">${esc(p.title)}</h3><p class="panel__sub">${esc(p.sub)}</p>
  <ol class="rows rows--num">${list(p.stages, (x) => `<li>${iconAt('stages', p.stages.indexOf(x))}<h4>${esc(x.title)}</h4><p>${esc(x.body)}</p></li>`)}</ol>
  <h4 class="sub-h">Core competencies & technical capabilities</h4><p class="fine">${esc(p.competenciesNote)}</p><ul class="tags">${list(p.competencies, (c) => `<li>${esc(c)}</li>`)}</ul>`;
};
export const immersionWorkshops = (s) => {
  const w = I(s).workshops;
  return `<p class="eyebrow">Workshops & performance arenas</p><h3 class="panel__title">${esc(w.title)}</h3><p class="panel__sub">${esc(w.sub)}</p>
  <ul class="rows">${list(w.items, (x) => `<li>${iconAt('workshops', w.items.indexOf(x))}<h4>${esc(x.title)}</h4><p>${esc(x.body)}</p></li>`)}</ul>
  <h4 class="sub-h">${esc(w.assessmentTitle)}</h4><p class="panel__body">${esc(w.assessment)}</p><ul class="tags">${list(w.dimensions, (c) => `<li>${esc(c)}</li>`)}</ul>`;
};
export const immersionMarket = (s) => {
  const m = I(s).market;
  return `<p class="eyebrow">Flagship field simulation</p><h3 class="panel__title">${esc(m.title)}</h3><p class="panel__body">${esc(m.body)}</p><ul class="tags">${list(m.skills, (c) => `<li>${esc(c)}</li>`)}</ul>`;
};
export const gameFilters = (s) =>
  `<button type="button" class="chip" aria-pressed="true" data-gcat="all">All (${I(s).games.items.length})</button>` +
  list(I(s).games.categories, (c) => `<button type="button" class="chip" aria-pressed="false" data-gcat="${c.id}">${esc(c.name)}</button>`);
export const gameButtons = (s) =>
  list(I(s).games.items, (g, i) => `<li data-gcat="${g.cat}"><button type="button" class="track" data-game="${i}" aria-pressed="${i === 0}"><strong>${String(i + 1).padStart(2, '0')}. ${esc(g.title)}</strong><span>${esc(g.focus)}</span></button></li>`);
export const gameDetail = (g) => `<p class="tag">${esc(g.focus)}</p><p class="label">Fit: ${esc(g.fit)}</p><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p>`;
export const gameDefault = (s) => gameDetail(I(s).games.items[0]);
export const gamesIntro = (s) => `<p class="eyebrow">Strategic & technical competitions</p><h3 class="panel__title">${esc(I(s).games.title)}</h3>`;
export const gamesNote = (s) => esc(I(s).games.note);
export const immersionDelhi = (s) => {
  const d = I(s).delhi;
  const place = (p) => `<li><p class="tag">${esc(p.tag)}</p><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p></li>`;
  return `<p class="eyebrow">City & cultural exposure</p><h3 class="panel__title">${esc(d.title)}</h3><p class="panel__sub">${esc(d.sub)}</p>
  <ul class="rows">${list(d.featured, place)}</ul>
  <details class="more"><summary>See more destinations (+${d.more.length})</summary><ul class="rows">${list(d.more, place)}</ul></details>
  <h4 class="sub-h">${esc(d.eveningsTitle)}</h4>${ticks(d.evenings)}
  <h4 class="sub-h">${esc(d.afterTitle)}</h4>${ticks(d.after)}<p class="fine">${esc(d.afterNote)}</p>`;
};
export const itineraryIntro = (s) => `<p class="eyebrow">Modular schedule</p><h3 class="panel__title">${esc(I(s).itinerary.title)}</h3><p class="panel__sub">${esc(I(s).itinerary.sub)}</p>`;
export const dayTabs = (s) =>
  list(I(s).itinerary.days, (d, i) => `<button type="button" class="chip" role="tab" id="tab-day-${d.id}" aria-controls="day-panel" aria-selected="${i === 0}" data-day="${d.id}" tabindex="${i ? -1 : 0}">${esc(d.tab)}</button>`);
export const dayPanel = (d) => `<h4>${esc(d.title)}</h4>${ticks(d.items)}`;
export const dayDefault = (s) => dayPanel(I(s).itinerary.days[0]);
export const estimatorIntro = (s) => `<p class="eyebrow">Institutional investment</p><h3 class="panel__title">${esc(I(s).estimator.title)}</h3><p class="panel__sub">${esc(I(s).estimator.sub)}</p>`;
export const estimatorInputs = (s) => {
  const e = I(s).estimator;
  const range = (id, label, r, unit) => `<div class="field"><label for="${id}">${label} <output id="${id}-val" for="${id}">${r.value} ${unit}</output></label><input id="${id}" type="range" min="${r.min}" max="${r.max}" step="${r.step}" value="${r.value}"></div>`;
  return range('est-students', 'Cohort size', e.students, 'students') + range('est-days', 'Immersion duration (extendable)', e.days, 'days');
};
export const estPerStudent = (s) => `₹${(I(s).estimator.rate * I(s).estimator.days.value).toLocaleString('en-IN')}`;
export const estTotal = (s) => { const e = I(s).estimator; return `₹${(e.rate * e.days.value * e.students.value).toLocaleString('en-IN')}`; };
export const estNote = (s) => esc(I(s).estimator.note);
export const coverage = (s) => ticks(I(s).estimator.coverage);
export const outcomes = (s) => `<ol class="outcomes">${list(I(s).estimator.outcomes, (o) => `<li>${esc(o)}</li>`)}</ol>`;
export const proposalIntro = (s) => `<h3 class="panel__title" id="h-proposal">${esc(I(s).proposal.title)}</h3><p class="panel__sub">${esc(I(s).proposal.sub)}</p>`;

/* ---------- builders ---------- */
export const launchpad = (s) => {
  const l = s.launchpad;
  return `<h3 class="panel__title">${esc(l.guidelinesTitle)}</h3><p class="panel__body">${esc(l.guidelines)}</p>${kv(l.items)}
  <h4 class="sub-h">${esc(l.portalTitle)}</h4><p class="panel__body">${esc(l.portal)}</p><p class="panel__actions">${link(l.cta)}</p>`;
};
export const nutrients = (s) => {
  const n = s.nutrients;
  return `<p class="eyebrow">${esc(n.eyebrow)}</p><h3 class="panel__title">${esc(n.title)}</h3><p class="panel__sub">${esc(n.sub)}</p>
  <h4 class="sub-h">${esc(n.howTitle)}</h4><p class="panel__body">${esc(n.how)}</p>${ticks(n.points)}
  <h4 class="sub-h">${esc(n.applyTitle)}</h4><p class="panel__body">${esc(n.apply)}</p><p class="panel__actions">${link(n.cta)}</p>`;
};
export const portal = (s) =>
  `<h2 class="panel__title" id="h-portal">${esc(s.portal.title)}</h2><p class="panel__sub">${esc(s.portal.sub)}</p><ul class="rows">${list(s.portal.forms, (f) => `<li>${iconAt('forms', s.portal.forms.indexOf(f))}<h4>${esc(f.name)}</h4><p>${esc(f.desc)}</p><a class="textlink" href="${esc(f.url)}" target="_blank" rel="noopener">${f.url.includes('chat.whatsapp.com') ? 'Join the group' : 'Open the form'}<span class="sr-only">: ${esc(f.name)}</span></a></li>`)}</ul>`;

/* ---------- curtain call ---------- */
export const curtainCtas = (s) => list(s.impact.ctas, (c) => link(c));
export const announcements = (s) => {
  const a = s.announcements;
  const v = s.invite;
  return `<ul class="rows">${list(a.items, (n) => `<li>${iconAt('news', a.items.indexOf(n))}<p class="tag">${esc(n.tag)} · <time>${esc(n.date)}</time></p><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p>${n.cta ? link(n.cta, 'textlink') : ''}</li>`)}<li class="invite"><h4>${esc(v.newsTitle)}</h4><p>${esc(v.newsBody)}</p><a class="textlink" href="${esc(`https://wa.me/${s.links.teamNumber}?text=${encodeURIComponent(v.newsMsg)}`)}" target="_blank" rel="noopener">${esc(v.newsCta)}</a></li></ul>`;
};
export const impact = (s) => {
  const m = s.impact;
  return `<p class="panel__body">${esc(m.lead)}</p>
  <dl class="figures">${list(m.metrics, (x) => `<div><dd>${esc(x.num)}</dd><dt>${esc(x.label)}<small>${esc(x.sub)}</small></dt></div>`)}</dl>
  <h4 class="sub-h">What we stand for</h4><ol class="rows rows--num">${list(m.pillars, (p) => `<li>${iconAt('pillars', m.pillars.indexOf(p))}<h4>${esc(p.title)}</h4><p>${esc(p.body)}</p></li>`)}</ol>
  <h4 class="sub-h">Hall of fame</h4><ul class="rows">${list(m.hallOfFame, (h) => `<li>${iconAt('fame', m.hallOfFame.indexOf(h))}<p class="tag">${esc(h.tag)}</p><h4>${esc(h.title)}</h4><p>${esc(h.body)}</p></li>`)}</ul>`;
};
export const galleryFilters = (s) =>
  `<button type="button" class="chip" aria-pressed="true" data-gal="all">All archive</button>` +
  list(s.gallery.filters, (f) => `<button type="button" class="chip" aria-pressed="false" data-gal="${f.id}">${esc(f.name)}</button>`);
export const gallery = (s) =>
  list(s.gallery.items, (g) => `<li data-gal="${g.cat}"><figure>${
    g.type === 'video'
      ? `<video controls preload="none" playsinline src="${esc(g.src)}" poster="${esc(g.poster)}" aria-label="${esc(g.title)}"></video>`
      : `<button type="button" class="gallery__open"><img src="${esc(g.src)}" alt="${esc(g.title)}" width="${g.w}" height="${g.h}" style="aspect-ratio:${g.w}/${g.h}" loading="lazy" decoding="async"></button>`
  }<figcaption><p class="tag">${esc(g.tag)}</p><h4>${esc(g.title)}</h4><p>${esc(g.desc)}</p></figcaption></figure></li>`);
export const committee = (s) =>
  list(s.committee.members, (m) => `<li><figure>${
    m.photo
      ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}, ${esc(m.role)}" width="480" height="480" loading="lazy" decoding="async">`
      : `<span class="member__mono" aria-hidden="true">${esc(m.name[0])}</span>`
  }<figcaption><h4>${esc(m.name)}</h4><p class="label">${esc(m.role)}</p><p>${esc(m.trait)}</p></figcaption></figure></li>`);
export const committeeBenefits = (s) => {
  const c = s.committee;
  return `<h3 class="panel__title">${esc(c.benefitsTitle)}</h3><p class="panel__sub">${esc(c.benefitsSub)}</p>
  <ul class="rows">${list(c.benefits, (b) => `<li>${iconAt('member', c.benefits.indexOf(b))}<p class="tag">${esc(b.tag)}</p><h4>${esc(b.title)}</h4><p>${esc(b.body)}</p><p class="fine">${esc(b.note)}</p></li>`)}</ul>
  <p class="panel__actions"><a class="btn" href="${esc(wa(s, c.volunteer.message))}" target="_blank" rel="noopener">${esc(c.volunteer.label)}</a></p><p class="fine">${esc(c.volunteer.note)}</p>`;
};
export const faq = (s) => list(s.faq.items, (f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`);
/** The home page's curtain call: one primary action, three quiet links. */
export const socials = (s) => {
  const quiet = [s.hero.ctas[0], { label: 'LinkedIn', href: s.links.linkedin }, { label: 'Instagram', href: s.links.instagram }];
  return `<h3 class="curtaincall__title">${esc(s.faq.socialTitle)}</h3><p class="curtaincall__sub">${esc(s.faq.socialSub)}</p>${link(s.impact.ctas[0], 'btn curtaincall__go')}<ul class="curtaincall__links">${list(quiet, (l) => `<li>${link(l, 'textlink')}</li>`)}</ul>`;
};

/* ---------- footer ---------- */
export function contactLinks(s) {
  const L = s.links;
  const items = [
    isConfirmed(L.email) && { label: L.email, href: `mailto:${L.email}` },
    { label: 'WhatsApp community', href: L.whatsappCommunity },
    { label: `Chat on WhatsApp (${L.teamNumberDisplay})`, href: L.whatsappTeam },
    { label: 'Instagram', href: L.instagram },
    { label: 'LinkedIn', href: L.linkedin },
  ].filter(Boolean);
  return list(items, (i) => `<li>${link(i, 'textlink')}</li>`);
}
export const about = (s) => esc(s.org.about);
export const motto = (s) => esc(s.org.motto);
export const copyright = (s) => esc(s.org.copyright);
export const year = () => String(new Date().getFullYear());

export function jsonLd(s) {
  const home = `${s.org.url}/`, org = `${home}#organization`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EducationalOrganization', 'NGO'],
        '@id': org,
        name: s.org.name,
        alternateName: ['Interact Up', 'InteractUp Community', 'InteractUp International'],
        url: home,
        slogan: s.org.tagline,
        description: s.org.description,
        areaServed: ['Worldwide', 'India'],
        knowsAbout: ['Public speaking', 'Debate', 'Leadership', 'Career skills', 'Startups'],
        logo: { '@type': 'ImageObject', url: `${home}icon-512.png` },
        sameAs: [s.links.instagram, s.links.linkedin],
        ...(isConfirmed(s.links.email) ? { email: s.links.email } : {}),
      },
      { '@type': 'WebSite', '@id': `${home}#website`, url: home, name: s.org.name, inLanguage: 'en-IN', publisher: { '@id': org } },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

function faqLd(s) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: s.faq.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function faqJsonLd(s) {
  return `<script type="application/ld+json">${JSON.stringify(faqLd(s))}</script>`;
}

/* ---------- page headings, worded as on the live site ---------- */
const head = (eyebrow, title, sub) => `<p class="eyebrow">${esc(eyebrow)}</p><h1 id="h-page">${esc(title)}</h1><p class="lede">${esc(sub)}</p>`;
export const streakHead = (s) => head(s.ladder.eyebrow, s.ladder.title, s.ladder.sub);
export const matchHead = (s) => head('Find a circle', s.quiz.title, s.quiz.sub);
export const galleryHead = (s) => head(s.gallery.eyebrow, s.gallery.title, s.gallery.sub);
export const newsHead = (s) => head(s.announcements.eyebrow, s.announcements.title, s.announcements.sub);
export const committeeHead = (s) => head(s.committee.eyebrow, s.committee.title, s.committee.sub);
export const startupHead = (s) => head(s.launchpad.eyebrow, s.launchpad.title, s.launchpad.sub);
export const nutrientsHead = (s) => head(s.nutrients.eyebrow, s.nutrients.title, s.nutrients.sub);
export const impactHead = (s) => head(s.impact.eyebrow, s.impact.title, s.impact.sub);
export const immersionHead = (s) => head(s.immersion.eyebrow, s.immersion.title, s.immersion.sub);
export const programmeHead = (s) => `<p class="eyebrow">${esc(s.programme.eyebrow)}</p><h2 id="h-programme">${esc(s.programme.title)}</h2><p class="lede">${esc(s.programme.sub)}</p>`;
export const faqHead = (s) => `<p class="eyebrow">${esc(s.faq.eyebrow)}</p><h2 id="h-faq">${esc(s.faq.title)}</h2><p class="lede">${esc(s.faq.sub)}</p>`;

export const arenaTiers = (s) =>
  list(s.ladder.levels, (l, i) => `<li data-step="${i}" data-metal="${l.name.split(' ')[0].toLowerCase()}"><span class="medal" aria-hidden="true">${l.name.split(' ')[1]}</span><strong>${esc(l.name)}</strong><span class="mono">${esc(l.badge)}</span></li>`);
export const tenureTabs = (s) =>
  list([s.committee.tenure, ...s.committee.pastTenures], (t, i) => `<button type="button" class="chip" data-tenure="${i}" aria-pressed="${!i}">${esc(t)}</button>`);
export const tenureEmpty = (s) => esc(s.committee.pastNote);
export const startupCards = (s) => {
  const l = s.launchpad;
  return `<ul class="rows rows--two"><li>${iconFor('startup')}<h2>${esc(l.guidelinesTitle)}</h2><p>${esc(l.guidelines)}</p>${kv(l.items)}</li><li>${iconFor('professionals')}<h2>${esc(l.portalTitle)}</h2><p>${esc(l.portal)}</p><p class="panel__actions">${link(l.cta)}</p></li></ul>`;
};
export const nutrientCards = (s) => {
  const n = s.nutrients;
  return `<ul class="rows rows--two"><li>${iconFor('nutrients')}<h2>${esc(n.howTitle)}</h2><p>${esc(n.how)}</p>${ticks(n.points)}</li><li>${iconFor('connect')}<h2>${esc(n.applyTitle)}</h2><p>${esc(n.apply)}</p><p class="panel__actions">${link(n.cta)}</p></li></ul>`;
};
export const iconToggle = () => panelToggle();
export const iconAudience = () => audienceIcon();
/** The nine circles turning round a hub; the quiz lights your matches. */
export const orbit = (s) =>
  `<div class="orbit" aria-hidden="true"><span class="orbit__hub">You</span><ul>${list(s.circles, (c, i) => `<li data-orbit="${c.id}" style="--i:${i};--n:${s.circles.length}"><span class="orbit__node">${iconFor(c.id)}<span>${esc(c.name)}</span></span></li>`)}</ul></div>`;

/* ---------- networking tools (fictional example profiles only) ---------- */
const opts = (items, label = (x) => x.label) => list(items, (x) => `<option value="${esc(x.id)}">${esc(label(x))}</option>`);
const field = (name, text, inner) => `<label class="field"><span class="label">${esc(text)}</span><select name="${name}">${inner}</select></label>`;
export const peopleForm = (s) => {
  const n = s.network, t = n.people;
  return `<p class="eyebrow">${esc(t.eyebrow)}</p><h2 class="panel__title" id="h-people">${esc(t.title)}</h2><p class="panel__sub">${esc(t.sub)}</p>
  <form class="tool-form" id="people-form">
    ${field('bg', t.bg, opts(n.backgrounds))}${field('goal', t.goal, opts(n.goals))}${field('city', t.city, opts([...s.cities, n.online], (c) => c.name))}
    <button class="btn" type="submit">${esc(t.submit)}</button>
  </form>
  <div id="people-out" class="people__out" aria-live="polite"></div>`;
};
const input = (name, text, ph, tag = 'input') =>
  `<label class="field"><span class="label">${esc(text)}</span>${tag === 'input' ? `<input name="${name}" placeholder="${esc(ph)}" autocomplete="${name === 'name' ? 'name' : 'off'}" maxlength="60">` : `<textarea name="${name}" rows="3" placeholder="${esc(ph)}"></textarea>`}</label>`;
const svgIcon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TOOL_ICONS = {
  chapter: '<path d="M22 9 12 5 2 9l10 4 10-4v6"/><path d="M6 10.6V16a6 3 0 0 0 12 0v-5.4"/>',
  brief: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8m8 4H8m8 4H8"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 10h5M7 14h3"/><path d="M15 12h3v3h-3z"/>',
  intro: '<path d="M4 5h16v11H10l-4 3.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  swap: '<path d="M4 8h13M14 5l3 3-3 3"/><path d="M20 16H7M10 13l-3 3 3 3"/>',
  roulette: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2.5M12.5 3.5v2.5"/>',
};
/** Abstract shapes stand in for faces: every person on the bench is an example. */
const SHAPES = ['<circle cx="12" cy="12" r="6.5"/>', '<path d="M12 5l7.5 13h-15z"/>', '<rect x="6" y="6" width="12" height="12" rx="1.5"/>', '<path d="M12 4l8 8-8 8-8-8z"/>', '<path d="M12 4.5l6.5 3.75v7.5L12 19.5l-6.5-3.75v-7.5z"/>', '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/>'];
export const peerShape = (id) => svgIcon(SHAPES[(Number(String(id).replace(/\D/g, '')) || 0) % SHAPES.length]);
const tablist = (label, tabs) => `<div class="bench__tabs" role="tablist" aria-label="${label}" aria-orientation="vertical">${list(tabs, (t, i) =>
  `<button type="button" role="tab" class="bench__tab" id="tab-${t.id}" aria-controls="${t.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${svgIcon(TOOL_ICONS[t.id])}<span class="bench__name">${esc(t.name)}</span><span class="bench__desc">${esc(t.desc)}</span></button>`)}</div>`;
export const benchTabs = (s) => tablist('Networking tools', s.network.bench.tabs);
export const campusTabs = (s) => tablist('Partnership requests', [['chapter', 'For colleges'], ['brief', 'For companies']].map(([id, desc]) => ({ id, desc, name: s.builders[id].eyebrow })));
export const benchPeers = (s) => {
  const n = s.network;
  return `<ul class="peers" aria-label="${esc(n.bench.peers)}">${list(n.bench.peerIds, (id) => {
    const p = n.profiles.find((x) => x.id === id);
    return `<li><button type="button" class="peer" data-intro="${p.id}" aria-label="${esc(`${n.exampleLabel}: ${p.role}. ${n.people.intro}`)}">${peerShape(p.id)}<span><b>${esc(n.exampleLabel)}</b>${esc(p.role)}</span></button></li>`;
  })}</ul>`;
};
export const cardTool = (s) => {
  const c = s.network.card, f = c.fields, p = c.placeholders;
  return `<div class="bench__in">
    <form class="tool-form bench__form" id="card-form">${['name', 'role', 'help', 'seek', 'city'].map((k) => input(k, f[k], p[k])).join('')}</form>
  </div>
  <div class="bench__out" data-lenis-prevent>
    <div class="ncard__stage"><article class="ncard" id="ncard" aria-label="Card preview">
      <p class="ncard__brand">InteractUp</p>
      <h3 class="ncard__name" data-f="name">${esc(p.name)}</h3><p class="ncard__role"><span data-f="role">${esc(p.role)}</span> · <span data-f="city">${esc(p.city)}</span></p>
      <dl class="ncard__kv"><div><dt>${esc(f.help)}</dt><dd data-f="help">${esc(p.help)}</dd></div><div><dt>${esc(f.seek)}</dt><dd data-f="seek">${esc(p.seek)}</dd></div></dl>
      <figure class="ncard__qr"><div id="ncard-qr"></div><figcaption>${esc(c.scan)}</figcaption></figure>
    </article></div>
    <p class="sr-only" id="card-say" aria-live="polite"></p>
    <p class="bench__actions"><button type="button" class="btn" id="card-png">${esc(c.download)}</button><button type="button" class="btn btn--ghost" id="card-copy">${esc(c.copy)}</button></p>
    <p class="fine" id="card-status" role="status"></p>
  </div>`;
};
export const introTool = (s) => {
  const n = s.network, t = n.intro, place = (id) => s.cities.find((c) => c.id === id)?.name;
  return `<div class="bench__in">
    <form class="tool-form bench__form" id="intro-form">
      <label class="field"><span class="label">${esc(t.to)}</span><select name="to">
        <optgroup label="${esc(t.profilesGroup)}">${list(n.profiles, (p) => `<option value="${p.id}">${esc(`${p.role}, ${place(p.city)}`)}</option>`)}</optgroup>
        <optgroup label="${esc(t.rolesGroup)}">${list(n.backgrounds, (b) => `<option value="bg:${b.id}">${esc(b.label)}</option>`)}</optgroup>
      </select></label>
      ${input('ask', t.ask, t.askPh)}${input('interest', t.interest, t.interestPh)}
      <fieldset class="field tones"><legend class="label">${esc(t.tone)}</legend>${list(Object.entries(n.tones), ([k, v], i) => `<label class="tone"><input type="radio" name="tone" value="${k}"${i ? '' : ' checked'}> ${esc(v.label)}</label>`)}</fieldset>
    </form>
    <p class="fine" id="intro-sign" hidden>${esc(t.noName)} <button type="button" class="textlink" id="intro-add-name">${esc(t.addName)}</button></p>
  </div>
  <div class="bench__out" data-lenis-prevent>
    <div class="chat__peer" id="intro-peer"></div>
    <textarea class="chat__bubble" id="intro-text" rows="8" aria-label="${esc(t.message)}"></textarea>
    <p class="sr-only" id="intro-say" aria-live="polite"></p>
    <p class="bench__actions"><button type="button" class="btn" id="intro-copy">${esc(t.copy)}</button><button type="button" class="btn btn--ghost" id="intro-li">${esc(t.linkedin)}</button><a class="btn btn--ghost" id="intro-mail" href="mailto:">${esc(t.email)}</a></p>
    <p class="fine" id="intro-status" role="status"></p>
  </div>`;
};
const chips = (name, skills) => `<div class="pick__col" role="group" aria-labelledby="${name}-label">${list(skills, (k) => `<button type="button" class="chip" aria-pressed="false" data-${name}="${esc(k)}">${esc(k)}</button>`)}</div>`;
export const swapTool = (s) => {
  const t = s.network.swap;
  return `<div class="bench__in">
    <div class="swap__pick"><div><h3 class="label" id="teach-label">${esc(t.teach)}</h3>${chips('teach', s.network.skills)}</div><div><h3 class="label" id="learn-label">${esc(t.learn)}</h3>${chips('learn', s.network.skills)}</div></div>
  </div>
  <div class="bench__out" data-lenis-prevent>
    <p class="swap__legend" aria-hidden="true"><span>${esc(t.youTeach)}</span><span>${esc(t.theyTeach)}</span></p>
    <div id="swap-out"></div>
    <p class="swap__say" id="swap-say" aria-live="polite">${esc(t.hint)}</p>
    <textarea class="swap__msg" rows="4" aria-label="${esc(t.messageLabel)}" hidden></textarea>
    <p class="bench__actions"><button type="button" class="btn" id="swap-propose" disabled>${esc(t.propose)}</button></p>
    <p class="fine" id="swap-status" role="status"></p>
  </div>`;
};
export const rouletteTool = (s) => {
  const t = s.network.roulette;
  return `<div class="bench__in bench__in--spin">
    <button type="button" class="spin" id="spin">${svgIcon('<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>')}<span>${esc(t.spin)}</span></button>
    <p class="fine">${esc(t.sub)}</p>
  </div>
  <div class="bench__out" data-lenis-prevent>
    <div class="roulette__pair" aria-hidden="true"><span class="roulette__seat" id="seat-a">${esc(t.seatA)}</span><span class="roulette__meets">${esc(t.meets)}</span><span class="roulette__seat" id="seat-b">${esc(t.seatB)}</span></div>
    <div id="roulette-out" aria-live="polite"></div>
    <p class="roulette__prompt" id="roulette-prompt">${esc(t.idle)}</p>
    <h3 class="label">${esc(t.agenda)}</h3>
    <ol class="agenda">${list(s.network.agenda, ([when, what]) => `<li><span>${esc(when)}</span>${esc(what)}</li>`)}</ol>
    <p class="bench__actions"><button type="button" class="btn" id="spin-copy" hidden>${esc(t.copy)}</button><button type="button" class="btn btn--ghost" id="spin-again" hidden>${esc(t.respin)}</button></p>
    <p class="fine" id="roulette-status" role="status"></p>
  </div>`;
};
/** Role network for the map's "Connections" view: nodes on a ring, a line for each typical introduction. */
export const roleGraph = (s) => {
  const n = s.network, g = n.graph, edges = introGraph(n);
  const at = Object.fromEntries(n.backgrounds.map((b, i) => { const a = (i / n.backgrounds.length) * Math.PI * 2 - Math.PI / 2; return [b.id, { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38 }]; }));
  return `<div class="rolegraph" id="rolegraph" hidden><h3 class="label">${esc(g.title)}</h3><p class="fine">${esc(g.sub)}</p>
  <div class="rolegraph__plot"><svg viewBox="0 0 100 100" aria-hidden="true">${list(edges, (e) => `<line data-a="${e.a}" data-b="${e.b}" x1="${at[e.a].x.toFixed(1)}" y1="${at[e.a].y.toFixed(1)}" x2="${at[e.b].x.toFixed(1)}" y2="${at[e.b].y.toFixed(1)}"/>`)}</svg>
  ${list(n.backgrounds, (b) => `<button type="button" class="rolegraph__node" data-role="${b.id}" style="--x:${at[b.id].x.toFixed(1)}%;--y:${at[b.id].y.toFixed(1)}%">${esc(b.label)}</button>`)}</div>
  <p class="rolegraph__say" id="rolegraph-say" aria-live="polite">${esc(g.hint)}</p></div>`;
};
export const graphToggle = (s) => `<div class="seg" role="group" aria-label="Map view"><button type="button" id="graph-cities" aria-pressed="true">${esc(s.network.graph.cities)}</button><button type="button" id="graph-toggle" aria-pressed="false" aria-controls="rolegraph">${esc(s.network.graph.connections)}</button></div>`;
const key = (view, items) => `<ul class="legend legend--${view}" aria-label="Legend">${list(items, ([mark, text]) => `<li><span class="legend__${mark}" aria-hidden="true"></span>${text}</li>`)}</ul>`;
export const mapLegend = () => key('cities', [['city', 'City'], ['line', 'Connection'], ['match', 'Your people match']]) +
  key('graph', [['line', 'Chain from you'], ['link', 'Typical introduction'], ['city', 'You'], ['match', 'Your people match']]);
// every city as a plain button beside the map, so none depends on where the 3D camera happens to put its label
export const cityList = (s) => list([...s.cities, s.network.hubs], (c) => `<button type="button" class="chip city-chip" data-city="${c.id}" aria-pressed="false">${esc(c.name)}</button>`);
/** Chapter request and partnership brief share one form shape (data/site.json builders). */
export const builder = (b, id) => `<div class="bench__in"><h2 class="panel__title">${esc(b.title)}</h2><p class="panel__sub">${esc(b.sub)}</p>
  <form class="tool-form bench__form" id="${id}-form" data-builder="${id}">${list(b.fields, (f) =>
    f.type === 'text' ? input(f.name, f.label, f.ph)
    : `<fieldset class="field opts"><legend class="label">${esc(f.label)}</legend>${list(f.options, (o, i) => `<label class="tone"><input type="${f.type === 'check' ? 'checkbox' : 'radio'}" name="${f.name}" value="${esc(o)}"${f.type === 'radio' && !i ? ' checked' : ''}> ${esc(o)}</label>`)}</fieldset>`)}</form></div>
  <div class="bench__out"><p class="label">${esc(b.preview)}</p><article class="doc" id="${id}-doc" aria-live="polite"></article>
  <p class="bench__actions"><button type="button" class="btn" data-copy>${esc(b.copy)}</button><a class="btn btn--ghost" data-mail href="mailto:">${esc(b.email)}</a>${b.final ? `<a class="textlink" data-final target="_blank" rel="noopener" href="#">${esc(b.final)}</a>` : ''}</p>
  <p class="fine" role="status" data-status></p></div>`;
export const chapterTool = (s) => builder(s.builders.chapter, 'chapter');
export const briefTool = (s) => builder(s.builders.brief, 'brief');
export const pitchCheck = (s) => {
  const p = s.pitchCheck;
  return `<p class="eyebrow">${esc(p.eyebrow)}</p><h2 class="panel__title" id="h-pitch">${esc(p.title)}</h2><p class="panel__sub">${esc(p.sub)}</p>
  <div class="pitch__grid"><fieldset class="pitch__list"><legend class="sr-only">${esc(p.title)}</legend>${list(p.items, (x, i) => `<label class="pitch__item"><input type="checkbox" value="${i}"> <span>${esc(x)}</span></label>`)}</fieldset>
  <div class="pitch__score"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="pitch__arc" cx="60" cy="60" r="52" pathLength="100"/></svg>
  <p class="pitch__num"><span id="pitch-num">0</span><small>%</small></p><p class="label">${esc(p.scoreLabel)}</p></div></div>
  <p class="pitch__say" id="pitch-say" role="status">${esc(p.levels[0][1])}</p>
  <p class="panel__actions"><a class="btn" href="${esc(s.links.pitchForm)}" target="_blank" rel="noopener">${esc(p.cta)}</a></p>`;
};
export const galleryInvite = (s) => {
  const v = s.invite, href = esc(`https://wa.me/${s.links.teamNumber}?text=${encodeURIComponent(v.galleryMsg)}`);
  return `<p class="invite invite--empty" id="gallery-empty" hidden>${esc(v.galleryEmpty)} <a class="textlink" href="${href}" target="_blank" rel="noopener">${esc(v.galleryCta)}</a></p>
  <div class="invite"><h3 class="panel__title">${esc(v.galleryTitle)}</h3><p>${esc(v.galleryBody)}</p><a class="btn btn--small" href="${href}" target="_blank" rel="noopener">${esc(v.galleryCta)}</a></div>`;
};
export const ticker = (s) => {
  const t = s.network.ticker;
  return `<div class="ticker" role="group" aria-label="${esc(t.label)}"><span class="tag">${esc(t.label)}</span><p class="ticker__line" id="ticker-line" aria-live="off"></p><button type="button" class="ticker__btn" id="ticker-btn" aria-pressed="false">${esc(t.pause)}</button><span class="fine">${esc(t.note)}</span></div>`;
};
