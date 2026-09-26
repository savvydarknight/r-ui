'use client'

import { useState, useRef, useLayoutEffect, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  text: string
}

const MARGIN = 8
const WIDTH = 280

let activeQuote: { close: () => void } | null = null

const QuoteIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" className="inline shrink-0">
    <path d="M7.17 6.06C4.68 8.15 3.5 10.5 3.5 13.06c0 2.7 1.9 4.44 4.13 4.44 1.87 0 3.2-1.36 3.2-3.16 0-1.65-1.1-2.9-2.66-3.1.28-1.5 1.4-2.9 3-3.9L7.17 6.06zm9.5 0c-2.49 2.09-3.67 4.44-3.67 7 0 2.7 1.9 4.44 4.13 4.44 1.87 0 3.2-1.36 3.2-3.16 0-1.65-1.1-2.9-2.66-3.1.28-1.5 1.4-2.9 3-3.9l-3.99-1.28z" />
  </svg>
)

export default function SourceQuote({ text }: Props) {
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, side: 'bottom' as 'top' | 'bottom', arrowLeft: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  function reposition() {
    const trigger = triggerRef.current
    const panel = panelRef.current
    if (!trigger || !panel) return
    const t = trigger.getBoundingClientRect()
    const p = panel.getBoundingClientRect()

    let left = t.left + t.width / 2 - p.width / 2
    left = Math.min(Math.max(left, MARGIN), window.innerWidth - p.width - MARGIN)

    const spaceBelow = window.innerHeight - t.bottom - MARGIN
    const spaceAbove = t.top - MARGIN
    const side: 'top' | 'bottom' = p.height <= spaceBelow || spaceBelow >= spaceAbove ? 'bottom' : 'top'
    const top = side === 'bottom' ? t.bottom + MARGIN : t.top - p.height - MARGIN

    const arrowLeft = Math.min(Math.max(t.left + t.width / 2 - left, 14), p.width - 14)

    setCoords({ top, left, side, arrowLeft })
    setReady(true)
  }

  useLayoutEffect(() => {
    if (!open) { setReady(false); return }
    reposition()
  }, [open])

  useLayoutEffect(() => {
    if (!open) return
    let frame = 0
    function onScrollOrResize() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(reposition)
    }
    window.addEventListener('scroll', onScrollOrResize, true)
    window.addEventListener('resize', onScrollOrResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScrollOrResize, true)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function toggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (open) {
      setOpen(false)
      return
    }
    activeQuote?.close()
    activeQuote = { close: () => setOpen(false) }
    setOpen(true)
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={toggle}
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full border transition-colors shrink-0 ${
          open ? 'bg-accent border-accent text-white' : 'border-border text-muted/70 hover:text-accent hover:border-accent/50'
        }`}
        title="View citation"
      >
        <QuoteIcon />
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <>
          <div onClick={(e) => { e.stopPropagation(); setOpen(false) }} style={{ position: 'fixed', inset: 0, zIndex: 98 }} />
          <div
            ref={panelRef}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: `min(${WIDTH}px, calc(100vw - ${MARGIN * 2}px))`,
              opacity: ready ? 1 : 0,
              zIndex: 100,
            }}
            className="p-3 bg-surface2 border border-border rounded-lg shadow-xl transition-opacity duration-150"
          >
            {coords.side === 'bottom' && (
              <span
                style={{ left: coords.arrowLeft }}
                className="absolute -top-[5px] w-2.5 h-2.5 bg-surface2 border-l border-t border-border rotate-45"
              />
            )}
            <p className="text-[10px] font-medium text-muted/70 uppercase tracking-wide mb-1">Citation</p>
            <p className="text-xs text-text/90 leading-relaxed italic">“{text}”</p>
            {coords.side === 'top' && (
              <span
                style={{ left: coords.arrowLeft }}
                className="absolute -bottom-[5px] w-2.5 h-2.5 bg-surface2 border-r border-b border-border rotate-45"
              />
            )}
          </div>
        </>,
        document.body
      )}
    </>
  )
}
