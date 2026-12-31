# Pier 1 site review

[Live site](https://jeremyhi.us/) · [Share links and thumbnails](share-previews.md) · [Deployment and rollback](deployment.md)

## Current review

The homepage and interior pages follow the sun over New York. These screenshots show the reduced-motion view at fixed times. The shared images use the same three skyline renders with a separate 1200 × 630 composition.

| View | Daylight | Blue hour | Night |
| --- | --- | --- | --- |
| Home on a phone | [Day](preview/pier-home-390-day.jpg) | [Twilight](preview/pier-home-390-blue.jpg) | [Night](preview/pier-home-390-night.jpg) |
| Home on desktop | [Day](preview/pier-home-1440-day.jpg) | [Twilight](preview/pier-home-1440-blue.jpg) | [Night](preview/pier-home-1440-night.jpg) |
| Phone details | [Mural Pay](preview/pier-mural-390-day.jpg) | [Skyline story](preview/pier-story-390-blue.jpg) | [Mural Pay](preview/pier-mural-390-night.jpg) |

The desktop skyline viewer adds seven more stops and a free camera. Phone-sized viewer screenshots below are historical references. For current phone behavior, follow the [mobile skyline checks](mobile-scroll.md).

| Stop | Preview |
| --- | --- |
| River rise | [Blue hour](preview/river-1440-blue.jpg), [phone at night](preview/river-390-night.jpg) |
| Pier 11 | [Day](preview/landing-1440-day.jpg), [blue hour](preview/landing-1440-blue.jpg), [phone at night](preview/landing-390-night.jpg) |
| Manhattan Bridge | [Blue hour](preview/bridge-1440-blue.jpg), [zoomed](preview/bridge-1440-zoom.jpg), [phone at night](preview/bridge-390-night.jpg) |
| Wall Street | [Day](preview/wall-1440-day.jpg), [phone at night](preview/wall-390-night.jpg) |
| Seaport | [Day](preview/seaport-1440-day.jpg) |
| Overlook | [Blue hour](preview/overlook-1440-blue.jpg) |
| Free roam | [Phone at blue hour](preview/free-390-blue.jpg) |

Ferries and aircraft in the daytime Manhattan Bridge preview come from a test feed.

The [generator and renderer guide](../README.md) covers building, solar lighting and source credits. The [preview checks](../og-mockups/TESTING-PLAN.md) cover every document and image. See the [earlier scene review](scene-review.md) for historical comparisons.

## Review in a clean checkout

Use the Node version in `.node-version`, stable Rust with Cargo and Chrome or Chromium. Set `CHROME_BIN` if needed.

~~~sh
npm ci --ignore-scripts
npm run check
npm run preview
~~~

Open [the local site](http://127.0.0.1:4000/). Test a featured project from the homepage, open another project with its copy link and try the original fragment bookmarks. Confirm that the project can be read with scripts disabled. Use the [gallery](share-previews.md) to compare card crops and titles.
