// Draws the favicon, the app icons and the share image from one mic mark.
//   node scripts/brand.mjs
import assert from 'node:assert';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const INK = '#0F0C0A', AMBER = '#FFB23F', HOUSE = '#F4ECE1';

// capsule with grille slits, U yoke, stand; strokes are heavy enough to survive 16px
const mark = `<rect x="21" y="4" width="22" height="37" rx="11" fill="${AMBER}"/>
<path d="M21 15h22M21 23h22M21 31h22" stroke="${INK}" stroke-width="3"/>
<path d="M13 28v3a19 19 0 0 0 38 0v-3M32 50v8M20 59h24" fill="none" stroke="${HOUSE}" stroke-width="5" stroke-linecap="round"/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
writeFileSync('public/favicon.svg', svg(`<rect width="64" height="64" rx="14" fill="${INK}"/>${mark}`) + '\n');

const browser = await chromium.launch();
const page = await browser.newPage();
// app icons are full-bleed (the OS rounds them), with the mark inside the maskable safe area
for (const [file, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0;background:${INK}}svg{display:block;width:${size * 0.72}px;margin:${size * 0.14}px}</style>${svg(mark)}`);
  await page.screenshot({ path: `public/${file}.png` });
}

const font = (family, file) => `@font-face{font-family:'${family}';font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(`node_modules/${file}`).toString('base64')})}`;
const { motto } = JSON.parse(readFileSync('data/site.json', 'utf8')).org;
const [first, second] = motto.split(/(?<=,) /);
const ribs = Array.from({ length: 11 }, (_, i) => `M216 ${150 + i * 17}h148`).join('');

await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<style>
${font('Lime', '@fontsource/limelight/files/limelight-latin-400-normal.woff2')}
${font('Shoulders', '@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2')}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:${INK};position:relative}
svg{position:absolute;inset:0}
div{position:absolute;left:540px;top:0;width:590px;height:630px;display:flex;flex-direction:column;justify-content:center}
h1{margin:0 0 34px;font:400 88px/1 Lime;color:${AMBER}}
p{margin:0;font:800 62px/1.02 Shoulders;color:${HOUSE};text-wrap:balance}
p+p{margin-top:14px;color:${AMBER}}
</style>
<svg width="1200" height="630" viewBox="0 0 1200 630">
<defs>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFC477" stop-opacity=".42"/><stop offset="1" stop-color="#FFC477" stop-opacity=".07"/></linearGradient>
  <radialGradient id="pool"><stop stop-color="#FFC477" stop-opacity=".5"/><stop offset=".55" stop-color="#FFC477" stop-opacity=".2"/><stop offset="1" stop-color="#FFC477" stop-opacity="0"/></radialGradient>
  <linearGradient id="chrome" gradientUnits="userSpaceOnUse" x1="222" x2="358" y1="0" y2="0"><stop stop-color="#4a3a2a"/><stop offset=".22" stop-color="#F4ECE1"/><stop offset=".45" stop-color="#a8957b"/><stop offset=".72" stop-color="#FFD9A8"/><stop offset="1" stop-color="#3a2c1f"/></linearGradient>
  <linearGradient id="wide" gradientUnits="userSpaceOnUse" x1="176" x2="404" y1="0" y2="0"><stop stop-color="#4a3a2a"/><stop offset=".22" stop-color="#F4ECE1"/><stop offset=".45" stop-color="#a8957b"/><stop offset=".72" stop-color="#FFD9A8"/><stop offset="1" stop-color="#3a2c1f"/></linearGradient>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<path d="M240 -40h100L530 560H50z" fill="url(#beam)" filter="url(#soft)"/>
<ellipse cx="290" cy="560" rx="300" ry="62" fill="url(#pool)"/>
<ellipse cx="290" cy="562" rx="92" ry="20" fill="#1d1814"/><ellipse cx="290" cy="553" rx="86" ry="17" fill="url(#chrome)"/>
<rect x="282" y="406" width="16" height="146" fill="url(#chrome)"/>
<path d="M192 244v28a98 98 0 0 0 196 0v-28" fill="none" stroke="url(#wide)" stroke-width="17" stroke-linecap="round"/>
<rect x="264" y="358" width="52" height="54" rx="9" fill="url(#chrome)"/>
<rect x="222" y="112" width="136" height="232" rx="68" fill="url(#chrome)"/>
<clipPath id="cap"><rect x="234" y="124" width="112" height="208" rx="56"/></clipPath>
<rect x="234" y="124" width="112" height="208" rx="56" fill="#1d1814"/>
<path d="${ribs}" stroke="url(#chrome)" stroke-width="8" clip-path="url(#cap)"/>
<rect x="279" y="116" width="22" height="224" rx="11" fill="url(#chrome)"/>
<circle cx="192" cy="244" r="16" fill="#C9B596"/><circle cx="388" cy="244" r="16" fill="#C9B596"/>
</svg>
<div><h1>InteractUp</h1><p>${first}</p><p>${second}</p></div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
await browser.close();
assert(statSync('public/og.jpg').size < 200e3, 'og.jpg must stay under 200KB');
