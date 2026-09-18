'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const MIN_SCALE = 1
const MAX_SCALE = 8
const DBLCLICK_SCALE = 2.5
const BUTTON_STEP = 1.5

interface Props {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

interface Transform {
  scale: number
  x: number
  y: number
}

export default function ZoomPane({ children, className, style }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [t, setT] = useState<Transform>({ scale: 1, x: 0, y: 0 })
  const transformRef = useRef(t)
  transformRef.current = t

  const [animated, setAnimated] = useState(false)
  const animTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reducedMotionRef = useRef(false)

  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null)
  const panStart = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null)
  const movedFarRef = useRef(false)

  // Batch every wheel/drag/pinch-driven transform update into at most one
  // React state commit per animation frame. Trackpad wheel and pointermove
  // can both fire far faster than the display refreshes; without this a
  // fast scroll or drag causes a re-render per event instead of per frame,
  // which is wasted main-thread work (and battery) for no visible gain.
  const pendingRef = useRef<Transform | null>(null)
  const rafRef = useRef<number | null>(null)
  function commit(next: Transform) {
    pendingRef.current = next
    if (rafRef.current != null) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      if (pendingRef.current) setT(pendingRef.current)
    })
  }

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mq.matches
    const onChange = () => { reducedMotionRef.current = mq.matches }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => () => { if (rafRef.current != null) cancelAnimationFrame(rafRef.current) }, [])

  function clamp(next: Transform, containerW: number, containerH: number): Transform {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next.scale))
    const maxX = 0
    const minX = Math.min(0, containerW - containerW * scale)
    const maxY = 0
    const minY = Math.min(0, containerH - containerH * scale)
    return {
      scale,
      x: Math.min(maxX, Math.max(minX, next.x)),
      y: Math.min(maxY, Math.max(minY, next.y)),
    }
  }

  function zoomAt(px: number, py: number, targetScale: number, animate: boolean, immediate = false) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const cur = transformRef.current
    const worldX = (px - cur.x) / cur.scale
    const worldY = (py - cur.y) / cur.scale
    const next = clamp(
      { scale: targetScale, x: px - worldX * targetScale, y: py - worldY * targetScale },
      rect.width,
      rect.height
    )
    if (animate) triggerAnimated()
    if (immediate) setT(next)
    else commit(next)
  }

  function triggerAnimated() {
    if (reducedMotionRef.current) return
    setAnimated(true)
    if (animTimer.current) clearTimeout(animTimer.current)
    animTimer.current = setTimeout(() => setAnimated(false), 320)
  }

  useEffect(() => () => { if (animTimer.current) clearTimeout(animTimer.current) }, [])

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const factor = Math.exp(-e.deltaY * 0.0016)
    const target = Math.min(MAX_SCALE, Math.max(MIN_SCALE, transformRef.current.scale * factor))
    zoomAt(px, py, target, false)
  }, [])

  function onPointerDown(e: React.PointerEvent) {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    pointers.current.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top })
    movedFarRef.current = false

    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values())
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: transformRef.current.scale }
      panStart.current = null
    } else if (pointers.current.size === 1) {
      panStart.current = { x: e.clientX, y: e.clientY, tx: transformRef.current.x, ty: transformRef.current.y }
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    pointers.current.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top })

    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = Array.from(pointers.current.values())
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const midX = (a.x + b.x) / 2
      const midY = (a.y + b.y) / 2
      const target = pinchStart.current.scale * (dist / pinchStart.current.dist)
      movedFarRef.current = true
      zoomAt(midX, midY, target, false)
      return
    }

    if (pointers.current.size === 1 && panStart.current) {
      if (transformRef.current.scale <= MIN_SCALE) return
      const dx = e.clientX - panStart.current.x
      const dy = e.clientY - panStart.current.y
      if (Math.hypot(dx, dy) > 4) movedFarRef.current = true
      const next = clamp(
        { scale: transformRef.current.scale, x: panStart.current.tx + dx, y: panStart.current.ty + dy },
        rect.width,
        rect.height
      )
      commit(next)
    }
  }

  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 1) {
      const [p] = Array.from(pointers.current.entries())
      panStart.current = { x: e.clientX, y: e.clientY, tx: transformRef.current.x, ty: transformRef.current.y }
      pinchStart.current = null
    } else if (pointers.current.size === 0) {
      panStart.current = null
      pinchStart.current = null
    }
  }

  function onClickCapture(e: React.MouseEvent) {
    if (movedFarRef.current) {
      e.stopPropagation()
      movedFarRef.current = false
    }
  }

  function onDoubleClick(e: React.MouseEvent) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const target = transformRef.current.scale > MIN_SCALE + 0.01 ? MIN_SCALE : DBLCLICK_SCALE
    zoomAt(px, py, target, true)
  }

  function stepZoom(dir: 1 | -1) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const target = dir === 1
      ? Math.min(MAX_SCALE, transformRef.current.scale * BUTTON_STEP)
      : Math.max(MIN_SCALE, transformRef.current.scale / BUTTON_STEP)
    zoomAt(rect.width / 2, rect.height / 2, target, true)
  }

  function reset() {
    if (rafRef.current != null) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    pendingRef.current = null
    triggerAnimated()
    setT({ scale: 1, x: 0, y: 0 })
  }

  const pct = Math.round(t.scale * 100)

  return (
    <div className={`relative overflow-hidden ${className ?? ''}`} style={style}>
      <div
        ref={containerRef}
        className="absolute inset-0 touch-none select-none"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        onClickCapture={onClickCapture}
        style={{ cursor: t.scale > MIN_SCALE ? 'grab' : 'default' }}
      >
        <div
          style={{
            transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})`,
            transformOrigin: '0 0',
            transition: animated ? 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
            width: '100%',
            height: '100%',
          }}
        >
          {children}
        </div>
      </div>

      <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-20">
        <button
          type="button"
          onClick={() => stepZoom(1)}
          aria-label="Zoom in"
          className="w-7 h-7 flex items-center justify-center rounded-md border border-border bg-surface2/90 backdrop-blur-sm text-muted hover:text-text transition-colors text-base leading-none"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => stepZoom(-1)}
          aria-label="Zoom out"
          className="w-7 h-7 flex items-center justify-center rounded-md border border-border bg-surface2/90 backdrop-blur-sm text-muted hover:text-text transition-colors text-base leading-none"
        >
          −
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label="Reset zoom"
          className="w-7 h-7 flex items-center justify-center rounded-md border border-border bg-surface2/90 backdrop-blur-sm text-muted hover:text-text transition-colors text-[9px] font-medium"
        >
          {pct}%
        </button>
      </div>
    </div>
  )
}
