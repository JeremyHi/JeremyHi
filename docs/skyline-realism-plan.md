# Pier 1 skyline realism plan

> **Status, December 27, 2026: built.** The photographic façade atlases this plan starts from are gone. Materials, window depth, real reflections, night rooms, a finer shadow map and the surveyed waterfront are in place, and the model now covers both banks for the free camera. The current design is in [sources and modelling notes](skyline-sources.md). The text below is the original plan, kept for its solar calculations and review gates. 

Preserve the fixed Brooklyn Bridge Park viewpoint, readable homepage, native zoom, moving river and static deployment. The first milestone is a matched comparison of two buildings and a physically consistent sunset. Expand only after reviewing that comparison.

## Evidence and limits

I inspected the [day](preview/pier-home-1440-day.jpg), [blue hour](preview/pier-home-1440-blue.jpg) and [night](preview/pier-home-1440-night.jpg) reduced-motion captures, the [daylight still](../assets/scenes/pier-day.webp), the model and shaders. These are saved renders. Motion, live GPU cost and physical phone behavior still need measurement.

- The stepped stone tower reads well in silhouette. Its repeating flat bays and very clean ledges become obvious in a crop. The central green glass tower has a broad, almost continuous tint. At the quay, boats, piers and buildings merge into a thin strip. Night conceals some of this, but bright office patterns dominate several towers.
- [City geometry](../src/city.ts) already uses surveyed outlines, custom rooflines, projecting details and approximate sky access. [Material baking](https://github.com/JeremyHi/JeremyHi/blob/1bc4f54/scripts/scenes/pier-textures.mjs) supplies 63 day and 21 night samples. [Shading](../src/harbor.ts) mirrors some courses, compensates for photographed light, estimates glass response and reuses night samples. Increasing atlas dimensions alone would preserve those repetitions and captured highlights.
- [Runtime](../src/flight.ts) already updates the sun every 15 seconds and stages twilight maps. The sky, shadow pass and river share solar angles. The river adds a gold streak from angular proximity and elevation without a test for buildings between each water point and the sun. The sky disk can disappear behind a tower while that term remains strong.
- The existing 4096-wide shadow map spans 3,360 m across, about 0.82 m per texel, twice that on the 2048 path. It cannot reliably resolve thin mullions. Keep city shadows for large forms and handle small recesses locally.
- The README reports 19–41 MB of cold desktop transfers. At twilight the two desktop building maps and sky alone require about 242 MiB with four bytes per texel and full mip chains, before shadows, color, depth, decode buffers and zoom. This estimate uses 8192×3456, 8192×1152 and 4096×2400. Download size is a poor proxy for GPU pressure.

## 1. Establish reference views

Use the existing [source credits and rebuild instructions](../README.md#rebuilding-the-photographic-materials). Acquire the licensed originals for baking, preserve attribution and share-alike terms, record checksums and keep originals outside the public build. Compare against a second photograph from the same viewpoint where possible. Align using the horizon, bridge, spires and quay corners. Check the camera offset and heading before changing building heights. Freeze matched 1440×900 and 390×844 views with and without text, plus 3× crops. Use a fixed clock and river phase.

Record baseline cold and warm transfers, time to still, first live frame, upload stalls, GPU time where available and peak estimated allocations. Use the existing scene measurement, zoom, time and throttled-loading scripts. Collect a physical phone trace before setting final budgets.

## 2. Make the sunset physically consistent

Use [SunCalc 2.1.4](https://www.npmjs.com/package/suncalc/v/2.1.4) as the single clock. Its apparent elevation already includes refraction. Azimuth is clockwise from north in degrees. Preserve the conversion to radians relative to west. Verify world direction against surveyed landmarks and use one normalized vector across all passes.

I evaluated getPosition at getTimes(...).sunset for 40.7015° N, 73.99744° W with the lockfile-verified package. These are astronomical sunset bearings, before accounting for the built horizon.

| New York date | Bearing | Implication for the current 311° camera |
| --- | ---: | --- |
| 2026-03-20 | 270.9° | Left of center, often cropped |
| 2026-06-21 | 302.5° | Near center, check tower crossings |
| 2026-09-22 | 270.7° | Left of center, often cropped |
| 2026-12-21 | 239.2° | Outside even the widest view |

The maximum half-angle is atan(0.5 / 0.41), about 50.6°. At 1440×900 the current focal formula gives about 43°, and at 390×844 about 15°. Project the full path before deciding what should be visible. Never reposition the disk to fit the layout.

1. Bake a horizon elevation by azimuth from the camera for timing and validation. Use mesh depth for actual disk occlusion. Integrate over the roughly 0.53° solar diameter for partial coverage. Keep diffuse twilight after direct light vanishes.
2. Reconstruct water positions from the camera ray and river plane. Test shadow coverage from those positions, checking that the light frustum includes the river and upstream blockers. If needed bake a coarse directional visibility grid over the water. The camera and river have different horizons. Use wave normals, view direction and roughness for the direct glint. Keep reflected sky and windows independent.
3. Precompute a clear-sky scattering lookup over solar elevation, view elevation and angular separation. Use the same linear HDR radiance for sky, glass, haze and river. Apply one exposure and tone mapping at output. Retain the cloud masks, attenuate direct sun through dense cloud and avoid any second photographed sun. Weather remains simulated.
4. Test the existing update interval in accelerated replay. If stepping is visible, interpolate direction and refresh the cached city more frequently near crossings, subject to GPU timing. Resume at current UTC after a hidden tab. Keep the river pause independent.

## 3. Prototype two façades and a waterfront segment

- **55 Water Street** tests vertical ribs, recessed glazing, mechanical bands and the plaza. **120 Wall Street** tests limestone, setback depths, coping and contact shading. Compare each face against rectified photos. Match bay counts, corner returns and floor heights across day and night. Add silhouette geometry where it changes visible edges. Use normal and local visibility maps for smaller recesses.
- Separate neutral base color, roughness, glass coverage, surface normals and emissive windows. Remove fixed shadows and reflections from source crops. Derive maps from measured bay boundaries and review them manually. Pack scalar channels, pad mip edges and keep data maps linear. Use stable per-pane tilt and blinds, coherent office groups and a shared window grid across dusk. Test a low-resolution static neighboring-building reflection probe on one glass face, lit from the current sky.
- Give the quay a few separate depth layers for ferry roofs, pilings, boats and contact shadows. Check that reflections meet the same waterline. Review at normal scale before expanding. Rank remaining towers by visible area, silhouette and zoom frequency if available.

## 4. Bake once and keep the live scene resident

Heavy work belongs in an offline release job. Generate mesh buffers, sky access, material tiles, visibility data, lighting tables and responsive stills. Use an offline path-traced crop as a lighting reference if compute is available. Keep solar shading, zoom and water local. The existing Rust generator produces static HTML and Caddy serves files on IONOS. No per-visitor render process or continuous GPU server is needed.

- Publish a versioned scene manifest and content-hashed tiles. Extend [fingerprinting](../scripts/cache-scenes.mjs), [Caddy cache matching](../deploy/Caddyfile) and deployment checks for any new file types. Retain previous assets for open tabs and rollback.
- Show a time-matched still immediately. Load a complete base scene, then prioritize visible landmark detail. Compare [KTX2/Basis tooling](https://www.npmjs.com/package/@loaders.gl/textures) with existing WebP on fine window lines, GPU footprint, transcode time and visual artifacts. Prefer high-quality UASTC for normals if it wins. Keep WebP for unsupported paths. Avoid fetching both versions.
- Reuse one context, the city framebuffer and resident base maps through interaction. Deduplicate in-flight requests. Preload the opposite phase before twilight. Cache recently used zoom tiles within a memory limit, evict optional tiles first and rebuild after context loss. A full navigation can reuse HTTP cache but cannot guarantee GPU residency. Retain reduced-motion, data-saving and no-WebGL stills.

## Review gates

1. Compare baseline and prototype side by side at noon, before and after a June tower crossing, winter sunset, blue hour and night. Require aligned floor grids, no repeated mirrored highlights, no glints from fully blocked direct sun and no forced winter disk. Verify the projected sun center against independent camera math within two CSS pixels when unobstructed.
2. Proposed initial targets on a 25 Mbps cold connection are a readable still within 2 seconds and a live base within 6 seconds, with detail arriving progressively. That allows roughly 15 MB for the first scene including overhead. Keep the existing 24 fps river target on reference devices. Check time to full detail separately.
3. Run a 30-minute session with repeated zoom, scroll, hide/resume, simulated twilight, failed tile requests and context recovery. Require stable allocations after warmup, no duplicate base downloads during normal interaction and no blank frames. Check text contrast across all phases. Expand the treatment only after this passes.

## Research scope

General search and direct NOAA and MDN access were blocked during assessment. The public npm registry search and the pinned SunCalc package were accessible. The package documentation and calculations support the solar conventions above. The texture tooling is a candidate for testing. Before production sign-off, cross-check bearings against [NOAA](https://gml.noaa.gov/grad/solcalc/azel.html) and review [Khronos texture guidance](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXDeveloperGuide.md).
