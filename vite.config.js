import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Fills <!-- @name --> markers in index.html from data/site.json via src/render.js,
// so content ships as static HTML (SEO, no-3D path) while the JSON stays the one source.
function siteContent() {
  return {
    name: 'site-content',
    async transformIndexHtml(html, ctx) {
      const site = JSON.parse(readFileSync('data/site.json', 'utf8'));
      // ssrLoadModule picks up edits to render.js without restarting the dev server
      const R = ctx.server ? await ctx.server.ssrLoadModule('/src/render.js') : await import('./src/render.js');
      // shared head/header/footer first, so the content markers inside them get filled too
      html = html.replace(/<!--\s*%(\w+)\s*-->/g, (m, name) => readFileSync(`src/partials/${name}.html`, 'utf8'));
      // each sub-page's act title is its h1
      if (!/index\.html$/.test(ctx.filename)) html = html.replace(/<!--\s*@(ladderIntro|mapIntro|campusIntro|launchpadIntro)\s*-->|<h2 id="h-(doors|curtain)">(.*?)<\/h2>/g,
        (m, marker, id, inner) => (marker ? `<div data-h1><!-- @${marker} --></div>` : `<h1 id="h-${id}">${inner}</h1>`));
      return html.replace(/<!--\s*@(\w+)\s*-->/g, (m, name) => {
        if (!R[name]) throw new Error(`render.js has no export "${name}"`);
        return R[name](site);
      }).replace(/<div data-h1>([\s\S]*?)<\/div>/g, (m, x) => x.replace(/<(\/?)h[23]\b/g, '<$1h1'));
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('site.json') || file.endsWith('render.js') || file.includes('/partials/')) server.ws.send({ type: 'full-reload' });
    },
  };
}

export default defineConfig({
  plugins: [siteContent()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: ['index', 'speak', 'pathways', 'circles', 'projects', 'campus', 'builders', 'community', 'committee'].map((p) => `${p}.html`) },
  },
});
