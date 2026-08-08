'use client'

import { useState } from 'react'
import type { TerritoryNote } from '@/lib/types'
import { normalizeSearch } from '@/lib/utils'
import ConditionText from './ConditionText'
import TerritoryFlag from './TerritoryFlag'

// Only names we can map to a real, verifiable ISO/flagcdn code with certainty.
// Everything else (Mount Athos, Kazakhstan special zones, Sudan/Darfur, disputed
// entities with no flag identity like Abkhazia/Somaliland, etc.) is left without
// a flag on purpose — no guessing.
const NAME_TO_CODE: Record<string, string> = {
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

interface Props {
  entries: TerritoryNote[]
  references?: Record<string, string>
}

export default function TerritoryNotes({ entries, references }: Props) {
  const [query, setQuery] = useState('')

  if (entries.length === 0) return null

  const q = normalizeSearch(query)
  const filtered = q
    ? entries.filter((e) => normalizeSearch(e.name).includes(q) || normalizeSearch(e.description).includes(q))
    : entries

  const byRegion = new Map<string, TerritoryNote[]>()
  for (const e of filtered) {
    const key = e.region || 'Other'
    if (!byRegion.has(key)) byRegion.set(key, [])
    byRegion.get(key)!.push(e)
  }

  return (
    <section className="space-y-4 pt-8 border-t border-border">
      <div>
        <h2 className="text-lg font-semibold text-text">Dependent, disputed, or restricted territories</h2>
        <p className="text-xs text-muted mt-1">
          Not independent countries — shown for reference only, excluded from scores and rankings.
        </p>
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search territories…"
        className="w-full px-4 py-2.5 bg-surface rounded-2xl text-sm text-text placeholder-muted focus:outline-none transition-colors"
      />
      {filtered.length === 0 ? (
        <p className="text-sm text-muted">No territories match "{query}".</p>
      ) : (
        Array.from(byRegion.entries()).map(([region, items]) => (
          <div key={region} className="space-y-2">
            <h3 className="text-xs font-medium text-muted uppercase tracking-wide">{region}</h3>
            <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
              {items.map((item, i) => (
                <div key={i} className="p-3">
                  <p className="text-sm font-medium text-text flex items-center gap-2">
                    {NAME_TO_CODE[item.name] && <TerritoryFlag code={NAME_TO_CODE[item.name]} size={16} />}
                    {item.name}
                  </p>
                  <ConditionText notes={item.description} sourceUrl={item.source_url} footnoteIds={item.footnote_ids} references={references} />
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  )
}
