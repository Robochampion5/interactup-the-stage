import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { campusRequest, ladderStep, levelFor, partnerBrief, recommend, scoreTalk } from './logic.js';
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

test('ladder: a loss pauses and keeps the streak; next win resumes', () => {
  let s = { streak: 0, paused: false, history: [] };
  s = ladderStep(s, 'win'); s = ladderStep(s, 'win');
  s = ladderStep(s, 'loss');
  assert.deepEqual([s.streak, s.paused], [2, true]);
  s = ladderStep(s, 'win');
  assert.deepEqual([s.streak, s.paused], [3, false]);
  assert.equal(levelFor(site.ladder.levels, 3).name, site.ladder.levels[1].name);
  assert.equal(ladderStep(s, 'reset').streak, 0);
});

test('quiz: founder + startups recommends startup initiatives first', () => {
  const r = recommend(site.initiatives, ['founder', 'startups', 'weekly']);
  assert.equal(r[0].id, 'blueprint');
  assert.ok(r.some((i) => i.id === 'startupgroup'));
  assert.equal(r.length, 3);
});

test('builders: summaries carry the inputs', () => {
  assert.match(campusRequest({ college: 'X College', city: 'Pune', size: 'Under 1,000 students', interests: [], benefits: ['Internships'], contact: '' }), /X College[\s\S]*Internships/);
  assert.match(partnerBrief({ org: 'Acme', types: ['Live project'], city: 'Mumbai', budget: 'Not sure yet', when: '', note: '' }), /Acme[\s\S]*flexible/);
});

test('data: every initiative has a known category; no placeholder leaks into rendered HTML', () => {
  const cats = new Set(site.categories.map((c) => c.id));
  assert.equal(site.initiatives.length, 13);
  assert.ok(site.initiatives.every((i) => cats.has(i.category)));
  assert.equal(site.benefits.length, 7);
  for (const [name, fn] of Object.entries(R)) {
    if (typeof fn !== 'function' || fn.length !== 1 || ['esc', 'isConfirmed', 'paths'].includes(name)) continue;
    assert.ok(!String(fn(site)).includes('[confirm'), `${name} leaks a [confirm] placeholder`);
  }
});
