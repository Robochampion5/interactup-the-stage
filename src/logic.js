// Pure functions behind the interactive modules. No DOM; tested in logic.test.js.
// Rules mirror the live interactup.in app.js unless a comment says otherwise.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const words = (text) => (text.toLowerCase().match(/[a-z0-9']+/g) || []);

/**
 * Booth scorecard. Every number is an estimate from a browser transcript:
 * pace and fillers are counted; fluency and relevance are heuristics.
 */
export function scoreTalk({ text, seconds, topic, fillers, typed = false }) {
  const w = words(text);
  const n = w.length;
  const joined = ` ${w.join(' ')} `;
  const fillerWords = {};
  let fillerCount = 0;
  for (const f of fillers) {
    const hits = joined.split(` ${f} `).length - 1;
    if (hits) { fillerWords[f] = hits; fillerCount += hits; }
  }
  let repeats = 0;
  for (let i = 1; i < n; i++) if (w[i] === w[i - 1]) repeats++;

  const mins = Math.max(seconds, 1) / 60;
  const wpm = Math.round(n / mins);
  // typed answers have no real pace, so pace neither costs points nor earns a tip
  const pacePenalty = typed ? 0 : wpm < 110 ? (110 - wpm) * 0.4 : wpm > 165 ? (wpm - 165) * 0.5 : 0;
  const shortPenalty = n < 20 ? (20 - n) * 2.5 : 0;
  const fluency = n ? Math.round(clamp(100 - (fillerCount / n) * 300 - repeats * 4 - Math.min(pacePenalty, 40) - shortPenalty, 0, 100)) : 0;

  const said = new Set(w);
  const hits = topic.keywords.filter((k) => (k.length <= 3 ? said.has(k) : w.some((x) => x.startsWith(k.slice(0, 5))))).length;
  const relevance = n ? Math.round(clamp((hits / Math.min(4, topic.keywords.length)) * 100, 0, 100)) : 0;

  const tips = [];
  if (!n) tips.push('We heard nothing. Check your mic, or type what you would say.');
  else {
    if (fillerCount >= 2) tips.push(`Swap "${Object.keys(fillerWords)[0]}" for a one-beat pause. Silence sounds more confident than filler.`);
    if (typed) { /* no pace advice */ } else if (wpm > 165) tips.push('You are rushing. Aim for about 130 words a minute.');
    else if (wpm < 100) tips.push('Long gaps. Try opening with one sentence you have ready: "Here is what I think about…"');
    if (relevance < 50) tips.push('Name the topic in your first sentence so listeners know where you are going.');
    if (!tips.length) tips.push('Clean round. Next time, end on one line people will remember.');
  }
  return { words: n, wpm, fillers: fillerCount, fillerWords, fluency, relevance, tips };
}

/**
 * Streak simulator (live rules): a win climbs one level; a loss zeroes the streak count
 * but keeps the level, and the next win "reclaims" it without climbing.
 * level -1 is Newcomer. `event` names what happened, for the feed line.
 */
export const LADDER_START = { level: -1, streak: 0, reclaim: false, event: null };
export function ladderStep(s, action, max) {
  if (action === 'reset') return { ...LADDER_START, event: 'reset' };
  if (action === 'win') {
    if (s.reclaim) return { level: s.level, streak: 1, reclaim: false, event: 'reclaimed' };
    const level = Math.min(s.level + 1, max - 1);
    return { level, streak: s.streak + 1, reclaim: false, event: level === s.level ? 'held-max' : 'promoted' };
  }
  if (action === 'loss') return { level: s.level, streak: 0, reclaim: s.level >= 0, event: s.level >= 0 ? 'defended' : 'lost-newcomer' };
  return s;
}

/** Find your circle (live rule): priority decides first; otherwise the profile does. */
export function recommend(quiz, circles, { profile, priority }) {
  const ids = quiz.byPriority[priority] || quiz.byProfile[profile] || quiz.byProfile.other;
  return circles.filter((c) => ids.includes(c.id));
}

/** LinkedIn post builder: the live templates with the member's one-line win dropped in. */
export const buildPost = (template, win, fallback) => template.replaceAll('{win}', win.trim() || fallback);

/** Immersion estimator: starting rate × days × students. */
export const estimate = (rate, students, days) => ({ perStudent: rate * days, total: rate * days * students });
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

/** Immersion proposal: the live WhatsApp message, field for field. */
export function proposalMessage({ univ, coord, phone, email, cohort, days, month }, rate) {
  return [
    'New InteractUp Immersion Inquiry',
    `Institution: ${univ}`,
    `Coordinator: ${coord} (${phone}, ${email})`,
    `Cohort: ${cohort} students | Duration: ${days} days`,
    `Preferred Month: ${month || 'Upcoming Term'}`,
    `Starting Estimate: ${inr(cohort * days * rate)}`,
  ].join('\n');
}

export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
