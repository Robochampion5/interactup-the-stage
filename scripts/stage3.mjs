// Stage 3: side scroller on every page (dots, keyboard, drag, mobile targets) and the map's network view.
import assert from 'node:assert/strict';
import * as pw from 'playwright';

const engine = process.env.BROWSER || 'chromium';

const url = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const browser = await pw[engine].launch(engine !== 'chromium' ? {} : { args: ['--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });
const bad = [];
const open = async (path, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => bad.push(`${path}: ${e.message}`));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|GL Driver/.test(m.text()) && bad.push(`${path}: ${m.text()}`));
  await page.addInitScript(() => sessionStorage.setItem('iu-seen', '1'));
  await page.goto(url + path);
  await page.waitForTimeout(1200);
  return page;
};
const current = (page) => page.getAttribute('.rail [aria-current="true"]', 'aria-label');

for (const path of ['', 'matchmaker', 'immersion', 'committee', 'gallery', 'streak', 'announcements', 'startup', 'nutrients', 'impact']) {
  const page = await open(path && `${path}.html`);
  const names = await page.$$eval('.rail button', (bs) => bs.map((b) => b.getAttribute('aria-label')));
  assert.ok(names.length >= 2 && !names.some((n) => !n || /act \d/i.test(n)), `${path}: ${names}`);
  console.log(`ok  /${path}: ${names.join(' | ')}`);
  await page.context().close();
}

for (const [label, opts] of [['desktop', {}], ['mobile', { viewport: { width: 390, height: 844 }, hasTouch: true }], ['reduced motion', { reducedMotion: 'reduce' }]]) {
  const page = await open('', opts);
  const n = await page.locator('.rail button').count();
  for (let i = 1; i < n; i++) {
    const name = await page.locator('.rail button').nth(i).getAttribute('aria-label');
    await page.locator('.rail button').nth(i).click();
    await page.waitForTimeout(label === 'reduced motion' ? 300 : 2000);
    assert.equal(await current(page), name, `${label}: dot ${i} lands on ${name}`);
  }
  await page.locator('.rail button').nth(n - 1).focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  assert.equal(await current(page), 'Pathways');
  if (label === 'mobile') {
    const size = await page.locator('.rail button').first().boundingBox();
    assert.ok(size.height >= 44 && size.width >= 44, JSON.stringify(size));
  } else {
    const t = await page.locator('.rail__thumb').boundingBox(), last = await page.locator('.rail button').last().boundingBox();
    await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
    await page.mouse.down();
    await page.mouse.move(t.x + t.width / 2, last.y + last.height, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    assert.equal(await page.getAttribute('.rail__thumb', 'aria-valuenow'), '100');
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  console.log(`ok  rail ${label}: every dot, arrows and Enter${label === 'mobile' ? ', 44px targets' : ', drag to the end'}`);
  await page.context().close();
}
await browser.close();
assert.deepEqual(bad, [], `console:\n${bad.join('\n')}`);
console.log('ok  no console errors or warnings');
