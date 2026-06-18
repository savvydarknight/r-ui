import type { Route, StatusCounts } from './types'

export function flagImg(code: string): string {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`
}

export const STATUS_LABELS: Record<string, string> = {
  vf: 'Visa Free',
  vo: 'On Arrival',
  ev: 'eVisa',
  et: 'ETA',
  vr: 'Visa Required',
}

export const STATUS_COLORS: Record<string, string> = {
  vf: '#3fb950',
  vo: '#d29922',
  ev: '#a371f7',
  et: '#58a6ff',
  vr: '#f85149',
}

export const STATUS_BG: Record<string, string> = {
  vf: 'bg-[#3fb950]/10 text-[#3fb950] border-[#3fb950]/20',
  vo: 'bg-[#d29922]/10 text-[#d29922] border-[#d29922]/20',
  ev: 'bg-[#a371f7]/10 text-[#a371f7] border-[#a371f7]/20',
  et: 'bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/20',
  vr: 'bg-[#f85149]/10 text-[#f85149] border-[#f85149]/20',
}

export function countRoutesByStatus(routes: Route[]): StatusCounts {
  return routes.reduce(
    (acc, r) => {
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
