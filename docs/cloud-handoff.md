# Portfolio cloud handoff

Original review instructions before release approval follow.

Continue JeremyHi/JeremyHi on `codex/portfolio-flyovers`, based on master at `6178fce`. This is a review branch. Jeremy wants to approve the display before release. Keep production unchanged. A push to master deploys to IONOS. No release, merge or VPS work is requested.

## Current review

Jeremy wants a living résumé that keeps the existing five pages, nine project links and contact options. Light opens on a mountain flyover. Dark has a fixed camera, gentle leaf motion and light rain. Keep the transition smooth, the images recognizable and the text legible. The last design feedback was that the earlier procedural geometry looked artificial. The current revision uses the photographs for projected surface detail with separate depth, segmented geometry and simulated weather. Jeremy has not signed off on this revision.

| Preview | Light | Dark |
|---|---|---|
| Phone · Home | [Mountains](preview/mountains.jpg) | [Rainforest](preview/rainforest.jpg) |
| Phone · Work | [Expanded project](preview/light390work.jpg) | [Expanded project](preview/dark390work.jpg) |
| Desktop · original handoff | [Mountains](preview/light1440.jpg) | [Rainforest](preview/dark1440.jpg) |

- [Published inventory](published-inventory.md) records the original copy and links. [Design plan](portfolio-plan.md) explains navigation and typography.
- [Scene review](scene-review.md) describes what is simulated and what remains unverified. The visual target was a close match to both photographs. Structural scores measure similarity, not a probability of matching.
- Content lives in index.html, work.html, _data/projects.yml and the shared layouts. The renderer lives in src/flight.ts, src/geometry.ts and src/materials.ts. Keep the committed Vite bundles synchronized after changes.

## Resume in a clean checkout

Use Node from .node-version or a compatible newer release, stable Rust with Cargo and Chrome or Chromium. Set CHROME_BIN if needed. The build uses the committed assets in assets/scenes. It needs no local photo library, ML weights or production access.

~~~sh
git branch --show-current
npm ci --ignore-scripts
npm run typecheck
npm run build
npm test
npm run preview
~~~

The site serves on loopback port 4000 in that environment. The URL on a sleeping Mac cannot serve a phone. Use screenshots or a preview provided by the cloud environment. With the site built, run `node scripts/scenes/compare.mjs` separately on loopback port 4010. It compares against the original JPEGs when both are available and labels the checked-in WebP fallback otherwise.

## Next review

1. Follow Jeremy’s next feedback. Preserve the mode switch, motion pause, reduced motion, no-JS navigation and direct project links.
2. Check the mobile crop, contrast on expanded work, rapid switching and physical iOS Safari and Android Chrome when available. Only mobile emulation has been measured.
3. Before release, confirm the résumé wording, time-sensitive project claims and social preview artwork with Jeremy. Keep changes on a review branch. Save cloud edits in Git before returning to the Mac.
4. On the Mac, fetch and fast-forward the same branch after checking for local edits. If cloud work landed on a separate branch, compare that branch first. Run `npm run dev` to restart the preview.
