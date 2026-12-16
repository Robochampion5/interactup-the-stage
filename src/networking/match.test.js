import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fillTemplate, findPeople, rankInitiatives, skillSwaps } from './match.js';

const site = JSON.parse(readFileSync(new URL('../../data/site.json', import.meta.url)));
const net = site.network;

test('find people: shared goal in the same city leads, with a reason that says so', () => {
  const r = findPeople(net, site.cities, { bg: 'student', goal: 'cofounder', city: 'bengaluru' });
  assert.equal(r.length, 3);
  assert.equal(r[0].profile.id, 'p2');
  assert.equal(r[0].reason, 'You both want a co-founder in Bengaluru');
});

test('find people: a company hiring meets people looking for an internship', () => {
  const r = findPeople(net, site.cities, { bg: 'company', goal: 'hiring', city: 'online' });
  assert.ok(r.some((m) => /looking for an internship/.test(m.reason)));
});

test('initiatives rank by goal, then background', () => {
  const r = rankInitiatives(net, site.programme.items, { bg: 'designer', goal: 'speaking' });
  assert.deepEqual(r.map((i) => i.id), ['fluency-weekend', 'core-community', 'theatre']);
});

test('skill swaps need both directions', () => {
  const r = skillSwaps(net.profiles, { teach: ['Coding'], learn: ['Pitching'] });
  assert.deepEqual(r.map((m) => m.profile.id), ['p6']);
  assert.deepEqual(skillSwaps(net.profiles, { teach: ['Coding'], learn: [] }), []);
});

test('every profile uses known backgrounds, cities, goals and skills', () => {
  const ids = (a) => new Set(a.map((x) => x.id));
  const bgs = ids(net.backgrounds), cities = ids(site.cities), goals = ids(net.goals), skills = new Set(net.skills);
  for (const p of net.profiles) {
    assert.ok(bgs.has(p.bg) && cities.has(p.city), p.id);
    assert.ok([...p.seeks, ...p.offers].every((g) => goals.has(g)), p.id);
    assert.ok([...p.teach, ...p.learn].every((s) => skills.has(s)), p.id);
  }
});

test('templates fill and keep blanks visible', () => {
  assert.equal(fillTemplate('Hi {to}, {ask}', { to: 'Asha', ask: '' }), 'Hi Asha, [ask]');
});

test('booth → meet next: weakest score decides, a clean round goes to a founder', async () => {
  const { meetNext } = await import('./match.js');
  assert.equal(meetNext(net.meet, { fluency: 30, relevance: 90 }).circle, 'fluency-weekend');
  assert.equal(meetNext(net.meet, { fluency: 80, relevance: 20 }).bg, 'student');
  assert.equal(meetNext(net.meet, { fluency: 80, relevance: 80 }).bg, 'founder');
});

test('intro graph links every background, and paths count introductions', async () => {
  const { introGraph, introPath } = await import('./match.js');
  const edges = introGraph(net);
  for (const b of net.backgrounds) assert.ok(edges.some((e) => e.a === b.id || e.b === b.id), b.id);
  assert.deepEqual(introPath(edges, 'student', 'student'), ['student']);
  for (const b of net.backgrounds) assert.ok(introPath(edges, 'student', b.id), `student reaches ${b.id}`);
  console.log(edges.length, 'edges', introPath(edges, 'student', 'founder'), introPath(edges, 'designer', 'educator'));
});

test('builders: chapter request and brief read their fields into text', async () => {
  const { buildDoc } = await import('./builder.js');
  const c = buildDoc(site.builders.chapter, { org: 'Test College', city: 'Pune', size: 'Under 1,000 students', interests: ['Soft skills & stage'], benefits: [], contact: '' });
  assert.match(c.text, /^Chapter request: Test College\nCity: Pune/);
  assert.match(c.text, /Benefits we want: -/);
  const b = buildDoc(site.builders.brief, { org: 'Acme', goal: 'Live project', city: 'Pan-India', budget: '₹1 to 5 lakh', contact: 'A, HR' });
  assert.match(b.text, /Goal: Live project[\s\S]*Brief a cohort/);
});

test('join reminder is a valid one-hour iCalendar event', async () => {
  const { icsFile } = await import('./join.js');
  const ics = icsFile({ title: 'Join; Theatre, Group', body: 'Line one\nLine two', day: '2026-12-24', uid: 'x@interactup' });
  assert.match(ics, /^BEGIN:VCALENDAR\r\nVERSION:2.0\r\n/);
  assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(ics.includes(String.raw`SUMMARY:Join\; Theatre\, Group`));
  assert.ok(ics.includes(String.raw`DESCRIPTION:Line one\nLine two`));
  assert.match(ics, /END:VEVENT\r\nEND:VCALENDAR$/);
  const [, s] = ics.match(/DTSTART:(\d{8}T\d{6})Z/), [, e] = ics.match(/DTEND:(\d{8}T\d{6})Z/);
  assert.equal(new Date(e.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)/, '$1-$2-$3T$4:$5:$6Z')) - new Date(s.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)/, '$1-$2-$3T$4:$5:$6Z')), 3600e3);
});
