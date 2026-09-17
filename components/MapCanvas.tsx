'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { Route } from '@/lib/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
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
  code: string
  byCode: Record<string, Route>
  countries: Record<string, string>
  mode: 'destination' | 'passport'
  activeCode: string | null
  onOpen: (code: string) => void
  svgClassName?: string
}

export default function MapCanvas({ geo, code, byCode, countries, mode, activeCode, onOpen, svgClassName }: Props) {
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 })
  const [tooltipSize, setTooltipSize] = useState({ w: 0, h: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  function showTooltip(f: string, e: React.PointerEvent) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setHoverCode(f)
    setHoverPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  function moveTooltip(e: React.PointerEvent) {
    if (!hoverCode) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setHoverPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  useLayoutEffect(() => {
    if (hoverCode && tooltipRef.current) {
      const r = tooltipRef.current.getBoundingClientRect()
      setTooltipSize({ w: r.width, h: r.height })
    }
  }, [hoverCode])

  const hoverRoute = hoverCode ? byCode[hoverCode] : null
  const containerW = containerRef.current?.getBoundingClientRect().width ?? 0
  const containerH = containerRef.current?.getBoundingClientRect().height ?? 0
  const OFFSET = 14
  const tooltipLeft = Math.min(hoverPos.x + OFFSET, Math.max(8, containerW - tooltipSize.w - 8))
  const tooltipTop = Math.min(hoverPos.y + OFFSET, Math.max(8, containerH - tooltipSize.h - 8))

  return (
    <div ref={containerRef} className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${geo.width} ${geo.height}`}
        className={svgClassName ?? 'w-full h-auto'}
        onPointerMove={moveTooltip}
        onPointerLeave={() => setHoverCode(null)}
      >
        {geo.features.map((f) => {
          const isHome = f.code === code
          const isActive = f.code === activeCode
          const route = byCode[f.code]
          const fill = isHome
            ? 'var(--accent)'
            : route
            ? STATUS_COLORS[route.status]
            : '#30363d'
          const opacity = isActive ? 1 : isHome ? 0.9 : route ? (hoverCode === f.code ? 0.85 : 0.55) : 0.3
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

      {hoverRoute && hoverCode && (
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute z-10 w-max flex items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface2 px-2.5 py-1.5 shadow-lg"
          style={{ left: tooltipLeft, top: tooltipTop, opacity: tooltipSize.w ? 1 : 0 }}
        >
          <span className="shrink-0"><FlagImg code={hoverCode} size={14} /></span>
          <span className="shrink-0 text-xs text-text font-medium">{countries[hoverCode] ?? hoverCode}</span>
          <span className="shrink-0"><StatusBadge status={hoverRoute.status} days={hoverRoute.days} /></span>
        </div>
      )}
    </div>
  )
}

export function MapLegend({ mode }: { mode: 'destination' | 'passport' }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-2 pt-3 pb-1">
      {(['vf', 'vo', 'ev', 'et', 'vr'] as const).map((s) => (
        <div key={s} className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: STATUS_COLORS[s], opacity: 0.7 }} />
          <span className="text-xs text-muted">{STATUS_LABELS[s]}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent)', opacity: 0.9 }} />
        <span className="text-xs text-muted">{mode === 'destination' ? 'This passport' : 'This destination'}</span>
      </div>
    </div>
  )
}
