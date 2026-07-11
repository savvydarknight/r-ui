'use client'

import { useState, useMemo, useEffect } from 'react'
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
  { key: 'vo', label: 'VOA' },
  { key: 'ev', label: 'eVisa' },
  { key: 'et', label: 'ETA' },
  { key: 'vr', label: 'Required' },
]

export default function DestinationList({ routes, countries, mode }: Props) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(50)
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined)
  const PAGE = 50

  useEffect(() => {
    function update() {
      if (window.innerWidth < 1024) {
        setMaxHeight(undefined)
        return
      }
      const column = document.getElementById('passport-first-column')
      const columnHeight = column?.offsetHeight ?? 0
      setMaxHeight(Math.max(columnHeight, window.innerHeight))
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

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
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 ${
              tab === key
                ? 'bg-accent text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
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
        className="w-full px-4 py-2.5 bg-surface rounded-2xl text-sm text-text placeholder-muted focus:outline-none transition-colors"
      />

      <div
        className="border border-border rounded-xl divide-y divide-border overflow-hidden lg:overflow-y-auto"
        style={maxHeight ? { maxHeight } : undefined}
      >
  {visible.map((route) => {
    const code = mode === 'destination' ? route.destination : route.passport
    const name = countries[code] ?? code
    const href = mode === 'destination' ? `/country/${code}` : `/passport/${code}`
    return (
      <Link
        key={code}
        href={href}
        className="flex items-center gap-3 px-4 py-3 hover:bg-surface transition-colors group"
      >
              <FlagImg code={code} size={18} />
              <div className="flex-1 min-w-0">
                <span className="text-sm text-text group-hover:text-accent transition-colors font-medium">{name}</span>
              </div>
              <StatusBadge status={route.status} days={route.days} />
            </Link>
          )
        })}
      </div>

      {shown < filtered.length && (
        <button
          onClick={() => setShown((s) => s + PAGE)}
          className="w-full py-2.5 bg-surface border border-border rounded-xl text-sm text-muted hover:text-text hover:border-accent/40 transition-colors"
        >
          Show more ({filtered.length - shown} remaining)
        </button>
      )}

      {filtered.length === 0 && (
        <p className="text-sm text-muted py-8 text-center">No results</p>
      )}
    </div>
  )
}
