# Portfolio scene review

Open http://127.0.0.1:4000/ with npm run dev. Switch the two modes in the masthead, pause from the footer and navigate to Work. Share URLs and project disclosures remain ordinary HTML.

## What is modeled

The renderer projects photographic detail onto five terrain surfaces and nine segmented leaf surfaces over a deeper canopy. Depth is inferred from one view. These are camera-specific reconstructions. Hidden surfaces are approximate and wide camera orbits would expose gaps.

- The mountain camera tracks the center ridge. The cloud shader samples an offline wind sequence and integrates density and sunlight along the viewing ray. The CPU bake uses a 112 × 64 × 20 grid, semi-Lagrangian transport, buoyancy, pressure projection and light attenuation. See [fluid simulation](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu) and [volume rendering](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-39-volume-rendering-techniques).
- In the forest, damped oscillators move individual leaves around their attachment points. Streaks accelerate with drag and are depth-tested. Mist and refractive bead highlights approximate humidity and wet surfaces. Water pooling and collisions are outside this model.
- The static WebPs are also the projected textures. The same scene data works on the static host. Keep originals and model caches outside Git.
- Optional offline rebuild only: scripts/scenes/bake.sh uses clang++, Node with sharp, Python with NumPy, SciPy and ONNX Runtime. It expects mountain-sky-background.jpg and tropical-green-leaves-background.jpg in Downloads, and SCENE_CACHE pointing to a private directory containing vision_encoder.onnx and prompt_encoder_mask_decoder.onnx from Xenova/slimsam-77-uniform and depth.onnx from onnx-community/depth-anything-v2-small (model_quantized.onnx). The cloud checkout alone cannot regenerate these assets from scratch.

## Transition and performance choices

Prepare incoming textures while the current scene remains visible. Use a 560 ms [View Transition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition) with separate opacity timing for text to avoid double glyphs. Older browsers use a short fade. [web.dev's animation guidance](https://web.dev/articles/animations-guide) recommends opacity and transform for compositor-friendly changes.

Following [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), the renderer batches geometry into a few draws, uses immutable vertex layouts, mipmaps, and limits the drawing buffer. The coarse-pointer path uses fewer triangles, four volume samples instead of eight and smaller WebP textures. Persistent slow frames reduce resolution. The site targets 30 scene updates per second and leaves page scrolling to the browser.

The renderer stops scheduling frames when hidden or paused. The system reduced-motion setting and missing WebGL use static stills. The motion toggle follows [WCAG 2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

## Local validation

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

Checked Home and the expanded Mural Pay project in both themes in headless Chromium at 320 × 568, 390 × 844, 844 × 390 and 1440 × 900 with reduced motion. Neither page scrolled horizontally. The narrow layout now keeps the two independent product links together. Project arrows and motion controls use CSS shapes so they remain visible without symbol fonts. See the [updated phone captures](cloud-handoff.md#current-review).

At 390 × 844 with WebGL and motion paused, five alternating choices ended on the requested scene with Play still available, both with View Transitions and with the fallback fade. The automated motion test now checks rapid switching and saved mode. Physical iOS Safari and Android Chrome remain unverified.

## Motion pass after 25d3cba

The mountain camera now follows only part of the traverse so the near slopes move faster than the skyline. A 4.5% projection margin covers the camera travel. The rainforest camera remains fixed. Gust timing follows blade position, with a separate vertical response and extra flex near the tips.

Compared background frames in Chromium at 390 × 844 and 1440 × 900 with the renderer stepped at 30 Hz. In the phone crop, estimated median movement of textured patches across the first four one-second intervals rose from below pixel resolution to about 1 pixel per interval in light mode and 1.4 in dark mode. These estimates include weather and use integer-pixel patch matching. They measure visible change, not frame rate or physical accuracy. Ten sampled frames per scene and viewport through 30 seconds showed no exposed black side edges or WebGL errors. The original SSIM and hardware timings above predate this pass.

## Release checks

Compare the [prior homepage](preview/prior.jpg) with the [mountain](preview/mountains.jpg) and [forest](preview/rainforest.jpg) layouts. The scene note follows the first screen so the text stays aligned with the shading. The [Work entry](preview/light390work.jpg) describes both engineering and management.

Headless Chromium on a CPU-only Cloud computer used SwiftShader. Three-second samples after warmup measured 20–21 mountain and 24 forest updates per second at 1440 × 900, and 27–28 mountain and 29 forest updates per second at an emulated 390 × 844 with DPR 3. The software path limits the buffer to 250,000 pixels, uses two cloud samples, and skips per-pixel mist and refraction. Accelerated browsers retain their previous effects. These measurements do not establish performance on a physical phone.
