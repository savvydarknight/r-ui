'use client'

import { useState, useRef, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import ConditionText from './ConditionText'

interface Props {
  notes: string
  sourceUrl?: string
}

const MARGIN = 8
const WIDTH = 340

export default function InfoPopover({ notes, sourceUrl }: Props) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [ready, setReady] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    if (!open) {
      setReady(false)
      return
    }
    const trigger = triggerRef.current
    const panel = panelRef.current
    if (!trigger || !panel) return

    const triggerRect = trigger.getBoundingClientRect()
    const panelRect = panel.getBoundingClientRect()

    let left = triggerRect.right - panelRect.width
    left = Math.min(Math.max(left, MARGIN), window.innerWidth - panelRect.width - MARGIN)

    const spaceBelow = window.innerHeight - triggerRect.bottom - MARGIN
    const spaceAbove = triggerRect.top - MARGIN
    let top: number

    if (panelRect.height <= spaceBelow) {
      top = triggerRect.bottom + MARGIN
    } else if (panelRect.height <= spaceAbove) {
      top = triggerRect.top - panelRect.height - MARGIN
    } else {
      top = spaceAbove >= spaceBelow ? MARGIN : window.innerHeight - panelRect.height - MARGIN
    }

    top = Math.min(Math.max(top, MARGIN), window.innerHeight - panelRect.height - MARGIN)

    setCoords({ top, left })
    setReady(true)
  }, [open, notes])

  useLayoutEffect(() => {
    if (!open) return
    function close() {
      setOpen(false)
      setPinned(false)
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  function show() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }

  function scheduleHide() {
    if (pinned) return
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  useLayoutEffect(() => {
    if (!pinned) return
    function onDocClick(e: MouseEvent) {
      if (triggerRef.current?.contains(e.target as Node) || panelRef.current?.contains(e.target as Node)) return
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
          ref={panelRef}
          onMouseEnter={show}
          onMouseLeave={scheduleHide}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: `min(${WIDTH}px, calc(100vw - ${MARGIN * 2}px))`,
            maxHeight: `calc(100vh - ${MARGIN * 2}px)`,
            opacity: ready ? 1 : 0,
            zIndex: 60,
          }}
          className="overflow-y-auto p-4 bg-surface2 border border-border rounded-xl shadow-xl transition-opacity"
        >
          <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1.5">Conditions</p>
          <ConditionText notes={notes} sourceUrl={sourceUrl} />
        </div>,
        document.body
      )}
    </>
  )
}
