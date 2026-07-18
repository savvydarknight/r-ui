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
const OUTSIDE_CLOSE_MS = 400

let activePopover: { el: HTMLElement; close: () => void } | null = null

export default function InfoPopover({ notes, sourceUrl }: Props) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [ready, setReady] = useState(false)
  const [fading, setFading] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const outsideCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function reposition() {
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
  }

  useLayoutEffect(() => {
    if (!open) {
      setReady(false)
      return
    }
    reposition()
  }, [open, notes])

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

  function clearAllTimers() {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current)
    if (outsideCloseTimer.current) clearTimeout(outsideCloseTimer.current)
  }

  function show() {
    clearAllTimers()
    setFading(false)
    setOpen(true)
  }

  function scheduleHoverClose() {
    if (pinned) return
    hoverCloseTimer.current = setTimeout(() => setOpen(false), 120)
  }

  function closeNow() {
    clearAllTimers()
    setOpen(false)
    setPinned(false)
    setFading(false)
    if (activePopover?.el === triggerRef.current) activePopover = null
  }

  function requestOutsideClose() {
    if (outsideCloseTimer.current) clearTimeout(outsideCloseTimer.current)
    setFading(true)
    outsideCloseTimer.current = setTimeout(() => {
      setOpen(false)
      setPinned(false)
      setFading(false)
    }, OUTSIDE_CLOSE_MS)
  }

  useLayoutEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeNow()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        onClick={(e) => {
          e.stopPropagation()
          const next = !pinned
          if (next) {
            if (activePopover && activePopover.el !== triggerRef.current) activePopover.close()
            if (triggerRef.current) activePopover = { el: triggerRef.current, close: closeNow }
            setPinned(true)
            show()
          } else {
            closeNow()
          }
        }}
        onMouseEnter={show}
        onMouseLeave={scheduleHoverClose}
        className="relative z-[56] -m-2 p-2"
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
        <>
          {pinned && (
            <div
              onClick={(e) => { e.stopPropagation(); requestOutsideClose() }}
              style={{ position: 'fixed', inset: 0, zIndex: 55 }}
            />
          )}
          <div
            ref={panelRef}
            onMouseEnter={() => { clearAllTimers(); setFading(false) }}
            onMouseLeave={scheduleHoverClose}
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
          </div>
        </>,
        document.body
      )}
    </>
  )
}
