# Performance

Written for: judges and reviewers. Measured on the live site, `https://interactup-the-stage.vercel.app/`.

## Results (home page, final build)

Lighthouse 13, three runs per form factor, median shown. Mobile uses Lighthouse's default phone emulation (slowed CPU and network).

| Measure | Target | Mobile (median) | Desktop (median) |
|---|---|---|---|
| Performance score | 80+ mobile, 90+ desktop | 99 | 100 |
| Accessibility score | 95+ | 100 | 100 |
| Best practices / SEO | — | 100 / 100 | 100 / 100 |
| Largest contentful paint | under 2.0s | 2.07s (2.04 to 2.08) | 0.55s |
| Total blocking time | under 200ms | 0ms | 0ms |
| Cumulative layout shift | under 0.05 | 0.003 | 0.003 |
| First contentful paint | — | 1.07s | 0.29s |
| Total transfer before interaction | under 500 KB | 352 KiB | 458 KiB |

Interaction delay (INP) was not measured by Lighthouse. A scripted browser test with a slowed CPU saw a worst event of 48ms, which is an estimate, not field data.

## Code sent to the browser

| Item | Size |
|---|---|
| Main script, gzipped | 100 KB (budget 200 KB) |
| 3D chunk, gzipped (loads after first paint) | 144 KB |
| Stylesheet, gzipped | 25 KB |
| Headline and body font files, WOFF2 (each) | 35 KB |

## Earlier measurement (local build, before the final pass)

| Measure | Mobile before → after | Desktop before → after |
|---|---|---|
| Performance score | 97 → 100 | 100 → 100 |
| LCP | 2.67s → 1.58s | 0.25s → 0.30s |
| Total blocking time | 11ms → 2ms | 0ms → 2ms |
| Transfer | 503 KB → 342 KB | 603 KB → 442 KB |
| Main script, gzipped | 235 KB → 101 KB | — |

Mobile LCP is the one target missed: 2.04 to 2.08s on this build, against 2.0s. Earlier builds measured anywhere from 1.82s to 2.29s, so it varies run to run. The loader gate (the page waits for the DOM and fonts, at most one second from the start of navigation) costs about half a second against the 1.58s of the build before it. Everything else meets its target.

## What changed

- The icon library was imported whole; now only the icons used are bundled.
- The QR code for the networking card is made only when the card is downloaded or previewed.
- The 3D scene stops rendering when its section is off screen and draws a still image on phones until the first interaction.
- Pages are prefetched on hover or touch.
- The page waits for the DOM and the fonts (at most one second from the start of navigation) before it is shown, so no unstyled frame appears. Font files are not preloaded: Safari requests them in a different mode, so a preload made it download each file twice.

## Not done

- Two font families was tested and reverted because the wordmark and serif lost their character. Four families remain.
- Critical CSS inlining and `content-visibility` were not added. The targets are met without them, and both risk the scroll choreography.
- The 3D code and the scroll code are not split further: they load together, so splitting them would not speed up the first paint.

## Method

Lighthouse 13 with Chrome for Testing, run against the deployed site. Results vary between runs by a few points; the median of three is reported. The local build comparison used the same tool on `vite preview`.
