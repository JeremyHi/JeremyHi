# Pier 1 Manhattan skyline baseline

Recorded 2 January 2027 from `main` at `68715091e988cdd82d5f5114c47a579740bee00b`. This note is the PR 1 baseline for the later skyline upgrade. It changes no renderer, shader, scene data, CSS or JavaScript.

Captures used the Puppeteer clock in `scripts/scenes/pier-clock.mjs`: day `2026-12-24T17:57:00Z`, blue hour `2026-06-22T00:55:00Z`, night `2026-06-22T03:35:00Z`. Desktop views are live WebGL at 1440 × 900. Mobile views are the iPhone still plus 2D river at 390 × 844. Compact JPEGs live in [manhattan-baseline](manhattan-baseline/).

## Transfer sizes

Raw bytes are the committed files. Gzip uses level 9. Brotli uses quality 11. Fingerprinting rewrites `flight.js` paths in `_site`, which adds 212 bytes; budgets below use the committed bundle.

| File | Raw | Gzip | Brotli |
| --- | ---: | ---: | ---: |
| `assets/js/dist/flight.js` | 222,168 | 88,892 | 76,062 |
| `assets/js/dist/assets/island-worker-B97LtUVP.js` | 5,814 | 2,742 | 2,452 |
| `assets/scenes/city.json` | 3,152,395 | 1,113,203 | 794,606 |
| `assets/scenes/streets.json` | 134,914 | 42,023 | 31,088 |
| `assets/scenes/clouds.webp` | 6,516,830 | 6,518,219 | 6,516,851 |
| `assets/scenes/clouds-phone.webp` | 1,855,304 | 1,854,916 | 1,855,312 |
| `assets/scenes/materials.webp` | 692,174 | 692,407 | 692,179 |
| `assets/scenes/pier-day.webp` | 649,192 | 649,048 | 649,197 |
| `assets/scenes/pier-blue.webp` | 721,252 | 721,495 | 721,257 |
| `assets/scenes/pier-night.webp` | 578,622 | 578,480 | 578,627 |
| `assets/scenes/pier-day-phone.webp` | 338,144 | 337,618 | 338,149 |
| `assets/scenes/pier-blue-phone.webp` | 442,628 | 442,779 | 442,633 |
| `assets/scenes/pier-night-phone.webp` | 386,008 | 385,997 | 386,013 |

WebP files do not shrink under gzip or brotli. Desktop cold scene transfer measured with `scripts/measure-scenes.mjs` was 9,017,004 bytes by day, 9,089,064 by blue hour and 8,946,434 at night. Mobile fetched only the matching `-phone` still: 338,144 / 442,628 / 386,008 encoded bytes, plus HTTP overhead. No `city`, `streets`, `clouds`, `materials`, `pier-traffic` or `island-worker` request appeared on the mobile path.

## Load timings

Local Chrome 159 with SwiftShader, cache disabled, preview on `127.0.0.1:4000`. These are one-run measurements on this machine, not device scores.

| Path | Day | Blue hour | Night |
| --- | ---: | ---: | ---: |
| Desktop first WebGL submit, 1512 × 829 | 1,862 ms | 2,172 ms | 2,278 ms |
| Mobile river canvas ready, 390 × 844 | 132 ms | 139 ms | 133 ms |

Desktop canvas drawing buffer was 2133 × 1181. Mobile `#flight` used `data-renderer=river` at 390 × 240, under the 640 × 240 cap. `scripts/measure-scenes.mjs` waits for a WebGL submit, so it times out on the current mobile path; the mobile numbers above come from waiting for `#flight[data-renderer=river]`.

## Local test timings

`CI=1`, Node 22.12.0, SwiftShader via `--enable-unsafe-swiftshader`. Geometry, pages, mobile and touch ran first. Motion and river shards need WebGL 2; this VM has none without SwiftShader.

