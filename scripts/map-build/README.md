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

## Splice-in / merged territories

A handful of de-facto-separate territories are excluded from their parent
country's own polygon in current `world-atlas` (2.x — checked all three
tiers: 10m, 50m, 110m, all agree), leaving a real visible hole on the map —
verified against raw, unsimplified geometry, so it's a genuine source-data
gap, not something our pipeline introduced:

- **Somaliland** — missing from Somalia's polygon entirely (the whole
  Gulf of Aden coastal strip was blank).
- **Northern Cyprus** (+ the UN buffer zone and the two UK Sovereign Base
  Areas) — Cyprus's polygon only covers the Republic of Cyprus
  (government-controlled south), stopping around 35.19°N; real Cyprus
  reaches ~35.7°N at the Kyrenia range, and the Karpas Peninsula panhandle
  was entirely absent.

Somalia and Cyprus are sourced from `vendor/world-atlas-v1-110m.json`
instead — an older `world-atlas@1.1.4` release that models Somaliland and
Northern Cyprus as their own features sharing topology arcs with their
parent. Their exact indices in that file's `objects.countries.geometries`
array (145+146 for Somalia+Somaliland, 38+39 for Cyprus+Northern Cyprus)
were found by direct `geoBounds`/`geoArea` search against known real-world
coordinates — **do not trust the bundled `.tsv` row order**, it's offset
from the geometries array by more than one row for reasons we didn't chase
down further. `topojson.merge()` (not `@turf/union`) dissolves the shared
arc between each pair into one seamless polygon with no internal border —
verified both by area (sums exactly, e.g. Somalia: 0.00414 + 0.01199 =
0.01613 sr, matching the merged result) and visually at production
simplification settings.

`@turf/union` was tried first and rejected: run on the same two same
-topology, perfectly-adjacent pairs above, it produced a "unioned" result
of ~4π steradians — nearly the entire sphere — regardless of which ring
-winding convention was fed in. That's not a data-quality problem (these
two features tile with zero gap, confirmed by rendering them side by side),
it's `@turf/union` v7.4.0 mishandling these inputs. `topojson.merge` doesn't
have this problem since it dissolves shared arcs directly rather than
recomputing geometry from scratch — use it, not `@turf/union`, for anything
like this in the future.

The tiny UN buffer zone and the two UK Sovereign Base Areas on Cyprus are
deliberately **not** spliced in from a separate source. They were initially,
which was the actual bug behind an early version of this fix: the merged
Cyprus+Northern Cyprus shape above already covers the entire island with no
holes (verified by rendering it alone, cropped, at production simplification
settings), because this low-resolution v1 source doesn't distinguish those
slivers as separate territory in the first place — they're already part of
the surrounding country's polygon. Splicing them in from a different, higher
-resolution source on top of an already-complete shape didn't fill anything;
it just drew extra stroked outlines straight through the middle of the
island, which is exactly the seam that prompted this fix in the first place.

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
`countries.geojson` (geo-countries, only needed for Kosovo + the small Cyprus
slivers) present one level up, and `vendor/world-atlas-v1-110m.json` (Somalia
+ Cyprus source, see above) present alongside this script. Writes
`world-geo-new.json` — copy that over `public/world-geo.json`. Override the
simplification level with `SIMPLIFY_WEIGHT=<number> node build.js`.
