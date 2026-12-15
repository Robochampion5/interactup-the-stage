// Pure HTML-string renderers. Run at build time (vite.config.js) and in the browser
// (audience rewiring), so they must not touch the DOM.

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const isConfirmed = (v) => v != null && !String(v).startsWith('[confirm');
const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '');
const link = (l, cls = 'btn') => `<a class="${cls}" href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)}</a>`;

/** Lat/lon to 0–1 map space. Shared by the SVG map and the 3D map so they agree. */
export const BOUNDS = { lonMin: 64, lonMax: 96, latMin: 6, latMax: 35 }; // padded so edge labels fit
export function mapXY(lat, lon) {
  return {
    x: (lon - BOUNDS.lonMin) / (BOUNDS.lonMax - BOUNDS.lonMin),
    y: 1 - (lat - BOUNDS.latMin) / (BOUNDS.latMax - BOUNDS.latMin),
  };
}

export const navLinks = (s) => s.nav.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('');

export const actBar = (s) =>
  `<ol class="acts__segs" aria-hidden="true">${s.acts.map((a) => `<li data-seg="${a.n - 1}"></li>`).join('')}</ol>` +
  `<p class="acts__label"><span class="acts__n">Act 1 of ${s.acts.length}</span> <span class="acts__name">${esc(s.acts[0].name)}</span></p>`;

export const audienceOptions = (s) =>
  Object.entries(s.audiences).map(([k, a]) => `<option value="${k}">${esc(a.label)}</option>`).join('');

export const navCta = (s) => link(s.audiences.student.navCta, 'btn btn--small');

export const heroSub = (s) => esc(s.audiences.student.heroSub);

export const doorButtons = (s) =>
  Object.entries(s.audiences)
    .map(([k, a]) => `<button type="button" class="door" data-door="${k}" aria-pressed="false"><span class="door__label">${esc(a.label)}</span><span class="door__line">${esc(a.door)}</span></button>`)
    .join('');