| Suite | Script time | Wall time |
| --- | ---: | ---: |
| `npm run typecheck` | — | 0.25 s |
| `npm run build` (cold Cargo) | — | 21.55 s |
| `npm run test:geometry` | — | 30.20 s |
| `npm run test:pages` | 13.57 s | 40.80 s |
| `npm run test:motion-home` | 39.13 s | 39.45 s |
| `npm run test:work-motion` | 31.93 s | 32.24 s |
| `npm run test:mobile` | 3.16 s | 3.51 s |
| `npm run test:touch-night` | 2.29 s | 2.62 s |
| `npm run test:touch-day` | 2.65 s | 2.97 s |
| river `rise` | 29.08 s | 29.42 s |
| river `landing` | 43.64 s | 43.94 s |
| river `return` | 78.86 s | 79.22 s |
| river `rail` | 28.50 s | 28.81 s |
| river `history` | 44.42 s | 44.75 s |
| river `resilience` | 31.93 s | 32.23 s |
| river `roam` | 54.12 s | 54.44 s |
| river `home` | 79.14 s | 79.47 s |
| `scripts/verify-skyline.mjs` against preview | — | 19.60 s |

All of those suites passed. River `home` and `return` were the slowest local shards.

## Recent `Validate site` CI on `main`

Job durations are GitHub `started_at` to `completed_at`, including checkout and browser setup. Use the latest successful `main` push as the comparison for the ~10% river-shard budget.

