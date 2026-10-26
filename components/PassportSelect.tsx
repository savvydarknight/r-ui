'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import type { PassportOption } from '@/lib/types'
import { normalizeSearch } from '@/lib/utils'
import FlagImg from './FlagImg'

interface PassportSelectProps {
  options: PassportOption[]
  value: string
  onChange: (code: string) => void
  placeholder?: string
  className?: string
  excludeCode?: string
  slow?: boolean
}

const KEYBOARD_DELAY = 500
const CLOSE_DELAY = 250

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
  slow = false,
}: PassportSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(-1)
  const [geoCode, setGeoCode] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const launchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  function delayed() {
    return slow && typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  }

  function finishClose() {
    closeTimer.current = null
    setOpen(false)
    setQuery('')
    setActiveIdx(-1)
  }

  function close() {
    if (closeTimer.current) return
    if (!delayed()) { finishClose(); return }
    inputRef.current?.blur()
    closeTimer.current = setTimeout(finishClose, CLOSE_DELAY)
  }

  function launch() {
    if (launchTimer.current) clearTimeout(launchTimer.current)
    launchTimer.current = setTimeout(() => {
      setOpen(true)
      setQuery('')
      setActiveIdx(-1)
    }, 160)
  }

  useEffect(() => () => {
    if (launchTimer.current) clearTimeout(launchTimer.current)
    if (focusTimer.current) clearTimeout(focusTimer.current)
    if (closeTimer.current) clearTimeout(closeTimer.current)
  }, [])

  useEffect(() => {
    if (!open) return
    if (!delayed()) { inputRef.current?.focus(); return }
    focusTimer.current = setTimeout(() => inputRef.current?.focus(), KEYBOARD_DELAY)
    return () => { if (focusTimer.current) clearTimeout(focusTimer.current) }
  }, [open, slow])

  function pick(code: string) {
    onChange(code)
    close()
  }

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => { setActiveIdx(-1) }, [filtered.length])

  useEffect(() => {
    if (activeIdx < 0 || !listRef.current) return
    const item = listRef.current.children[activeIdx] as HTMLElement
    item?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') { launch(); e.preventDefault() }
      return
    }
    if (e.key === 'Escape') { close(); e.preventDefault() }
    else if (e.key === 'ArrowDown') { setActiveIdx((i) => Math.min(i + 1, filtered.length - 1)); e.preventDefault() }
    else if (e.key === 'ArrowUp') { setActiveIdx((i) => Math.max(i - 1, 0)); e.preventDefault() }
    else if (e.key === 'Enter' && activeIdx >= 0) {
      const opt = filtered[activeIdx]
      if (opt) pick(opt.code)
      e.preventDefault()
    }
  }

  return (
    <div ref={ref} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={launch}
        className="w-full flex items-center gap-2.5 px-4 py-[15.6px] bg-surface rounded-[17.28px] text-left text-sm hover:bg-surface2 outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] transition-colors"
      >
        {selected ? (
          <>
            <FlagImg code={selected.code} size={18} />
            <span className="text-text flex-1 truncate">{selected.name}</span>
            <span className="font-mono text-xs text-muted">{selected.code}</span>
          </>
        ) : (
          <span className="text-muted flex-1">{placeholder}</span>
        )}
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div
          onClick={close}
          className={`fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm ${slow ? 'animate-veil-slow' : 'animate-veil'}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md bg-surface rounded-2xl shadow-2xl shadow-black/60 overflow-hidden ${slow ? 'animate-panel-slow' : 'animate-panel'}`}
          >
            <div className="flex items-center gap-3 px-5 py-4">
              <SearchIcon />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or passport code…"
                className="flex-1 bg-transparent text-[15px] text-text placeholder-muted focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="w-5 h-5 rounded-full flex items-center justify-center text-muted hover:text-text outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] transition-colors"
                >
                  ×
                </button>
              )}
            </div>
            <div className="h-px bg-border/60" />
            <ul ref={listRef} className="max-h-[min(60vh,420px)] overflow-y-auto scrollbar-hide py-2">
              {filtered.length === 0 ? (
                <li className="px-5 py-10 text-center text-sm text-muted">No matches for "{query}"</li>
              ) : (
                filtered.map((o, idx) => {
                  const isActive = idx === activeIdx
                  const isSelected = o.code === value
                  return (
                    <li key={o.code}>
                      <button
                        type="button"
                        onClick={() => pick(o.code)}
                        onMouseEnter={() => setActiveIdx(idx)}
                        className={`group relative w-full flex items-center gap-3 pl-5 pr-4 py-3 text-sm transition-colors outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] ${
                          isActive || isSelected ? 'bg-surface2' : 'hover:bg-surface2/60'
                        }`}
                      >
                        <span
                          className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[2px] rounded-full bg-accent transition-opacity ${
                            isSelected ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                        <FlagImg code={o.code} size={20} className="rounded-[3px]" />
                        <span className={`flex-1 text-left truncate ${isSelected ? 'text-accent' : 'text-text'}`}>{o.name}</span>
                        <span className="font-mono text-xs text-muted">{o.code}</span>
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
            <div className="flex items-center gap-4 px-5 py-3 border-t border-border/60 text-[11px] text-muted">
              <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd>Navigate</span>
              <span className="flex items-center gap-1.5"><Kbd>↵</Kbd>Select</span>
              <span className="flex items-center gap-1.5"><Kbd>Esc</Kbd>Close</span>
            </div>
          </div>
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
      className={`text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
    >
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="text-muted flex-shrink-0">
      <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17 17L13.5 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded bg-surface2 text-[10px] font-mono text-muted">
      {children}
    </kbd>
  )
}
