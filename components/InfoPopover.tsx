'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import ConditionText from './ConditionText'

interface Props {
  notes: string
  sourceUrl?: string
}

export default function InfoPopover({ notes, sourceUrl }: Props) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, flip: false })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function computeCoords() {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const width = 320
    const flip = rect.bottom + 160 > window.innerHeight
    const left = Math.min(Math.max(rect.left - width + rect.width, 8), window.innerWidth - width - 8)
    const top = flip ? rect.top - 8 : rect.bottom + 8
    setCoords({ top, left, flip })
  }

  function show() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    computeCoords()
    setOpen(true)
  }

  function scheduleHide() {
    if (pinned) return
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  useEffect(() => {
    if (!pinned) return
    function onDocClick(e: MouseEvent) {
      if (triggerRef.current?.contains(e.target as Node)) return
      setPinned(false)
      setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setPinned(false); setOpen(false) }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [pinned])

  useEffect(() => {
    if (!open) return
    function onScroll() { computeCoords() }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        onClick={(e) => { e.stopPropagation(); const next = !pinned; setPinned(next); if (next) show(); else setOpen(false) }}
        onMouseEnter={show}
        onMouseLeave={scheduleHide}
        className={`w-5 h-5 flex items-center justify-center rounded-full border transition-colors shrink-0 ${
          open ? 'bg-accent border-accent text-white' : 'border-border text-muted hover:text-text'
        }`}
        title="View conditions"
      >
        <span className="text-[11px] font-medium leading-none">i</span>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div
          onMouseEnter={show}
          onMouseLeave={scheduleHide}
          style={{ position: 'fixed', top: coords.flip ? undefined : coords.top, bottom: coords.flip ? window.innerHeight - coords.top : undefined, left: coords.left, width: 320, zIndex: 60 }}
          className="p-4 bg-surface2 border border-border rounded-xl shadow-xl"
        >
          <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1.5">Conditions</p>
          <ConditionText notes={notes} sourceUrl={sourceUrl} />
        </div>,
        document.body
      )}
    </>
  )
}
