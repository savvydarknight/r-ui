'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import type { Route, CountryMap } from '@/lib/types'
import { STATUS_LABELS } from '@/lib/utils'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'

interface Props {
  routes: Route[]
  countries: CountryMap
  mode: 'destination' | 'passport'
}

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'vf', label: 'Visa Free' },
  { key: 'vo', label: 'On Arrival' },
  { key: 'ev', label: 'eVisa' },
  { key: 'et', label: 'ETA' },
  { key: 'vr', label: 'Required' },
]

export default function DestinationList({ routes, countries, mode }: Props) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(50)
  const PAGE = 50

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: routes.length, vf: 0, vo: 0, ev: 0, et: 0, vr: 0 }
    routes.forEach((r) => { c[r.status] = (c[r.status] ?? 0) + 1 })
    return c
  }, [routes])

  const filtered = useMemo(() => {
    setShown(50)
    let result = tab === 'all' ? routes : routes.filter((r) => r.status === tab)
    if (query) {
      const q = query.toLowerCase()
      result = result.filter((r) => {
        const code = mode === 'destination' ? r.destination : r.passport
        const name = countries[code] ?? code
        return name.toLowerCase().includes(q) || code.toLowerCase().includes(q)
      })
    }
    return [...result].sort((a, b) => {
      const codeA = mode === 'destination' ? a.destination : a.passport
      const codeB = mode === 'destination' ? b.destination : b.passport
      const nameA = countries[codeA] ?? codeA
      const nameB = countries[codeB] ?? codeB
      return nameA.localeCompare(nameB)
    })
  }, [routes, tab, query, mode, countries])

  const visible = filtered.slice(0, shown)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === key
                ? 'bg-[#2f81f7] text-white'
                : 'bg-[#161b22] border border-[#30363d] text-[#7d8590] hover:text-[#e6edf3]'
            }`}
          >
            {label} <span className="opacity-70">({counts[key] ?? 0})</span>
          </button>
        ))}
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${mode === 'destination' ? 'destination' : 'passport'}…`}
        className="w-full px-4 py-2.5 bg-[#161b22] border border-[#30363d] rounded-xl text-sm text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:border-[#2f81f7] transition-colors"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        {visible.map((route) => {
          const code = mode === 'destination' ? route.destination : route.passport
          const name = countries[code] ?? code
          const href = mode === 'destination' ? `/country/${code}` : `/passport/${code}`
          return (
            <Link
              key={code}
              href={href}
              className="flex items-center gap-3 px-4 py-3 bg-[#161b22] border border-[#30363d] rounded-xl hover:border-[#2f81f7]/50 transition-colors group"
            >
              <FlagImg code={code} size={18} />
              <div className="flex-1 min-w-0">
                <span className="text-sm text-[#e6edf3] group-hover:text-[#2f81f7] transition-colors font-medium">{name}</span>
                <span className="font-mono text-xs text-[#7d8590] ml-2">{code}</span>
              </div>
              <StatusBadge status={route.status} days={route.days} />
            </Link>
          )
        })}
      </div>

      {shown < filtered.length && (
        <button
          onClick={() => setShown((s) => s + PAGE)}
          className="w-full py-2.5 bg-[#161b22] border border-[#30363d] rounded-xl text-sm text-[#7d8590] hover:text-[#e6edf3] hover:border-[#2f81f7]/40 transition-colors"
        >
          Show more ({filtered.length - shown} remaining)
        </button>
      )}

      {filtered.length === 0 && (
        <p className="text-sm text-[#7d8590] py-8 text-center">No results</p>
      )}
    </div>
  )
}
