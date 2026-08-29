'use client'

import { useState, useRef, useEffect } from 'react'

interface Source {
  url: string
  label?: string
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function faviconUrl(url: string): string {
  return `https://www.google.com/s2/favicons?domain=${hostname(url)}&sz=32`
}

export default function SourceCite({ sources }: { sources: Source[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpenIdx(null)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  if (sources.length === 0) return null

  return (
    <div ref={ref} className="inline-flex flex-col gap-1 align-middle ml-1.5 relative">
      {sources.map((s, i) => (
        <div key={i} className="relative inline-block">
          <button
            type="button"
            onClick={() => setOpenIdx(openIdx === i ? null : i)}
            className="w-4 h-4 rounded-sm overflow-hidden border border-border hover:border-accent/50 transition-colors align-middle"
            aria-label={`Source: ${hostname(s.url)}`}
          >
            <img src={faviconUrl(s.url)} alt="" width={16} height={16} />
          </button>

          {openIdx === i && (
            <div className="absolute z-10 left-1/2 -translate-x-1/2 top-full mt-1.5 px-3 py-2 bg-surface border border-border rounded-lg shadow-lg whitespace-nowrap">
              <div className="text-xs text-muted">{s.label ?? hostname(s.url)}</div>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline"
              >
                Visit source ↗
              </a>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
