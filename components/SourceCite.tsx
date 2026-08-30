'use client'

import { useState, useRef, useLayoutEffect } from 'react'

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

const MARGIN = 8
const GAP = 6

function SourceButton({ source }: { source: Source }) {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open || !btnRef.current || !tipRef.current) return

    function place() {
      const btn = btnRef.current!.getBoundingClientRect()
      const tip = tipRef.current!.getBoundingClientRect()

      let top = btn.top - tip.height - GAP
      if (top < MARGIN) top = btn.bottom + GAP

      let left = btn.left + btn.width / 2 - tip.width / 2
      left = Math.min(Math.max(left, MARGIN), window.innerWidth - tip.width - MARGIN)

      setPos({ top, left })
    }

    place()
    window.addEventListener('scroll', place, { passive: true, capture: true })
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    function onClickOutside(e: MouseEvent) {
      if (
        btnRef.current && !btnRef.current.contains(e.target as Node) &&
        tipRef.current && !tipRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [open])

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-block w-4 h-4 rounded-sm overflow-hidden border border-border hover:border-accent/50 transition-colors align-middle"
        aria-label={`Source: ${hostname(source.url)}`}
      >
        <img src={faviconUrl(source.url)} alt="" width={16} height={16} />
      </button>

      {open && (
        <div
          ref={tipRef}
          className="fixed z-50 px-3 py-2 bg-surface border border-border rounded-lg shadow-lg whitespace-nowrap"
          style={{
            top: pos?.top ?? -9999,
            left: pos?.left ?? -9999,
            visibility: pos ? 'visible' : 'hidden',
          }}
        >
          <div className="text-xs text-muted">{source.label ?? hostname(source.url)}</div>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-accent hover:underline"
          >
            Visit source ↗
          </a>
        </div>
      )}
    </>
  )
}

export default function SourceCite({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null
  return (
    <span className="inline-flex flex-row gap-1 align-middle ml-1.5">
      {sources.map((s, i) => (
        <SourceButton key={i} source={s} />
      ))}
    </span>
  )
}
