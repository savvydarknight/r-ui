# world-geo.json build

Source: `world-atlas@2.0.2` package, `countries-10m.json` (Natural Earth 1:10m via topojson).

Steps: drop Antarctica, fix ~19 mis-wound tiny-island rings (individual ring
area > 2π sr is treated as backwards and reversed), project with
`d3.geoEquirectangular().fitSize([1600, 780], ...)`, emit one SVG path per
ISO 3166-1 alpha-2 code via `codes.json` (alpha2/alpha3/numeric crosswalk from
`i18n-iso-countries`). Kosovo (no ISO code) is pulled in separately from the
`datasets/geo-countries` Natural Earth export and projected with the same
projection instance for pixel-perfect alignment.

Run: `node build.js` from this directory, with `countries-10m.json` and
`countries.geojson` (geo-countries) present one level up. Writes
`world-geo-new.json` — copy that over `public/world-geo.json`.
