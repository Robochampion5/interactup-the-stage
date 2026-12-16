// Pure matching rules for the networking tools. No DOM; tested in match.test.js.

const cityName = (net, cities, id) => (id === net.online.id ? null : cities.find((c) => c.id === id)?.name);

/** Up to three example profiles for { bg, goal, city }, each with a one-line reason. */
export function findPeople(net, cities, { bg, goal, city }) {
  const g = net.goals.find((x) => x.id === goal);
  const here = cityName(net, cities, city);
  return net.profiles
    .map((p, i) => {
      const offers = p.offers.includes(goal), both = g.mutual && p.seeks.includes(goal);
      const seeking = !g.mutual && p.seeks.includes(goal) && !offers; // they want what you may give
      const same = here && p.city === city;
      const score = (offers || both ? 3 : 0) + (seeking ? 2 : 0) + (same ? 2 : 0) + (p.bg !== bg ? 1 : 0) - i / 100;
      const where = same ? ` in ${here}` : '';
      const reason = both ? `You both want ${g.want}${where}`
        : offers ? `They offer ${g.offer}${where}`
        : seeking ? `They are looking for ${g.want}${where}, which you may offer`
        : same ? `Also in ${here}, working as a ${p.role.toLowerCase()}`
        : `A ${p.role.toLowerCase()}: a background different from yours`;
      return { profile: p, score, reason, city: cities.find((c) => c.id === p.city)?.name };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

/** The initiatives that fit a goal and background best, highest first. */
export function rankInitiatives(net, items, { bg, goal }) {
  const weights = { ...net.goals.find((x) => x.id === goal).initiatives };
  const fit = net.backgroundInitiative[bg];
  weights[fit] = (weights[fit] || 0) + 1;
  return items
    .filter((i) => weights[i.id])
    .sort((a, b) => weights[b.id] - weights[a.id] || items.indexOf(a) - items.indexOf(b))
    .slice(0, 3);
}

/** Profiles who teach what you want to learn and want to learn what you teach. */
export function skillSwaps(profiles, { teach, learn }) {
  return profiles
    .map((p) => ({ profile: p, gives: p.teach.filter((s) => learn.includes(s)), takes: p.learn.filter((s) => teach.includes(s)) }))
    .filter((m) => m.gives.length && m.takes.length)
    .sort((a, b) => b.gives.length + b.takes.length - (a.gives.length + a.takes.length))
    .slice(0, 3);
}

/** Fills {to} {me} {ask} {interest} {name}; a blank field keeps a readable placeholder. */
export const fillTemplate = (text, v) => text.replace(/\{(\w+)\}/g, (m, k) => (v[k] || '').trim() || `[${k}]`);

/** After a booth round: which circle to join and which kind of person to talk to next. */
export const meetNext = (meet, score) => meet.rules.find((r) => r.when === 'always' || score[r.when] < r.below);

/** Typical introductions between backgrounds: someone in a offers what someone in b is looking for. */
export function introGraph(net) {
  const edges = new Map(); // "a|b" sorted → goal ids
  const add = (a, b, g) => { if (a === b) return; const k = [a, b].sort().join('|'); edges.set(k, [...new Set([...(edges.get(k) || []), g])]); };
  for (const g of net.goals) for (const p of net.profiles) for (const q of net.profiles) {
    if (p.offers.includes(g.id) && q.seeks.includes(g.id)) add(p.bg, q.bg, g.id);
  }
  return [...edges].map(([k, goals]) => ({ a: k.split('|')[0], b: k.split('|')[1], goals }));
}

/** Shortest chain of introductions from one background to another (breadth-first). */
export function introPath(edges, from, to) {
  const prev = new Map([[from, null]]), queue = [from];
  while (queue.length) {
    const x = queue.shift();
    if (x === to) break;
    for (const e of edges) {
      const y = e.a === x ? e.b : e.b === x ? e.a : null;
      if (y && !prev.has(y)) { prev.set(y, x); queue.push(y); }
    }
  }
  if (!prev.has(to)) return null;
  const path = [];
  for (let x = to; x !== null; x = prev.get(x)) path.unshift(x);
  return path;
}
