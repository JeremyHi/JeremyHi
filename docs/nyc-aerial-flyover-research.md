# NYC 3D City & Aerial Flyover Research

> **Update, December 27, 2026.** The Pier 1 model described below has been replaced. It now covers 1,241 surveyed buildings on both banks with materials on every side, and visitors can fly through it. See [sources and modelling notes](skyline-sources.md). References to `pier.json`, `pier.mjs`, `walls.webp` and `windows.webp` describe the earlier version.

*Compiled December 26, 2026 for `JeremyHi/JeremyHi` (`master` @ `e4555f6`) — designed as a baseline for cross-comparison with OpenAI Astra 6.3 findings.*

## Purpose & Target Vision

Evaluate how to evolve `jeremyhi.us` from its current fixed Pier 1, Brooklyn Bridge Park Lower Manhattan skyline into a slow aerial rollover and multi-angle NYC flyover featuring:

- Smooth transition from the existing Pier 1 loading frame into overhead / street-canyon aerial angles (steep daylight avenues, night rooftop grids with warm canyon glow, and optional high-altitude twilight views).
- Modeled, moving cars and pedestrians conveying life and randomness.
- High perceived photorealism and architectural detail.
- True real-time solar lighting (`SunCalc` day → blue hour → night) synchronized to New York time.

---

## 1. Community Consensus on 3D Real-World Cities

