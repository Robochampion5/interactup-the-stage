import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { SITE_URL } from './src/site-url.js';

// sitemap.xml and robots.txt come from the same constant as the pages, so no file holds a second domain.
const PAGES = ['index', 'immersion', 'gallery', 'streak', 'matchmaker', 'announcements', 'committee', 'startup', 'nutrients', 'impact'];
function seoFiles() {
  return {
    name: 'seo-files',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p === 'index' ? '/' : `/${p}`}</loc><lastmod>${today}</lastmod></url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
    },
  };
}

// Fills <!-- @name --> markers in index.html from data/site.json via src/render.js,
// so content ships as static HTML (SEO, no-3D path) while the JSON stays the one source.
// Shared blocks sit at different depths on different pages, so give screen readers the true
// outline level (no skips) and leave the tags, which the styles hang on, as they are.
function levelHeadings(html) {
  const open = [];
  return html.replace(/<h([1-6])\b/g, (tag, n) => {
    while (open.at(-1) >= +n) open.pop();
    open.push(+n);
    return open.length === +n ? tag : `${tag} aria-level="${open.length}"`;
  });
}

// The host serves /booth from booth.html, the same addresses the live site already has indexed.
const cleanLinks = (html) => html.replace(/href="\/?([a-z]+)\.html(#[\w-]+)?"/g, (m, page, hash = '') => `href="/${page === 'index' ? '' : page}${hash}"`);

function breadcrumbs(html) {
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const name = html.match(/<title>([^<|]+?)\s*\|/)?.[1];
  if (!url || !name) return html;
  const crumbs = [['Home', `${new URL(url).origin}/`], [name, url]];
  const data = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) };
  return html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(data)}</script>\n</head>`);
}

// The two faces every page paints first: the headline and the body. Preloaded so the ready gate does not wait on them.
const CRITICAL_FONTS = [/^big-shoulders-display-latin-wght-normal-/, /^hanken-grotesk-latin-wght-normal-/, /^limelight-latin-400-normal-/]; // + the loader wordmark
const fontPreloads = (bundle = {}) => Object.keys(bundle)
  .filter((f) => f.endsWith(".woff2") && CRITICAL_FONTS.some((re) => re.test(f.replace(/^assets\//, ""))))
  .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join('\n');

function siteContent() {
  return {
    name: 'site-content',
    async transformIndexHtml(html, ctx) {
      const site = JSON.parse(readFileSync('data/site.json', 'utf8'));
      // ssrLoadModule picks up edits to render.js without restarting the dev server
      const R = ctx.server ? await ctx.server.ssrLoadModule('/src/render.js') : await import('./src/render.js');
      // shared head/header/footer first, so the content markers inside them get filled too
      const partial = (m, name) => readFileSync(`src/partials/${name}.html`, 'utf8').replace(/<!--\s*%(\w+)\s*-->/g, partial);
      html = html.replace(/<!--\s*%(\w+)\s*-->/g, partial);
      html = html.replace(/<!--\s*@(\w+)\s*-->/g, (m, name) => {
        if (!R[name]) throw new Error(`render.js has no export "${name}"`);
        return R[name](site);
      });
      html = html.replaceAll('{{SITE_URL}}', SITE_URL).replace('</head>', `${fontPreloads(ctx.bundle)}\n</head>`);
      // a page that opts out of indexing (404) keeps only its own robots tag
      if (html.includes('name="robots" content="noindex"')) html = html.replace(/\s*<meta name="robots" content="index[^"]*" \/>/, '');
      return levelHeadings(breadcrumbs(cleanLinks(html)));
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('site.json') || file.endsWith('render.js') || file.includes('/partials/')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  plugins: [siteContent(), seoFiles()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: ['index', 'immersion', 'booth', 'gallery', 'streak', 'matchmaker', 'announcements', 'committee', 'startup', 'nutrients', 'impact', '404'].map((p) => `${p}.html`) },
  },
});
