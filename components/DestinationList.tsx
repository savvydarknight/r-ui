'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Route, CountryMap } from '@/lib/types'
import { STATUS_LABELS, normalizeSearch } from '@/lib/utils'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'
import ConditionText from './ConditionText'
import ConditionSheet from './ConditionSheet'

const LONG_NOTES_THRESHOLD = 280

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
  const router = useRouter()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(50)
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined)
  const [loadingMore, setLoadingMore] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [sheetCode, setSheetCode] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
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
      const q = normalizeSearch(query)
      result = result.filter((r) => {
        const code = mode === 'destination' ? r.destination : r.passport
        const name = countries[code] ?? code
        return normalizeSearch(name).includes(q) || normalizeSearch(code).includes(q)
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

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        setShown((s) => {
          if (s >= filtered.length) return s
          setLoadingMore(true)
          setTimeout(() => {
            setShown((prev) => Math.min(prev + PAGE, filtered.length))
            setLoadingMore(false)
          }, 350)
          return s
        })
      },
      { rootMargin: '400px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [filtered.length])

  const visible = filtered.slice(0, shown)

  function handleInfoClick(code: string, notes: string) {
    if (notes.length > LONG_NOTES_THRESHOLD) {
      setSheetCode(code)
      return
    }
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }

  const sheetRoute = sheetCode ? visible.find((r) => (mode === 'destination' ? r.destination : r.passport) === sheetCode) : null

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
        className="border border-border rounded-xl overflow-hidden lg:overflow-y-auto"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <div className="divide-y divide-border">
  {visible.map((route) => {
    const code = mode === 'destination' ? route.destination : route.passport
    const name = countries[code] ?? code
    const isOpen = expanded.has(code)
    return (
      <div key={code}>
        <div
          onClick={() => router.push(`/passport/${code}`)}
          className="flex items-center gap-3 px-4 py-3 hover:bg-surface transition-colors group cursor-pointer"
        >
          <FlagImg code={code} size={18} />
          <div className="flex-1 min-w-0">
            <Link
              href={`/country/${code}`}
              onClick={(e) => e.stopPropagation()}
              className="text-sm text-text hover:text-accent hover:underline transition-colors font-medium"
            >
              {name}
            </Link>
          </div>
          {route.notes && (
            <button
              onClick={(e) => { e.stopPropagation(); handleInfoClick(code, route.notes!) }}
              className={`w-5 h-5 flex items-center justify-center rounded-full border transition-colors shrink-0 ${
                isOpen ? 'bg-accent border-accent text-white' : 'border-border text-muted hover:text-text'
              }`}
              title="View conditions"
            >
              <span className="text-[11px] font-medium leading-none">i</span>
            </button>
          )}
          <StatusBadge status={route.status} days={route.days} />
        </div>
        {isOpen && route.notes && (
          <div className="px-4 pb-3 pl-[46px] -mt-1">
            <ConditionText notes={route.notes} sourceUrl={route.sourceUrl} />
          </div>
        )}
      </div>
    )
  })}
        </div>
        {sheetRoute && sheetRoute.notes && (
          <ConditionSheet notes={sheetRoute.notes} sourceUrl={sheetRoute.sourceUrl} onClose={() => setSheetCode(null)} />
        )}

        {(shown < filtered.length || loadingMore) && (
          <div ref={sentinelRef} className="flex items-center justify-center py-5 border-t border-border">
            <span className="w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-muted py-8 text-center">No results</p>
      )}
    </div>
  )
}
