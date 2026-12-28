# Main island preview • V6.9

Open Explore the Skyline and scroll the row of camera destinations. Choose a neighborhood, then select Free roam to move from that position. The portfolio and reduced-motion stills stay at Pier 1. No external map service runs in the browser.

## Scope

The main-island polygon is the largest component of Manhattan's borough boundary. The model intentionally excludes other boroughs, offshore islands, Marble Hill and New Jersey. The [downtown pilot](district.md) provides 1,143 resident building shells and 401 commercial fronts. The island adds 43,388 building shells, including 113 estimated heights, plus 2,022 restaurant and 60 retail matches. Hand-built landmarks are counted separately. BIN deduplication retains the largest polygon of each added building. Anonymous or unmapped structures and businesses without adequate placement evidence can be missing.

The simplified Empire State and Chrysler crowns use their buildings' survey identifiers. Elsewhere the extensions use footprint extrusions, mapped roof heights, inferred materials and procedural windows. Ground remains flat. Distant views use coarse roof envelopes and fog. The extension does not share the downtown renderer's full reflections and shadow maps. Abrupt changes in detail can still occur during rapid travel.

The parks layer clips 393 park records and 21 hydrography records to the island. It includes 1,049 trail segments and 72,872 sampled tree points beyond the southern inventory. Another 18,091 illustrative trees fill gaps inside park polygons, excluding water, active recreation areas, mapped streets, trails and extension buildings. The foliage and park furniture are representative. This release does not individually reconstruct every monument, playground or garden.

Street furniture includes posts, lamps, hydrants, park benches, crosswalk markings, 605 mapped subway stairs and 680 bike share locations. Bike racks and railings follow the nearest segment within each tile. The activity layer animates low-poly walkers along estimated sidewalk offsets and adds traffic along individual street segments north of downtown. These agents do not plan routes or respond to signals. The original traffic simulation continues downtown. Positions, trims, business names and addresses in this preview should not be used for navigation or to infer that a business is still open. Store design varies by business name and a stable building seed. Precise entrances, colors, store hours and tenant status have not been field verified.

## Runtime

The viewer loads a versioned index, distant geometry and at most 25 local cells of 640 m by 640 m. The worker builds and sorts triangles before transferring packed buffers. The renderer frees WebGL buffers when cells leave the neighborhood. A 40 m lookup grid narrows collision checks against loaded building rings. V6.3's smaller 128 m commercial tiles stream near ground level. The return to the home lens discards active island geometry. The original downtown lighting, traffic and collision remain resident.

The offline mesh test measures about 62.2 MiB in the densest active island neighborhood, including the distant layer. This is the packed island geometry alone. It excludes the original downtown mesh, textures, worker scratch memory, framebuffer allocations and driver overhead.

## Rebuild

Run these commands in order with Python dependencies from city_model.py, Node from .node-version and stable Rust. Start with a fresh input folder to update data. The fetcher reuses existing input files. Counts can change over time. Inspect the counts before committing generated changes.

```sh
repo="$PWD"
mkdir -p ../island-inputs
(cd ../island-inputs && python "$repo/scripts/scenes/island/fetch.py")
python scripts/scenes/island/bake.py ../island-inputs
python scripts/scenes/island/horizon.py
python scripts/scenes/island/transit.py ../island-inputs
python scripts/scenes/island/retail.py ../island-inputs
npm ci --ignore-scripts
npm run typecheck
npm run test:geometry
npm run build
node scripts/scenes/test-island-browser.mjs
node scripts/scenes/test-streaming.mjs
node scripts/scenes/test-streaming.mjs 390
```

Set CHROME_BIN to Chromium for browser tests. Run the complete browser suites and profile a physical phone and hardware-accelerated desktop before publication.

## Inputs

The base city sources are listed in [skyline sources](skyline-sources.md). The extension uses these public snapshots from December 27, 2026.

| Records | Dataset |
|---|---|
| Coastline and buildings | [Borough boundaries](https://data.cityofnewyork.us/d/gthc-hcne), [Building footprints](https://data.cityofnewyork.us/d/5zhs-2jue) |
| Parks and water | [Properties](https://data.cityofnewyork.us/d/enfh-gkve), [Hydrography](https://data.cityofnewyork.us/d/pjs3-c3z5), [Trails](https://data.cityofnewyork.us/d/vjbm-hsyr), [Active and passive recreation](https://data.cityofnewyork.us/d/kcqe-vnci) |
| Trees and streets | [Forestry](https://data.cityofnewyork.us/d/hn5i-inap), [Street Centerline](https://data.cityofnewyork.us/d/inkn-q76z) |
| Businesses | [DOHMH inspections](https://data.cityofnewyork.us/d/43nn-pn8j), [NYS retail food stores](https://data.ny.gov/d/9a8c-vfzj) |
| Transit | [MTA subway entrances and exits 2024](https://data.ny.gov/d/i9wp-a4ja), [Citi Bike GBFS station information](https://gbfs.citibikenyc.com/gbfs/en/station_information.json) |

## V6.9.1 motion and streaming

Distant boxes now carry their source cell from horizon.py. The sorter keeps a separate tile range for each source. The renderer skips those ranges while the detailed mesh is resident, retaining coarse cover while requests are pending. Always rebuild horizon.json when regenerating the island. The worker, index and generated horizon must ship together.

The downtown depth prepass runs before opaque shops and island surfaces. The detailed facade pass tests for equal depth and the atmosphere only fills clear pixels. Camera motion uses a separate shader with baked horizon reflections, approximate interiors, and a second plane for lobby details. The settled view retains the original lighting and interior trace. The viewer lowers motion resolution after sustained slow frames and can raise it again after 90 stable samples. This is a feedback controller for a 60 Hz target, without any guarantee of hardware throughput.

Run the following after a local build to measure flight cadence. Keep the test page out of deployment artifacts.

```sh
cp scripts/scenes/device-review.html _site/device-review.html
npm run preview
```

Visit /device-review.html in the preview. Measure a second time after the device warms up. Record the lighting phase, power mode, viewport, refresh rate and browser version. The test measures callback intervals in the built viewer, including streaming. Frame captures from review-v6.mjs instead force a synchronous readback and fixed resolution. Use them for visual comparisons and within-host rendering costs only.

Use CHROME_BIN with scripts/scenes/bench-street.mjs and pass desktop or phone for a synthetic CPU test. This replays local actor animation with a counting GL stub. A narrow crop may contain no visible actors. Compare the number of submitted vertices alongside each timing, particularly near the timer resolution.
