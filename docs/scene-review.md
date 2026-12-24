# Archived mountain and forest review

For the current site, see the [Pier 1 screenshots](cloud-handoff.md#current-review) and [share links](share-previews.md). The following measurements and controls apply to the previous renderer.

Open http://127.0.0.1:4000/ with npm run dev. Switch the two modes in the masthead, pause from the footer and navigate to Work. Share URLs and project disclosures remain ordinary HTML.

## What is modeled

The renderer projects photographic detail onto a continuous mountain surface and nine segmented leaf surfaces over a deeper canopy. The opening view retains the photographic silhouette. The hidden central terrain blends measured elevations into the reconstructed ridges. The distant mountains and fine rock relief are approximations.

- The mountain camera tracks the center ridge. The cloud shader samples an offline wind sequence and integrates density and sunlight along the viewing ray. The CPU bake uses a 112 × 64 × 20 grid, semi-Lagrangian transport, buoyancy, pressure projection and light attenuation. See [fluid simulation](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu) and [volume rendering](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-39-volume-rendering-techniques).
- In the forest, damped oscillators move individual leaves around their attachment points. Streaks accelerate with drag and are depth-tested. Mist and refractive bead highlights approximate humidity and wet surfaces. Water pooling and collisions are outside this model.
- The static WebPs are also the projected textures. The same scene data works on the static host. Keep originals and model caches outside Git.
- Optional offline rebuild only: scripts/scenes/bake.sh uses clang++, Node with sharp, Python with NumPy, SciPy and ONNX Runtime. It expects mountain-sky-background.jpg and tropical-green-leaves-background.jpg in Downloads, and SCENE_CACHE pointing to a private directory containing vision_encoder.onnx and prompt_encoder_mask_decoder.onnx from Xenova/slimsam-77-uniform and depth.onnx from onnx-community/depth-anything-v2-small (model_quantized.onnx). The cloud checkout alone cannot regenerate these assets from scratch.

## Transition and performance choices

Prepare incoming textures while the current scene remains visible. Use a 560 ms [View Transition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition) with separate opacity timing for text to avoid double glyphs. Older browsers use a short fade. [web.dev's animation guidance](https://web.dev/articles/animations-guide) recommends opacity and transform for compositor-friendly changes.

Following [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), the renderer batches geometry into a few draws, uses immutable vertex layouts, mipmaps, and limits the drawing buffer. The coarse-pointer path uses fewer triangles, four volume samples instead of eight and smaller WebP textures. Persistent slow frames reduce resolution. The idle mountain targets 30 updates per second. Exploration and moving leaves target 60, subject to browser scheduling. Page scrolling stays with the browser.

The renderer stops scheduling frames when hidden or paused. The system reduced-motion setting and missing WebGL use static stills. The motion toggle follows [WCAG 2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

## Original baseline measurements

Chrome on Apple M3 Pro, three-second samples after warmup. Run node scripts/measure-scenes.mjs with the preview running. Results count WebGL color frame submissions. They do not measure display presentation, total GPU time, battery use or network latency.

| Viewport | Scene | Drawing buffer | Updates/s | 95th percentile interval |
|---|---|---|---:|---:|
| Desktop 1440 × 900 | Alpine | 1440 × 900 | 30 | 33.5 ms |
| Desktop 1440 × 900 | Rainforest | 1440 × 900 | 30 | 33.8 ms |
| Emulated 390 × 844, DPR 3 | Alpine | 527 × 1139 | 30 | 34.1 ms |
| Emulated 390 × 844, DPR 3 | Rainforest | 527 × 1139 | 30 | 34.1 ms |

No WebGL errors appeared. Five rapid switches and a delayed canopy texture passed. Mobile cold scene transfers were 868 KB for light and 575 KB for dark. Verify physical phones before drawing conclusions about sustained performance.

## Reference match

The local QA run used scripts/scenes/capture.mjs and scripts/scenes/score.py with scikit-image and the original RGB cache. Six background-only frames at 0, 4, 12, 21, 31 and 44 seconds per scene and viewport were compared with matched crops of the resized originals using viewing-scale luminance [SSIM](https://www.cns.nyu.edu/~lcv/ssim/). The phone comparison used a 390 × 844 viewport at DPR 1. Text and contrast gradients were excluded.

| Scene | Desktop mean | Phone mean |
|---|---:|---:|
| Mountains | 0.9581 | 0.9622 |
| Rainforest | 0.9769 | 0.9483 |

The lowest of 24 scores was 0.9224. The projected textures share source detail with the references. These numbers describe frame similarity only and cannot establish physical realism, temporal quality or user approval.

## Cloud review after 9facd38

Checked Home and the expanded Mural Pay project in both themes in headless Chromium at 320 × 568, 390 × 844, 844 × 390 and 1440 × 900 with reduced motion. Neither page scrolled horizontally. The narrow layout now keeps the two independent product links together. Project arrows and motion controls use CSS shapes so they remain visible without symbol fonts. See the [original phone captures](https://github.com/JeremyHi/JeremyHi/blob/54b146eaecd7d4ef0e3e25186e8dd9f51164b1e3/docs/cloud-handoff.md#current-review).

At 390 × 844 with WebGL and motion paused, five alternating choices ended on the requested scene with Play still available, both with View Transitions and with the fallback fade. The automated motion test now checks rapid switching and saved mode. Physical iOS Safari and Android Chrome remain unverified.

## Motion pass after 25d3cba

The mountain camera now follows only part of the traverse so the near slopes move faster than the skyline. A 4.5% projection margin covers the camera travel. The rainforest camera remains fixed. Gust timing follows blade position, with a separate vertical response and extra flex near the tips.

Compared background frames in Chromium at 390 × 844 and 1440 × 900 with the renderer stepped at 30 Hz. In the phone crop, estimated median movement of textured patches across the first four one-second intervals rose from below pixel resolution to about 1 pixel per interval in light mode and 1.4 in dark mode. These estimates include weather and use integer-pixel patch matching. They measure visible change, not frame rate or physical accuracy. Ten sampled frames per scene and viewport through 30 seconds showed no exposed black side edges or WebGL errors. The original SSIM and hardware timings above predate this pass.

## Release checks

Compare the [mountain](https://github.com/JeremyHi/JeremyHi/blob/54b146eaecd7d4ef0e3e25186e8dd9f51164b1e3/docs/preview/mountains.jpg) and [forest](https://github.com/JeremyHi/JeremyHi/blob/54b146eaecd7d4ef0e3e25186e8dd9f51164b1e3/docs/preview/rainforest.jpg) layouts. The scene note follows the first screen so the text stays aligned with the shading. The [Work entry](https://github.com/JeremyHi/JeremyHi/blob/54b146eaecd7d4ef0e3e25186e8dd9f51164b1e3/docs/preview/light390work.jpg) describes both engineering and management.

Headless Chromium on a CPU-only Cloud computer used SwiftShader. Three-second samples after warmup measured 20–21 mountain and 24 forest updates per second at 1440 × 900, and 27–28 mountain and 29 forest updates per second at an emulated 390 × 844 with DPR 3. The software path limits the buffer to 250,000 pixels, uses two cloud samples, and skips per-pixel mist and refraction. Accelerated browsers retain their previous effects. These measurements do not establish performance on a physical phone.

## Mountain exploration

On the home page in light mode, choose Explore mountains. The page fades while the same canvas keeps drawing the same photograph, terrain mesh, camera and weather. Drag to orbit or tilt, pinch or scroll to zoom, or choose Valley, Ridge or Summit. Arrow keys and +/− adjust the view. Home returns to the opening view. Escape and Close restore the page. With reduced motion the static background remains until exploration starts, and the camera responds directly to input.

Dark mode keeps its original leaves, wind, rain, mist and pause control. It has no exploration gestures or alternate clearing.

### Aconcagua sources and offline bake

Run `python3 scripts/scenes/aconcagua.py` first to download and check the three source files. Set `ACONCAGUA_CACHE` to override `~/.cache/aconcagua`. The browser only fetches baked maps. A source digest change requires checking the new revision before rebuilding.

- Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. [Dataset and terms](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM). The GLO-30 mosaic joins S33 W071 and W070. The summit sample at 32.65333° S, 70.01167° W anchors the model. One scene unit represents 1,650 metres in the measured region. The orbit angle is relative to Valley. Assigning the south wall to 270° is a visual alignment, not a camera survey.
- [Aconcagua south wall 2020](https://commons.wikimedia.org/wiki/File:Aconcagua_south_wall_2020.jpg) by Dmitry A. Mottl, 5184 × 3456. The derived material maps `assets/scenes/strata.webp` and `assets/scenes/aconcagua.webp` are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes include sampling rock and ice regions, removing broad illumination, forming a periodic material and packing local contrast and snow signals into texture channels.

Run `python3 scripts/scenes/extend.py` from the repository root with NumPy, SciPy and Pillow to regenerate `assets/scenes/slopes.png` using the elevation mosaic, ridge profiles and range map. Then run `python3 scripts/scenes/relief.py` with the same dependencies and WebP support. It traces sunlight and estimates snow coverage on the central 3200 × 3200 terrain texture. It also writes `exposure.png` by tracking the highest visible point along each ray from Valley. The red channel stores visibility, green stores fine elevation offsets, and blue stores snow coverage. The visibility mask keeps the original snow and shadow detail on visible faces without painting it across the back of a ridge. The light scene loads this map asynchronously and blends it in over a third of a second. If the upload fails or the texture size exceeds the WebGL limit, the base elevation map still supplies shading. The reverse view illustrates plausible relief and does not represent a geographic survey.

Run `python3 scripts/scenes/strata.py` to bake both the seamless rock and ice material and the continuous south-wall bands from the cached photograph. The three channels encode local contrast at different scales so fine fractures can be tuned separately from the snow boundary. The renderer samples three orientations with weights derived from the slope, using mipmaps to keep detail stable with distance. Run `python3 scripts/scenes/wisps.py` to rebuild the two foreground clouds from the original image and range mask. Each cloud uses 32 slices of 256 × 32 samples. The shader clips the integration interval to the first visible terrain surface and samples distant clouds on the sky dome.

The postrender script fingerprints WebGL maps and shared stills in the static output. Caddy gives fingerprinted files a year of immutable caching.

Run `npm run preview -- --port 4186` after building, then `node scripts/test-orbit.mjs` with Chrome installed. Set CHROME_BIN or SCENE_URL to override the local defaults. The test captures the first 5°, 15° and 30° on each side of Valley and checks mesh reuse, full orbits at normal and maximum zoom, return and WebGL errors. Add `--detail` to capture eighteen maximum-zoom bearings per viewport outside the timed run. It measures draw submissions on the host GPU, including an emulated phone viewport. Physical mobile performance requires device testing.

After the detail run, use `python3 scripts/scenes/check_detail.py` to compare texture contrast in fixed desktop crops with shaded and sunlit areas of Valley. The columns show green-channel mean and standard deviation, then contrast in bands separated by Gaussian blur at 1.1, 4 and 15 pixels. Inspect the images alongside the figures. Additional noise can increase fine contrast, and the source photograph only shows one side.

### Steep foreground at 315°

[Before](scene-review/315-before.jpg) and [after](scene-review/315-after.jpg) show the same bearing at maximum zoom. Both captures use the Aconcagua material credited above. The updated shader interpolates signed normals, then weights the south and southwest photo projections by surface orientation. Steep faces use a coarser mip of the overhead lighting and keep fine rock detail from the best aligned axes. The Valley projection fades as the camera approaches the terrain. Check 310°, 315° and 320° for stretched bands or abrupt changes while dragging.

### Moving monstera leaves

The canopy mesh samples stationary foliage outside the moving silhouettes. Inside, it uses a shaded estimate derived only from nearby uncovered pixels. The nine blades use the original photo at 3840 pixels wide on desktop and 2560 on compact devices. The separate CSS stills handle reduced motion and fallback.

Use `python3 scripts/scenes/foliage.py /path/to/tropical-green-leaves-background.jpg` with the original 7000 × 4667 photograph and the existing canopy map. The resulting 2048 × 1366 map encodes leaf ID and mobility in red, signed edge distance in green, and hidden luminance in blue. Anchoring contact lines keeps adjacent meshes together.

Run `node scripts/test-canopy.mjs` against the preview or set `SCENE_URL`. The test captures the page, leaves and stationary layer separately. It checks that hiding the moving meshes removes the foreground, and records browser callbacks alongside WebGL submissions. Use `--uncapped` to test renderer throughput in an isolated Chrome process without the browser frame limiter or display synchronization. This does not measure display presentation.

[Previous stationary layer](scene-review/canopy-before.jpg) · [Corrected stationary layer](scene-review/canopy-after.jpg) · [Rendered blades](scene-review/canopy-leaves.jpg)
