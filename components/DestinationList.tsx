'use client'

import { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import type { Route, CountryMap, ReferencesMap } from '@/lib/types'
import { STATUS_LABELS, normalizeSearch, visibleNotesLength } from '@/lib/utils'
import StatusBadge, { LONG_BADGE_THRESHOLD } from './StatusBadge'
import FlagImg from './FlagImg'
import TerritoryFlag from './TerritoryFlag'
import InfoPopover from './InfoPopover'
import ConditionSheet from './ConditionSheet'
import Button from './Button'

const LONG_NOTES_THRESHOLD = 280
const HIGHLIGHT_MS = 1200

interface Props {
  routes: Route[]
  countries: CountryMap
  mode: 'destination' | 'passport'
  references?: ReferencesMap
  imageMode?: 'cover' | 'flag'
}

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'vf', label: 'Visa Free' },
  { key: 'vo', label: 'VOA' },
  { key: 'ev', label: 'eVisa' },
  { key: 'et', label: 'ETA' },
  { key: 'vr', label: 'Required' },
]

function isBackNavigation() {
  if (typeof performance === 'undefined') return false
  const entries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  return entries[0]?.type === 'back_forward'
}

export default function DestinationList({ routes, countries, mode, references, imageMode = 'cover' }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const storageKey = `dl-scroll:${pathname}:${mode}`

  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState<number>(() => {
    if (typeof window === 'undefined' || !isBackNavigation()) return 50
    try {
      const raw = sessionStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw).shown as number) ?? 50 : 50
    } catch {
      return 50
    }
  })
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined)
  const [loadingMore, setLoadingMore] = useState(false)
  const [sheetCode, setSheetCode] = useState<string | null>(null)
  const [highlightCode, setHighlightCode] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didMountFilters = useRef(false)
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
    if (!didMountFilters.current) {
      didMountFilters.current = true
      return
    }
    setShown(50)
  }, [tab, query])

  useLayoutEffect(() => {
    if (!isBackNavigation()) return
    try {
      const raw = sessionStorage.getItem(storageKey)
      if (!raw) return
      const { scrollTop } = JSON.parse(raw)
      if (typeof scrollTop !== 'number') return
      if (containerRef.current) containerRef.current.scrollTop = scrollTop
      else window.scrollTo(0, scrollTop)
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    function save() {
      const scrollTop = containerRef.current?.scrollTop ?? window.scrollY
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ shown, scrollTop }))
      } catch {}
    }
    const target = containerRef.current
    target?.addEventListener('scroll', save)
    window.addEventListener('scroll', save)
    save()
    return () => {
      target?.removeEventListener('scroll', save)
      window.removeEventListener('scroll', save)
    }
  }, [shown, storageKey])

  const loadingRef = useRef(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        if (loadingRef.current) return
        setShown((s: number) => {
          if (s >= filtered.length) return s
          loadingRef.current = true
          setLoadingMore(true)
          timeoutRef.current = setTimeout(() => {
            setShown((prev: number) => Math.min(prev + PAGE, filtered.length))
            setLoadingMore(false)
            loadingRef.current = false
            timeoutRef.current = null
          }, 350)
          return s
        })
      },
      { rootMargin: '400px' }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      loadingRef.current = false
      setLoadingMore(false)
    }
  }, [filtered.length])

  const visible = filtered.slice(0, shown)

  const sheetRoute = sheetCode ? visible.find((r) => (mode === 'destination' ? r.destination : r.passport) === sheetCode) : null

  function closeSheet() {
    setSheetCode((prev) => {
      if (prev) {
        setHighlightCode(prev)
        if (highlightTimer.current) clearTimeout(highlightTimer.current)
        highlightTimer.current = setTimeout(() => setHighlightCode(null), HIGHLIGHT_MS)
      }
      return null
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {TABS.map(({ key, label }) => (
          <Button key={key} onClick={() => setTab(key)} variant="chip" size="sm" active={tab === key} className="shrink-0">
            {label} <span className="opacity-70">({counts[key] ?? 0})</span>
          </Button>
        ))}
      </div>

      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          width="16" height="16" viewBox="0 0 16 16" fill="none"
        >
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M11.5 11.5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${mode === 'destination' ? 'destination' : 'passport'}…`}
          className="w-full pl-11 pr-11 py-2.5 bg-surface rounded-2xl text-sm text-text placeholder-muted focus:outline-none transition-colors"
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

      <div
        ref={containerRef}
        className="border border-border rounded-xl overflow-hidden lg:overflow-y-auto"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <div className="divide-y divide-border">
  {visible.map((route) => {
    const code = mode === 'destination' ? route.destination : route.passport
    const name = countries[code] ?? code
    const isLong = route.notes ? visibleNotesLength(route.notes) > LONG_NOTES_THRESHOLD : false
    const longBadge = !!route.display && route.display.length > LONG_BADGE_THRESHOLD
    const badge = <StatusBadge status={route.status} days={route.days} label={route.display} stayDisplay={route.stayDisplay} />
    return (
      <div
        key={code}
        onClick={() => router.push(`/passport/${code}`)}
        className={`flex gap-3 px-4 py-3 hover:bg-surface transition-colors group cursor-pointer ${
          longBadge ? 'items-start' : 'items-center'
        } ${highlightCode === code ? 'bg-surface2' : ''}`}
      >
        <span className={longBadge ? 'flex h-5 shrink-0 items-center' : 'contents'}>
          {imageMode === 'flag' ? <TerritoryFlag code={code} size={18} /> : <FlagImg code={code} size={18} />}
        </span>
        <div className={longBadge ? 'min-w-0 shrink-0 max-w-[55%] leading-5' : 'flex-1 min-w-0'}>
          <Link
            href={`/country/${code}`}
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-text hover:text-accent hover:underline transition-colors font-medium"
          >
            {name}
          </Link>
        </div>
        {route.notes && (
          isLong ? (
            <button
              onClick={(e) => { e.stopPropagation(); setSheetCode(code) }}
              className="relative -m-2 p-2"
              title="View conditions"
            >
              <span className="w-5 h-5 flex items-center justify-center rounded-full border border-border text-muted hover:text-text transition-colors shrink-0">
                <span className="text-[11px] font-medium leading-none">i</span>
              </span>
            </button>
          ) : (
            <div className="flex" onClick={(e) => e.stopPropagation()}>
              <InfoPopover notes={route.notes} sourceUrl={route.sourceUrl} reciprocity={route.reciprocity} footnoteIds={route.footnoteIds} references={references?.[route.passport]} travelAdvisory={route.travelAdvisory} />
            </div>
          )
        )}
        {longBadge ? <div className="flex-1 min-w-0 pt-0.5 text-left">{badge}</div> : badge}
      </div>
    )
  })}
        </div>
        {sheetRoute && sheetRoute.notes && (
          <ConditionSheet
            notes={sheetRoute.notes}
            sourceUrl={sheetRoute.sourceUrl}
            reciprocity={sheetRoute.reciprocity}
            footnoteIds={sheetRoute.footnoteIds}
            references={references?.[sheetRoute.passport]}
            travelAdvisory={sheetRoute.travelAdvisory}
            onClose={closeSheet}
          />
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
