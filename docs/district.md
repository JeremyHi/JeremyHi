# Lower Manhattan pilot

The original Pier 1 camera and its fallback stills stay in place. The pilot fills in low buildings and adds estimated commercial fronts when exploring two downtown neighborhoods. It does not represent a current tenant directory.

## Coverage and interpretation

The December 27, 2026 input queries in `scripts/scenes/fetch-district.py` use these open data tables.

| Input | Rows returned | Role |
|---|---:|---|
| [NYC building footprints](https://data.cityofnewyork.us/d/5zhs-2jue) | 2,087 | Survey outline, BIN, construction year and measured height |
| [NYC DOHMH inspections](https://data.cityofnewyork.us/d/43nn-pn8j) | 690 | Restaurant DBA, CAMIS, street address and BIN |
| [NYS retail food stores](https://data.ny.gov/d/9a8c-vfzj) | 63 | License, DBA and approximate address point |

The input box includes some Brooklyn. Only Manhattan building records (BIN prefix 1, feature 2100) enter the extension. The review area is clipped at local north 1,500 m and east −130 m from Pier 1, inside the downloaded bounds. Of 787 candidates, 607 were represented by existing survey or custom geometry, 177 were added and three did not meet the area or height threshold. New shells are extrusions with inferred materials and floor spacing. The existing 966 shells are preserved. The full sky-visibility bake runs again. Original city sources and terms remain documented in [skyline sources](skyline-sources.md).

There are 392 inspection-based fronts and nine proximity-based retail fronts. Of the 753 source rows, 109 lacked a unique building match, 133 lacked a suitable exposed wall, 96 would have crowded a frontage, nine lacked a usable address and five were duplicate names at the same building. Do not infer current occupancy, entrance location, brand colors, opening hours or commercial floor from these records. A business within a hotel, market or tower may have no street entrance. Check current status and placement before public release.

Each 128 m tile contains tuples [start east, start north, end east, end north, name, BIN, source ID, address]. DOHMH uses its published BIN. NYS requires exactly one surveyed building footprint within seven metres. Both choose nearby walls in the actual model, reject party walls using the footprint index and divide shared segments in projected address order. Names use plain canvas text. No street photography, logos, external map APIs or user location are loaded by the browser.

## Runtime tradeoff

The resident mesh provides shadows, collision, reflections and far views. Keeping the extension in it costs about 30 kB extra gzip and avoids walking through a missing building during a network outage. Only the storefront detail streams. Below 90 m the viewer loads a 3 by 3 neighborhood, discards old WebGL objects and runs new geometry through the existing visibility system. The site build fingerprints the whole tile directory. A failed fetch leaves the underlying wall in place. Tile parsing, atlas generation and GPU uploads currently run on the main thread. Measure these on a phone before increasing coverage. Whole-borough mesh streaming and a worker are future work.

## Regeneration from the repository root

Use the Python dependencies listed in city_model.py. Save snapshots outside the repository. These are live tables, so future refreshes can change the counts. Run the steps in order. The sky bake must finish before building the site.

```sh
python scripts/scenes/fetch-district.py ../district-inputs
python scripts/scenes/district.py ../district-inputs
python scripts/scenes/shops.py ../district-inputs
node --experimental-strip-types scripts/scenes/bake-sky.mjs
npm run test:geometry
npm run typecheck
npm run build
```

For matched review, run the same review-v6.mjs in both checkouts with dependencies installed and CHROME_BIN set to Chromium.

```sh
node scripts/scenes/review-v6.mjs ../capture 72 768
node --experimental-strip-types scripts/scenes/benchmark-district.mjs ../base/assets/scenes/city.json
```

The capture harness calls the site's WebGL renderer directly on a detached 768 × 432 canvas. It uses a constant daylight vector, no animated traffic, the same street paths, two warm-up frames per path and synchronous pixel readback. Each recorded time excludes prefetch, JPEG encoding and file I/O. Videos assembled from these frames are offline comparisons. The CPU benchmark alternates models across six rounds, discards the first round and measures process CPU time. It covers parsing, geometry, collision and culling setup without bridge, vehicles or storefront uploads. Selection samples use 720 camera poses per round. Neither measurement establishes interactive hardware frame rate.

Run `node scripts/scenes/test-streaming.mjs` and repeat with `390` as the last argument to exercise residency and release on each side of the mobile breakpoint. Phone-width textures have half the resolution on each axis. Uploads are staggered across animation frames. Use `node scripts/scenes/review-v6.mjs ../capture 1 768 Civic` for the aerial comparison.
