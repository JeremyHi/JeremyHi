# Mobile skyline and pinch zoom

On December 31, 2026, the site owner confirmed on a physical iPhone that Chrome could pinch and scroll the production homepage without the previous tab crash after [PR #70](https://github.com/JeremyHi/JeremyHi/pull/70) shipped. This is the baseline for future skyline changes.

[PR #68](https://github.com/JeremyHi/JeremyHi/pull/68) disabled the extra zoom pass and paused animation during pinch. Chrome still failed on the device. The last recorded WebGL draw completed without an error, and no matching iOS termination report established the cause. Graphics memory pressure remains a hypothesis.

## Rendering decision

[flight.ts](../src/flight.ts) selects the renderer once, before initializing WebGL. Keep the selection stable through pinch, toolbar changes and rotation. A narrow laptop window and a phone can have identical CSS dimensions.

- **Phones and touch-first tablets** use [phone-river.ts](../src/phone-river.ts). CSS displays the Pier 1 still for day, blue hour or night. Only the homepage animates the reflection below the waterline. The 2D canvas targets 15 fps and tops out at 640 × 240 pixels independently of device pixel ratio. Keep the shoreline aligned with the large viewport. Skip WebGL initialization, the city model, live traffic, detail overlays and Explore.
- **Desktop and fine-pointer laptops** retain WebGL, traffic and zoom refinement. Explore stays available on eligible desktop viewports. Keep the existing still fallback for reduced motion, data saving and unavailable WebGL.
- **All devices** retain native page zoom. Reduced motion and data saving leave the scene still. With JavaScript disabled, the daylight image remains visible.

The fix changed what the browser renders. Rust still generates the site and TypeScript controls the browser scene. A language change alone would leave the same graphics allocations in place.

## Regression checks

From the repository root, install dependencies with `npm ci`, then run the following with the [build prerequisites](../README.md#development). Set `CHROME_BIN` if needed.

```sh
npm run build
npm run test:mobile
npm run test:touch
node scripts/test-diagnostics.mjs
npm run test:motion-home
npm run test:work-motion
```

The mobile suite exercises all three light phases, repeated 2× and 4× zoom, toolbar scrolling and rotation. Expect no mobile WebGL context requests or city downloads. During continuous toolbar scrolling, the river should make zero draws and zero canvas dimension writes. The touch suite checks that the skyline stays fixed while the water moves. Check desktop WebGL separately, including Explore, with `npm run test:river`.

## On a physical iPhone

1. Open the [homepage](https://jeremyhi.us/) in Chrome with motion enabled. Pinch into the towers, pan and return to normal scale. Repeat after scrolling to Selected work. Try a pinch immediately after loading, too.
2. Check that the tab stays open, text remains zoomable and the skyline holds its crop as the toolbar moves. Water should pause while magnified and resume after zooming out unless manually paused.
3. Rotate to landscape and back. Visit Work, return home and check the water toggle. Confirm that the NYC clock remains visible and Explore stays hidden.
4. If the tab fails, open [diagnostics](https://jeremyhi.us/diagnostics/) in a regular tab, choose **Start a trace** and reproduce the issue. Reopen diagnostics in the same browser profile and choose **Save JSON**. Check the bundle, renderer and last saved gesture. A trace can end before the browser records an error.

For a suspected OS termination, compare the local incident time with iPhone Analytics Data. A matching JetsamEvent must identify the affected process and reason. An unrelated background exit does not establish the cause. Keep raw traces and device reports out of the public repository.

Record physical-device results separately from emulation. For the [release that resolved the issue](https://github.com/JeremyHi/JeremyHi/actions/runs/52909329359), Chromium completed five zoom cycles at 402 × 682 CSS pixels with a 402 × 191 river canvas. WebKit emulation confirmed the mobile path on iPhone and iPad profiles. Neither measurement represents total device memory.