export function paths(a) {
  return `<h3 class="panel__title">${esc(a.pathTitle)}</h3>
  <div class="paths">${a.paths.map((p) => `<div><h4>${esc(p.title)}</h4><ul class="ticks">${p.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
  <p class="panel__actions">${link(a.next)}</p>`;
}
export const pathsDefault = (s) => paths(s.audiences.student);

export const firstTopic = (s) => esc(s.booth.topics[0].text);

export const ladderSteps = (s) =>
  Array.from({ length: s.ladder.steps }, (_, i) => `<li data-step="${i}"></li>`).join('');

export const quiz = (s) =>
  s.quiz
    .map((q, qi) => `<fieldset class="quiz__q" data-q="${qi}"${qi ? ' hidden' : ''}>
      <legend><span class="quiz__count">Question ${qi + 1} of ${s.quiz.length}</span> ${esc(q.q)}</legend>
      <div class="choices">${q.options.map((o) => `<label class="choice"><input type="radio" name="q-${q.id}" value="${o.tag}"><span>${esc(o.label)}</span></label>`).join('')}</div>
    </fieldset>`)
    .join('');

export const categoryFilters = (s) =>
  `<button type="button" class="chip" aria-pressed="true" data-cat="all">All ${s.initiatives.length}</button>` +
  s.categories.map((c) => `<button type="button" class="chip" aria-pressed="false" data-cat="${c.id}">${esc(c.name)}</button>`).join('');

export const programme = (s) =>
  s.initiatives
    .map((i) => `<li data-cat="${i.category}" id="init-${i.id}"><h4>${esc(i.name)}</h4><p>${esc(i.line)}</p></li>`)
    .join('');

export const cityButtons = (s) =>
  s.cities
    .map((c) => {
      const { x, y } = mapXY(c.lat, c.lon);
      return `<button type="button" class="city${c.side === 'left' ? ' city--left' : ''}"${c.side ? ` data-side="${c.side}"` : ''} data-city="${c.id}" aria-pressed="false" style="--x:${(x * 100).toFixed(1)}%;--y:${(y * 100).toFixed(1)}%"><span class="city__dot" aria-hidden="true"></span><span class="city__name">${esc(c.name)}</span></button>`;
    })
    .join('');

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

export const tracks = (s) => s.tracks.map((t) => `<li><h4>${esc(t.name)}</h4><p>${esc(t.line)}</p></li>`).join('');
export const tierHubs = (s) => esc(s.tierHubs);

const cityOptions = (s) => s.cities.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('') + '<option value="other">Another city</option>';
export const campusCityOptions = cityOptions;
export const briefCityOptions = cityOptions;
export const campusSizeOptions = (s) => s.campusSizes.map((z) => `<option>${esc(z)}</option>`).join('');
export const interestChecks = (s) =>
  s.categories.map((c) => `<label class="choice"><input type="checkbox" name="interests" value="${c.id}"><span>${esc(c.name)}</span></label>`).join('');
export const benefitChecks = (s) =>
  s.benefits.map((b) => `<label class="choice choice--rich"><input type="checkbox" name="benefits" value="${b.id}"><span><strong>${esc(b.name)}</strong> ${esc(b.line)}</span></label>`).join('');
export const partnerTypeChecks = (s) =>
  s.partnerTypes.map((t) => `<label class="choice choice--rich"><input type="checkbox" name="types" value="${t.id}"><span><strong>${esc(t.name)}</strong> ${esc(t.line)}</span></label>`).join('');
export const budgetOptions = (s) => s.budgetBands.map((b) => `<option>${esc(b)}</option>`).join('');
export const launchpadItems = (s) => s.launchpad.items.map((i) => `<li>${esc(i)}</li>`).join('');
export const checklist = (s) =>
  s.launchpad.checklist.map((c, i) => `<label class="choice"><input type="checkbox" name="ready" value="${i}"><span>${esc(c)}</span></label>`).join('');
export const pitchForm = (s) => esc(s.links.pitchForm);

export const announcements = (s) =>
  s.announcements.length
    ? s.announcements
        .map((a) => `<li><p class="note__date">${isConfirmed(a.date) ? esc(a.date) : 'Ongoing'}</p><h4>${esc(a.title)}</h4><p>${esc(a.line)}</p>${link(a.cta, 'textlink')}</li>`)
        .join('')
    : '<li class="empty">Nothing new this week. Announcements land in the WhatsApp community first.</li>';

export const faq = (s) =>
  s.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

export const closeLine = (s) => esc(s.audiences.student.closeLine);
export const closeCta = (s) => link(s.audiences.student.closeCta);

export function contactLinks(s) {
  const L = s.links;
  const items = [
    isConfirmed(L.email) && { label: L.email, href: `mailto:${L.email}` },
    { label: 'WhatsApp community', href: L.whatsappCommunity },
    { label: 'Message the team on WhatsApp', href: L.whatsappTeam },
    { label: 'Instagram', href: L.instagram },
    { label: 'LinkedIn', href: L.linkedin },
    { label: 'Pitch deck form', href: L.pitchForm },
  ].filter(Boolean);
  return items.map((i) => `<li>${link(i, 'textlink')}</li>`).join('');
}

export const motto = (s) => esc(s.org.motto);
export const year = () => String(new Date().getFullYear());

export function jsonLd(s) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: s.org.name,
    url: s.org.url,
    slogan: s.org.tagline,
    description: s.org.description,
    areaServed: 'IN',
    knowsAbout: ['Public speaking', 'Debate', 'Leadership', 'Career skills', 'Startups'],
    logo: `${s.org.url}/favicon.svg`,
    sameAs: [s.links.instagram, s.links.linkedin],
    ...(isConfirmed(s.links.email) ? { email: s.links.email } : {}),
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script><script type="application/ld+json">${JSON.stringify(faqLd)}</script>`;
}
