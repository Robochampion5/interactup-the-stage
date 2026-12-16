// Live-site checks for playwright-cli: playwright-cli open --browser=chromium about:blank && playwright-cli run-code --filename=scripts/live.playwright-cli.js
async (page) => {
  const url = 'https://interactup-the-stage.vercel.app/', dir = '.playwright-cli/';
  const browser = page.context().browser(), engine = browser.browserType().name();
  const res = {}, errors = [];
  const rec = (k, ok, ev) => (res[k] = `${ok ? 'PASS' : 'FAIL'} ${ev}`);
  const open = async (path, opts = {}, noGl = false) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opts });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`${path}: ${e.message}`));
    p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|GL Driver/.test(m.text()) && errors.push(`${path}: ${m.text()}`));
    await p.addInitScript((noGl) => {
      sessionStorage.setItem('iu-seen', '1');
      window.open = (u) => { window.__opened = u; return null; };
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; } } });
      if (noGl) { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : get.call(this, t, ...a); }; }
    }, noGl);
    const r = await p.goto(url + path);
    if (r.status() !== 200) throw new Error(`${path} ${r.status()} ${r.headers()['x-vercel-mitigated'] || ''}`);
    await p.waitForTimeout(900);
    return p;
  };

  const p = await open('');
  await p.fill('#card-form [name=name]', 'Asha Verma');
  await p.fill('#card-form [name=help]', 'Pitch practice');
  await p.fill('#card-form [name=city]', 'Pune');
  const [png] = await Promise.all([p.waitForEvent('download'), p.click('#card-png')]);
  await png.saveAs(`${dir}card-${engine}.png`);
  rec('png', png.suggestedFilename() === 'interactup-card.png', png.suggestedFilename());

  await p.click('#tab-intro');
  await p.fill('#intro-form [name=ask]', 'feedback on my deck');
  const mail = await p.getAttribute('#intro-mail', 'href'), body = decodeURIComponent(mail.split('body=')[1]);
  await p.click('#intro-li');
  await p.waitForTimeout(200);
  const li = await p.evaluate(() => window.__opened);
  rec('mailto', /^mailto:\?subject=[^&]+&body=.+/.test(mail) && body.includes('Asha Verma') && !body.includes('[name]'), mail.slice(0, 60));
  rec('linkedin', li === `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, li);

  await p.click('#people-form button[type=submit]');
  const lit = await p.textContent('.people__cities .is-lit'), match = await p.locator('.city-chip.is-match').count();
  rec('people-map', match > 0 && !!lit, `lit ${lit}, ${match} city buttons marked`);

  await p.locator('#init-theatre .join-open').click();
  await p.fill('#init-theatre-more-n', 'Asha');
  const [ics] = await Promise.all([p.waitForEvent('download'), p.click('#init-theatre [data-ics]')]);
  await ics.saveAs(`${dir}join-${engine}.ics`);
  rec('ics-download', ics.suggestedFilename().endsWith('.ics'), ics.suggestedFilename());
  await p.keyboard.press('Escape');

  await p.locator('#tab-card').focus();
  const seq = [];
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End']) {
    await p.keyboard.press(key);
    seq.push(await p.evaluate(() => `${document.activeElement.id.slice(4)}/${[...document.querySelectorAll('#meet .bench__panel')].filter((e) => !e.hidden).map((e) => e.id)}`));
  }
  rec('tabs', seq.join(' ') === 'intro/intro swap/swap roulette/roulette card/card roulette/roulette card/card roulette/roulette', seq.join(' '));

  // every dot lands on its section
  const names = await p.$$eval('.rail button', (b) => b.map((x) => x.getAttribute('aria-label')));
  const missed = [];
  for (let i = 0; i < names.length; i++) {
    await p.locator('.rail button').nth(i).dispatchEvent('click');
    await p.waitForTimeout(2200);
    const got = await p.evaluate(() => document.querySelector('.rail button[aria-current]').getAttribute('aria-label'));
    const top = await p.evaluate((i) => Math.round(document.querySelectorAll('[data-rail]')[i].getBoundingClientRect().top), i);
    if (got !== names[i] || (i && Math.abs(top) > 120 && i < names.length - 1)) missed.push(`${names[i]}: current ${got}, top ${top}`);
  }
  rec('rail', !missed.length && names.length > 5, missed.join('; ') || `${names.length} dots: ${names.join(', ')}`);

  // the booth's "Now meet someone" opens the intro tab
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('#booth-type');
  await p.fill('#typed', 'Um like basically I think you know the thing is like um yeah.');
  await p.click('#booth-stop');
  await p.locator('#booth-result [data-intro]').click();
  await p.waitForTimeout(2200);
  const meet = await p.evaluate(() => [document.querySelector('#tab-intro').getAttribute('aria-selected'), document.querySelector('#intro-form [name=to]').value, document.querySelector('#intro-form [name=interest]').value]);
  rec('booth-meet', meet[0] === 'true' && !!meet[1] && !!meet[2], meet.join(' / '));
  await p.context().close();

  for (const [k, opts, noGl] of [['no-webgl', {}, true], ['reduced-motion', { reducedMotion: 'reduce' }, false]]) {
    const q = await open('', opts, noGl);
    const stage = await q.locator('#stage').count();
    await q.click('#booth-type'); await q.fill('#typed', 'My hometown deserves a festival.'); await q.click('#booth-stop');
    await q.waitForSelector('#booth-result .score');
    await q.click('#tab-swap'); await q.click('[data-teach="Coding"]'); await q.click('[data-learn="Pitching"]');
    const lines = await q.locator('.swap__line').count();
    await q.click('#tab-roulette'); await q.click('#spin');
    const seat = await q.textContent('#seat-a'), flat = await q.locator('.map2d').isVisible();
    rec(k, !stage && lines > 0 && seat !== 'Someone' && flat, `canvas ${stage}, ${lines} swap lines, flat map ${flat}`);
    await q.context().close();
  }

  const PAGES = ['', 'matchmaker', 'immersion', 'committee', 'gallery', 'streak', 'announcements', 'startup', 'nutrients', 'impact'];
  const seen = {}, numbers = {};
  for (const name of PAGES) {
    const q = await open(name);
    seen[name || 'home'] = await q.evaluate(() => ({
      nav: [...document.querySelectorAll('.bar__nav > ul a')].map((a) => a.textContent.trim()).join('|'),
      foot: [...document.querySelectorAll('footer a')].map((a) => a.textContent.trim()).join('|'),
      rail: document.querySelectorAll('.rail button').length,
      act: (document.body.innerText + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')).match(/\bAct\s*(\d|[IVX]+\b)/g),
      nums: [...new Set(document.body.textContent.replace(/<[^>]*>/g, '').match(/[₹+]?\s?\d[\d,]{2,}\+?/g) || [])],
    }));
    numbers[name || 'home'] = seen[name || 'home'].nums;
    await q.context().close();
    await page.waitForTimeout(1500);
  }
  const v = Object.values(seen);
  rec('same-nav', new Set(v.map((x) => x.nav)).size === 1, `${v[0].nav} on ${v.length} pages`);
  rec('same-footer', new Set(v.map((x) => x.foot)).size === 1, `${v[0].foot.split('|').length} footer links`);
  rec('rail-everywhere', v.every((x) => x.rail > 1), Object.entries(seen).map(([k, x]) => `${k}:${x.rail}`).join(' '));
  rec('no-act', v.every((x) => !x.act), Object.entries(seen).filter(([, x]) => x.act).map(([k, x]) => `${k}:${x.act}`).join(' ') || 'none');
  rec('console', !errors.length, errors.slice(0, 5).join(' | ') || 'silent');
  return { engine, res, numbers };
}
