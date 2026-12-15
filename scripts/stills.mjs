// Renders stills of the 3D stage for the no-3D path and the share image.
//   npm run dev, then: node scripts/stills.mjs [url]
import { chromium } from 'playwright';

const url = process.argv[2] || 'http://localhost:5173/';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function shot({ out, width, height, act, hide = 'header, main, footer', css = '' }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.addInitScript(() => localStorage.setItem('iu-audience', 'student'));
  await page.goto(url);
  await page.waitForSelector('#stage.is-ready');
  if (act) await page.evaluate((sel) => window.scrollTo(0, document.querySelector(sel).offsetTop), act);
  await page.addStyleTag({ content: `${hide} { visibility: hidden !important; } ${css}` });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: out, type: 'jpeg', quality: 78 });
  await page.close();
  console.log(out);
}

await shot({ out: 'public/stills/hero-wide.jpg', width: 1440, height: 900 });
await shot({ out: 'public/stills/hero-tall.jpg', width: 780, height: 1688 });
// share card: the real hero headline over the stage
await shot({
  out: 'public/og.jpg', width: 1200, height: 630, hide: '.bar, .lede, .booth, .act:not(.act--hero), footer',
  css: '.hero { min-height: 630px; padding: 0; } .hero .col { padding-top: 24px; } h1 { font-size: 100px; }',
});
await browser.close();
