'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import FlagImg from './FlagImg'
import { normalizeSearch } from '@/lib/utils'
import type { CountryMap, InvestmentMigrationMap } from '@/lib/types'

interface Props {
  programs: InvestmentMigrationMap
  countries: CountryMap
}

type Filter = 'all' | 'citizenship' | 'residency'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'citizenship', label: 'Citizenship' },
  { key: 'residency', label: 'Residency' },
]

export default function MobilityList({ programs, countries }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    let entries = Object.entries(programs)
    if (filter !== 'all') {
      entries = entries.filter(([, list]) => list.some((p) => p.program_type === filter))
    }
    if (query) {
      const q = normalizeSearch(query)
      entries = entries.filter(([code]) => normalizeSearch(countries[code] ?? code).includes(q))
    }
    return entries.sort(([a], [b]) => (countries[a] ?? a).localeCompare(countries[b] ?? b))
  }, [programs, countries, filter, query])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 bg-surface rounded-xl w-fit">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                filter === key ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search country"
          className="px-3 py-1.5 text-sm bg-surface border border-border rounded-xl text-text placeholder:text-muted focus:outline-none focus:border-accent/50"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-2">
        {rows.map(([code, list]) => {
          const types = new Set(list.map((p) => p.program_type))
          return (
            <Link
              key={code}
              href={`/mobility/${code}`}
              className="flex items-center gap-3 px-4 py-3 border border-border rounded-xl hover:border-accent/50 transition-colors"
            >
              <FlagImg code={code} size={20} className="rounded" />
              <span className="text-sm font-medium text-text flex-1">{countries[code] ?? code}</span>
              <span className="text-xs text-muted">
                {types.has('citizenship') && types.has('residency')
                  ? 'CBI + RBI'
                  : types.has('citizenship')
                  ? 'CBI'
                  : 'RBI'}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
