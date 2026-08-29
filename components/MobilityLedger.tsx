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
  accent: string
}

type SortKey = 'investment' | 'processing'

function processingMonths(s: string): number {
  const m = s.match(/(\d+)/g)
  if (!m) return 999
  return Math.min(...m.map(Number))
}

export default function MobilityLedger({ branch, programs, countries, accent }: Props) {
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between border-b border-border pb-4">
        <div className="flex gap-4 text-xs tracking-widest uppercase">
          {(['investment', 'processing'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSort(key)}
              className={`pb-1 border-b transition-colors ${
                sort === key ? `border-current` : 'border-transparent text-muted hover:text-text'
              }`}
              style={sort === key ? { color: accent, borderColor: accent } : undefined}
            >
              {key === 'investment' ? 'By investment' : 'By speed'}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search country"
          className="px-3 py-1.5 text-sm bg-transparent border-b border-border text-text placeholder:text-muted focus:outline-none w-full sm:w-56"
          style={{ borderColor: undefined }}
        />
      </div>

      <div>
        {rows.map(({ code, program }, i) => (
          <Link
            key={code}
            href={`/mobility/${branch}/${code}`}
            className="group flex items-center gap-4 py-4 border-b border-border transition-colors hover:bg-surface/60"
          >
            <span className="w-7 font-mono text-xs text-muted shrink-0">{String(i + 1).padStart(2, '0')}</span>
            <FlagImg code={code} size={28} className="rounded shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-serif text-lg text-text truncate">{countries[code] ?? code}</div>
              <div className="text-xs text-muted truncate">{program.program_name}</div>
            </div>
            <div className="hidden sm:block text-right shrink-0">
              <div className="font-mono text-sm text-text">
                {program.currency} {Number(program.min_investment).toLocaleString()}
              </div>
              <div className="font-mono text-xs text-muted">{program.processing_time}</div>
            </div>
            <span
              className="text-lg shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: accent }}
            >
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
