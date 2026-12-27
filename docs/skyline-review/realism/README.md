# Pier 1 rendering review

Each pair shows the previous stage on the left and the new stage on the right. The crops use the same 1440 × 900 camera and New York solar instant. The first pair starts at `ad02c99`. The last includes the photo calibration in `4b94594`.

## Frame pacing

Chrome with ANGLE Metal on an Apple M3 Pro displayed these frames during the same 12.5 seconds of River rise. The narrow viewport uses the same desktop hardware at 3× device scale. Each entry gives mean displayed fps and the 95th percentile frame interval. One run per configuration can show a regression, but the small differences here do not establish a speedup.

| Stage | Desktop fps | p95 ms | Narrow fps | p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Master | 59.89 | 17.41 | 60.01 | 17.46 |
| 1 | 60.04 | 17.04 | 60.00 | 17.45 |
| 2 | 60.05 | 17.48 | 60.01 | 17.46 |
| 3 | 60.04 | 17.48 | 60.00 | 17.47 |
| 4 | 60.01 | 17.21 | 60.00 | 17.66 |
| 5 | 60.01 | 17.42 | 60.00 | 17.60 |

The final blue-hour Pier 11 approach averaged 60.02 fps on desktop and 60.01 fps at phone width. The corresponding p95 intervals were 17.17 and 16.95 ms. Neither final route recorded a displayed interval over 20 ms in the measured movement window. The traces exclude departures and arrivals. Physical phone performance remains unverified.

A separate diagnostic run with WebGL timer queries sampled the opening seconds of the climb. Median city shading rose from 3.02 to 3.23 ms and mirrored city shading fell from 3.42 to 3.16 ms. The mirrored depth pass rose from 1.93 to 2.57 ms. Queries can interrupt GPU batching, so the display traces above are the pacing measurement. CPU draw-call submissions were below the browser timer resolution at the median.

## 1. Roofs and reflections

The roof seen from Overlook now shows rolled membrane instead of repeated concrete staining. Descending rays distinguish water, roof caps and walls.

![Overlook roof comparison](1.jpg)

## 2. Material and sky response

The shaded stone in Wall Street picks up the occlusion of nearby façades. The lighting bake adds approximately 97,400 gzip bytes to the model and retains the 32-byte vertex layout.

![Wall Street comparison](2.jpg)

## 3. Rendering cost

The daylight reflection pass skips interiors and secondary rays. The first version lost office highlights after sunset, so the cheaper pass now fades out before blue hour. The comparison checks how much of the river appearance survives at Pier 11.

![River detail comparison](3.jpg)

## 4. Architectural depth

New furniture planes partially obscure the back walls of nearby rooms. The effect is deliberately limited to resolved panes. Distant reflections use a 576 KiB horizon atlas produced on the GPU at startup.

![Night offices comparison](4.jpg)

## 5. Calibration and refinement

The [manufacturer’s photographs](https://www.wicona.com/en-int/professionals/magazine/all-references/111-wall-street) show wider bays at 111 Wall Street than the first geometric pass. The revised façade has nine bays on the long frontage, a screened crown and a central service band. The dimensions of the trim and service floors remain estimates. The final Manhattan mesh has 311,613 triangles, up 1.18% from 307,985. A further 22,414 triangles form the Manhattan Bridge.

![Pier 11 façade comparison](5.jpg)

## Reproduction

Build using the repository Node version. Run the preview on port 4000 for the benchmarks. The screenshot command serves its own copy and skips travel in memory. The benchmarks time the actual built bundle with traffic fixtures.

```sh
npm run build
node scripts/scenes/review-realism.mjs test-results/realism/current
TRAFFIC_FIXTURE=1 node scripts/scenes/benchmark-rise.mjs day rise
TRAFFIC_FIXTURE=1 node scripts/scenes/benchmark-rise.mjs blue landing
```
