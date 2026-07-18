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
const AUTO_DISMISS_MS = 1200
const FADE_MS = 300

export default function InfoPopover({ notes, sourceUrl }: Props) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [ready, setReady] = useState(false)
  const [fading, setFading] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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

  function clearTimers() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    if (autoTimer.current) clearTimeout(autoTimer.current)
    if (fadeTimer.current) clearTimeout(fadeTimer.current)
  }

  function armAutoDismiss() {
    if (autoTimer.current) clearTimeout(autoTimer.current)
    if (fadeTimer.current) clearTimeout(fadeTimer.current)
    autoTimer.current = setTimeout(() => {
      setFading(true)
      fadeTimer.current = setTimeout(() => {
        setOpen(false)
        setPinned(false)
        setFading(false)
      }, FADE_MS)
    }, AUTO_DISMISS_MS)
  }

  function show() {
    clearTimers()
    setFading(false)
    setOpen(true)
    armAutoDismiss()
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
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [pinned])

  useLayoutEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setPinned(false); setOpen(false) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        onClick={(e) => { e.stopPropagation(); const next = !pinned; setPinned(next); if (next) show(); else setOpen(false) }}
        onMouseEnter={show}
        onMouseLeave={scheduleHide}
        className="relative -m-2 p-2"
        title="View conditions"
      >
        <span
          className={`w-5 h-5 flex items-center justify-center rounded-full border transition-colors shrink-0 ${
            open ? 'bg-accent border-accent text-white' : 'border-border text-muted hover:text-text'
          }`}
        >
          <span className="text-[11px] font-medium leading-none">i</span>
        </span>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div
          ref={panelRef}
          onMouseEnter={() => { clearTimers(); setFading(false) }}
          onMouseLeave={scheduleHide}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: `min(${WIDTH}px, calc(100vw - ${MARGIN * 2}px))`,
            maxHeight: `calc(100vh - ${MARGIN * 2}px)`,
            opacity: ready && !fading ? 1 : 0,
            zIndex: 60,
          }}
          className="overflow-y-auto p-4 bg-surface2 border border-border rounded-xl shadow-xl transition-opacity duration-300"
        >
          <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1.5">Conditions</p>
          <ConditionText notes={notes} sourceUrl={sourceUrl} />
        </div>,
        document.body
      )}
    </>
  )
}
