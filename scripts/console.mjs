// Scrolls every page with 3D running and fails on any console error or warning.
import * as pw from 'playwright';
const url = process.argv[2] || 'http://localhost:5173/';
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--enable-gpu'] });
let n = 0;
for (const w of [1440, 390]) for (const name of ['', 'matchmaker', 'immersion', 'committee', 'gallery', 'streak', 'announcements', 'startup', 'nutrients', 'impact', '404']) {
  const p = await b.newPage({ viewport: { width: w, height: 850 }, hasTouch: w < 500 });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && (n++, console.log(w, name || 'home', m.type(), m.text().slice(0, 160), m.location().url.split('/').pop())));
  p.on('pageerror', (e) => (n++, console.log(w, name, 'pageerror', e.message)));
  await p.addInitScript(() => sessionStorage.setItem('iu-seen', '1'));
  await p.goto(url + (name && name + '.html')); await p.waitForTimeout(1500);
  for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(60); }
  await p.waitForTimeout(500);
  await p.close();
}
console.log('console messages:', n); await b.close(); process.exitCode = n ? 1 : 0;
