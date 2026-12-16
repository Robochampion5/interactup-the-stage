// Stage 2: the networking tools on the home page. Set QR_MODULES to a node_modules with jsqr + pngjs to decode the card's QR.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import * as pw from 'playwright';

const engine = process.env.BROWSER || 'chromium';

const url = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const browser = await pw[engine].launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...(engine === 'chromium' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}) });
const page = await ctx.newPage();
const bad = [];
page.on('pageerror', (e) => bad.push(e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|GL Driver/.test(m.text()) && bad.push(m.text()));
await page.addInitScript(() => {
  sessionStorage.setItem('iu-seen', '1'); window.open = (u) => { window.__opened = u; return null; };
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; } } });
});
await page.goto(url);
const clip = () => page.evaluate(() => window.__clip);
const ok = (s) => console.log(`ok  ${s}`);

const tool = (id) => page.click(`#tab-${id}`);

// card
await page.selectOption('#audience', 'founder');
assert.equal(await page.inputValue('#card-form [name=role]'), 'Startup founder');
await page.fill('#card-form [name=name]', 'Test Person');
await page.fill('#card-form [name=help]', 'Pitch practice');
assert.equal(await page.textContent('#ncard [data-f=name]'), 'Test Person');
await page.click('#card-copy');
assert.match(await clip(), /Test Person[\s\S]*I can help with: Pitch practice/);
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#card-png')]);
assert.equal(dl.suggestedFilename(), 'interactup-card.png');
if (process.env.QR_MODULES) {
  const req = createRequire(`${process.env.QR_MODULES}/x.js`);
  const png = req('pngjs').PNG.sync.read(readFileSync(await dl.path()));
  await dl.saveAs('docs/verification/networking-card-download-1440.png');
  const code = req('jsqr')(new Uint8ClampedArray(png.data), png.width, png.height);
  assert.equal(code?.data, new URL(url).origin + '/', 'QR decodes to the site');
  ok(`card: role pre-filled, copy, PNG, QR decodes to ${code.data}`);
} else ok('card: role pre-filled, copy, PNG (QR decode skipped)');

// find your people → intro composer
await page.click('#people-form button[type=submit]');
await page.click('#people-out [data-intro] >> nth=0');
const picked = await page.inputValue('#intro-form [name=to]');
assert.match(picked, /^p\d/);
await page.fill('#intro-form [name=ask]', 'feedback on my deck');
await page.fill('#intro-form [name=interest]', 'campus startups');
for (const tone of ['friendly', 'formal', 'short']) {
  await page.check(`#intro-form [value=${tone}]`);
  assert.match(await page.inputValue('#intro-text'), /feedback on my deck/);
}
assert.match(await page.inputValue('#intro-text'), /\sTest Person$/);
await tool('card');
await page.fill('#card-form [name=name]', '');
await tool('intro');
assert.doesNotMatch(await page.inputValue('#intro-text'), /\[name\]/);
assert.ok(await page.locator('#intro-sign').isVisible(), 'asks for a name');
await tool('card');
await page.fill('#card-form [name=name]', 'Test Person');
await tool('intro');
assert.ok(await page.locator('#intro-sign').isHidden());
assert.ok(await page.evaluate(() => { const t = document.getElementById('intro-text'); return t.clientHeight >= t.scrollHeight - 1; }), 'message is not clipped');
assert.equal(await page.locator('#intro-form [name=name]').count(), 0);
const msg = await page.inputValue('#intro-text');
assert.equal(new URL(await page.getAttribute('#intro-mail', 'href')).protocol, 'mailto:');
assert.ok(decodeURIComponent(await page.getAttribute('#intro-mail', 'href')).includes('feedback on my deck'));
await page.click('#intro-copy');
assert.equal(await clip(), msg);
await page.click('#intro-li');
assert.equal(await page.evaluate(() => window.__opened), `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(new URL(url).origin + '/')}`);
ok('intro: filled from example profile, three tones, copy, mailto, LinkedIn');

// skill swap
await tool('swap');
await page.click('[data-teach="Coding"]');
await page.click('[data-learn="Pitching"]');
assert.ok(await page.locator('.swap__line').count() >= 2);
await page.click('#swap-propose');
assert.match(await page.inputValue('.swap__msg'), /I can teach you Coding.*learn Pitching/);
assert.equal(await clip(), await page.inputValue('.swap__msg'));
ok('skill swap: two-way match, lines, proposal shown and copied');

// coffee roulette
await tool('roulette');
for (let i = 0; i < 3; i++) {
  await page.click('#spin');
  await page.waitForTimeout(700);
  assert.notEqual((await page.textContent('#seat-a')).toLowerCase(), (await page.textContent('#seat-b')).toLowerCase());
}
await page.click('#spin-copy');
assert.match(await clip(), /10-minute|agenda/i);
ok('coffee roulette: two different backgrounds, agenda, copy');

// booth → now meet someone
await page.click('#booth-type');
await page.fill('#typed', 'Um like basically I think you know the thing is like um yeah.');
await page.click('#booth-stop');
await page.click('#booth-result [data-intro]');
assert.notEqual(await page.inputValue('#intro-form [name=to]'), '');
assert.equal(await page.getAttribute('#tab-intro', 'aria-selected'), 'true');

// the table: arrow keys move between tabs, one panel shows, an example profile opens the composer
await page.locator('#tab-intro').focus();
for (const [key, id] of [['ArrowDown', 'swap'], ['ArrowDown', 'roulette'], ['ArrowDown', 'card'], ['ArrowUp', 'roulette'], ['Home', 'card'], ['End', 'roulette']]) {
  await page.keyboard.press(key);
  assert.equal(await page.evaluate(() => document.activeElement.id), `tab-${id}`, key);
  assert.equal(await page.locator('#meet .bench__panel:visible').getAttribute('id'), id);
}
await page.locator('.peer[data-intro=p6]').dispatchEvent('click');
assert.equal(await page.inputValue('#intro-form [name=to]'), 'p6');
assert.ok(await page.locator('#intro').isVisible());
ok('table: tabs by keyboard, example profile pre-fills the intro');
ok('now meet someone: circle link and composer pre-fill');

// pitch readiness
for (const i of [0, 1, 2, 3]) await page.locator(`#pitch .pitch__item input[value="${i}"]`).check();
await page.waitForFunction(() => document.getElementById('pitch-num').textContent === '50');
assert.match(await page.getAttribute('#pitch a.btn', 'href'), /^https:\/\/forms\.gle\//);
ok('pitch readiness: score 50 and pitch form link');

await page.setViewportSize({ width: 360, height: 780 });
await page.waitForTimeout(600);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'sideways scroll at 360');
ok('no sideways scroll at 360');
await browser.close();
assert.deepEqual(bad, [], `console:\n${bad.join('\n')}`);
ok('no console errors or warnings');
