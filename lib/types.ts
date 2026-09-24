export interface PassportOption {
  code: string
  name: string
}

export interface RankEntry {
  rank: number
  passport: string
  score: number
}

export interface Route {
  passport: string
  destination: string
  status: 'vf' | 'vo' | 'ev' | 'et' | 'vr' | 'ar'
  days: string
  notes?: string
  sourceUrl?: string
  confidence?: string
  reciprocity?: string
  footnoteIds?: string
  display?: string
  stayDisplay?: string
  travelAdvisory?: string
}

export interface RouteMetaEntry {
  notes: string
  source_url: string
  last_verified: string
  confidence: string
  reciprocity?: string
  footnote_ids?: string
  display?: string
  stay_display?: string
  travel_advisory?: string
}

export interface TerritoryNote {
  region: string
  name: string
  description: string
  source_url: string
  footnote_ids?: string
}

export type TerritoryNotesMap = Record<string, TerritoryNote[]>

export type ReferencesMap = Record<string, Record<string, string>>

export type InvestmentProgram = {
  program_type: 'citizenship' | 'residency'
  program_name: string
  min_investment: string
  currency: string
  investment_route: string
  investment_breakdown: string
  additional_fees: string
  processing_time: string
  physical_presence_requirement: string
  due_diligence: string
  family_inclusion: string
  naturalization_timeline: string
  renewal_requirements: string
  eligibility_criteria: string
  key_benefits: string
  taxation_notes: string
  application_steps: string
  status: string
  source_url: string
  dual_citizenship: string
  field_sources: string
}

export type InvestmentMigrationMap = Record<string, InvestmentProgram[]>

export interface TerritoriesFile {
  codes: string[]
}

export type RouteMetaMap = Record<string, RouteMetaEntry>

export interface PassportData {
  code: string
  name: string
  rank: number
  score: number
  visaFreeCount: number
  routes: Route[]
}

export type CountryMap = Record<string, string>
export type ScoresMap = Record<string, number>
export type VisaFreeCountsMap = Record<string, number>
export type Matrix = Record<string, Record<string, string[]>>

export interface StatusCounts {
  vf: number
  vo: number
  ev: number
  et: number
  vr: number
  ar: number
}
