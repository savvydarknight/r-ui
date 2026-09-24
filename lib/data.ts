import type { CountryMap, RankEntry, ScoresMap, VisaFreeCountsMap, Matrix, Route, PassportOption, RouteMetaMap, TerritoryNotesMap, TerritoriesFile, ReferencesMap, InvestmentMigrationMap } from './types'
import countriesData from '@/data/countries.json'
import matrixData from '@/data/passport_matrix.json'
import rankingsData from '@/data/rankings.json'
import scoresData from '@/data/scores.json'
import visaFreeCountsData from '@/data/visa-free-counts.json'
import routeMetaData from '@/data/route-metadata.json'
import territoryNotesData from '@/data/territory-notes.json'
import territoriesData from '@/data/territories.json'
import referencesData from '@/data/references.json'
import investmentMigrationData from '@/data/investment-migration.json'

const TERRITORY_CODES = new Set((territoriesData as TerritoriesFile).codes)

export async function fetchCountries(): Promise<CountryMap> {
  return countriesData as CountryMap
}

export async function fetchRankings(): Promise<RankEntry[]> {
  return rankingsData as RankEntry[]
}

export async function fetchScores(): Promise<ScoresMap> {
  return scoresData as ScoresMap
}

export async function fetchVisaFreeCounts(): Promise<VisaFreeCountsMap> {
  return visaFreeCountsData as VisaFreeCountsMap
}

export async function fetchMatrix(): Promise<Matrix> {
  return matrixData as Matrix
}

export async function fetchRouteMeta(): Promise<RouteMetaMap> {
  return routeMetaData as RouteMetaMap
}

export async function fetchTerritoryNotes(passport: string): Promise<TerritoryNotesMap[string]> {
  const all = territoryNotesData as TerritoryNotesMap
  return all[passport] ?? []
}

export async function fetchReferences(passport: string): Promise<Record<string, string>> {
  const all = referencesData as ReferencesMap
  return all[passport] ?? {}
}

export async function fetchAllReferences(): Promise<ReferencesMap> {
  return referencesData as ReferencesMap
}

export async function fetchInvestmentPrograms(code: string) {
  const all = investmentMigrationData as InvestmentMigrationMap
  return all[code] ?? []
}

export async function fetchAllInvestmentPrograms(): Promise<InvestmentMigrationMap> {
  return investmentMigrationData as InvestmentMigrationMap
}

export async function fetchInvestmentProgramsByType(type: 'citizenship' | 'residency'): Promise<InvestmentMigrationMap> {
  const all = investmentMigrationData as InvestmentMigrationMap
  const filtered: InvestmentMigrationMap = {}
  for (const [code, list] of Object.entries(all)) {
    const matching = list.filter((p) => p.program_type === type)
    if (matching.length > 0) filtered[code] = matching
  }
  return filtered
}

export async function fetchReferencesForRoutes(routes: Route[]): Promise<ReferencesMap> {
  const byPassport: Record<string, Set<string>> = {}
  for (const r of routes) {
    if (!r.footnoteIds) continue
    byPassport[r.passport] ??= new Set()
    for (const id of r.footnoteIds.split(';').filter(Boolean)) {
      byPassport[r.passport].add(id)
    }
  }

  const all = referencesData as ReferencesMap
  const result: ReferencesMap = {}
  for (const [passport, ids] of Object.entries(byPassport)) {
    const passportRefs = all[passport]
    if (!passportRefs) continue
    result[passport] = {}
    for (const id of ids) {
      if (passportRefs[id]) result[passport][id] = passportRefs[id]
    }
  }
  return result
}

export async function getPassportOptions(): Promise<PassportOption[]> {
  const countries = await fetchCountries()
  return Object.entries(countries)
    .filter(([code]) => !TERRITORY_CODES.has(code))
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getPassportRoutes(code: string): Promise<Route[]> {
  const [matrix, meta] = await Promise.all([fetchMatrix(), fetchRouteMeta()])
  const destinations = matrix[code] ?? {}
  return Object.entries(destinations)
    .filter(([dest]) => !TERRITORY_CODES.has(dest))
    .map(([dest, statuses]) => {
      const m = meta[`${code}:${dest}`]
      return {
        passport: code,
        destination: dest,
        status: (statuses[0] ?? 'vr') as Route['status'],
        days: statuses[1] ?? '',
        notes: m?.notes || undefined,
        sourceUrl: m?.source_url || undefined,
        confidence: m?.confidence,
        reciprocity: m?.reciprocity || undefined,
        footnoteIds: m?.footnote_ids || undefined,
        display: m?.display || undefined,
        stayDisplay: m?.stay_display || undefined,
        travelAdvisory: m?.travel_advisory || undefined,
      }
    })
}

export async function getPassportTerritoryRoutes(code: string): Promise<Route[]> {
  const [matrix, meta] = await Promise.all([fetchMatrix(), fetchRouteMeta()])
  const destinations = matrix[code] ?? {}
  return Object.entries(destinations)
    .filter(([dest]) => TERRITORY_CODES.has(dest))
    .map(([dest, statuses]) => {
      const m = meta[`${code}:${dest}`]
      return {
        passport: code,
        destination: dest,
        status: (statuses[0] ?? 'vr') as Route['status'],
        days: statuses[1] ?? '',
        notes: m?.notes || undefined,
        sourceUrl: m?.source_url || undefined,
        confidence: m?.confidence,
        reciprocity: m?.reciprocity || undefined,
        footnoteIds: m?.footnote_ids || undefined,
        display: m?.display || undefined,
        stayDisplay: m?.stay_display || undefined,
        travelAdvisory: m?.travel_advisory || undefined,
      }
    })
}

export async function getCountryInboundRoutes(code: string): Promise<Route[]> {
  const [matrix, meta] = await Promise.all([fetchMatrix(), fetchRouteMeta()])
  const routes: Route[] = []
  for (const [passport, destinations] of Object.entries(matrix)) {
    if (TERRITORY_CODES.has(passport)) continue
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
        reciprocity: m?.reciprocity || undefined,
        footnoteIds: m?.footnote_ids || undefined,
        display: m?.display || undefined,
        stayDisplay: m?.stay_display || undefined,
        travelAdvisory: m?.travel_advisory || undefined,
      })
    }
  }
  return routes
}
