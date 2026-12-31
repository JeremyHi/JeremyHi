# Agent instructions

PersonalSite is for JeremyHi/JeremyHi and jeremyhi.us. Start every task in a new Git worktree on its own branch from the latest master, unless a different base is requested. Leave other worktrees and their changes untouched.

Before every merge, fetch the latest origin/master and rebase the task branch onto it. Resolve conflicts in the task worktree, rerun validation on the rebased head and verify that the PR matches it. If published history changed, use an explicit force-with-lease against the verified old branch tip. Check master again immediately before merging. If it advanced, repeat the rebase and validation.

This repository is Jeremy Hi’s Pier 1 portfolio. Follow the written design rules. Do not restyle the site by feel.

## Skyline changes

Preserve the [iPhone-tested mobile baseline](docs/mobile-scroll.md). Select the renderer before starting WebGL. Phones and touch-first tablets use solar stills, a bounded 2D river and native pinch zoom. Keep WebGL and Explore on eligible desktops and laptops. Test both paths after renderer changes and distinguish physical iPhone verification from emulation.

## Before any UI, layout, or CSS change

1. Read [DESIGN.md](DESIGN.md) in full.
2. Keep the current Pier 1 skyline identity. Do not switch the site to Apple HIG, Material, Fluent, Carbon, or another system look.
3. Do not override the guardrails in `DESIGN.md`: desktop WebGL, mobile stills and shoreline alignment, chrome/glass project panels, custom per-project line icons, the day/night font switch, or existing `clamp()` / non-4px-grid spacing.

Visual tokens live in `assets/css/style.css`. Scene attributes come from `src/phase.ts`. Templates live in `_layouts/`, `_includes/`, and the root `*.html` pages.

## Visual review loop

For any change that can affect appearance, run this loop until the screenshots pass the `DESIGN.md` checklist:

1. **Build.** From the repository root, with Node from `.node-version`, Rust, and `CHROME_BIN` set if needed:

   ```bash
   npm ci
   npm run typecheck
   npm run build
   ```

   `npm run build` writes Vite bundles to `assets/js/dist/` and regenerates `_site/`. After template or content edits, `npm run render` is enough to refresh `_site/`. Commit generated bundles with TypeScript source. Never edit minified output by hand.

2. **Render.** Serve the built site:

   ```bash
   npm run preview
   ```

   Open `http://127.0.0.1:4000/` (README also documents `http://localhost:4000/`).

3. **Screenshot.** Use the existing suite and CI artifacts, then fill the gaps they do not cover.

   - `scripts/test-site.mjs` (`npm run test:pages`) captures reduced-motion layout shots in `test-results/`: `home-desktop.png`, `work-desktop.png`, `project-desktop.png`, `scene-story-desktop.png`, and the matching `*-mobile.png` files. Desktop is `1440×1000`. Mobile is `390×844`.
   - Full local verification: `npm run check` (typecheck, build, browser suites, committed-bundle check). `npm test` runs the page, motion, work-motion, mobile-scroll, and touch suites. CI keeps homepage motion in `test-motion` and splits the river-rise shards (`rise`, `landing`, `return`, `rail`, `history`, `resilience`, `roam`, `home`) across parallel jobs.
   - On a pull request, download the CI `site-review-*` artifacts from the Validate site workflow: `site-review-build-*`, `site-review-pages-*`, `site-review-motion-*`, `site-review-river-rise-*`, `site-review-river-landing-*`, `site-review-river-return-*`, `site-review-river-rail-*`, `site-review-river-history-*`, `site-review-river-resilience-*`, `site-review-river-roam-*`, `site-review-river-home-*`, `site-review-work-motion-*`, `site-review-mobile-*`, `site-review-touch-*`, and `site-review-touch-day-*`. Page screenshots are in `site-review-pages-*`.
   - `test-site.mjs` follows the real solar clock and does not capture tablet. Also screenshot **desktop**, **tablet (~768px)**, and **mobile** for **day** and **night**. Include blue hour when the still, sky shade, or shoreline changed. Force phases with the Puppeteer clock in `scripts/scenes/pier-clock.mjs` (`day`, `blue`, `night`); those overrides stay out of the site bundle. Check `/`, `/work/`, one project URL, and `/contact/`.

4. **Visual review.** Compare captures with [DESIGN.md](DESIGN.md), [docs/cloud-handoff.md](docs/cloud-handoff.md#current-review), and `docs/preview/`. Apply the `DESIGN.md` checklist: hierarchy, whitespace, alignment, consistency, no overflow, both scenes, and resilience (reduced motion, reduced transparency, forced colors, keyboard, no-JS).

5. **Fix.** Correct regressions in code, rebuild, recapture, and review again. Do not close a UI change on a single desktop day screenshot.

## Other commands

See [README.md](README.md) for generator, OG image, and deployment details. Pull requests target `master`. Validation CI builds and tests; it does not deploy pull requests. After merge, `master` publishes to IONOS.