| Job | [53201077598](https://github.com/JeremyHi/JeremyHi/actions/runs/53201077598) `6871509` | [52968110608](https://github.com/JeremyHi/JeremyHi/actions/runs/52968110608) `78c879a` | Latest PR [53200561882](https://github.com/JeremyHi/JeremyHi/actions/runs/53200561882) |
| --- | ---: | ---: | ---: |
| build | 43 s | 71 s | 42 s |
| test-pages | 97 s | 112 s | 74 s |
| test-motion | 93 s | 124 s | 70 s |
| test-work-motion | 45 s | 90 s | 63 s |
| test-mobile | 28 s | 67 s | 31 s |
| test-touch | 35 s | 58 s | 43 s |
| test-touch-day | 40 s | 57 s | 29 s |
| river rise | 55 s | 79 s | 75 s |
| river landing | 71 s | 105 s | 68 s |
| river return | 113 s | 173 s | 154 s |
| river rail | 67 s | 84 s | 68 s |
| river history | 79 s | 149 s | 85 s |
| river resilience | 75 s | 115 s | 69 s |
| river roam | 80 s | 153 s | 118 s |
| river home | 122 s | 102 s | 86 s |
| whole run | 183 s | 251 s | 162 s |

The 1 January `main` run is the tighter baseline. The 31 December run was slower across most jobs.

## What repeats or can improve from Pier 1

The homepage camera looks across the East River at Lower Manhattan. Brooklyn Bridge towers are mostly outside this frame; the left edge shows a low pier shed and a short bridge stub. Manhattan Bridge appears in Explore, not on the portfolio view.

- **Façade variation.** Mid-rise slabs share the same punched-window grid and similar grey or beige tone. In the [center crop](manhattan-baseline/crop-center-day.jpg) the stepped limestone tower and the green glass slab read as distinct, while neighbouring office blocks repeat bay rhythm. Night and blue hour already light windows, but many towers still share the same warm grid. See [day](manhattan-baseline/desktop-1440-day.jpg), [blue hour](manhattan-baseline/desktop-1440-blue.jpg) and [night](manhattan-baseline/desktop-1440-night.jpg).
- **Rooftop silhouettes.** Crowns, spires and a few setbacks already break the skyline. Most mid-rise roofs stay flat lids. Water towers and rooftop plant are scarce at Pier 1 distance, so the roofscape is quieter than a photograph from the same pier.
- **Horizon haze.** Daylight towers stay crisp against the sky. Blue hour has a warm horizon, but distant masses do not grade strongly into that sky. Night keeps a hard building edge against the dark sky.
- **Water.** Day reflections are broad and glassy. Blue hour and night already mirror towers, yet window light reads as blocky columns more than long filtered streaks. The [night water crop](manhattan-baseline/crop-water-night.jpg) and [blue-hour water crop](manhattan-baseline/crop-water-blue.jpg) are the comparison views for later reflection work.
- **Mobile.** Phone views use the baked stills, so they inherit the same façade, roof and water look. The 2D river only moves the strip below the waterline. See [mobile day](manhattan-baseline/mobile-390-day.jpg), [blue hour](manhattan-baseline/mobile-390-blue.jpg) and [night](manhattan-baseline/mobile-390-night.jpg).

Hero type stayed in open sky, and the waterline stayed aligned, in every captured phase.

## Hard budgets for PRs 2–4

| Budget | Baseline | Limit |
| --- | --- | --- |
| `assets/js/dist/flight.js` | 222,168 bytes | ≤ 230,360 bytes (+8 KB) |
| `assets/scenes/city.json` | 3,152,395 bytes | ≤ 3,310,014 bytes (+5%) |
| Render targets | sky map 4096 × 2400; opening targets ≤ 2,400,000 pixels; free-camera depth ≤ 722,000 pixels | no new targets |
| Mobile network | still only; no city/model requests; zero WebGL contexts | zero new requests |
| Mobile canvas | `data-renderer=river`, ≤ 640 × 240 | unchanged |
| River CI shards | latest `main` job times above | within about 10% |
| Visual | day, blue hour and night; shoreline `--shore-ratio` | keep Pier 1 identity |

Later PRs should recapture the same six homepage views and the 3× crops before claiming a visual change. Mobile stills change only if PR 4 rebakes them to match a desktop upgrade.

## Final results vs baseline

Recorded 2 January 2027 after PRs 2–4 on `main` (`d24ad3e`) plus the rebaked stills. `src/phone-river.ts` is unchanged: phones still choose the still + 2D river before WebGL, with a canvas at most 640 × 240, no city downloads, and pauses on pinch, zoom, scroll and a hidden tab.

| File | Baseline (`6871509`) | After PR 2 | After PR 3 | After PR 4 | Limit |
| --- | ---: | ---: | ---: | ---: | --- |
| `assets/js/dist/flight.js` | 222,168 | 222,459 | 223,581 | 223,581 | ≤ 230,360 |
| `assets/scenes/city.json` | 3,152,395 | 3,154,383 | 3,154,383 | 3,154,383 | ≤ 3,310,014 |
| `assets/scenes/pier-day.webp` | 649,192 | 649,192 | 649,192 | 662,394 | close to baseline |
| `assets/scenes/pier-blue.webp` | 721,252 | 721,252 | 721,252 | 687,384 | close to baseline |
| `assets/scenes/pier-night.webp` | 578,622 | 578,622 | 578,622 | 573,966 | close to baseline |
| `assets/scenes/pier-day-phone.webp` | 338,144 | 338,144 | 338,144 | 364,380 | close to baseline |
| `assets/scenes/pier-blue-phone.webp` | 442,628 | 442,628 | 442,628 | 434,046 | close to baseline |
| `assets/scenes/pier-night-phone.webp` | 386,008 | 386,008 | 386,008 | 397,196 | close to baseline |

`flight.js` grew by 1,413 bytes. `city.json` grew by 1,988 bytes (+0.06%). Gzip 9 / Brotli 11 for the final bundle are 89,487 / 76,468. Still pixel dimensions stay 2880 × 2448 desktop and 1170 × 3444 phone. Day files grew with the extra façade and roof detail; blue-hour files shrank. Share-card JPEGs were regenerated from the new stills.

PR 4 rebaked the six stills with `scripts/scenes/pier-stills.mjs` from the live Pier 1 renderer, including the PR 2 façades and roofscape and the PR 3 horizon haze and water streaks. Desktop fallback stills and the mobile CSS stills therefore match the upgraded scene. The bake keeps the GPU visitor path and the historical CSS × DPR poster size so a software rasterizer or the desktop-path phone budget cannot shrink the images.

## Capture files

| View | Day | Blue hour | Night |
| --- | --- | --- | --- |
| Desktop 1440 × 900 | [day](manhattan-baseline/desktop-1440-day.jpg) | [blue](manhattan-baseline/desktop-1440-blue.jpg) | [night](manhattan-baseline/desktop-1440-night.jpg) |
| Mobile 390 × 844 | [day](manhattan-baseline/mobile-390-day.jpg) | [blue](manhattan-baseline/mobile-390-blue.jpg) | [night](manhattan-baseline/mobile-390-night.jpg) |
| Left waterfront, 3× | [day](manhattan-baseline/crop-bridge-day.jpg) | [blue](manhattan-baseline/crop-bridge-blue.jpg) | [night](manhattan-baseline/crop-bridge-night.jpg) |
| Skyline center, 3× | [day](manhattan-baseline/crop-center-day.jpg) | [blue](manhattan-baseline/crop-center-blue.jpg) | [night](manhattan-baseline/crop-center-night.jpg) |
| Water, 3× | [day](manhattan-baseline/crop-water-day.jpg) | [blue](manhattan-baseline/crop-water-blue.jpg) | [night](manhattan-baseline/crop-water-night.jpg) |
