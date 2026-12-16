// Stage 1: hero booth layout and states, /booth redirect, names and labels, console clean.
import assert from 'node:assert/strict';
import * as pw from 'playwright';

const engine = process.env.BROWSER || 'chromium';

const url = (process.argv[2] || 'http://localhost:5173/').replace(/\/?$/, '/');
const browser = await pw[engine].launch(engine !== 'chromium' ? {} : { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-gl=angle', '--enable-gpu', '--ignore-gpu-blocklist'] });
const bad = [];
const open = async (path, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...(engine === 'chromium' ? { permissions: ['microphone'] } : {}), ...opts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => bad.push(`${path}: ${e.message}`));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text()) && bad.push(`${path}: ${m.text()}`));
  await page.addInitScript(() => sessionStorage.setItem('iu-seen', '1'));
  await page.goto(url + path);
  await page.waitForTimeout(800);
  return page;
};
const box = (page, sel) => page.locator(sel).first().boundingBox();

for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) {
  const page = await open('', { viewport: { width, height } });
  await page.click('#booth-start');
  await page.waitForTimeout(2500);
  await page.click('#booth-stop');
  await page.waitForSelector('#booth-result:not([hidden])');
  if (await page.locator('#score-typed').count()) { // headless has no speech service: typed fallback
    await page.fill('#typed', 'Um, I think pineapple pizza is a smart strategy because customers remember the brand and the taste.');
    await page.click('#score-typed');
  }
  await page.waitForSelector('#booth-result .score');
  const [booth, h1, about] = [await box(page, '#booth-panel'), await box(page, '#h-hero'), await box(page, '.sec--hero .deck')];
  assert.ok(booth.y >= h1.y + h1.height, `booth under the headline at ${width}`);
  assert.ok(about.y >= booth.y + booth.height, `booth does not overlap About at ${width}`);
  const [png] = await Promise.all([page.waitForEvent('download'), page.click('#booth-result [data-share]')]);
  assert.equal(png.suggestedFilename(), 'interactup-booth-result.png');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `sideways scroll at ${width}`);
  console.log(`ok  booth at ${width}: mic run, score, PNG, no overlap`);
  await page.context().close();
}

const denied = await open('');
await denied.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
await denied.click('#booth-start');
assert.match(await denied.textContent('#booth-status'), /permission was denied/);
console.log('ok  permission denied state');

const redirected = await open('booth.html');
await redirected.waitForURL(/#booth-panel$/);
console.log('ok  /booth goes to the home booth');

for (const path of ['', 'matchmaker.html', 'immersion.html', 'committee.html', 'gallery.html', 'streak.html', 'announcements.html', 'startup.html', 'nutrients.html', 'impact.html', '404.html']) {
  const page = await open(path);
  const text = await page.evaluate(() => document.body.textContent + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' '));
  assert.doesNotMatch(text, /\bAct [0-9IVX]+\b|Shukla|Home Lounge|Circle Matches/, path);
  await page.context().close();
}
console.log('ok  no Act labels, names or old nav labels on any page');
await browser.close();
assert.deepEqual(bad, [], `console:\n${bad.join('\n')}`);
console.log('ok  no console errors or warnings');
