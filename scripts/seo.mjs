// SEO check over the built pages: unique titles and descriptions, canonical, social cards, JSON-LD, sitemap, robots.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const pages = readdirSync('dist').filter((f) => f.endsWith('.html') && !/^(404|booth|google)/.test(f));
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const seen = { title: new Set(), description: new Set() };
for (const f of pages) {
  const h = readFileSync(`dist/${f}`, 'utf8');
  const get = (re) => h.match(re)?.[1];
  const title = get(/<title>([^<]+)<\/title>/), description = get(/<meta name="description" content="([^"]+)"/), canonical = get(/<link rel="canonical" href="([^"]+)"/);
  for (const [k, v] of Object.entries({ title, description })) {
    assert.ok(v && !seen[k].has(v), `${f}: missing or repeated ${k}`);
    seen[k].add(v);
  }
  assert.ok(title.length <= 65, `${f}: title ${title.length} chars`);
  assert.ok(description.length >= 70 && description.length <= 170, `${f}: description ${description.length} chars`);
  assert.ok(canonical && sitemap.includes(`<loc>${canonical}</loc>`), `${f}: canonical not in sitemap`);
  for (const tag of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card']) assert.ok(h.includes(tag), `${f}: no ${tag}`);
  for (const [, json] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(json);
  console.log(`ok  ${f}: ${title} (${title.length} / ${description.length})`);
}
assert.equal([...sitemap.matchAll(/<loc>/g)].length, pages.length, 'sitemap lists exactly the real pages');
assert.ok(readFileSync('dist/index.html', 'utf8').includes('"NGO"'), 'organisation schema');
assert.match(readFileSync('dist/robots.txt', 'utf8'), /Sitemap: /);
console.log('ok  sitemap, robots and organisation schema');
