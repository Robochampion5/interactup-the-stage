// Drives every interactive module in Chromium and fails on console errors.
//   npm run dev  (in another terminal), then: node scripts/smoke.mjs [url]
//   BROWSER=webkit or BROWSER=firefox runs the same steps in those engines.
import assert from 'node:assert/strict';
import * as playwright from 'playwright';

const url = process.argv[2] || 'http://localhost:5173/';
const engine = process.env.BROWSER || 'chromium';
const chromiumOnly = engine === 'chromium';
const browser = await playwright[engine].launch(chromiumOnly ? { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } : {});
const errors = [];
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
};
const ok = (name) => console.log(`ok  ${name}`);

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...(chromiumOnly ? { permissions: ['microphone'] } : {}) });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(url);
  // headless WebKit and Firefox may have no GPU: the still version is then the correct result
  await page.waitForSelector('#stage.is-ready, html.no-3d', { state: 'attached', timeout: 15000 });
  ok(await page.locator('#stage.is-ready').count() ? '3D stage loaded' : 'no WebGL here: still version shown');

  // home follows the live Home Lounge; the sidebar lists the live site's pages
  assert.equal(await page.locator('#site-nav a').count(), 5);
  assert.equal(await page.locator('.footer__links a[href]').count() >= 6, true, 'the other pages sit in the footer');
  assert.match(await page.locator('.progress__act').textContent(), /^Act 1 · /);
  assert.equal(await page.locator('[data-seg]').count(), 0, 'no progress bar');
  assert.ok(await page.locator('#portal li').count() >= 9);
  ok('home: sidebar and application portal');

  await page.selectOption('#people-form [name=goal]', 'cofounder');
  await page.selectOption('#people-form [name=city]', 'bengaluru');
  await page.click('#people-form button[type=submit]');
  assert.equal(await page.locator('.person').count(), 3);
  assert.match(await page.textContent('.person'), /Example profile[\s\S]*You both want a co-founder in Bengaluru/);
  assert.equal(await page.textContent('.people__cities .is-lit'), 'Bengaluru');
  ok('find your people: three example profiles with reasons, city lit');

  assert.match(await page.textContent('.ticker'), /Sample activity/);
  await page.click('#ticker-btn');
  assert.equal(await page.getAttribute('#ticker-btn', 'aria-pressed'), 'true');
  ok('sample activity: labelled and pausable');

  await page.locator('#init-theatre .more-btn').click();
  await page.fill('#init-theatre-more-n', 'Test');
  await page.locator('#init-theatre .join .label').first().click(); // clicking inside the form must not close the card
  assert.ok(await page.locator('#init-theatre .more-body').isVisible());
  assert.match(await page.getAttribute('#init-theatre [data-wa]', 'href'), /join%20Theatre%20Group/);
  const [ics] = await Promise.all([page.waitForEvent('download'), page.click('#init-theatre [data-ics]')]);
  assert.equal(ics.suggestedFilename(), 'interactup-theatre.ics');
  ok('initiative join panel: WhatsApp, email, .ics');

  await page.locator('#graph-toggle').dispatchEvent('click');
  assert.ok(await page.locator('#rolegraph').isVisible());
  await page.locator('[data-role=educator]').focus();
  assert.match(await page.textContent('#rolegraph-say'), /^\d intros? to an educator/);
  assert.ok(await page.locator('.rolegraph__plot line.is-on').count() >= 1);
  await page.locator('#graph-toggle').dispatchEvent('click');
  await page.locator('.city-chip[data-city=hubs]').click();
  assert.match(await page.textContent('#city-detail'), /Tier-2\/3 hubs/);
  ok('map: how we connect graph, intro paths, tier-2/3 hubs');

  await page.fill('#chapter-form [name=org]', 'Test College');
  await page.locator('#chapter-form [name=benefits]').first().check();
  assert.match(await page.textContent('#chapter-doc'), /Test College[\s\S]*Campus Competitions/);
  assert.match(await page.getAttribute('#chapter [data-final]', 'href'), /^https:\/\/wa\.me\/\d+\?text=Chapter%20request/);
  await page.locator('#brief-form [value="Live project"]').check();
  assert.match(await page.textContent('#brief-doc'), /Brief a cohort/);
  assert.match(await page.getAttribute('#brief [data-mail]', 'href'), /^mailto:\?subject=Partnership/);
  ok('chapter request and partnership brief');

  await page.goto(url + 'startup.html');
  for (const i of [0, 1, 2, 3]) await page.locator(`.pitch__item input[value="${i}"]`).check();
  await page.waitForFunction(() => document.getElementById('pitch-num').textContent === '50');
  assert.match(await page.textContent('#pitch-say'), /Talk to more people/);
  ok('pitch readiness score');

  await page.goto(url + 'booth.html');
  await page.waitForSelector('#stage.is-ready, html.no-3d', { state: 'attached', timeout: 15000 });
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

  // the same booth sits in the home hero; denied mic → typed, then the result card downloads as a PNG
  {
    const denied = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p2 = await denied.newPage();
    watch(p2);
    await p2.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
    await p2.goto(url);
    await p2.click('#booth-start');
    assert.match(await p2.textContent('#booth-status'), /permission was denied/);
    await p2.fill('#typed', 'I think festivals bring the food and people of my hometown together.');
    await p2.click('#booth-stop');
    await p2.waitForSelector('#booth-result .score');
    assert.match(await p2.textContent('#booth-result'), /estimates/);
    assert.match(await p2.textContent('#booth-result .meet'), /Now meet someone/);
    const [file] = await Promise.all([p2.waitForEvent('download'), p2.click('[data-share]')]);
    assert.equal(file.suggestedFilename(), 'interactup-booth-result.png');
    await denied.close();
  }
  ok('home booth: permission denied, typed score, result PNG');

  await page.goto(url + 'streak.html');
  // ladder: live rules (loss zeroes the streak, keeps the level; next win reclaims)
  for (const a of ['win', 'win', 'loss']) await page.click(`[data-sim="${a}"]`);
  assert.equal(await page.textContent('#st-level'), 'Bronze 1');
  assert.equal(await page.textContent('#st-streak'), '0');
  await page.click('[data-sim="win"]');
  assert.match(await page.textContent('#st-feed'), /Rank reclaimed! You have defended your level: Bronze 1/);
  ok('streak arena reclaim');

  // LinkedIn post builder
  await page.selectOption('#post-milestone', 'streak');
  await page.fill('#post-win', 'Reached Silver 2');
  await page.click('#posts button[type="submit"]');
  assert.match(await page.textContent('#post-text'), /SECURED[\s\S]*"Reached Silver 2"/);
  ok('post builder');

  // quiz (live rule: priority decides)
  await page.goto(url + 'matchmaker.html');
  for (const [q, v] of [['profile', 'founder'], ['priority', 'business'], ['commitment', 'high']]) await page.locator(`.quiz__q:not([hidden]) input[name="q-${q}"][value="${v}"]`).check();
  await page.waitForSelector('#quiz-result li');
  assert.equal(await page.locator('#quiz-result li').count(), 3);
  assert.equal(await page.locator('.orbit li.hit').count(), 3);
  assert.match(await page.textContent('#quiz-result'), /Start-Up Group[\s\S]*Blueprint Syndicate/);
  ok('quiz recommends');

  await page.fill('#card-form [name=name]', 'Test Person');
  assert.equal(await page.textContent('#ncard [data-f=name]'), 'Test Person');
  assert.ok(await page.locator('#ncard-qr svg path').count());
  const [png] = await Promise.all([page.waitForEvent('download'), page.click('#card-png')]);
  assert.equal(png.suggestedFilename(), 'interactup-card.png');
  ok('networking card: live preview, QR, PNG');

  await page.goto(url + 'matchmaker.html?to=p2#intro');
  assert.equal(await page.inputValue('#intro-form [name=to]'), 'p2');
  await page.fill('#intro-form [name=ask]', 'feedback on my deck');
  await page.check('#intro-form [value=short]');
  assert.match(await page.inputValue('#intro-text'), /^Hi there, I'm .*You're a backend engineer at a fintech.*feedback on my deck/);
  assert.match(await page.getAttribute('#intro-mail', 'href'), /^mailto:\?subject=/);
  ok('intro composer: prefilled recipient, tone, mailto');

  await page.click('[data-teach="Coding"]');
  await page.click('[data-learn="Pitching"]');
  assert.equal(await page.locator('.swap__match').count(), 1);
  assert.equal(await page.locator('.swap__match .swap__line').count(), 2);
  ok('skill swap: two-way match with connection lines');

  await page.click('#spin');
  const [sa, sb] = [await page.textContent('#seat-a'), await page.textContent('#seat-b')];
  assert.notEqual(sa.toLowerCase(), sb.toLowerCase());
  assert.equal(await page.locator('.agenda li').count(), 4);
  ok('coffee roulette: two different backgrounds, prompt, agenda');

  // filters, tenure tabs, lightbox
  await page.goto(url + 'index.html');
  await page.locator('#programme-act .chip[data-cat="exec"]').dispatchEvent('click');
  assert.equal(await page.locator('.programme__list li:not([hidden])').count(), 3);
  const card = page.locator('.programme__list li:not([hidden])').first();
  assert.ok(!(await card.locator('.more-body').isVisible()));
  await card.locator('h4').click(); // the whole card opens it
  assert.ok(await card.locator('.more-body').isVisible());
  assert.equal(await card.locator('.more-btn').getAttribute('aria-expanded'), 'true');
  await page.goto(url + 'gallery.html');
  await page.locator('#gallery .chip[data-gal="videos"]').dispatchEvent('click');
  assert.equal(await page.locator('.gallery li:not([hidden])').count(), 4);
  assert.ok(await page.locator('#gallery-empty').isHidden());
  assert.match(await page.textContent('#gallery'), /Your talk could be here/);
  await page.locator('#gallery .chip[data-gal="all"]').dispatchEvent('click');
  await page.locator('.gallery__open').first().click();
  assert.ok(await page.locator('#lightbox img').isVisible());
  await page.keyboard.press('Escape');
  await page.goto(url + 'committee.html');
  await page.locator('[data-tenure="1"]').dispatchEvent('click');
  assert.ok(await page.locator('#tenure-empty').isVisible());
  ok('programme + gallery filters, lightbox, tenure tabs');

  await page.goto(url + 'index.html');
  // doors rewire the page and persist
  await page.locator('[data-door="founder"]').dispatchEvent('click');
  assert.match(await page.textContent('#paths'), /Startups & builders/);
  assert.match(await page.textContent('[data-aud-cta]'), /Submit pitch deck/);
  await page.reload();
  assert.equal(await page.inputValue('#audience'), 'founder');
  ok('audience switch persists');

  await page.goto(url + 'index.html');
  await page.waitForSelector('#stage.is-ready, html.no-3d', { state: 'attached', timeout: 15000 });
  // live projects: city + track spotlight
  await page.locator('.city-chip[data-city="bengaluru"]').dispatchEvent('click');
  assert.match(await page.textContent('#city-detail'), /Bengaluru/);
  await page.locator('[data-track="stock-audit"]').dispatchEvent('click');
  assert.match(await page.textContent('#track-detail'), /SKU-level reconciliation/);
  ok('city detail + live project tracks');

  await page.goto(url + 'immersion.html');
  await page.waitForSelector('#stage.is-ready, html.no-3d', { state: 'attached', timeout: 15000 });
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
  await page.goto(url + 'index.html');
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(() => document.documentElement.classList.contains('no-3d')));
  assert.equal(await page.locator('#stage').count(), 0);
  await page.click('[data-door="college"]');
  assert.match(await page.textContent('#paths'), /National Committees/);
  await page.goto(url + 'index.html');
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
  for (const p of ['', 'index.html', 'immersion.html', 'booth.html', 'gallery.html', 'streak.html', 'matchmaker.html', 'announcements.html', 'committee.html', 'startup.html', 'nutrients.html', 'impact.html']) {
    await page.goto(url + p);
    ids[p] = await page.$$eval('[id]', (els) => els.map((e) => e.id));
    assert.equal(await page.locator('h1').count(), 1, `one h1 on /${p}`);
    for (const h of await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')))) if (!/^(https?:|mailto:)/.test(h)) links.add(h.startsWith('#') ? p + h : h);
  }
  const broken = [...links].filter((h) => { let [p, id] = h.replace(/^\//, '').split('#'); if (p && !p.includes('.')) p += '.html'; return !ids[p] || (id && !ids[p].includes(id)); });
  assert.deepEqual(broken, [], 'broken internal links');
  ok('internal links resolve');
  await page.close();
}

await browser.close();
assert.deepEqual(errors, [], `console errors:\n${errors.join('\n')}`);
ok('no console errors');
