import type { Route, StatusCounts, TerritoriesFile } from './types'
import { statusLabels, statusColors, statusBg } from './theme'
import unscoredDestinationsData from '@/data/unscored-destinations.json'
import demonymsData from '@/data/demonyms.json'

// Destinations carried out of the territories section for display (map, destination list,
// condition sheet) but never counted toward score, rank, or any visa-free/reach total: their
// status as a destination is disputed rather than functional (see Palestine, Western Sahara).
export const UNSCORED_DESTINATION_CODES = new Set((unscoredDestinationsData as TerritoriesFile).codes)

export function demonym(code: string, fallback?: string): string {
  return (demonymsData as Record<string, string>)[code] ?? fallback ?? code
}

export function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function visibleNotesLength(notes: string): number {
  return notes
    .split('\n')
    .filter((line) => !/^\s*-\s*\[[^\]]+\]/.test(line))
    .join(' ')
    .replace(/\(?https?:\/\/[^\s)]+\)?/g, '')
    .trim().length
}

export function flagImg(code: string): string {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`
}

export const STATUS_LABELS: Record<string, string> = statusLabels
export const STATUS_COLORS: Record<string, string> = statusColors
export const STATUS_BG: Record<string, string> = statusBg

export function countRoutesByStatus(routes: Route[]): StatusCounts {
  return routes.reduce(
    (acc, r) => {
      if (UNSCORED_DESTINATION_CODES.has(r.destination)) return acc
      acc[r.status] = (acc[r.status] ?? 0) + 1
      return acc
    },
    { vf: 0, vo: 0, ev: 0, et: 0, vr: 0 } as StatusCounts
  )
}

// ISO-3166 continent mapping (abbreviated)
const CONTINENT_MAP: Record<string, string> = {
  AF: 'Africa', AL: 'Europe', DZ: 'Africa', AD: 'Europe', AO: 'Africa',
  AG: 'Americas', AR: 'Americas', AM: 'Asia', AU: 'Oceania', AT: 'Europe',
  AZ: 'Asia', BS: 'Americas', BH: 'Asia', BD: 'Asia', BB: 'Americas',
  BY: 'Europe', BE: 'Europe', BZ: 'Americas', BJ: 'Africa', BT: 'Asia',
  BO: 'Americas', BA: 'Europe', BW: 'Africa', BR: 'Americas', BN: 'Asia',
  BG: 'Europe', BF: 'Africa', BI: 'Africa', CV: 'Africa', KH: 'Asia',
  CM: 'Africa', CA: 'Americas', CF: 'Africa', TD: 'Africa', CL: 'Americas',
  CN: 'Asia', CO: 'Americas', KM: 'Africa', CD: 'Africa', CG: 'Africa',
  CR: 'Americas', HR: 'Europe', CU: 'Americas', CY: 'Europe', CZ: 'Europe',
  DK: 'Europe', DJ: 'Africa', DM: 'Americas', DO: 'Americas', EC: 'Americas',
  EG: 'Africa', SV: 'Americas', GQ: 'Africa', ER: 'Africa', EE: 'Europe',
  SZ: 'Africa', ET: 'Africa', FJ: 'Oceania', FI: 'Europe', FR: 'Europe',
  GA: 'Africa', GM: 'Africa', GE: 'Asia', DE: 'Europe', GH: 'Africa',
  GR: 'Europe', GD: 'Americas', GT: 'Americas', GN: 'Africa', GW: 'Africa',
  GY: 'Americas', HT: 'Americas', HN: 'Americas', HU: 'Europe', IS: 'Europe',
  IN: 'Asia', ID: 'Asia', IR: 'Asia', IQ: 'Asia', IE: 'Europe', IL: 'Asia',
  IT: 'Europe', JM: 'Americas', JP: 'Asia', JO: 'Asia', KZ: 'Asia',
  KE: 'Africa', KI: 'Oceania', KP: 'Asia', KR: 'Asia', KW: 'Asia',
  KG: 'Asia', LA: 'Asia', LV: 'Europe', LB: 'Asia', LS: 'Africa',
  LR: 'Africa', LY: 'Africa', LI: 'Europe', LT: 'Europe', LU: 'Europe',
  MG: 'Africa', MW: 'Africa', MY: 'Asia', MV: 'Asia', ML: 'Africa',
  MT: 'Europe', MH: 'Oceania', MR: 'Africa', MU: 'Africa', MX: 'Americas',
  FM: 'Oceania', MD: 'Europe', MC: 'Europe', MN: 'Asia', ME: 'Europe',
  MA: 'Africa', MZ: 'Africa', MM: 'Asia', NA: 'Africa', NR: 'Oceania',
  NP: 'Asia', NL: 'Europe', NZ: 'Oceania', NI: 'Americas', NE: 'Africa',
  NG: 'Africa', MK: 'Europe', NO: 'Europe', OM: 'Asia', PK: 'Asia',
  PW: 'Oceania', PA: 'Americas', PG: 'Oceania', PY: 'Americas', PE: 'Americas',
  PH: 'Asia', PL: 'Europe', PT: 'Europe', QA: 'Asia', RO: 'Europe',
  RU: 'Europe', RW: 'Africa', KN: 'Americas', LC: 'Americas', VC: 'Americas',
  WS: 'Oceania', SM: 'Europe', ST: 'Africa', SA: 'Asia', SN: 'Africa',
  RS: 'Europe', SC: 'Africa', SL: 'Africa', SG: 'Asia', SK: 'Europe',
  SI: 'Europe', SB: 'Oceania', SO: 'Africa', ZA: 'Africa', SS: 'Africa',
  ES: 'Europe', LK: 'Asia', SD: 'Africa', SR: 'Americas', SE: 'Europe',
  CH: 'Europe', SY: 'Asia', TW: 'Asia', TJ: 'Asia', TZ: 'Africa',
  TH: 'Asia', TL: 'Asia', TG: 'Africa', TO: 'Oceania', TT: 'Americas',
  TN: 'Africa', TR: 'Asia', TM: 'Asia', TV: 'Oceania', UG: 'Africa',
  UA: 'Europe', AE: 'Asia', GB: 'Europe', US: 'Americas', UY: 'Americas',
  UZ: 'Asia', VU: 'Oceania', VE: 'Americas', VN: 'Asia', YE: 'Asia',
  ZM: 'Africa', ZW: 'Africa',
}

export function getContinent(code: string): string {
  return CONTINENT_MAP[code] ?? 'Other'
}

export const CONTINENTS = ['Africa', 'Asia', 'Europe', 'Americas', 'Oceania']

export const TERRITORY_NAME_TO_CODE: Record<string, string> = {
  'Kosovo': 'XK', 'Hong Kong': 'HK', 'Macao': 'MO', 'Macau': 'MO', 'Taiwan': 'TW',
  'Greenland': 'GL', 'Bermuda': 'BM', 'Gibraltar': 'GI', 'Puerto Rico': 'PR', 'Guam': 'GU',
  'Anguilla': 'AI', 'Aruba': 'AW', 'Curaçao': 'CW', 'Curacao': 'CW', 'Montserrat': 'MS',
  'Northern Mariana Islands': 'MP', 'Cook Islands': 'CK', 'French Polynesia': 'PF',
  'New Caledonia': 'NC', 'Niue': 'NU', 'Falkland Islands': 'FK', 'American Samoa': 'AS',
  'Wallis and Futuna': 'WF', 'Saint Pierre and Miquelon': 'PM', 'Sint Maarten': 'SX',
  'Turks and Caicos Islands': 'TC', 'British Virgin Islands': 'VG', 'Cayman Islands': 'KY',
  'U.S. Virgin Islands': 'VI', 'Faroe Islands': 'FO', 'French Guiana': 'GF',
  'Guadeloupe': 'GP', 'Martinique': 'MQ', 'Réunion': 'RE', 'Reunion': 'RE', 'Mayotte': 'YT',
}
