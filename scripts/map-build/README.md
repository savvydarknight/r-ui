# world-geo.json build

Source: `world-atlas@2.0.2` package, `countries-10m.json` (Natural Earth 1:10m via topojson).

Projection: `d3.geoNaturalEarth1()` — not plain equirectangular. Equirectangular
holds meridians as parallel vertical lines, which stretches high-latitude
landmasses (Canada, Russia, Greenland) horizontally as you approach the top
and bottom edges. Natural Earth 1 curves the meridians instead, which is why
this looks noticeably less "stretched" toward the poles.

Steps: drop Antarctica, fix a handful of mis-wound tiny-island rings
(individual ring area > 2π sr is treated as backwards and reversed — a real
data bug in the source, not a projection issue), simplify with
`topojson-simplify` (weight 0.005 — see rationale in build.js), project with
`fitSize([1600, 780], ...)`, emit one SVG path per ISO 3166-1 alpha-2 code via
`iso-codes.json` (alpha2/alpha3/numeric crosswalk from `i18n-iso-countries`).
Kosovo (no ISO code) is pulled in separately from the `datasets/geo-countries`
Natural Earth export and projected with the same projection instance for
pixel-perfect alignment.

## Size/quality tradeoff

| variant                        | raw size | gzip   |
|---------------------------------|----------|--------|
| original (110m, shipped before) | 688 KB   | 75 KB  |
| raw 10m, no simplification      | 6.1 MB   | 1.05 MB|
| **shipped (10m, weight=0.005)** | 675 KB   | 216 KB |

At weight 0.005, coastline detail is visually indistinguishable from raw 10m
even cropped at 6-8x zoom, but point count (and therefore SVG paint/rasterize
cost during pan/zoom) drops by roughly 9x versus raw. This is the file
actually shipped.

Run: `node build.js` from this directory, with `countries-10m.json` and
`countries.geojson` (geo-countries, only needed for Kosovo) present one level
up. Writes `world-geo-new.json` — copy that over `public/world-geo.json`.
Override the simplification level with `SIMPLIFY_WEIGHT=<number> node build.js`.
