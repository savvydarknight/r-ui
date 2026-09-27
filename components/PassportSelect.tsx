'use client'

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import type { PassportOption } from '@/lib/types'
import { normalizeSearch } from '@/lib/utils'
import Button from './Button'
import FlagImg from './FlagImg'

interface PassportSelectProps {
  options: PassportOption[]
  value: string
  onChange: (code: string) => void
  placeholder?: string
  className?: string
  excludeCode?: string
}

let geoPromise: Promise<string | null> | null = null
function getGeoCountry(): Promise<string | null> {
  if (!geoPromise) {
    geoPromise = fetch('/api/geo')
      .then((r) => r.json())
      .then((d) => d.country ?? null)
      .catch(() => null)
  }
  return geoPromise
}

export default function PassportSelect({
  options,
  value,
  onChange,
  placeholder = 'Select passport…',
  className = '',
  excludeCode,
}: PassportSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(-1)
  const [geoCode, setGeoCode] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { getGeoCountry().then(setGeoCode) }, [])

  const available = excludeCode ? options.filter((o) => o.code !== excludeCode) : options
  const ordered = useMemo(() => {
    if (!geoCode) return available
    const match = available.find((o) => o.code === geoCode)
    if (!match) return available
    return [match, ...available.filter((o) => o.code !== geoCode)]
  }, [available, geoCode])
  const selected = available.find((o) => o.code === value)
  const filtered = query
    ? ordered.filter(
        (o) =>
          normalizeSearch(o.name).includes(normalizeSearch(query)) ||
          normalizeSearch(o.code).includes(normalizeSearch(query))
      )
    : ordered

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Reset active index when filtered changes
  useEffect(() => { setActiveIdx(-1) }, [filtered.length])

  // Scroll active item into view
  useEffect(() => {
    if (activeIdx < 0 || !listRef.current) return
    const item = listRef.current.children[activeIdx] as HTMLElement
    item?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') { setOpen(true); e.preventDefault() }
      return
    }
    if (e.key === 'Escape') { setOpen(false); e.preventDefault() }
    else if (e.key === 'ArrowDown') { setActiveIdx((i) => Math.min(i + 1, filtered.length - 1)); e.preventDefault() }
    else if (e.key === 'ArrowUp') { setActiveIdx((i) => Math.max(i - 1, 0)); e.preventDefault() }
    else if (e.key === 'Enter' && activeIdx >= 0) {
      const opt = filtered[activeIdx]
      if (opt) { onChange(opt.code); setOpen(false); setQuery('') }
      e.preventDefault()
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={() => { setOpen(!open); setQuery(''); setActiveIdx(-1) }}
        className="w-full flex items-center gap-2.5 px-4 py-[15.6px] bg-surface rounded-[17.28px] text-left text-sm hover:border-accent/60 focus:outline-none transition-colors"
      >
        {selected ? (
          <>
            <FlagImg code={selected.code} size={18} />
            <span className="text-text flex-1">{selected.name}</span>
            <span className="font-mono text-xs text-muted">{selected.code}</span>
          </>
        ) : (
          <span className="text-muted flex-1">{placeholder}</span>
        )}
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-surface rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <input
                ref={inputRef}
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-full px-3 py-2 pr-9 bg-bg rounded-lg text-sm text-text placeholder-muted focus:outline-none transition-colors"
              />
              {query && (
                <Button
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  variant="icon"
                  size="fill"
                  className="absolute inset-y-0 right-0 text-lg leading-none"
                  style={{ borderTopRightRadius: '0.5rem', borderBottomRightRadius: '0.5rem' }}
                >
                  ×
                </Button>
              )}
            </div>
          </div>
          <ul ref={listRef} className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted">No results</li>
            ) : (
              filtered.map((o, idx) => (
                <li key={o.code}>
                  <button
                    type="button"
                    onClick={() => { onChange(o.code); setOpen(false); setQuery('') }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      idx === activeIdx
                        ? 'bg-surface2 text-accent'
                        : o.code === value
                        ? 'bg-surface2 text-accent'
                        : 'text-text hover:bg-surface2'
                    }`}
                  >
                    <FlagImg code={o.code} size={16} />
                    <span className="flex-1 text-left">{o.name}</span>
                    {geoCode === o.code && !query && (
                      <span className="text-[10px] font-medium text-accent/80 border border-accent/30 rounded-full px-1.5 py-0.5">Recommended</span>
                    )}
                    <span className="font-mono text-xs text-muted">{o.code}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
