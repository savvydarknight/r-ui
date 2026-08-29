'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import FlagImg from './FlagImg'
import { normalizeSearch } from '@/lib/utils'
import type { CountryMap, InvestmentMigrationMap } from '@/lib/types'

interface Props {
  branch: 'citizenship' | 'residency'
  programs: InvestmentMigrationMap
  countries: CountryMap
}

type SortKey = 'investment' | 'processing'

function processingMonths(s: string): number {
  const m = s.match(/(\d+)/g)
  if (!m) return 999
  return Math.min(...m.map(Number))
}

export default function MobilityLedger({ branch, programs, countries }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('investment')

  const rows = useMemo(() => {
    let entries = Object.entries(programs).map(([code, list]) => ({
      code,
      program: list[0],
    }))
    if (query) {
      const q = normalizeSearch(query)
      entries = entries.filter(({ code }) => normalizeSearch(countries[code] ?? code).includes(q))
    }
    entries.sort((a, b) =>
      sort === 'investment'
        ? Number(a.program.min_investment) - Number(b.program.min_investment)
        : processingMonths(a.program.processing_time) - processingMonths(b.program.processing_time)
    )
    return entries
  }, [programs, countries, query, sort])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1 p-1 bg-surface rounded-xl w-fit">
          {(['investment', 'processing'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSort(key)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                sort === key ? 'bg-accent/15 text-accent' : 'text-muted hover:text-text'
              }`}
            >
              {key === 'investment' ? 'By investment' : 'By speed'}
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
        {rows.map(({ code, program }) => (
          <Link
            key={code}
            href={`/mobility/${branch}/${code}`}
            className="flex items-center gap-3 px-4 py-3 border border-border rounded-xl hover:border-accent/50 transition-colors"
          >
            <FlagImg code={code} size={20} className="rounded" />
            <span className="text-sm font-medium text-text flex-1 truncate">{countries[code] ?? code}</span>
            <span className="text-xs text-muted shrink-0">
              {program.currency} {Number(program.min_investment).toLocaleString()}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
