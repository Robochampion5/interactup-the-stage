// Drives every interactive module in Chromium and fails on console errors.
//   npm run dev  (in another terminal), then: node scripts/smoke.mjs [url]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:5173/';
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const errors = [];
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
};
const ok = (name) => console.log(`ok  ${name}`);

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['microphone'] });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(url);
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
  ok('3D stage loaded');

  // booth, typed path
  await page.click('#booth-type');
  await page.fill('#typed', 'Um I think my hometown deserves a festival because the food and the people, like, celebrate everything.');
  await page.click('#booth-stop');
  await page.waitForSelector('#booth-result .score');
  assert.match(await page.textContent('#booth-result'), /Fluency/);
  ok('booth typed scorecard');

  // booth, mic path (fake device; headless has no speech service, so it must fall back to typing)
  await page.click('#booth-start');
  await page.waitForSelector('#booth-stop:not([hidden])');
  await page.waitForTimeout(1200);
  await page.click('#booth-stop');
  await page.waitForSelector('#booth-result:not([hidden])');
  ok('booth mic path ends cleanly with a fallback');

  // ladder: loss pauses, never resets
  for (const a of ['win', 'win', 'loss']) await page.click(`[data-sim="${a}"]`);
  assert.match(await page.textContent('#st-state'), /paused at 2/);
  assert.equal(await page.textContent('#st-streak'), '2');
  ok('ladder pause');

  // quiz
  for (const [q, v] of [['who', 'founder'], ['want', 'startups'], ['time', 'weekly']]) await page.check(`input[name="q-${q}"][value="${v}"]`);
  assert.equal(await page.locator('#quiz-result li').count(), 3);
  assert.match(await page.textContent('#quiz-result'), /Blueprint Syndicate/);
  ok('quiz recommends');

  // doors rewire the page and persist
  await page.locator('[data-door="founder"]').dispatchEvent('click');
  assert.match(await page.textContent('#paths'), /practise the pitch/i);
  assert.match(await page.textContent('[data-aud-cta]'), /Pitch your idea/);
  await page.reload();
  assert.equal(await page.inputValue('#audience'), 'founder');
  ok('audience switch persists');

  // map city
  await page.locator('[data-city="bengaluru"]').dispatchEvent('click');
  assert.match(await page.textContent('#city-detail'), /Connect Circle/);
  ok('city detail');

  // builders
  await page.fill('#c-name', 'Test College');
  await page.check('input[name="benefits"][value="internships"]');
  await page.click('#campus-form button[type="submit"]');
  assert.match(await page.textContent('#campus-out'), /Test College[\s\S]*Internships/);
  await page.fill('#b-org', 'Acme');
  await page.check('input[name="types"][value="project"]');
  await page.click('#brief-form button[type="submit"]');
  assert.match(await page.textContent('#brief-out'), /Acme[\s\S]*Live project/);
  await page.check('input[name="ready"][value="0"]');
  assert.match(await page.textContent('#ready-text'), /1 of 6/);
  ok('chapter request, partner brief, pitch checklist');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'sideways scroll at 1440');
  await ctx.close();
}

{
  // reduced motion: no WebGL at all, everything still works
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(url);
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('no-3d')));
  assert.equal(await page.locator('#stage').count(), 0);
  assert.ok(await page.locator('.map2d').isVisible());
  await page.click('[data-door="college"]');
  assert.match(await page.textContent('#paths'), /chapter/i);
  await page.click('[data-city="delhi"]');
  assert.match(await page.textContent('#city-detail'), /Immersion/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'sideways scroll at 390');
  ok('reduced motion: still version works at 390');
  await ctx.close();
}

await browser.close();
assert.deepEqual(errors, [], `console errors:\n${errors.join('\n')}`);
ok('no console errors');
