'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Route } from '@/lib/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { statusOrder } from '@/lib/theme'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'

interface GeoFeature {
  code: string
  d: string
}

interface GeoData {
  width: number
  height: number
  features: GeoFeature[]
}

interface Props {
  geo: GeoData
  code: string | string[]
  byCode: Record<string, Route>
  countries: Record<string, string>
  mode: 'destination' | 'passport' | 'combined'
  activeCode: string | null
  onOpen: (code: string) => void
  fill?: boolean
}

export default function MapCanvas({ geo, code, byCode, countries, mode, activeCode, onOpen, fill }: Props) {
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 })
  const [hoverTouch, setHoverTouch] = useState(false)
  const [tooltipSize, setTooltipSize] = useState({ w: 0, h: 0 })
  const [mounted, setMounted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => { setMounted(true) }, [])

  function showTooltip(f: string, e: React.PointerEvent) {
    setHoverCode(f)
    setHoverTouch(e.pointerType !== 'mouse' && e.pointerType !== 'pen')
    setHoverPos({ x: e.clientX, y: e.clientY })
  }

  function moveTooltip(e: React.PointerEvent) {
    if (!hoverCode) return
    setHoverPos({ x: e.clientX, y: e.clientY })
  }

  useLayoutEffect(() => {
    if (hoverCode && tooltipRef.current) {
      const r = tooltipRef.current.getBoundingClientRect()
      setTooltipSize({ w: r.width, h: r.height })
    }
  }, [hoverCode])

  const hoverRoute = hoverCode ? byCode[hoverCode] : null
  const homes = new Set(Array.isArray(code) ? code : [code])
  const MARGIN = 8
  const MOUSE_GAP = 14
  const TOUCH_GAP = 64
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 0
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 0
  const clampX = (v: number) => Math.max(MARGIN, Math.min(v, viewportW - tooltipSize.w - MARGIN))
  const clampY = (v: number) => Math.max(MARGIN, Math.min(v, viewportH - tooltipSize.h - MARGIN))
  let tooltipLeft: number
  let tooltipTop: number
  if (hoverTouch) {
    const above = hoverPos.y - TOUCH_GAP - tooltipSize.h
    tooltipTop = clampY(above >= MARGIN ? above : hoverPos.y + TOUCH_GAP)
    tooltipLeft = clampX(hoverPos.x - tooltipSize.w / 2)
  } else {
    const right = hoverPos.x + MOUSE_GAP
    const below = hoverPos.y + MOUSE_GAP
    tooltipLeft = clampX(right + tooltipSize.w + MARGIN <= viewportW ? right : hoverPos.x - MOUSE_GAP - tooltipSize.w)
    tooltipTop = clampY(below + tooltipSize.h + MARGIN <= viewportH ? below : hoverPos.y - MOUSE_GAP - tooltipSize.h)
  }

  return (
    <div
      ref={containerRef}
      className={fill ? 'relative w-full h-full' : 'relative w-full'}
      style={fill ? undefined : { aspectRatio: `${geo.width} / ${geo.height}` }}
    >
      <svg
        viewBox={`0 0 ${geo.width} ${geo.height}`}
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        onPointerMove={moveTooltip}
        onPointerLeave={() => setHoverCode(null)}
      >
        {geo.features.map((f) => {
          const isHome = homes.has(f.code)
          const isActive = f.code === activeCode
          const route = byCode[f.code]
          const fill = isHome
            ? 'var(--accent)'
            : route
            ? STATUS_COLORS[route.status]
            : '#30363d'
          const opacity = isActive ? 1 : isHome ? 0.9 : route ? (hoverCode === f.code ? 0.85 : 0.55) : 0.5
          return (
            <path
              key={f.code}
              d={f.d}
              fill={fill}
              fillOpacity={opacity}
              stroke="var(--surface)"
              strokeWidth={0.5}
              className={route && !isHome ? 'cursor-pointer transition-[fill-opacity] duration-150' : undefined}
              onPointerEnter={(e) => route && !isHome && showTooltip(f.code, e)}
              onPointerLeave={() => setHoverCode(null)}
              onClick={() => route && !isHome && onOpen(f.code)}
            />
          )
        })}
      </svg>

      {hoverRoute && hoverCode && mounted && createPortal(
        <div
          ref={tooltipRef}
          className="pointer-events-none fixed z-[80] w-max flex items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface2 px-2.5 py-1.5 shadow-lg"
          style={{ left: tooltipLeft, top: tooltipTop, opacity: tooltipSize.w ? 1 : 0 }}
        >
          <span className="shrink-0"><FlagImg code={hoverCode} size={14} /></span>
          <span className="shrink-0 text-xs text-text font-medium">{countries[hoverCode] ?? hoverCode}</span>
          <span className="shrink-0"><StatusBadge status={hoverRoute.status} days={hoverRoute.days} label={hoverRoute.display} stayDisplay={hoverRoute.stayDisplay} /></span>
          {mode === 'combined' && hoverRoute.status !== 'vr' && (
            <span className="shrink-0 flex items-center gap-1 text-[11px] text-muted">
              via <FlagImg code={hoverRoute.passport} size={12} /> {countries[hoverRoute.passport] ?? hoverRoute.passport}
            </span>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}

export function MapLegend({ mode }: { mode: 'destination' | 'passport' | 'combined' }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 pt-3 pb-1">
      {statusOrder.map((s) => (
        <div key={s} className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: STATUS_COLORS[s], opacity: 0.7 }} />
          <span className="text-xs text-muted">{STATUS_LABELS[s]}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent)', opacity: 0.9 }} />
        <span className="text-xs text-muted">{mode === 'destination' ? 'This passport' : mode === 'combined' ? 'Your passports' : 'This destination'}</span>
      </div>
    </div>
  )
}
