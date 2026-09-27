'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import FlagImg from './FlagImg'
import Button from './Button'
import { STATUS_COLORS, getContinent, CONTINENTS, normalizeSearch } from '@/lib/utils'
import type { RankEntry, CountryMap, StatusCounts } from '@/lib/types'

interface RankRow extends RankEntry {
  counts: StatusCounts
}

interface Props {
  rows: RankRow[]
  countries: CountryMap
}

type SortKey = 'rank' | 'score' | 'vf' | 'vo' | 'ev' | 'et' | 'vr' | 'ar'

const MOBILE_COLS: { key: keyof StatusCounts; label: string; color: string }[] = [
  { key: 'vf', label: 'VF', color: 'text-status-vf' },
  { key: 'vo', label: 'VOA', color: 'text-status-vo' },
  { key: 'ev', label: 'eVisa', color: 'text-status-ev' },
  { key: 'et', label: 'ETA', color: 'text-status-et' },
  { key: 'vr', label: 'Req', color: 'text-status-vr' },
  { key: 'ar', label: 'Ref', color: 'text-status-ar' },
]
const MOBILE_GRID = 'grid grid-cols-[28px_30px_38px_26px_28px_22px] gap-x-2 ml-auto'
const REGION_FILTERS = ['All', 'Top 10', ...CONTINENTS]

export default function RankingsTable({ rows, countries }: Props) {
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: 'rank', asc: true })
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const router = useRouter()

  const filtered = useMemo(() => {
    let result = rows
    if (filter === 'Top 10') result = result.filter((r) => r.rank <= 10)
    else if (filter === 'Top 50') result = result.filter((r) => r.rank <= 50)
    else if (CONTINENTS.includes(filter)) result = result.filter((r) => getContinent(r.passport) === filter)
    if (query) {
      const q = normalizeSearch(query)
      result = result.filter(
        (r) =>
          normalizeSearch(countries[r.passport] ?? r.passport).includes(q) ||
          normalizeSearch(r.passport).includes(q)
      )
    }
    return [...result].sort((a, b) => {
      const av = sort.key === 'rank' ? a.rank : sort.key === 'score' ? a.score : a.counts[sort.key as keyof StatusCounts]
      const bv = sort.key === 'rank' ? b.rank : sort.key === 'score' ? b.score : b.counts[sort.key as keyof StatusCounts]
      return sort.asc ? av - bv : bv - av
    })
  }, [rows, filter, query, sort, countries])

  function toggleSort(key: SortKey) {
    setSort((prev) => (prev.key === key ? { key, asc: !prev.asc } : { key, asc: false }))
  }

  function SortBtn({ k, label }: { k: SortKey; label: string }) {
    const active = sort.key === k
    return (
      <button
        onClick={() => toggleSort(k)}
        className={`inline-flex items-center gap-1 hover:text-text transition-colors ${active ? 'text-accent' : 'text-muted'}`}
      >
        {label}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d={sort.asc || !active ? 'M5 2L8 6H2L5 2Z' : 'M5 8L8 4H2L5 8Z'} fill="currentColor" />
        </svg>
      </button>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country or code…"
            className="w-full px-4 py-2.5 pr-11 bg-surface rounded-xl text-sm text-text placeholder-muted focus:outline-none transition-colors"
          />
          {query && (
            <Button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              variant="icon"
              size="fill"
              className="absolute inset-y-0 right-0 text-lg leading-none"
              style={{ borderTopRightRadius: '0.75rem', borderBottomRightRadius: '0.75rem' }}
            >
              ×
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-2 mb-2 overflow-x-auto scrollbar-hide">
        {REGION_FILTERS.map((f) => (
          <Button key={f} onClick={() => setFilter(f)} variant="chip" size="sm" active={filter === f}>
            {f}
          </Button>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="sticky top-14 bg-surface border-b border-border">
            <tr>
              <th className="px-4 py-3 text-left"><SortBtn k="rank" label="#" /></th>
              <th className="px-4 py-3 text-left text-muted font-medium">Flag</th>
              <th className="px-4 py-3 text-left text-muted font-medium">Country</th>
              <th className="px-4 py-3 text-left"><SortBtn k="score" label="Score" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="vf" label="VF" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="vo" label="VOA" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="ev" label="eVisa" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="et" label="ETA" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="vr" label="Req'd" /></th>
              <th className="px-4 py-3 text-left"><SortBtn k="ar" label="Ref" /></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.passport}
                className="border-b border-border/50 hover:bg-surface2 transition-colors cursor-pointer group"
                onClick={() => router.push(`/passport/${row.passport}`)}
              >
                <td className="px-4 py-3 font-mono text-muted text-xs">{row.rank}</td>
                <td className="px-4 py-3"><FlagImg code={row.passport} size={18} /></td>
                <td className="px-4 py-3 font-medium">
                  <Link
                    href={`/country/${row.passport}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-text hover:text-accent hover:underline transition-colors"
                  >
                    {countries[row.passport] ?? row.passport}
                  </Link>
                </td>
                <td className="px-4 py-3 text-left font-semibold text-text">{Math.round(row.score)}</td>
                <td className="px-4 py-3 text-left text-status-vf">{row.counts.vf}</td>
                <td className="px-4 py-3 text-left text-status-vo">{row.counts.vo}</td>
                <td className="px-4 py-3 text-left text-status-ev">{row.counts.ev}</td>
                <td className="px-4 py-3 text-left text-status-et">{row.counts.et}</td>
                <td className="px-4 py-3 text-left text-status-vr">{row.counts.vr}</td>
                <td className="px-4 py-3 text-left text-status-ar">{row.counts.ar}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden">
        <div className="sticky top-14 z-30 bg-bg flex items-center gap-3 px-4 py-2 border-b border-border">
          <span className="w-8 shrink-0" />
          <span className="w-5 shrink-0" />
          <span className="flex-1" />
          <div className={MOBILE_GRID}>
            {MOBILE_COLS.map(({ key, label, color }) => (
              <span key={key} className={`text-[10px] text-left ${color}`}>{label}</span>
            ))}
          </div>
        </div>
        {filtered.map((row) => (
          <div
            key={row.passport}
            onClick={() => router.push(`/passport/${row.passport}`)}
            className="flex items-center gap-3 p-4 border-b border-border last:border-b-0 transition-colors cursor-pointer active:bg-surface2"
          >
            <span className="font-mono text-xs text-muted w-8 shrink-0">{row.rank}</span>
            <FlagImg code={row.passport} size={20} />
            <div className="flex-1 min-w-0 flex items-baseline gap-2">
              <Link
                href={`/country/${row.passport}`}
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-medium text-text hover:text-accent hover:underline truncate transition-colors"
              >
                {countries[row.passport] ?? row.passport}
              </Link>
              <span className="text-xs text-muted shrink-0">Score {Math.round(row.score)}</span>
            </div>
            <div className={`${MOBILE_GRID} text-xs shrink-0`}>
              {MOBILE_COLS.map(({ key, color }) => (
                <span key={key} className={`text-left ${color}`}>{row.counts[key]}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
