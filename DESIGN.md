# Pier 1 design rules

This file locks the current visual identity of [jeremyhi.us](https://jeremyhi.us). Treat it as the source of truth for UI, layout, and CSS work. Tokens, breakpoints, fonts, and dimensions below were taken from the default branch (`assets/css/style.css`, templates, and the Pier 1 renderer). If a later code change disagrees with this document, update both together.

Do not restyle the site toward Apple HIG, Material, Fluent, Carbon, or any other system look. Apple HIG layout ideas appear only in the [review checklist](#review-checklist).

## Visual direction

The site is a personal portfolio framed as a fixed camera at Pier 1, Brooklyn Bridge Park, looking at Lower Manhattan across the East River. The skyline is the page. Type, navigation, and project chrome sit on that view.

Core principles:

- **The scene leads.** Day, blue hour, and night follow the sun over New York. Visitors do not pick a theme. Saved appearance preferences and URL parameters have no effect.
- **Keep the waterline.** Foreground content is placed around `--shore-ratio` / `--waterline`. Selected work sits on the river; the hero sits in the sky.
- **Quiet chrome.** Hairline rules, custom line icons, and glass panels. No generic card kits, icon fonts, or stock component libraries.
- **Readable over photography.** Hero and selected-work type use contrast, text-shadow, and dark scrims so links stay readable as they cross lighter sky.
- **Progressive enhancement.** HTML and CSS work without JavaScript. The daylight still is the no-JS fallback. Reduced motion and data saving keep a time-matched still. Desktop browsers without WebGL 2 use the same fallback.
- **Existing rhythm.** Spacing uses the current `clamp()`, viewport units, and mixed pixel values. Do not rebuild the layout on a 4px grid.

Reference stills: [cloud-handoff.md](docs/cloud-handoff.md#current-review) and `docs/preview/`.

## Scene attributes

`src/phase.ts` writes two attributes on `<html>` from solar altitude at Pier 1 (`40.7015, -73.99744`):

| Solar altitude | `data-scene` | `data-phase` | Palette | Still (`--photo`) |
| --- | --- | --- | --- | --- |
| `> 2°` | `light` | `day` | Day (`:root` defaults) | `pier-day.webp` |
| `≤ 2°` and `≥ -9°` | `dark` | `blue` | Night (`:root[data-scene=dark]`) | `pier-blue.webp` |
| `< -9°` | `dark` | `night` | Night | `pier-night.webp` |

Blue hour reuses the night palette and night display face. The still and the WebGL lighting change. Night palette and Georgia display key off `[data-scene=dark]`. The blue-hour still keys off `[data-phase=blue]`.

Without JavaScript, neither attribute is set. `:root` stays on the day palette and `pier-day.webp`. A small inline build of `src/opening.ts` sets the attributes before CSS selects a still. `scripts/cache-scenes.mjs` fingerprints the stills under `/assets/scenes/maps/`.

At `max-width: 540px`, stills switch to the `-phone` files (`pier-day-phone.webp`, `pier-blue-phone.webp`, `pier-night-phone.webp`).

## Palettes and custom properties

Shared geometry on `:root`:

| Token | Value |
| --- | --- |
| `--shore-ratio` | `.68` (see [height breakpoints](#height-breakpoints)) |
| `--waterline` | `calc(100lvh * var(--shore-ratio))` |
| `--still-width` | `max(100%, calc(2.34 * var(--waterline)))`; at `max-width: 540px`, `max(100%, calc(.68 * var(--waterline)))` |
| `--photo` | Day still by default; night and blue hour override it |
| `--font` | `"Helvetica Neue", Arial, sans-serif` in every scene |
| `--heading` | `var(--ink)` |
| Page canvas | `background: #041426` on `:root`; `body` uses `color: var(--ink)` |

### Day (`:root`, also `data-scene=light`)

| Token | Value |
| --- | --- |
| `--sky` | `#91bfe7` |
| `--ink` | `#082540` |
| `--text` | `#203f56` |
| `--accent` | `#064d79` |
| `--line` | `#193b5333` |
| `--muted` | `#415971` |
| `--hover` | `#8dbce533` |
| `--paper` | `#f4faffed` |
| `--display` | `650 1em/.99 "Helvetica Neue", Arial, sans-serif` |

Day sky shade on `body::after`: `linear-gradient(#e0f2ff88, transparent 52%)`.

### Night and blue hour (`:root[data-scene=dark]`)

| Token | Value |
| --- | --- |
| `color-scheme` | `dark` |
| `--sky` | `#162743` |
| `--ink` | `#fff` |
| `--text` | `#edf4ff` |
| `--accent` | `#bfdefc` |
| `--line` | `#bfdefc41` |
| `--muted` | `#c0d4ea` |
| `--hover` | `#8ac9ee1c` |
| `--paper` | `#0a2038f5` |
| `--display` | `normal 1em/1 Georgia, serif` |

Night sky shade: `linear-gradient(#02163877, #02153796 32%, transparent 49%)`. Night hero and Work title add `text-shadow: 0 1px 6px #06173a55`.

`--font` stays Helvetica Neue at night. Only `--display` and selected headings switch to Georgia.

### Surfaces that do not follow `--paper`

Selected work, the footer, and Work project groups use their own light-on-dark treatment in every scene:

- Featured / footer scrim: `#041426a8` (landing bands `#041426ad`, full viewport width)
- Work groups and Work footer tokens: `--ink: white`, `--text: #e1edfc`, `--accent: #badeff`, `--muted: #bfd2e6`, `--line: #ffffff40`
- Work group fill: layered highlights over `#071a32cc` / `#071b34cc`
- Skyline story dialog: `#f7fbff` by day, `#091d33` at night
- Loading pill: `#05182ee8` with `#f2f8ff` type

Contact, Socials, and Crypto use `.subpage` with `background: var(--paper)` and `color: var(--text)`.

## Typography

| Role | Face and metrics |
| --- | --- |
| Body | `16px/1.5` `var(--font)` (Helvetica Neue, Arial, sans-serif) |
| Display / `h1` | `font: var(--display)`; day letter-spacing `-.075em`; night `-.055em` |
| Wordmark `.mark` | `bold 42px/.95 Georgia, serif`, letter-spacing `-.09em` (Georgia in every scene) |
| Home `h1` | `clamp(68px, min(9vw, 13svh), 152px)`; at `max-width: 760px`, `clamp(55px, 16vw, 90px)` |
| Role line | `clamp(23px, 2.15vw, 36px)`, weight 500; mobile `clamp(20px, 5.5vw, 26px)` |
| Hero body | `clamp(16px, 1.35vw, 22px)`; mobile `clamp(14px, 3.85vw, 18px)` |
| Selected-work `h2` | `clamp(22px, 1.8vw, 32px)`, weight 500; night Georgia weight 400 |
| Featured project `h3` | `clamp(19px, 1.7vw, 30px)`; night Georgia weight 400 |
| Interior `.page-title` | `clamp(44px, 6vw, 78px)` |
| Work sticky title | docks at `32px`; expanded size follows `--work-title` |
| Work project `h3` | `clamp(22px, 2vw, 30px)`; mobile `clamp(18px, 5.6vw, 24px)` |
| Work group `h2`/`h3` at night | Georgia, weight 400 |

Day display is Helvetica Neue. Night and blue hour switch `--display` to Georgia, and those night heading rules follow. Do not load a webfont to replace this pairing. Legacy Noto Sans files under `assets/fonts/` are unused by current `style.css`.

Focus: `:focus-visible { outline: 3px solid currentColor; outline-offset: 4px }`. Hover and current-page links underline with `text-underline-offset: 4px`.

## Layout

### Containers

| Surface | Width |
| --- | --- |
| `.mast`, `.base`, `.home-page` | `min(88%, 1240px)`; at `max-width: 760px`, `90%` |
| `.work-page` | `min(88%, 1080px)`; at `max-width: 760px`, `90%` |
| `.subpage` | `min(820px, 92%)`, padding `clamp(22px, 5vw, 65px)`, radius `24px` |
| Skyline story | `min(590px, calc(100% - 28px))`, radius `22px`, gutter `clamp(20px, 5vw, 32px)` |

Home mast is a three-column grid (`1fr auto 1fr`). At `max-width: 760px` it becomes two columns and the primary nav wraps to a second row.

Work uses a two-column `.work-grid` with `gap: 24px`. Independent products occupy the right column (`grid-area: 1 / 2 / span 2`) when `width > 760px`. At `max-width: 760px` the grid is a single column with `gap: 20px`.

### Width breakpoints

| Query | Role |
| --- | --- |
| `max-width: 960px` | Tighter `.primary-nav` gap (`14px`) |
| `max-width: 760px` | Main layout shift: stacked featured work, stacked Work groups, smaller type, `90%` containers, Work mast height `106px` |
| `min-width: 761px` | Combined with `max-height: 780px`, tighter `.role` margins |
| `max-width: 540px` | Phone stills, narrower `--still-width`, tighter skyline-story panorama |
| `width > 760px` | Desktop Work product column (`grid-area: 1 / 2 / span 2`) |

`src/phone-river.ts` selects the mobile path by device and input capabilities. `760px` is the layout breakpoint and a desktop WebGL sizing threshold (`src/pier.ts` and `src/flight.ts` use it to size shadow maps, traffic and render targets). Review at ~768px as a tablet stand-in, and also check `760px` and `761px` when changing that split.

### Height breakpoints

| Query | Role |
| --- | --- |
| `max-height: 780px` | `--shore-ratio: .72` |
| `max-height: 650px` | `--shore-ratio: .77` |
| `max-height: 510px` | Stronger paper sky shade so type stays readable |
| `max-height: 450px` | Compact skyline-story heading and panorama |

Default `--shore-ratio` is `.68`.

### Shoreline alignment

These variables keep the still, the WebGL canvas, the river gradient, and Selected work on the same horizon:

- `--shore-ratio` — shoreline as a fraction of the large viewport height. The renderer reads it from computed style (`src/flight.ts`) and places the camera so the waterline matches.
- `--waterline` — `100lvh * --shore-ratio`. Used for still sizing, `body::after` river shading, homepage `--scene-space`, and the landing load pill (`top: calc(var(--waterline) + 9px)`).
- `--still-width` — still background width so the photograph covers the viewport while the shoreline stays centered.
- `--scene-space` — homepage spacer: `max(280px, calc(var(--waterline) - 217px))`; at `max-width: 760px`, `max(220px, calc(var(--waterline) - 199px))`.
- `.scene-slot` — `flex: 1 0 var(--scene-space)` on the home page; Work uses `--work-gap: clamp(64px, 15svh, 160px)` (`clamp(38px, 11svh, 104px)` on small screens).

Fallback stills are baked with the shoreline halfway down the image (`scripts/scenes/pier-stills.mjs`). The desktop canvas and CSS stills use `100lvh` so mobile browser chrome does not crop the horizon. Motion tests require at least `55px` between the towers and Selected work.

Do not change `--shore-ratio`, still crop, or canvas sizing without rechecking day, blue hour, and night on desktop and phone.

## Page chrome

**Home.** Centered hero, open skyline, then Selected work over the river: Mural Pay, Propheseer, Gemini. Each featured row uses the matching custom line icon from `_includes/project-icon.html`. Footer holds Pause water (when the live scene is ready), Socials, and Crypto addresses. The homepage scene note opens “Behind the skyline”. When live rendering is available on a desktop viewport (at least 761px with a fine primary pointer and hover, or keyboard-only access), place “Explore the Skyline” directly under the [NYC clock](docs/preview/skyline-clock-1440-day.jpg) in the upper right. The two lines share one touch target.

**Mobile skyline.** Phones and touch-first tablets use the same time-matched Pier 1 stills as the fallback. The homepage animates only the water below the CSS waterline with a 2D canvas capped at 640 × 240. Preserve native zoom. Desktop and fine-pointer laptops retain WebGL. See the [physical iPhone confirmation and regression checks](docs/mobile-scroll.md).

**Skyline viewer.** Keep the NYC clock and homepage skyline on phones, with the viewer disabled. Close the viewer when the viewport or pointer no longer qualifies. Open at Pier 1 and wait for a selection. Keep every destination, zoom, Pause and Close reachable within the available viewport. The destinations are Pier 1, River rise, Pier 11, Manhattan Bridge, Wall Street, Seaport, Overlook and Free roam. On narrow screens they share one row that scrolls sideways, fades where more follow and centres the selection. Underline the selected destination. In the bridge view, show the MTA estimate or availability above the controls.

Free roam adds a round movement pad and one line of guidance at the lower right. Show the pad only in Free roam. Every drag, pinch or double-tap needs a button that does the same job, at least 44px in size. The camera must never enter a building.

Ease into each new path from the current position and hold at each stop. Keep the New York light, materials and traffic continuous. Target a minimum 60 fps during motion. Leaving always flies home to the portfolio lens before the page fades back in. Do not cut. A second Escape may skip the flight. Then restore the water preference, scroll and focus. See [River rise](docs/preview/river-1440-blue.jpg), [Pier 11 at blue hour](docs/preview/landing-1440-blue.jpg), [Pier 11 on a phone at night](docs/preview/landing-390-night.jpg), [Manhattan Bridge](docs/preview/bridge-1440-blue.jpg), [Wall Street](docs/preview/wall-1440-day.jpg), [Seaport](docs/preview/seaport-1440-day.jpg), [Overlook](docs/preview/overlook-1440-blue.jpg) and [Free roam on a phone](docs/preview/free-390-blue.jpg).

**Work.** Sticky “Work” title, short intro, then three glass groups: Current role, Independent products, Previous experience. Project icons use the `#polished` gradient and `#chrome` filter defined in `work.html`. Native `<details>` disclosures, copy-link controls, and outbound marks stay as they are.

**Contact, Socials, Crypto.** Single `.subpage` paper panel, ruled directory rows, accent links.

**Navigation.** Wordmark `jh.`, Work, GitHub, Contact, NYC time. No light/dark toggle.

## Accessibility and resilience

Keep these behaviors intact:

- **Skip link** to `#main`. **Keyboard** access for nav, disclosures, copy controls, and the skyline story (`Escape` closes; focus returns to the opener).
- **`:focus-visible`** rings as specified above. Share and disclosure rows keep a `44px` minimum target where already set (`#scene-close` is `44×44`).
- **`prefers-reduced-motion: reduce`**
  - CSS: `*{transition:none!important}`
  - Work title scroll-driven scale and glass fade run only under `prefers-reduced-motion: no-preference`
  - Featured-list reflections and glass hover lighting require `no-preference`
  - Renderer: time-matched still, no live water (`src/flight.ts`)
- **`prefers-reduced-transparency: reduce`**
  - `.work-group` becomes solid `#0b233d` with `backdrop-filter: none`
  - `.work-group::after` is hidden
  - `.reflections` are `display: none`
- **`forced-colors: active`**
  - Work group rim and hover light (`::before` / `::after`) are hidden
  - `.project > svg` uses `stroke: CanvasText` and `filter: none`
  - `.reflections` are hidden
- Reflections also require `forced-colors: none` and `(not (prefers-reduced-transparency: reduce))`.
- **No JavaScript / blocked modules.** Daylight still, native disclosures, and the `<details>` skyline story remain usable. Do not hide content behind a script gate.
- **`prefers-reduced-motion`, data saving, or unavailable desktop WebGL 2.** Still image for the current phase. JavaScript-disabled browsers keep the daylight still.

`src/reflections.ts` uses the same quiet query: reduced motion, forced colors, or reduced transparency.

## Guardrails

Do not override these unless the task is explicitly to change that system, with matching tests and screenshots:

1. **WebGL Pier 1 skyline and shoreline alignment.** Camera, `--shore-ratio`, `--waterline`, `--still-width`, `--scene-space`, still crop, `100lvh` canvas/still sizing, and the `55px` tower-to-Selected-work gap. Building shapes come from the city survey, so correct the data or the bake rather than nudging a tower by eye. The model is Manhattan only: do not add Brooklyn, Governors Island or New Jersey. Draw new geometry through the tiles in `src/visibility.ts` so it is skipped when out of view.
2. **Chrome / glass project panels.** `.work-group` fills, rim masks, bevels, backdrop blur, toggle discs, sticky Work title glass, and featured-list reflections.
3. **Custom per-project line icons.** Paths in `_includes/project-icon.html` and the Work chrome filter. Do not swap in a generic icon set.
4. **Day / night font switch.** Helvetica Neue display by day; Georgia display at night and blue hour. Wordmark stays Georgia. Body stays Helvetica Neue.
5. **Existing `clamp()` and non-4px-grid spacing.** Keep current clamps, viewport units, and one-off values (`1.35vw`, `13px`, `217px`, `199px`, and so on). Do not “correct” them onto a 4-point or 8-point grid.
6. **Solar scene selection.** No theme toggle, no stored preference, no `data-scene` override in the shipped site.
7. **System restyles.** Do not apply Apple HIG, Material, Fluent, or Carbon components, palettes, or type ramps.

When a change is allowed, keep day, blue hour, and night coherent, and keep desktop, tablet, and phone layouts coherent.

## Review checklist

Use this after any UI, layout, or CSS change. It borrows Apple HIG layout concerns as a review list only.

1. **Hierarchy.** Name, role, and intro read first. Selected work and project titles follow. Secondary lines (category, copy link, NYC time) stay quieter.
2. **Whitespace.** Hero type sits in open sky. The skyline and waterline remain visible. Work groups and paper panels keep their current padding; do not pack content to fill leftover space.
3. **Alignment.** Mast columns, centered hero, featured rows, Work grid columns, directory rows, and the shoreline share the existing axes. Icons line up with titles. The waterline still matches `--shore-ratio`.
4. **Consistency.** Day vs night palettes, Helvetica Neue vs Georgia, glass Work panels, line icons, underline offsets, and container widths match across `/`, `/work/`, project URLs, `/contact/`, `/socials/`, and `/crypto/`.
5. **No overflow.** `document.documentElement.scrollWidth <= window.innerWidth` at desktop, ~768px, and 390px. Long project names, wallet addresses, and directory URLs wrap (`overflow-wrap: anywhere` where already set). Nothing clips under the sticky Work title or off the viewport.
6. **Scenes.** Repeat the checks in day and night, and glance at blue hour when the still or sky shade changed.
7. **Resilience.** Reduced motion, reduced transparency, forced colors, keyboard, and no-JS still show a complete page.

If a screenshot fails a check, fix the implementation and capture again. Do not invent a new visual language to resolve a local glitch.
