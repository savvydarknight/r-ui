'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Button from './Button'

const MIN_SCALE = 1
const MAX_SCALE = 8
const DBLCLICK_SCALE = 2.5
const BUTTON_STEP = 2
const PAN_SPEED = 1.35

interface Props {
  children: React.ReactNode
  contentAspect: number
  className?: string
  style?: React.CSSProperties
}

interface Transform {
  scale: number
  x: number
  y: number
}

function coverSize(containerW: number, containerH: number, aspect: number) {
  const containerAspect = containerW / containerH
  if (containerAspect > aspect) {
    return { w: containerW, h: containerW / aspect }
  }
  return { w: containerH * aspect, h: containerH }
}

export default function ZoomPane({ children, contentAspect, className, style }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 })
  const [t, setT] = useState<Transform | null>(null)
  const transformRef = useRef<Transform>({ scale: 1, x: 0, y: 0 })
  const contentRef = useRef({ w: 0, h: 0 })
  const reducedMotionRef = useRef(false)

  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null)
  const panStart = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null)
  const movedFarRef = useRef(false)

  const pendingRef = useRef<Transform | null>(null)
  const rafRef = useRef<number | null>(null)
  function commit(next: Transform) {
    pendingRef.current = next
    if (rafRef.current != null) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null
      if (pendingRef.current) applyTransform(pendingRef.current)
    })
  }

  function applyTransform(next: Transform) {
    transformRef.current = next
    setT(next)
  }

  // Real spring physics (Hooke's law + damping), integrated per frame -
  // not a CSS easing curve. A single scalar progress p is driven from 0
  // toward 1 by the spring; since the spring is underdamped it overshoots
  // p past 1 before settling, which we use to extrapolate scale/x/y
  // slightly beyond the target for a genuine elastic snap.
  const SPRING_STIFFNESS = 170
  const SPRING_DAMPING = 20
  const SPRING_MASS = 1
  const springRef = useRef<{ raf: number; from: Transform; to: Transform; p: number; v: number } | null>(null)

  function cancelSpring() {
    if (springRef.current) {
      cancelAnimationFrame(springRef.current.raf)
      springRef.current = null
    }
  }

  function springTo(to: Transform) {
    cancelSpring()
    if (rafRef.current != null) { cancelAnimationFrame(rafRef.current); rafRef.current = null }
    pendingRef.current = null
    if (reducedMotionRef.current) {
      applyTransform(to)
      return
    }
    const from = transformRef.current
    const state = { raf: 0, from, to, p: 0, v: 0 }
    springRef.current = state
    let last = performance.now()
    const step = (now: number) => {
      if (springRef.current !== state) return
      const dt = Math.min((now - last) / 1000, 0.032)
      last = now
      const Fspring = -SPRING_STIFFNESS * (state.p - 1)
      const Fdamp = -SPRING_DAMPING * state.v
      const a = (Fspring + Fdamp) / SPRING_MASS
      state.v += a * dt
      state.p += state.v * dt
      const settled = Math.abs(state.v) < 0.001 && Math.abs(state.p - 1) < 0.001
      if (settled) {
        springRef.current = null
        applyTransform(to)
        return
      }
      applyTransform({
        scale: from.scale + (to.scale - from.scale) * state.p,
        x: from.x + (to.x - from.x) * state.p,
        y: from.y + (to.y - from.y) * state.p,
      })
      state.raf = requestAnimationFrame(step)
    }
    state.raf = requestAnimationFrame(step)
  }

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mq.matches
    const onChange = () => { reducedMotionRef.current = mq.matches }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => () => { if (rafRef.current != null) cancelAnimationFrame(rafRef.current); cancelSpring() }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    function update() {
      const w = el!.clientWidth
      const h = el!.clientHeight
      if (!w || !h) return
      setContainerSize({ w, h })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!containerSize.w || !containerSize.h) return
    const content = coverSize(containerSize.w, containerSize.h, contentAspect)
    contentRef.current = content
    setT((prev) => {
      const centered: Transform = {
        scale: 1,
        x: (containerSize.w - content.w) / 2,
        y: (containerSize.h - content.h) / 2,
      }
      const base = prev ?? centered
      const next = clamp(base, containerSize.w, containerSize.h)
      transformRef.current = next
      return next
    })
  }, [containerSize.w, containerSize.h, contentAspect])

  function clamp(next: Transform, containerW: number, containerH: number): Transform {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next.scale))
    const { w: contentW, h: contentH } = contentRef.current
    const maxX = 0
    const minX = Math.min(0, containerW - contentW * scale)
    const maxY = 0
    const minY = Math.min(0, containerH - contentH * scale)
    return {
      scale,
      x: Math.min(maxX, Math.max(minX, next.x)),
      y: Math.min(maxY, Math.max(minY, next.y)),
    }
  }

  function zoomAt(px: number, py: number, targetScale: number, animate: boolean, immediate = false) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, targetScale))
    const cur = transformRef.current
    const worldX = (px - cur.x) / cur.scale
    const worldY = (py - cur.y) / cur.scale
    const next = clamp(
      { scale, x: px - worldX * scale, y: py - worldY * scale },
      rect.width,
      rect.height
    )
    if (animate) springTo(next)
    else if (immediate) applyTransform(next)
    else commit(next)
  }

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

  function flushPending() {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (pendingRef.current) {
      applyTransform(pendingRef.current)
      pendingRef.current = null
    }
  }

  function onPointerDown(e: React.PointerEvent) {
    flushPending()
    cancelSpring()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    if (pointers.current.has(e.pointerId)) {
      pointers.current.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top })
      return
    }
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

  function movePointer(e: PointerEvent) {
    if (!pointers.current.has(e.pointerId)) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    pointers.current.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top })

    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = Array.from(pointers.current.values())
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const midX = (a.x + b.x) / 2
      const midY = (a.y + b.y) / 2
      const target = pinchStart.current.scale * (dist / Math.max(pinchStart.current.dist, 10))
      movedFarRef.current = true
      zoomAt(midX, midY, target, false)
      return
    }

    if (pointers.current.size === 1 && panStart.current) {
      const dx = (e.clientX - panStart.current.x) * PAN_SPEED
      const dy = (e.clientY - panStart.current.y) * PAN_SPEED
      if (Math.hypot(dx, dy) > 4) movedFarRef.current = true
      const next = clamp(
        { scale: transformRef.current.scale, x: panStart.current.tx + dx, y: panStart.current.ty + dy },
        rect.width,
        rect.height
      )
      commit(next)
    }
  }

  function upPointer(e: PointerEvent) {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values())
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: transformRef.current.scale }
      panStart.current = null
    } else if (pointers.current.size === 1) {
      flushPending()
      const [p] = Array.from(pointers.current.entries())
      panStart.current = { x: e.clientX, y: e.clientY, tx: transformRef.current.x, ty: transformRef.current.y }
      pinchStart.current = null
    } else if (pointers.current.size === 0) {
      panStart.current = null
      pinchStart.current = null
    }
  }

  useEffect(() => {
    window.addEventListener('pointermove', movePointer)
    window.addEventListener('pointerup', upPointer)
    window.addEventListener('pointercancel', upPointer)
    return () => {
      window.removeEventListener('pointermove', movePointer)
      window.removeEventListener('pointerup', upPointer)
      window.removeEventListener('pointercancel', upPointer)
    }
  }, [])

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
    const { w: containerW, h: containerH } = containerSize
    const content = contentRef.current
    springTo({ scale: 1, x: (containerW - content.w) / 2, y: (containerH - content.h) / 2 })
  }

  const pct = t ? Math.round(t.scale * 100) : 100

  return (
    <div className={`relative overflow-hidden ${className ?? ''}`} style={style}>
      <div
        ref={containerRef}
        className="absolute inset-0 touch-none select-none"
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onDoubleClick={onDoubleClick}
        onClickCapture={onClickCapture}
        style={{ cursor: t && t.scale > MIN_SCALE ? 'grab' : 'default' }}
      >
        {t && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: contentRef.current.w,
              height: contentRef.current.h,
              transform: `translate(${t.x}px, ${t.y}px) scale(${t.scale})`,
              transformOrigin: '0 0',
            }}
          >
            {children}
          </div>
        )}
      </div>

      <div className="absolute bottom-3 right-3 flex flex-col gap-1 z-20">
        <Button onClick={() => stepZoom(1)} aria-label="Zoom in" variant="iconFloat" size="md" className="text-base leading-none">
          +
        </Button>
        <Button onClick={() => stepZoom(-1)} aria-label="Zoom out" variant="iconFloat" size="md" className="text-base leading-none">
          −
        </Button>
        <Button onClick={reset} aria-label="Reset zoom" variant="iconFloat" size="md" className="text-[9px] font-medium">
          {pct}%
        </Button>
      </div>
    </div>
  )
}