Source thread: [@pabloheredia24](https://x.com/pabloheredia24/status/2136823827204092256) (Dec 26, 2026; 42 replies analyzed; 96 likes, 112 bookmarks at capture). Question: *"What's currently the best way to recreate real cities in 3D at scale using existing data… something that lets you walk around freely and actually recognize where you are at street level?"*

### Recurring Consensus
1. **Anchor in open map and survey data, never invented geometry.** OpenStreetMap (OSM), municipal open-data portals, Overture, LiDAR, swisstopo, and ESA imagery form the baseline (with caveats that OSM alone can be stale).
2. **Footprint extrusion fails at close/street scale.** Extruded footprints read well from afar and wrong up close. Real recognition requires photographic references — commenters point to **Mapillary** or **Panoramax** and warn that scraping Google Street View or Bing Streetside violates their terms of service.
3. **Bulk-generate the city massing, hand-model hero landmarks.** Use surveyed open data for bulk skyline coverage and reserve custom geometry (or targeted agent passes) for recognizable landmarks.
4. **Reuse open-source city pipelines rather than reinventing from scratch.**
5. **Describe buildings as structured, reusable architectural parts.** The second most-liked reply (`@pope_turrtur`, 10 likes / 11 bookmarks) proposes an ontology of building parts + a renderer + agents fitting descriptions to reference photos, improving detail reuse, weathering placement, and payload compression.

### Notable Projects & Resources Shared
- **OpenCities** — https://opencities.dev/ ([GitHub](https://github.com/william-wei-zhu/opencities); most-liked reply from `@WilliamZhu3541`, 14 likes / 13 bookmarks). Open-source 3D map of real cities and parks built from open data for coding agents to extend and sites to embed.
- **Three.js 3D World Agent Playbook** — `@div8k` ([post](https://x.com/div8k/status/2135876050848530511), [article](https://x.com/i/article/2135849555262570496), [Toronto Explorer demo](https://toronto-explorer.vercel.app/)). Recommends: planner/builder/QA split, `AGENTS.md` Build → Verify → Commit → Push loop, 1 unit = 1 metre anchored on a landmark, offline data baking (zero runtime map API calls), hand-modeled hero landmarks, staged loading, WebGL context-loss recovery, split cache headers, `?lite=1` fallback, and automated geometry/Playwright screenshot audits.
- **True Scale Earth** — https://truescale.earth (`@casualisaiah`). Open-source true-scale 3D Vancouver built from open LiDAR and map data.
- **Virtua City** — http://virtua.city (`@OmarSkalli7`). Explorable 3D cities (including NYC) with dynamic lighting and weather.
- **WorldKit** — https://worldkit.build (`@phppco`). Open-source toolkit converting map and survey data into agent-built worlds.
- **Noosa Heads Walkthrough** — https://noosa.tongesy.com/ (`@Tongesy`). Browser street walk with time-of-day presets.
- **Alpenglow** — https://alpenglow.envoy1084.xyz (`@envoy1084`, [post](https://x.com/envoy1084/status/2136595893529018858)). 1:1 Lake Brienz kayaking scene built from swisstopo data.
- **Downwind** — https://downwind.k2research.ca (`@codegreek`). LiDAR terrain modified with coding agents.
- **StreetShots** — https://streetshots.io (`@ProfVolz`). Municipal street-photo extraction tool paired with Mapillary/Panoramax/OSM/ESA.
- **Through the Mirror World** — https://streleav.medium.com/through-the-mirror-world-8bc1dd559ac5 (`@streleav`). Essay on spatial data management for mirror worlds.
- **Agent-Swarm City Demo** — `@netherglaive` ([post](https://x.com/netherglaive/status/2136718658541850792)). Video demo of splitting large city detail across a swarm of Opus 5.6 agents.

---

## 2. Deep Dive: Two Full-Manhattan Reference Builds

### A. `@BlendiByl` — Open-Source Manhattan (Astra 6.3)
- **Links:** [Thread start](https://x.com/BlendiByl/status/2136870345030377703), [Reply](https://x.com/BlendiByl/status/2136870348020683240), [Playable demo](https://patch.gg/play/blendi/manhattan), [Source repo](https://patch.gg/games/blendi/manhattan/source) (`https://git.patch.gg/blendi/manhattan.git`, inspected at commit `969d71b`).
- **Scale & Engine:** Three.js on WebGL 2, desktop-only. 45,167 buildings, 2,959 streamed 160 m cells, 15,287 driving links, 3,000+ POIs.
- **Data Stack:**
  - NYC Building Footprints (`5zhs-2jue`) + **2014 NYC 3-D Building Model (`tnru-abg2`)** for real roofs and setbacks.
  - NYC PLUTO, street centerlines, roadbed, sidewalks, and 2017 topobathy LiDAR (for park canopy heights).
  - OTI aerial imagery / 2022 orthophoto (CC BY 4.0) for roof and park coloration.
  - OSM used only as a district cross-check.
- **Key Techniques Worth Borrowing:**
  - **Rooftop detail (`city/roofs.js`):** Procedural water tanks, HVAC units, parapets, skylights, and cooling banks — with water-tank counts grounded in NYC Health water-tank inspection records keyed by BIN.
  - **Traffic & pedestrians (`city/traffic.js`, `city/walkers.js`):** Instanced meshes moving on packed binary lane data (`avenue-lanes.bin`).
  - **Night atmosphere (`city/night.js`):** Dedicated streetlamp diffusion pass.
  - **Performance scaling (`city/quality.js`):** Low / balanced / high tiers with dynamic resolution scaling tied to frame time.
- **Limitations vs. `JeremyHi` Goals:**
  - **Lighting:** `city/conditions.js` defaults to afternoon (`14.5`) and `city/daylight.js` rotates a reference sun by hour angle — not driven by real SunCalc solar position.
  - **Load time & look:** First load reported around ~1 minute; looks like an open-world driving game rather than an aerial photograph.
  - **Licensing:** MIT covers original code/art only; third-party data keeps its own terms.

### B. `@anmoltukrel` — Anthropic "Bike Around NYC" (100+ Opus 5.6 Agents)
- **Links:** [Thread](https://x.com/anmoltukrel/status/2135147978532737435), [Demo](https://bikearoundnyc.com), [Credits](https://bikenyc.netlify.app/credits).
- **Data & Asset Stack:** OSM + Overture (buildings & shop types with invented names), NYC Open Data (kerbs, elevation, tax lots, street tree census), Landmarks Preservation Commission reports, USDA aerial imagery (one roof color per building), SRTM far shores, MTA subway entrances, Poly Haven & ambientCG CC0 skies/surfaces, CC BY 4.0 vehicles/props, 100STYLE CC BY 4.0 walk cycles.
- **Workflow Lessons Worth Borrowing:**
  1. **Tiny, single-purpose agent jobs** (e.g., one agent solely for trees, one solely to test all 670 bike docks).
  2. **Automated explorer/QA agent** (a robot cyclist rode around hunting stuck/broken geometry for other agents to patch).
  3. **Dedicated performance pass** (small team tasked strictly with "make it faster" cut load wait from 48s to <20s).
- **Limitations vs. `JeremyHi` Goals:**
  - Stylized/game-like look; ~90 MB chunked download.
  - Replies reported sub-2 fps on a laptop Quadro RTX 4000, inconsistent shadow angles, and unprioritized pedestrian fidelity (kept minimal to avoid latency spikes).

---

## 3. Audit of `JeremyHi/JeremyHi` (`master` @ `e4555f6`)

### What Already Matches or Exceeds Community Best Practices
- **Surveyed real data in one metre frame:** `scripts/scenes/pier.mjs` pulls NYC Building Footprints (`5zhs-2jue`, with roof height, ground elevation, construction year, BIN, and courtyards) into `assets/scenes/pier.json` (775 buildings relative to Pier 1).
- **Offline data & texture bakes:** Zero runtime map API calls; all geometry and atlases are pre-baked.
- **Hand-modeled landmarks + ToS-safe photo facades:** `src/city.ts` models landmarks (55 Water Street, 120 Wall Street, Brooklyn Bridge, esplanade). Facades sample licensed Wikimedia Commons panoramas from Brooklyn Bridge Park (8192 px desktop / 4096 px mobile atlases), avoiding Street View licensing issues.
- **Real solar lighting & water:** `src/phase.ts` (`SunCalc` at `40.7015, -73.99744`, refreshed every 15s in `src/flight.ts`) drives synchronized sky, atmospheric attenuation, sun shadow maps, sky-visibility occlusion, and river reflections.
- **Production resilience & agent QA:** Instant static still first-paint, `prefers-reduced-motion` / Save-Data / no-WebGL2 fallbacks, WebGL context-loss recovery, fingerprinted immutable caching, `AGENTS.md` + `DESIGN.md`, parallel Playwright suites, 8K fixed-clock review captures (`scripts/scenes/review-light.mjs`), and post-deploy `verify-skyline.mjs`.

### What Breaks When Leaving the Fixed Pier 1 Camera
1. **Hard-coded camera in shaders:** `src/harbor.ts` bakes eye position `vec2(-216., -94.)` and bearing/focal projection; `DESIGN.md` and `docs/skyline-realism-plan.md` currently lock Pier 1.
2. **Lower Manhattan footprint bounds:** `assets/scenes/pier.json` covers only 775 buildings (`x ∈ [-1748, -220] m`, `z ∈ [-49, 2372] m` from Pier 1) — no Midtown, Times Square, or Central Park.
3. **One-sided photo atlases:** `walls.webp` / `windows.webp` only photograph Brooklyn-facing elevations and blend via `dot(normal, eye)`. Roofs, back walls, and street canyons have no photographic source.
4. **Flat roofs & missing street layer:** Non-landmark roofs in `src/city.ts` are flat caps; there is no roadbed, sidewalk, streetlamp, traffic, or pedestrian layer.
5. **Existing performance & VRAM ceiling:** Cold scene transfer is already ~9.3–15.2 MB desktop / ~8.3–11.0 MB mobile, twilight GPU memory is estimated at ~242 MiB for desktop building maps + sky, and the single 4096 shadow map spans 3,360 m (~0.82 m/texel — too coarse for street-canyon / rooftop micro-detail).

---

## 4. Architectural Options Comparison

| Dimension | Option A: Full-Manhattan Procedural + Open Data | Option B: Google Photorealistic 3D Tiles (Cesium / 3DTilesRendererJS) | Option C: Curated Lower Manhattan Aerial Corridor *(Recommended)* |
|---|---|---|---|
| **Photorealism** | Medium–High close up if custom-authored; island-wide reads game-like (similar to Blendi / Anmol) | Highest photographic fidelity out of the box (real roofs, textures, canyons) | High within the ~1.5 km flight corridor where detail budget is concentrated |
| **Real-Time `SunCalc` Relighting** | Full dynamic control (day, blue hour, night, shadows, reflections) | **Broken** — daylight and shadows are baked into photogrammetry textures; night is only a tint over baked sun | Full dynamic control — preserves `JeremyHi`'s signature real-time solar lighting |
| **Moving Cars & People** | Full control via instanced lane/sidewalk meshes | Awkward — real cars are frozen into scans; overlaid cars misalign with baked roads | Full control — instanced lane cars (with headlights/taillights) + small pedestrians |
| **Payload & FPS** | Heavy (~50–90 MB streamed; slow cold loads & mobile risk) | Streamed on demand, high VRAM/bandwidth, continuous session requests | Bounded (~10–25 MB progressive after instant Pier 1 still); laptop & mobile friendly |
| **Cost & Licensing** | Free open data with attribution | $6 / 1,000 root tileset requests after 1,000 free; 3h sessions; mandatory Google branding; no offline caching/geometry extraction | Free open data with attribution |
| **Build Effort** | Very high (multi-agent swarm scale) | Low integration, high visual/ToS compromises | Scoped and iterative; builds directly on existing `JeremyHi` pipeline |

---

## 5. Recommended Direction & Phased Roadmap (Option C)

Keep the exact Pier 1 opening frame, instant static still, and real `SunCalc` lighting, then smoothly roll up and sweep a curated **~1.5 km Lower Manhattan aerial loop** (Pier 1 → East River → Wall St / Water St / Fulton St canyons → return):

1. **Phase 1 — Perspective Camera & Spline Path:** Replace the hard-coded Pier 1 projection in `src/harbor.ts` with a real perspective camera whose spline starts identically on the Pier 1 frame. Fade Brooklyn-side photo atlases out as view angles diverge.
2. **Phase 2 — Corridor Geometry & Rooftop Kits:** Bake **NYC 3-D Building Model (`tnru-abg2`)** LoD2 roofs/setbacks and NYC roadbed/sidewalk geometry offline for Lower Manhattan only. Add instanced rooftop kits (water towers grounded in NYC Health inspection data, HVAC banks, parapets, skylights) and neutral PBR materials for roofs and canyon walls.
3. **Phase 3 — Live Motion Layer:** Pack Lower Manhattan road centerlines/lanes and sidewalks into compact binary buffers. Render instanced cars (seeded spacing/speeds, headlights and taillights at dusk/night) and simple aerial-scale pedestrians. Respect `prefers-reduced-motion` by holding the static frame.
4. **Phase 4 — Lighting, Shadows & Realism Polish:** Upgrade shadows (cascaded shadow maps for close canyon/rooftop crispness), add night streetlamp diffusion and window emission, and fold in existing `docs/skyline-realism-plan.md` upgrades (separated albedo/roughness/normal/emissive channels, KTX2/Basis textures, adaptive quality tiers).
5. **Phase 5 — Progressive Loading & Optional High Pullback:** Keep first-paint Pier 1 still under ~2s and stream corridor geometry/traffic after the base scene is live. Optionally add low-poly far-Manhattan massing with OTI aerial roof tint for a high-altitude twilight pullback without paying full-island street-detail cost.

---

## 6. Open Questions for Cross-Comparison (with OpenAI Astra 6.3 Findings)

When comparing this baseline against Astra 6.3 recommendations, evaluate:
1. **Scope boundary:** Is a curated Lower Manhattan corridor enough, or is Midtown / Central Park mandatory (which shifts toward cell-streamed full-Manhattan architecture)?
2. **Engine choice:** Extend the custom WebGL 2 renderer (`src/pier.ts`, `src/harbor.ts`, `src/city.ts`) vs. migrating to WebGPU / Three.js for instanced crowds, cascaded shadows, and post-processing bloom.
3. **Data & PBR strategy:** Rely on `tnru-abg2` LoD2 + procedural PBR + structured facade part ontologies (`@pope_turrtur` style) vs. hybrid aerial orthophoto / Gaussian splat / neural relighting approaches.
4. **Performance & transfer guardrails:** Hard caps for cold transfer, VRAM, and mobile FPS so the portfolio never degrades into a slow-loading game demo.
