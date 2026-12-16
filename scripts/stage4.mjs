// Accessibility: axe (incl. contrast), keyboard walk with visible focus, 44px targets, 360px width,
// reduced motion, no WebGL and the motion switch. AXE=path/to/axe.min.js adds the axe pass.
import assert from 'node:assert/strict';
import * as pw from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const url = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const browser = await pw[engine].launch();
const PAGES = ['', 'matchmaker', 'immersion', 'committee', 'gallery', 'streak', 'announcements', 'startup', 'nutrients', 'impact', '404'];
const problems = [];

const open = async (p, { noGl, motionOff, ...opts } = {}) => {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${p}: ${e.message}`));
  // WebKit refuses the hover prefetch over plain http (local runs); the live site is https
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|GL Driver|Prefetch request denied: URL must be secure/.test(m.text()) && problems.push(`${p}: ${m.text()}`));
  await page.addInitScript(({ noGl, motionOff }) => {
    sessionStorage.setItem('iu-seen', '1');
    if (motionOff) localStorage.setItem('iu-3d', 'off');
    if (noGl) { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : get.call(this, t, ...a); }; }
  }, { noGl, motionOff });
  await page.goto(url + (p && `${p}.html`));
  await page.waitForTimeout(700);
  return page;
};

for (const p of PAGES) {
  const page = await open(p, { viewport: { width: 360, height: 780 }, reducedMotion: 'reduce', hasTouch: true });
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${p}: sideways scroll at 360`);
  // targets: everything you press is 44px tall, except links inside running text
  const small = await page.$$eval('button, a[href], select, summary, input:not([type=hidden]), textarea', (els) => els.flatMap((el) => {
    const box = (el.closest('label') || el).getBoundingClientRect();
    if (!box.height || el.closest('p:not([class*="actions"]):not(.map__tools)') || el.matches('.skip')) return [];
    return box.height < 43.5 ? [`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 30)}" ${Math.round(box.height)}px`] : [];
  }));
  if (small.length) problems.push(`${p || 'home'} small targets:\n  ${[...new Set(small)].slice(0, 12).join('\n  ')}`);
  if (process.env.AXE) {
    await page.addScriptTag({ path: process.env.AXE });
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')} (${x.nodes.length})`));
    if (v.length) problems.push(`${p || 'home'} axe:\n  ${v.join('\n  ')}`);
  }
  await page.context().close();
  console.log(`checked /${p} at 360px, reduced motion`);
}

// keyboard only: every stop is visible and has a focus indicator
{
  const page = await open('', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const seen = new Set();
  let stops = 0;
  for (; stops < 400; stops++) {
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      el.dataset.kb ||= Math.random().toString(36).slice(2);
      const shows = (x) => x && getComputedStyle(x).outlineStyle !== 'none' && parseFloat(getComputedStyle(x).outlineWidth) > 0;
      const box = el.getBoundingClientRect();
      return { id: el.dataset.kb, what: `${el.tagName}.${el.className} ${el.id}`, ring: shows(el) || shows(el.closest('label')) || shows(el.nextElementSibling) || shows(el.parentElement), seen: box.width > 0 && box.height > 0 };
    });
    if (!r || seen.has(r.id)) break;
    seen.add(r.id);
    if (!r.ring || !r.seen) problems.push(`keyboard: ${r.what} ${r.seen ? 'has no focus ring' : 'is invisible'}`);
  }
  assert.ok(stops > 100, `only ${stops} keyboard stops`);
  console.log(`keyboard: ${stops} stops on the home page`);
  await page.context().close();
}

for (const [label, opts] of [['no WebGL', { noGl: true }], ['motion switch off', { motionOff: true }], ['reduced motion', { reducedMotion: 'reduce' }]]) {
  const page = await open('', { viewport: { width: 1440, height: 900 }, ...opts });
  assert.equal(await page.locator('#stage').count(), 0, `${label}: no 3D canvas`);
  await page.click('#booth-type');
  await page.fill('#typed', 'My hometown deserves a festival because of its food and people.');
  await page.click('#booth-stop');
  await page.waitForSelector('#booth-result .score');
  await page.click('#people-form button[type=submit]');
  assert.equal(await page.locator('#people-out .person').count(), 3);
  await page.click('#tab-roulette');
  await page.click('#spin');
  assert.ok(await page.locator('.map2d').isVisible());
  await page.click('#graph-toggle');
  await page.locator('[data-role=founder]').focus();
  assert.match(await page.textContent('#rolegraph-say'), /intro/);
  console.log(`ok  ${label}: booth, people, roulette, network list, flat map`);
  await page.context().close();
}
await browser.close();
assert.equal(problems.length, 0, `\n${problems.join('\n')}`);
console.log('ok  accessibility');
