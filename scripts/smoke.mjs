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

  // home: short, scroll drives the camera, each act links to its page
  for (const a of ['win', 'win', 'loss']) await page.click(`#ladder [data-sim="${a}"]`);
  assert.equal(await page.textContent('#st-level'), 'Bronze 1');
  for (const p of ['speak', 'pathways', 'circles', 'projects', 'campus', 'builders', 'community']) assert.ok(await page.locator(`main a[href^="${p}.html"]`).count(), `home links to ${p}`);
  assert.ok(await page.evaluate(() => document.querySelector('main').offsetHeight <= innerHeight * 8), 'home stays short');
  ok('home: links out to every page');

  await page.goto(url + 'speak.html');
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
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

  await page.goto(url + 'circles.html');
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
  // ladder: live rules (loss zeroes the streak, keeps the level; next win reclaims)
  for (const a of ['win', 'win', 'loss']) await page.click(`[data-sim="${a}"]`);
  assert.equal(await page.textContent('#st-level'), 'Bronze 1');
  assert.equal(await page.textContent('#st-streak'), '0');
  await page.click('[data-sim="win"]');
  assert.match(await page.textContent('#st-feed'), /Rank reclaimed! You have defended your level: Bronze 1/);
  ok('ladder reclaim');

  // LinkedIn post builder
  await page.selectOption('#post-milestone', 'streak');
  await page.fill('#post-win', 'Reached Silver 2');
  await page.click('#posts button[type="submit"]');
  assert.match(await page.textContent('#post-text'), /SECURED[\s\S]*"Reached Silver 2"/);
  ok('post builder');

  // quiz (live rule: priority decides)
  for (const [q, v] of [['profile', 'founder'], ['priority', 'business'], ['commitment', 'high']]) await page.check(`input[name="q-${q}"][value="${v}"]`);
  assert.equal(await page.locator('#quiz-result li').count(), 3);
  assert.match(await page.textContent('#quiz-result'), /Start-Up Group[\s\S]*Blueprint Syndicate/);
  ok('quiz recommends');

  // filters
  await page.locator('#programme .chip[data-cat="exec"]').dispatchEvent('click');
  assert.equal(await page.locator('.programme__list li:not([hidden])').count(), 3);
  await page.goto(url + 'community.html');
  await page.locator('#gallery .chip[data-gal="videos"]').dispatchEvent('click');
  assert.equal(await page.locator('.gallery li:not([hidden])').count(), 4);
  ok('programme + gallery filters');

  await page.goto(url + 'pathways.html');
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
  // doors rewire the page and persist
  await page.locator('[data-door="founder"]').dispatchEvent('click');
  assert.match(await page.textContent('#paths'), /Startups & builders/);
  assert.match(await page.textContent('[data-aud-cta]'), /Submit pitch deck/);
  await page.reload();
  assert.equal(await page.inputValue('#audience'), 'founder');
  ok('audience switch persists');

  await page.goto(url + 'projects.html');
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
  // live projects: city + track spotlight
  await page.locator('[data-city="bengaluru"]').dispatchEvent('click');
  assert.match(await page.textContent('#city-detail'), /Bengaluru/);
  await page.locator('[data-track="stock-audit"]').dispatchEvent('click');
  assert.match(await page.textContent('#track-detail'), /SKU-level reconciliation/);
  ok('city detail + live project tracks');

  await page.goto(url + 'campus.html');
  await page.waitForSelector('#stage.is-ready', { timeout: 10000 });
  // immersion: games, itinerary tabs, estimator, proposal message
  await page.locator('#games .chip[data-gcat="technical"]').dispatchEvent('click');
  assert.match(await page.textContent('#game-detail'), /Build Under Pressure/);
  await page.locator('[data-day="ext"]').dispatchEvent('click');
  assert.match(await page.textContent('#day-panel'), /Extendable days/);
  await page.locator('#est-days').fill('4');
  await page.locator('#est-students').fill('40');
  assert.equal(await page.textContent('#est-total'), '₹4,80,000');
  // capture the WhatsApp URL instead of opening it (keeps the test offline)
  await page.evaluate(() => { window.open = (u) => { window.__opened = u; return {}; }; });
  await page.fill('#p-univ', 'Test University'); await page.fill('#p-coord', 'Dr Test');
  await page.fill('#p-email', 'coord@test.example'); await page.fill('#p-phone', '9999999999');
  await page.locator('#proposal button[type="submit"]').dispatchEvent('click');
  const opened = await page.evaluate(() => window.__opened);
  assert.match(decodeURIComponent(opened), /^https:\/\/wa\.me\/918383848516\?text=New InteractUp Immersion Inquiry\nInstitution: Test University[\s\S]*40 students \| Duration: 4 days[\s\S]*₹4,80,000/);
  ok('immersion: games, itinerary, estimator, proposal to WhatsApp');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'sideways scroll at 1440');
  await ctx.close();
}

{
  // reduced motion: no WebGL at all, everything still works
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(url + 'pathways.html');
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('no-3d')));
  assert.equal(await page.locator('#stage').count(), 0);
  await page.click('[data-door="college"]');
  assert.match(await page.textContent('#paths'), /National Committees/);
  await page.goto(url + 'projects.html');
  assert.ok(await page.locator('.map2d').isVisible());
  await page.click('[data-city="delhi"]');
  assert.match(await page.textContent('#city-detail'), /Delhi NCR/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  assert.equal(overflow, false, 'sideways scroll at 390');
  ok('reduced motion: still version works at 390');
  await ctx.close();
}

{
  // every internal link lands on a page and an id that exist
  const page = await browser.newPage();
  watch(page);
  const ids = {}, links = new Set();
  for (const p of ['', 'speak.html', 'pathways.html', 'circles.html', 'projects.html', 'campus.html', 'builders.html', 'community.html', 'committee.html']) {
    await page.goto(url + p);
    ids[p] = await page.$$eval('[id]', (els) => els.map((e) => e.id));
    assert.equal(await page.locator('h1').count(), 1, `one h1 on /${p}`);
    for (const h of await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')))) if (!/^(https?:|mailto:)/.test(h)) links.add(h.startsWith('#') ? p + h : h);
  }
  const broken = [...links].filter((h) => { const [p, id] = h.replace(/^\//, '').split('#'); return !ids[p] || (id && !ids[p].includes(id)); });
  assert.deepEqual(broken, [], 'broken internal links');
  ok('internal links resolve');
  await page.close();
}

await browser.close();
assert.deepEqual(errors, [], `console errors:\n${errors.join('\n')}`);
ok('no console errors');
