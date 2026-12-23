# Mobile scrolling

The iPhone recording shows the mountain crop changing while the toolbar retracts around 13.1–13.5 seconds. At 13.2 seconds, the footer also bounces high enough to reveal unshaded scenery below it. The fix sizes the canvas and fallback with the large viewport, suspends drawing during touch scrolling and suppresses vertical overscroll on the touch homepage. Browsers that honor this last rule can also suppress pull-to-refresh there. Other pages retain their normal overscroll behavior.

## Repeat the comparison

Run from the repository root with the usual build dependencies and WebGL2-capable Chrome. Set `CHROME_BIN` if Chrome is outside its default location. The motion suite skips WebGL tests when WebGL2 is unavailable. Check that the results table appears.

The original CSS and flight bundle matched jeremyhi.us at the time of testing. To recreate that baseline without switching branches, copy the build and restore just those two assets from the original revision. Use a fresh directory each time.

```sh
npm run build
before=$(mktemp -d)
cp -R _site/. "$before/"
for asset in assets/css/style.css assets/js/dist/flight.js
do
  git show "a8193b8:$asset" > "$before/$asset"
done
TEST_SITE_DIR="$before" npm test
```

The original should fail the canvas resize assertion after printing both themes. Run `npm test` without the override to check the fixed build.

## What the test measures

The test scrolls a 390 × 700 touch viewport down 60 CSS pixels and back in 12 steps. It simulates a browser toolbar by changing the reported inner height between 640 and 700 pixels while keeping the CSS viewport stable. It counts indexed WebGL draws during the two frames after each scroll step and canvas width and height attribute writes throughout the gesture. A separate toolbar change tests the paused scene. The suite also checks animation restart, landscape resizing while paused, vertical touch scrolling and horizontal scene exploration.

| Build | Scene | Draws | Dimension writes | Paused writes |
| --- | --- | ---: | ---: | ---: |
| a8193b8 | Light | 12 | 24 | 2 |
| a8193b8 | Dark | 12 | 24 | 2 |
| Fixed | Light | 0 | 0 | 0 |
| Fixed | Dark | 0 | 0 | 0 |

Counts can vary with frame timing on the original. These measurements show renderer work. They cannot establish frame rate or perceived smoothness on a phone. The test also checks the computed vertical overscroll setting on the root element. Reproducing the iOS rubber-band effect requires an actual device.

## Check on an iPhone

Compare the two builds in the same browser in portrait with motion enabled. Start with the address bar visible. Slowly swipe up from the scenery between the introduction and Selected work, then reverse direction. Repeat with a flick and try the longer Work page. Watch a stationary detail such as the mountain ridge or leaf edges as the toolbar hides and returns.

The text should follow the finger and coast normally. Flick past the homepage footer and check for a bright strip below it. The background should hold its crop without flashing, stretching or jumping, then resume motion about 150 ms after scrolling stops. Repeat in both themes. Verify that horizontal drags still shift perspective, Pause survives a swipe, and rotation fills the new viewport.
