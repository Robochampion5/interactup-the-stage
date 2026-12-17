// Stage 5: the phone layer. Record button on the first screen, no sideways scroll on any page, Menu opens, traps Tab and closes on Escape.
import assert from 'node:assert/strict';
import * as pw from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const url = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const browser = await pw[engine].launch(engine !== 'chromium' ? {} : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const bad = [];
const pages = ['', 'immersion', 'gallery', 'streak', 'matchmaker', 'announcements', 'committee', 'startup', 'nutrients', 'impact'];

for (const [width, height] of [[360, 740], [375, 667], [390, 844], [430, 932]]) {
  for (const path of pages) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => bad.push(`${path || 'home'} ${width}: ${e.message}`));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|GL Driver|Prefetch request denied|video|iconName/i.test(m.text()) && bad.push(`${path || 'home'} ${width}: ${m.text()}`));
    await page.addInitScript(() => sessionStorage.setItem('iu-seen', '1'));
    await page.goto(url + path);
    await page.waitForTimeout(1200);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 0, `${path || 'home'} at ${width}px scrolls sideways by ${over}px`);
    if (!path) {
      const go = await page.locator('#booth-start').boundingBox();
      assert.ok(go && go.y + go.height <= height, `record button ends at ${go && Math.round(go.y + go.height)}px, below the ${height}px first screen at ${width}px`);
      await page.click('.bar__menu');
      assert.ok(await page.locator('.bar__nav.is-open').count(), 'Menu did not open');
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        assert.ok(await page.evaluate(() => !!document.activeElement.closest('.bar')), `Tab left the Menu at step ${i}`);
      }
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.bar__nav.is-open').count(), 0, 'Escape did not close the Menu');
    }
    await ctx.close();
  }
}
await browser.close();
assert.deepEqual(bad, [], 'console problems:\n' + bad.join('\n'));
console.log('stage5 ok: first screen, no overflow, Menu on 4 phone sizes x 10 pages');
