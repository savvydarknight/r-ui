const fs = require('fs')
const path = require('path')
const topojson = require('topojson-client')
const topoSimplify = require('topojson-simplify')
const d3geo = require('d3-geo')
const rewind = require('@turf/rewind').default

const topo = JSON.parse(fs.readFileSync(path.join(__dirname, '../package/countries-10m.json'), 'utf8'))
const codes = JSON.parse(fs.readFileSync(path.join(__dirname, 'iso-codes.json'), 'utf8'))

const numToAlpha2 = new Map()
for (const [alpha2, , numeric] of codes) {
  numToAlpha2.set(String(parseInt(numeric, 10)), alpha2)
}

// Drop Antarctica (numeric 010) to match existing map framing
const geomsRaw = topo.objects.countries.geometries.filter((g) => g.id !== '010' && g.id !== 10)

// Simplification weight: chosen empirically. The original app shipped a
// ~74KB gzipped (110m-resolution) map — very cheap to render but visibly
// blocky. Raw 10m data looks crisp but gzips to ~1MB, which is a real
// rasterization/compositing cost on every zoom frame, especially on
// battery-powered devices. weight=0.005 lands at ~216KB gzipped (still
// ~3x the original, but the coastline detail is indistinguishable from
// raw 10m even at 6-8x zoom — see scripts/map-build/README.md) while
// cutting point count, and therefore paint cost, by roughly 9x versus raw.
const SIMPLIFY_WEIGHT = process.env.SIMPLIFY_WEIGHT ? parseFloat(process.env.SIMPLIFY_WEIGHT) : 0.005

let workingTopo = { ...topo, objects: { countries: { ...topo.objects.countries, geometries: geomsRaw } } }

if (SIMPLIFY_WEIGHT) {
  workingTopo = topoSimplify.presimplify(workingTopo)
  workingTopo = topoSimplify.simplify(workingTopo, SIMPLIFY_WEIGHT)
}

const fc = topojson.feature(workingTopo, workingTopo.objects.countries)

// A handful of tiny islands in this dataset have individual rings wound
// backwards (clockwise exterior instead of the RFC7946 CCW), which makes
// d3-geo's spherical clipping treat them as "the rest of the world minus
// a tiny hole". Any ring whose standalone area is > half the sphere is
// virtually certainly mis-wound (no real coastline is that large) — fix
// those specific rings surgically rather than rewinding everything.
const HALF_SPHERE = 2 * Math.PI
let fixedRings = 0
function fixRing(ring) {
  const area = d3geo.geoArea({ type: 'Polygon', coordinates: [ring] })
  if (area > HALF_SPHERE) {
    ring.reverse()
    fixedRings++
  }
}
for (const f of fc.features) {
  const g = f.geometry
  if (g.type === 'Polygon') {
    for (const ring of g.coordinates) fixRing(ring)
  } else if (g.type === 'MultiPolygon') {
    for (const poly of g.coordinates) for (const ring of poly) fixRing(ring)
  }
}
console.log('fixed mis-wound rings:', fixedRings)

const W = 1600
const H = 780

const projection = d3geo.geoNaturalEarth1().fitSize([W, H], fc)
const pathGen = d3geo.geoPath(projection).digits(1)

const features = []
const missing = []
for (const f of fc.features) {
  const numeric = String(parseInt(f.id, 10))
  const alpha2 = numToAlpha2.get(numeric)
  if (!alpha2) { missing.push(f.id); continue }
  const d = pathGen(f)
  if (!d) continue
  features.push({ code: alpha2, d })
}

// Kosovo has no official ISO 3166-1 numeric code; pull it from Natural Earth geo-countries
// and project it with the same projection/path generator for pixel-perfect alignment.
const geoCountries = JSON.parse(fs.readFileSync(path.join(__dirname, '../countries.geojson'), 'utf8'))
const kosovo = geoCountries.features.find((f) => f.properties && f.properties.name === 'Kosovo')
if (kosovo) {
  const d = pathGen(kosovo)
  if (d) features.push({ code: 'XK', d })
}

const out = { width: W, height: H, features }
fs.writeFileSync(path.join(__dirname, 'world-geo-new.json'), JSON.stringify(out))

console.log('features written', features.length)
console.log('missing numeric->alpha2 for ids:', missing)
console.log('output size bytes', fs.statSync(path.join(__dirname, 'world-geo-new.json')).size)
