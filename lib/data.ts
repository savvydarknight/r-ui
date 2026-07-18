import type { CountryMap, RankEntry, ScoresMap, VisaFreeCountsMap, Matrix, Route, PassportOption, RouteMetaMap } from './types'

const BASE = 'https://passedex.onrender.com'

export async function fetchCountries(): Promise<CountryMap> {
  const res = await fetch(`${BASE}/data/countries.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function fetchRankings(): Promise<RankEntry[]> {
  const res = await fetch(`${BASE}/generated/rankings.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function fetchScores(): Promise<ScoresMap> {
  const res = await fetch(`${BASE}/generated/scores.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function fetchVisaFreeCounts(): Promise<VisaFreeCountsMap> {
  const res = await fetch(`${BASE}/generated/visa-free-counts.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function fetchMatrix(): Promise<Matrix> {
  const res = await fetch(`${BASE}/data/passport_matrix.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function fetchRouteMeta(): Promise<RouteMetaMap> {
  const res = await fetch(`${BASE}/generated/route-metadata.json`, { next: { revalidate: 86400 } })
  return res.json()
}

export async function getPassportOptions(): Promise<PassportOption[]> {
  const countries = await fetchCountries()
  return Object.entries(countries)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getPassportRoutes(code: string): Promise<Route[]> {
  const [matrix, meta] = await Promise.all([fetchMatrix(), fetchRouteMeta()])
  const destinations = matrix[code] ?? {}
  return Object.entries(destinations).map(([dest, statuses]) => {
    const m = meta[`${code}:${dest}`]
    return {
      passport: code,
      destination: dest,
      status: (statuses[0] ?? 'vr') as Route['status'],
      days: statuses[1] ?? '',
      notes: m?.notes || undefined,
      sourceUrl: m?.source_url || undefined,
      confidence: m?.confidence,
    }
  })
}

export async function getCountryInboundRoutes(code: string): Promise<Route[]> {
  const [matrix, meta] = await Promise.all([fetchMatrix(), fetchRouteMeta()])
  const routes: Route[] = []
  for (const [passport, destinations] of Object.entries(matrix)) {
    if (destinations[code]) {
      const m = meta[`${passport}:${code}`]
      routes.push({
        passport,
        destination: code,
        status: (destinations[code][0] ?? 'vr') as Route['status'],
        days: destinations[code][1] ?? '',
        notes: m?.notes || undefined,
        sourceUrl: m?.source_url || undefined,
        confidence: m?.confidence,
      })
    }
  }
  return routes
}

export async function fetchPassportCovers(): Promise<Record<string, Record<string, string>>> {
  const res = await fetch(`${BASE}/data/passport_cover_images.json`, { next: { revalidate: 86400 } })
  return res.json()
}
