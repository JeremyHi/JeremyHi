# Skyline sources and modelling notes

What the Pier 1 model is built from, which published practice it follows, and where it still guesses. Links were checked on December 27, 2026.

## City data

| What | Source | Used for |
| --- | --- | --- |
| Building shapes and heights | [NYC 3-D Building Model](https://data.cityofnewyork.us/d/tnru-abg2), community districts 1 and 3 | Most of the 966 buildings, with setbacks and roof forms |
| Remaining buildings | [NYC Building Footprints](https://data.cityofnewyork.us/d/5zhs-2jue) and [OpenStreetMap](https://www.openstreetmap.org/copyright) building parts | The rest, mostly newer towers |
| Streets, piers, parks, elevated decks | NYC planimetric database on [NYC Open Data](https://opendata.cityofnewyork.us/) | Ground, quays, the FDR Drive viaduct |
| Trees | NYC Forestry Tree Points | About 2,000 downtown trees, sized by trunk diameter and classed by species |
| Green roofs | NYC OTI Buildings with Green Roofs, joined by BIN | Low planting beds on matched downtown roofs |
| Lanes, turns, signals, speed limits | OpenStreetMap, checked against the [NYC Street Centerline](https://data.cityofnewyork.us/d/inkn-q76z) | Car traffic and road markings |

One-way directions agree with the city centreline on 829 of 833 compared segments. The city file still lists 25 mph downtown. The model uses OpenStreetMap's limits because the [20 mph zone south of Canal Street](https://tribecacitizen.com/2026/06/17/icymi-the-speed-limit-is-now-20-mph/) has since taken effect. OpenStreetMap's height for 30 Hudson Street is wrong, so the bake uses the [published height](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Jersey_City).

## Rendering

- **Surfaces.** Metal and roughness shading with a GGX highlight, following [Filament's reference](https://google.github.io/filament/Filament.html). Uncoated dielectrics reflect 4 per cent head on, from [F0 = ((n−1)/(n+1))²](https://www.graphics.cornell.edu/~westin/misc/fresnel.html) at an index of 1.5. Coated curtain wall is set higher by decade. The reflectance rises toward grazing angles with Schlick's approximation.
- **Small highlights.** Car bodies widen their highlight by the change of the normal across a pixel, the [Tokuyoshi and Kaplanyan method](https://google.github.io/filament/Filament.html) Filament also uses. Without it, small curved bodies sparkle as they move.
- **Rooms behind glass.** [Interior mapping](https://www.gamedeveloper.com/programming/interior-mapping-rendering-real-rooms-without-geometry): the shader intersects the view ray with walls, floor and ceiling. No room geometry is stored.
- **Reflections.** A short ray tests the plan of Manhattan first. A miss samples a horizon map built at startup from the same plan, with 64 compass directions at 48 × 48 positions. It approximates distant silhouettes. The river uses a cheaper daylight pass and retains room lighting after dark.
- **Skylight.** The offline bake casts 48 rays at each distinct wall and roof corner against the surveyed city and major landmark surfaces. Four bits store visible sky per corner. Direct sun and office lamps remain dynamic. The indirect bounce floor is an estimate.
- **111 Wall Street.** The [WICONA reference photographs](https://www.wicona.com/en-int/professionals/magazine/all-references/111-wall-street) show nine broad bays, horizontal panels and a central plant band. The model uses four panes per bay and estimates the recess depth and band height. Storefront trim, rooftop equipment and room furnishings are representative.
- **Stationary rendering.** A desktop viewer refines sunlit shadows one strip per frame using the existing depth buffer. A new view or solar update discards unfinished work. The opening view uses the finer filter immediately. Small screens and software renderers keep the original filter.
- **Start-up.** All programs start compiling before the first status query, as [MDN advises](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). That cut a cold first draw by about 16 per cent.

## Drawing only what is in view

`src/visibility.ts` follows the usual order in games: cheap tests on groups of objects first, then finer ones on what is left.

- **View frustum culling** compares each tile's bounding box with the sides of the view, using only the corner furthest inward along each side. See [Geometry Culling in 3D Engines](https://www.gamedev.net/tutorials/_/technical/graphics-programming-and-theory/geometry-culling-in-3d-engines-r1212/).
- **Occlusion culling** skips what nearer buildings hide. A city seen from the street suits an occlusion horizon, which keeps the steepest blocked sight line in each direction. The roof plan is shrunk by a cell on every side, so gaps between marched directions cannot hide anything visible.
- **Sleeping streets** apply the same test to the simulation. Cars stop being computed out of view, as crowds and traffic do in open-world games.

## Street traffic

Cars are simulated. No public feed reports individual vehicles. `src/cars.ts` uses the [Intelligent Driver Model](https://en.wikipedia.org/wiki/Intelligent_driver_model) of Treiber, Hennecke and Helbing: each driver balances the speed limit against the gap and closing speed to the car ahead. The published calibrations are mostly for motorways, so the headway (1.25 s) and acceleration (1.5 m/s²) are choices for city driving. Braking is comfortable at 2 m/s² and capped at 7.5.

- Corners are taken at up to 2.2 m/s² sideways. The rear axle trails the front, so buses swing wide. Bodies dive under braking and lean in bends.
- Signals run a 90 second cycle, within the [60, 90 or 120 seconds](https://www.nyc.gov/html/dot/downloads/pdf/barnes-dance-study-sept2017.pdf) the city uses, offset along each street. Actual signal timings are not public, so phases will not match the street.
- Cars yield to larger roads and do not enter a junction they cannot clear. They do not change lanes.
- Only streets within 45 metres of the view are simulated. Traffic enters where they begin and leaves where they end, at the density of the hour.
- Volume follows the hour with a typical two-peak day. It is not a live count.
- Broken lane lines are 10 ft long with 30 ft gaps ([MUTCD part 3](https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/part3.pdf)). Crosswalk positions come from the junctions, not from a survey.

Ferries, helicopters, airplanes and trains are real. See [live traffic](../README.md#live-traffic-on-the-homepage).

## Camera controls

Dragging, pinching and double-tapping all have buttons that do the same job, as WCAG asks for [multipoint gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures) and [dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements). Keyboard movement is separate and also complete.

## What is still approximate

- Façades follow the building's era, material and known landmarks. Window counts, ground-floor shops and interiors are not copies of the real ones.
- The ground is flat. Real streets rise about 10 metres inland, so ramps and bridge approaches are simplified.
- Boats and cars are generic models. Downtown trees use Forestry positions and a compact species class; crowns are representative silhouettes, not scanned canopies.
- Green-roof beds follow the 2018 TNC/DEP building list. The source marks that a roof is planted; bed size and planting are restrained estimates, and a listed height well below the tower top is treated as a setback.
- Brooklyn Bridge Park is run outside NYC Parks Forestry, which holds one tree there. The downtown model is Manhattan only and the Brooklyn bank is open water, so that park is not filled with illustrative trees.
- Only Manhattan is modelled. Brooklyn, Governors Island and New Jersey are open water, and both bridges end in their Brooklyn anchorages.
- Only NYC Ferry publishes live boat positions. The Staten Island Ferry and private boats are missing.
