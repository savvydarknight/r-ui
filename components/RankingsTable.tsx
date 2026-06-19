'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import FlagImg from './FlagImg'
import { STATUS_COLORS, getContinent, CONTINENTS } from '@/lib/utils'
import type { RankEntry, CountryMap, StatusCounts } from '@/lib/types'

interface RankRow extends RankEntry {
  counts: StatusCounts
}

interface Props {
  rows: RankRow[]
  countries: CountryMap
}

type SortKey = 'rank' | 'score' | 'vf' | 'vo' | 'ev' | 'et' | 'vr'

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
      const q = query.toLowerCase()
      result = result.filter(
        (r) =>
          (countries[r.passport] ?? r.passport).toLowerCase().includes(q) ||
          r.passport.toLowerCase().includes(q)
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
        className={`flex items-center gap-1 hover:text-[#e6edf3] transition-colors ${active ? 'text-[#2f81f7]' : 'text-[#7d8590]'}`}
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
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search country or code…"
          className="flex-1 px-4 py-2.5 bg-[#161b22] border border-[#30363d] rounded-xl text-sm text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:border-[#2f81f7] transition-colors"
        />
      </div>

      <div className="flex gap-2 mb-2 overflow-x-auto scrollbar-hide">
        {REGION_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-[#2f81f7] text-white'
                : 'bg-[#161b22] border border-[#30363d] text-[#7d8590] hover:text-[#e6edf3] hover:border-[#7d8590]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-[#30363d]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-[#161b22] border-b border-[#30363d]">
            <tr>
              <th className="px-4 py-3 text-left"><SortBtn k="rank" label="#" /></th>
              <th className="px-4 py-3 text-left text-[#7d8590] font-medium">Flag</th>
              <th className="px-4 py-3 text-left text-[#7d8590] font-medium">Country</th>
              <th className="px-4 py-3 text-right"><SortBtn k="score" label="Score" /></th>
              <th className="px-4 py-3 text-right"><SortBtn k="vf" label="VF" /></th>
              <th className="px-4 py-3 text-right"><SortBtn k="vo" label="VOA" /></th>
              <th className="px-4 py-3 text-right"><SortBtn k="ev" label="eVisa" /></th>
              <th className="px-4 py-3 text-right"><SortBtn k="et" label="ETA" /></th>
              <th className="px-4 py-3 text-right"><SortBtn k="vr" label="Req'd" /></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.passport}
                className="border-b border-[#30363d]/50 hover:bg-[#21262d] transition-colors cursor-pointer group"
                onClick={() => router.push(`/passport/${row.passport}`)}
              >
                <td className="px-4 py-3 font-mono text-[#7d8590] text-xs">{row.rank}</td>
                <td className="px-4 py-3"><FlagImg code={row.passport} size={18} /></td>
                <td className="px-4 py-3 text-[#e6edf3] group-hover:text-[#2f81f7] transition-colors font-medium">
                  {countries[row.passport] ?? row.passport}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-[#e6edf3]">{row.score}</td>
                <td className="px-4 py-3 text-right text-[#3fb950]">{row.counts.vf}</td>
                <td className="px-4 py-3 text-right text-[#d29922]">{row.counts.vo}</td>
                <td className="px-4 py-3 text-right text-[#a371f7]">{row.counts.ev}</td>
                <td className="px-4 py-3 text-right text-[#58a6ff]">{row.counts.et}</td>
                <td className="px-4 py-3 text-right text-[#f85149]">{row.counts.vr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden">
        <div className="flex items-center gap-3 px-1 pb-1 text-[10px] text-[#7d8590] justify-end">
          <span className="text-[#3fb950]">VF</span>
          <span className="text-[#d29922]">VOA</span>
          <span className="text-[#a371f7]">eVisa</span>
          <span className="text-[#58a6ff]">ETA</span>
          <span className="text-[#f85149]">Req</span>
        </div>
        <div className="border-t border-[#30363d]">
        {filtered.map((row) => (
          <Link
            key={row.passport}
            href={`/passport/${row.passport}`}
            className="flex items-center gap-3 p-4 border-b border-[#30363d] last:border-b-0 transition-colors"
          >
            <span className="font-mono text-xs text-[#7d8590] w-8 shrink-0">#{row.rank}</span>
            <FlagImg code={row.passport} size={20} />
            <div className="flex-1 min-w-0 flex items-baseline gap-2">
              <span className="text-sm font-medium text-[#e6edf3] truncate">{countries[row.passport] ?? row.passport}</span>
              <span className="text-xs text-[#7d8590] shrink-0">Score {row.score}</span>
            </div>
            <div className="flex items-center gap-2 text-xs shrink-0">
              <span className="text-[#3fb950]">{row.counts.vf}</span>
              <span className="text-[#d29922]">{row.counts.vo}</span>
              <span className="text-[#a371f7]">{row.counts.ev}</span>
              <span className="text-[#58a6ff]">{row.counts.et}</span>
              <span className="text-[#f85149]">{row.counts.vr}</span>
            </div>
          </Link>
        ))}
        </div>
      </div>
    </div>
  )
}
