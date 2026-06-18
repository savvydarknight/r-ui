'use client'

import { useState, useRef, useEffect } from 'react'
import type { PassportOption } from '@/lib/types'
import FlagImg from './FlagImg'

interface PassportSelectProps {
  options: PassportOption[]
  value: string
  onChange: (code: string) => void
  placeholder?: string
  className?: string
}

export default function PassportSelect({
  options,
  value,
  onChange,
  placeholder = 'Select passport…',
  className = '',
}: PassportSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  const selected = options.find((o) => o.code === value)
  const filtered = query
    ? options.filter(
        (o) =>
          o.name.toLowerCase().includes(query.toLowerCase()) ||
          o.code.toLowerCase().includes(query.toLowerCase())
      )
    : options

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => { setOpen(!open); setQuery('') }}
        className="w-full flex items-center gap-2.5 px-4 py-3 bg-[#161b22] border border-[#30363d] rounded-xl text-left text-sm hover:border-[#2f81f7]/60 focus:outline-none focus:border-[#2f81f7] transition-colors"
      >
        {selected ? (
          <>
            <FlagImg code={selected.code} size={18} />
            <span className="text-[#e6edf3] flex-1">{selected.name}</span>
            <span className="font-mono text-xs text-[#7d8590]">{selected.code}</span>
          </>
        ) : (
          <span className="text-[#7d8590] flex-1">{placeholder}</span>
        )}
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
          <div className="p-2 border-b border-[#30363d]">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:border-[#2f81f7] transition-colors"
            />
          </div>
          <ul className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-sm text-[#7d8590]">No results</li>
            ) : (
              filtered.map((o) => (
                <li key={o.code}>
                  <button
                    type="button"
                    onClick={() => { onChange(o.code); setOpen(false); setQuery('') }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[#21262d] transition-colors ${
                      o.code === value ? 'bg-[#21262d] text-[#2f81f7]' : 'text-[#e6edf3]'
                    }`}
                  >
                    <FlagImg code={o.code} size={16} />
                    <span className="flex-1 text-left">{o.name}</span>
                    <span className="font-mono text-xs text-[#7d8590]">{o.code}</span>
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
      className={`text-[#7d8590] transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
