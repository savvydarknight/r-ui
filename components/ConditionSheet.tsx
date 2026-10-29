'use client'

import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import ConditionText from './ConditionText'
import FlagImg from './FlagImg'
import StatusBadge from './StatusBadge'
import Button from './Button'
import { demonym } from '@/lib/utils'
import type { Route } from '@/lib/types'

interface Props {
  notes: string
  sourceUrl?: string
  reciprocity?: string
  footnoteIds?: string
  references?: Record<string, string>
  countryCode?: string
  countryName?: string
  status?: Route['status']
  days?: string
  display?: string
  stayDisplay?: string
  travelAdvisory?: string
  viaCode?: string
  onClose: () => void
}

const DISMISS_DISTANCE = 90
const DISMISS_VELOCITY = 0.6
const VELOCITY_WINDOW_MS = 80

export default function ConditionSheet({ notes, sourceUrl, reciprocity, footnoteIds, references, countryCode, countryName, status, days, display, stayDisplay, travelAdvisory, viaCode, onClose }: Props) {
  const [visible, setVisible] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [closing, setClosing] = useState(false)
  const [snapBack, setSnapBack] = useState(false)
  const startY = useRef(0)
  const history = useRef<{ t: number; y: number }[]>([])
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true))
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  function dismiss() {
    setClosing(true)
    setVisible(false)
    setTimeout(onClose, 260)
  }

  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== 'touch') return
    if ((e.target as HTMLElement).closest('button, a')) return
    setSnapBack(false)
    setDragging(true)
    startY.current = e.clientY
    history.current = [{ t: performance.now(), y: e.clientY }]
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return
    const now = performance.now()
    const clampedY = Math.max(e.clientY - startY.current, 0) + startY.current
    history.current.push({ t: now, y: clampedY })
    while (history.current.length > 2 && now - history.current[0].t > VELOCITY_WINDOW_MS) {
      history.current.shift()
    }
    const delta = e.clientY - startY.current
    setDragY(Math.max(delta, 0))
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!dragging) return
    setDragging(false)

    const now = performance.now()
    const clampedY = Math.max(e.clientY - startY.current, 0) + startY.current
    history.current.push({ t: now, y: clampedY })
    while (history.current.length > 2 && now - history.current[0].t > VELOCITY_WINDOW_MS) {
      history.current.shift()
    }

    let velocityNow = 0
    const hist = history.current
    if (hist.length >= 2) {
      const first = hist[0]
      const last = hist[hist.length - 1]
      const dt = last.t - first.t
      if (dt > 0) velocityNow = (last.y - first.y) / dt
    }

    if (dragY > DISMISS_DISTANCE || velocityNow > DISMISS_VELOCITY) {
      dismiss()
    } else {
      setSnapBack(true)
      setDragY(0)
    }
  }

  const progress = Math.min(dragY / 400, 1)
  const isLong = notes.length > 300

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end md:items-center md:justify-center">
      <div
        onClick={dismiss}
        style={{ opacity: visible ? Math.max(1 - progress, 0.15) : 0 }}
        className={`absolute inset-0 bg-black/60 ${dragging ? '' : 'transition-opacity duration-300'}`}
      />
      <div
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragging
            ? 'none'
            : closing
            ? 'transform 260ms cubic-bezier(0.4, 0, 1, 1)'
            : snapBack
            ? 'transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1)'
            : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative w-full ${isLong ? 'md:w-[550px]' : 'md:w-[440px]'} max-h-[80vh] md:max-h-[70vh] bg-surface2 border border-border rounded-t-2xl md:rounded-2xl shadow-xl flex flex-col ${
          visible ? 'translate-y-0 md:opacity-100' : 'translate-y-full md:translate-y-2 md:opacity-0'
        }`}
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ touchAction: 'none' }}
          className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-border cursor-grab"
        >
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Conditions</p>
          <Button onClick={dismiss} variant="icon" size="sm" className="text-xl leading-none">×</Button>
        </div>
        <div ref={contentRef} className="overflow-y-auto px-5 pb-5 pt-3" style={{ touchAction: 'pan-y' }}>
          {countryCode && (
            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-border/60">
              <FlagImg code={countryCode} size={18} className="rounded-sm" />
              <span className="text-sm font-semibold text-text">{countryName ?? countryCode}</span>
              {status && <StatusBadge status={status} days={days} label={display} stayDisplay={stayDisplay} />}
              {travelAdvisory && (
                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-black text-white">
                  {travelAdvisory}
                </span>
              )}
              {reciprocity && (
                <span
                  className={
                    "ml-auto inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium " +
                    (reciprocity === "Yes"
                      ? "text-[#3fb950]"
                      : "text-[#f85149]")
                  }
                >
                  {reciprocity === "Yes" ? "Reciprocity" : "No reciprocity"}
                </span>
              )}
            </div>
          )}
          {viaCode && (
            <p className="flex items-center gap-1.5 pb-3 text-xs text-muted">
              Using your <FlagImg code={viaCode} size={12} className="rounded-sm" /> {demonym(viaCode)} passport
            </p>
          )}
          {!countryCode && travelAdvisory && (
            <span className="flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-black text-white mb-3">
              {travelAdvisory}
            </span>
          )}
          <ConditionText notes={notes} sourceUrl={sourceUrl} reciprocity={countryCode ? undefined : reciprocity} footnoteIds={footnoteIds} references={references} />
        </div>
      </div>
    </div>,
    document.body
  )
}
