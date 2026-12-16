import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildPost, estimate, inr, LADDER_START, ladderStep, proposalMessage, recommend, scoreTalk } from './logic.js';
import * as R from './render.js';

const site = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url), 'utf8'));
const topic = { keywords: ['exam', 'open', 'book', 'memory'] };
const fillers = site.booth.fillers;

test('score: counts fillers incl. multi-word, pace and relevance', () => {
  const text = 'Um I think open book exams are fair, you know, because memory is not understanding. Like, um, a book helps.';
  const r = scoreTalk({ text, seconds: 10, topic, fillers });
  assert.equal(r.words, 20);
  assert.equal(r.wpm, 120);
  assert.equal(r.fillerWords.um, 2);
  assert.equal(r.fillerWords['you know'], 1);
  assert.equal(r.fillers, 4);
  assert.equal(r.relevance, 100);
  assert.ok(r.fluency < 100 && r.fluency > 0);
});

test('score: silence scores zero and says why', () => {
  const r = scoreTalk({ text: '', seconds: 30, topic, fillers });
  assert.equal(r.fluency, 0);
  assert.equal(r.relevance, 0);
  assert.match(r.tips[0], /heard nothing/);
});

test('ladder: live rules — win climbs, loss zeroes streak but keeps level, next win reclaims without climbing', () => {
  const max = site.ladder.levels.length;
  let s = ladderStep(LADDER_START, 'loss', max);
  assert.deepEqual([s.level, s.reclaim, s.event], [-1, false, 'lost-newcomer']);
  s = ladderStep(s, 'win', max); s = ladderStep(s, 'win', max);
  assert.deepEqual([s.level, s.streak, s.event], [1, 2, 'promoted']);
  s = ladderStep(s, 'loss', max);
  assert.deepEqual([s.level, s.streak, s.reclaim], [1, 0, true]);
  s = ladderStep(s, 'win', max);
  assert.deepEqual([s.level, s.streak, s.reclaim, s.event], [1, 1, false, 'reclaimed']);
  for (let i = 0; i < 10; i++) s = ladderStep(s, 'win', max);
  assert.deepEqual([s.level, s.event], [max - 1, 'held-max']);
  assert.deepEqual(ladderStep(s, 'reset', max).level, -1);
});

test('quiz: priority wins over profile; profile decides otherwise (live rule)', () => {
  const ids = (a) => recommend(site.quiz, site.circles, a).map((c) => c.id);
  assert.deepEqual(ids({ profile: 'founder', priority: 'speaking' }), ['fluency-sessions', 'theatre-group', 'weekend-sessions']);
  assert.deepEqual(ids({ profile: 'founder', priority: 'business' }), ['linkedin-branding', 'startup-group', 'blueprint-syndicate']);
  assert.deepEqual(ids({ profile: 'creative', priority: 'valuation' }), ['connect-circle', 'weekend-sessions']);
});

test('immersion + posts: estimator, WhatsApp message and post template', () => {
  assert.deepEqual(estimate(3000, 20, 2), { perStudent: 6000, total: 120000 });
  assert.equal(inr(120000), '₹1,20,000');
  const msg = proposalMessage({ univ: 'X University', coord: 'Dr A', phone: '99', email: 'a@x.in', cohort: 40, days: 3, month: '' }, 3000);
  assert.match(msg, /Institution: X University[\s\S]*Cohort: 40 students \| Duration: 3 days[\s\S]*Upcoming Term[\s\S]*₹3,60,000/);
  assert.match(buildPost('Win: "{win}"', '  ', 'fallback'), /"fallback"/);
});

test('data: quiz targets exist; every renderer is placeholder-free', () => {
  const ids = new Set(site.circles.map((c) => c.id));
  for (const list of [...Object.values(site.quiz.byPriority), ...Object.values(site.quiz.byProfile)]) list.forEach((id) => assert.ok(ids.has(id), id));
  assert.equal(site.programme.items.length, 13);
  assert.equal(site.committee.members.length, 14);
  for (const [name, fn] of Object.entries(R)) {
    if (typeof fn !== 'function' || fn.length !== 1 || ['esc', 'isConfirmed', 'paths', 'link', 'circleCard', 'trackDetail', 'gameDetail', 'dayPanel'].includes(name)) continue;
    assert.ok(!String(fn(site)).includes('[confirm'), `${name} leaks a [confirm] placeholder`);
  }
});

test('typed answers: no pace penalty or pace tip', () => {
  const topic = { keywords: ['festival'] };
  const r = scoreTalk({ text: 'My hometown deserves a festival because the food and the people celebrate everything together every single year.', seconds: 1, topic, fillers: ['um'], typed: true });
  assert.ok(!r.tips.some((t) => /rushing|gaps/.test(t)));
  assert.ok(r.fluency > 60);
});
