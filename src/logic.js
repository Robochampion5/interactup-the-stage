// Pure functions behind the interactive modules. No DOM; tested in logic.test.js.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const words = (text) => (text.toLowerCase().match(/[a-z0-9']+/g) || []);

/**
 * Booth scorecard. Every number is an estimate from a browser transcript:
 * pace and fillers are counted; fluency and relevance are heuristics.
 */
export function scoreTalk({ text, seconds, topic, fillers }) {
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
  const pacePenalty = wpm < 110 ? (110 - wpm) * 0.4 : wpm > 165 ? (wpm - 165) * 0.5 : 0;
  const shortPenalty = n < 20 ? (20 - n) * 2.5 : 0;
  const fluency = n ? Math.round(clamp(100 - (fillerCount / n) * 300 - repeats * 4 - Math.min(pacePenalty, 40) - shortPenalty, 0, 100)) : 0;

  const said = new Set(w);
  const hits = topic.keywords.filter((k) => (k.length <= 3 ? said.has(k) : w.some((x) => x.startsWith(k.slice(0, 5))))).length;
  const relevance = n ? Math.round(clamp((hits / Math.min(4, topic.keywords.length)) * 100, 0, 100)) : 0;

  const tips = [];
  if (!n) tips.push('We heard nothing. Check your mic, or type what you would say.');
  else {
    if (fillerCount >= 2) tips.push(`Swap "${Object.keys(fillerWords)[0]}" for a one-beat pause. Silence sounds more confident than filler.`);
    if (wpm > 165) tips.push('You are rushing. Aim for about 130 words a minute.');
    else if (wpm < 100) tips.push('Long gaps. Try opening with one sentence you have ready: "Here is what I think about…"');
    if (relevance < 50) tips.push('Name the topic in your first sentence so listeners know where you are going.');
    if (!tips.length) tips.push('Clean round. Next time, end on one line people will remember.');
  }
  return { words: n, wpm, fillers: fillerCount, fillerWords, fluency, relevance, tips };
}

/** Streak ladder: a loss pauses the streak, never resets it. */
export function ladderStep(state, action) {
  if (action === 'reset') return { streak: 0, paused: false, history: [] };
  const history = [...state.history, action].slice(-8);
  if (action === 'win') return { streak: state.streak + 1, paused: false, history };
  if (action === 'loss') return { ...state, paused: state.streak > 0, history };
  return state;
}
export const levelFor = (levels, streak) => levels.reduce((cur, l) => (streak >= l.at ? l : cur), levels[0]);

/** Find your circle: tags from three answers; the "want" answer counts double. */
export function recommend(initiatives, [who, want, time], count = 3) {
  return initiatives
    .map((it, order) => ({ it, order, score: (it.tags.includes(who) ? 2 : 0) + (it.tags.includes(want) ? 3 : 0) + (it.tags.includes(time) ? 1 : 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, count)
    .map((r) => r.it);
}

export function campusRequest({ college, city, size, interests, benefits, contact }) {
  return [
    `Chapter request: ${college || '[college name]'}`,
    `City: ${city}`,
    `Campus size: ${size}`,
    `Students care most about: ${interests.length ? interests.join(', ') : 'not specified'}`,
    `Benefits wanted first: ${benefits.length ? benefits.join(', ') : 'happy to discuss'}`,
    contact ? `Contact: ${contact}` : null,
    '',
    'Please send the next steps for opening an InteractUp chapter on our campus.',
  ].filter((l) => l !== null).join('\n');
}

export function partnerBrief({ org, types, city, budget, when, note }) {
  return [
    `Partnership brief: ${org || '[company]'}`,
    `Looking for: ${types.length ? types.join(', ') : 'open to suggestions'}`,
    `City: ${city}`,
    `Budget band: ${budget}`,
    `Timing: ${when || 'flexible'}`,
    note ? `Notes: ${note}` : null,
  ].filter(Boolean).join('\n');
}
