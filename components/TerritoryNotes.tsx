'use client'

import { useState } from 'react'
import type { TerritoryNote } from '@/lib/types'
import { normalizeSearch, TERRITORY_NAME_TO_CODE } from '@/lib/utils'
import Button from './Button'
import ConditionText from './ConditionText'
import TerritoryFlag from './TerritoryFlag'

interface Props {
  entries: TerritoryNote[]
  passportName: string
  references?: Record<string, string>
}

export default function TerritoryNotes({ entries, passportName, references }: Props) {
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
          Visa requirements for {passportName} passport holders for visits to various territories, disputed areas, partially recognised countries, and restricted zones.
        </p>
      </div>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search territories…"
          className="w-full px-4 py-2.5 pr-11 bg-surface rounded-2xl text-sm text-text placeholder-muted focus:outline-none transition-colors"
        />
        {query && (
          <Button
            onClick={() => setQuery('')}
            aria-label="Clear search"
            variant="icon"
            size="fill"
            className="absolute inset-y-0 right-0 text-lg leading-none"
          >
            ×
          </Button>
        )}
      </div>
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
                    {TERRITORY_NAME_TO_CODE[item.name] && <TerritoryFlag code={TERRITORY_NAME_TO_CODE[item.name]} size={16} />}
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
