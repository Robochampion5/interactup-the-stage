# Performance

Home page, production build served by `vite preview` (gzip), Lighthouse 13, median of three runs. Mobile uses Lighthouse's simulated 4G and mid-range CPU.

| Metric | Target | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|---|
| Performance score | 80+ mobile, 90+ desktop | 97 | 100 | 100 | 100 |
| Accessibility score | 95+ | 100 | 100 | 100 | 100 |
| LCP | under 2.0 s | 2.67 s | 1.58 s | 0.25 s | 0.25 s |
| CLS | under 0.05 | 0.004 | 0.004 | 0.014 | 0.014 |
| TBT | under 200 ms | 11 ms | 2 ms | 0 ms | 1 ms |
| Script transferred | 200 KB initial | 229 KB | 98 KB | 371 KB | 240 KB |
| Total transferred | under 500 KB before first interaction | 503 KB | 342 KB | 603 KB | 442 KB |
| Requests | | 13 | 11 | 14 | 12 |

Desktop figures include the 3D chunk (146 KB gzipped), which loads when the browser is idle. Phones fetch it only after the first touch, scroll or key press.

INP: the slowest event was 48 ms in a scripted run of clicks and hovers, on mobile with the CPU slowed four times (target under 200 ms). This is a Playwright measurement, not field data.

## Main script

| | Raw | Gzipped |
|---|---|---|
| Before | 1,321 KB | 235 KB |
| After | 289 KB | 101 KB |

Heaviest modules before (rollup-plugin-visualizer): GSAP core, `data/site.json`, ScrollTrigger, the whole Lucide icon set, CSSPlugin, the QR generator, Lenis. The 3D chunk is almost all Three.js.

## What changed

- Icons are imported by name. The namespace import had bundled all of Lucide.
- The QR library loads when the card tool is near the screen.
- The phone hero poster is preloaded.
- DM Mono was removed; its few labels use the body font.
- The 3D loop stops while the forms section or footer covers it. Save-Data gets the light scene.
- Sub-pages are prefetched on hover or touch (speculation rules; Chromium only).

## Not done

- **Two font families:** the site still uses four (Big Shoulders, Hanken Grotesk, Fraunces, Limelight). Going to two would change its look.
- **Inlined critical CSS, `content-visibility`:** the targets are met without them, and `content-visibility` risks jumps in the scroll choreography.
- **Splitting GSAP, Lenis and each 3D section into separate files:** all are needed together, so it saves no startup bytes.
- **Cursor trail:** already limited to mouse or trackpad and off under reduced motion.
