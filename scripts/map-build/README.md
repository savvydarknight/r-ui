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

## Splice-in territories

A handful of de-facto-separate territories are excluded from their parent
country's own polygon in `world-atlas`, leaving a real visible hole on the
map — verified against raw, unsimplified geometry from two independent
sources, so it's a genuine source-data gap, not something our pipeline
introduced:

- **Somaliland** — missing from Somalia's polygon entirely (the whole
  Gulf of Aden coastal strip was blank).
- **Northern Cyprus** (+ the UN buffer zone and the two UK Sovereign Base
  Areas) — Cyprus's polygon only covers the Republic of Cyprus
  (government-controlled south), stopping around 35.19°N; real Cyprus
  reaches ~35.7°N at the Kyrenia range, and the Karpas Peninsula panhandle
  was entirely absent.

Both are spliced in from `geo-countries`, same technique as Kosovo, under
their parent's ISO code (`SO`, `CY`) so they inherit that country's visa
status and render as one seamless shape.

Western Sahara (`EH`) already has complete, correct geometry under its own
code — it isn't in this splice list. It has no route data in the app itself
(not a passport-issuing or separately-tracked visa destination), which
previously rendered it at 0.3 opacity — visually indistinguishable from the
background. Fixed in `MapCanvas.tsx` by raising the no-route-data opacity to
0.5, which applies to any territory in this situation, not just this one.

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
