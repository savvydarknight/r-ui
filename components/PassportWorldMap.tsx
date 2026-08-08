'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Route, CountryMap, ReferencesMap } from '@/lib/types'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'
import ConditionSheet from './ConditionSheet'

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
  code: string
  routes: Route[]
  countries: CountryMap
  mode?: 'destination' | 'passport'
  references?: Record<string, string> | ReferencesMap
}

let geoCache: GeoData | null = null
let geoPromise: Promise<GeoData> | null = null

function loadGeo() {
  if (geoCache) return Promise.resolve(geoCache)
  if (!geoPromise) {
    geoPromise = fetch('/world-geo.json')
      .then((res) => res.json())
      .then((data: GeoData) => { geoCache = data; return data })
  }
  return geoPromise
}

export default function PassportWorldMap({ code, routes, countries, mode = 'destination', references }: Props) {
  const [geo, setGeo] = useState<GeoData | null>(geoCache)
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 })
  const [tooltipSize, setTooltipSize] = useState({ w: 0, h: 0 })
  const [sheetCode, setSheetCode] = useState<string | null>(null)
  const [activeCode, setActiveCode] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const activeClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let cancelled = false
    loadGeo().then((data) => { if (!cancelled) setGeo(data) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    return () => { if (activeClearTimer.current) clearTimeout(activeClearTimer.current) }
  }, [])

  const byCode: Record<string, Route> = {}
  for (const r of routes) byCode[mode === 'destination' ? r.destination : r.passport] = r

  function resolveReferences(route: Route): Record<string, string> | undefined {
    if (!references) return undefined
    return mode === 'passport' ? (references as ReferencesMap)[route.passport] : (references as Record<string, string>)
  }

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

  function openSheet(c: string) {
    if (activeClearTimer.current) clearTimeout(activeClearTimer.current)
    setActiveCode(c)
    setSheetCode(c)
  }

  function closeSheet() {
    setSheetCode(null)
    activeClearTimer.current = setTimeout(() => setActiveCode(null), 100)
  }

  const hoverRoute = hoverCode ? byCode[hoverCode] : null
  const sheetRoute = sheetCode ? byCode[sheetCode] : null

  if (!geo) {
    return <div className="aspect-[960/500] rounded-xl border border-border bg-surface animate-pulse" />
  }

  const containerW = containerRef.current?.getBoundingClientRect().width ?? 0
  const containerH = containerRef.current?.getBoundingClientRect().height ?? 0
  const OFFSET = 14
  const tooltipLeft = Math.min(hoverPos.x + OFFSET, Math.max(8, containerW - tooltipSize.w - 8))
  const tooltipTop = Math.min(hoverPos.y + OFFSET, Math.max(8, containerH - tooltipSize.h - 8))

  return (
    <div ref={containerRef} className="relative rounded-xl border border-border bg-surface p-2">
      <svg
        viewBox={`0 0 ${geo.width} ${geo.height}`}
        className="w-full h-auto"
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
              stroke={isActive ? 'var(--accent)' : 'var(--surface)'}
              strokeWidth={isActive ? 1.25 : 0.5}
              className={route && !isHome ? 'cursor-pointer transition-[fill-opacity] duration-150' : undefined}
              onPointerEnter={(e) => route && !isHome && showTooltip(f.code, e)}
              onPointerLeave={() => setHoverCode(null)}
              onClick={() => route && !isHome && openSheet(f.code)}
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

      {sheetRoute && (
        <ConditionSheet
          notes={sheetRoute.notes ?? ''}
          sourceUrl={sheetRoute.sourceUrl}
          reciprocity={sheetRoute.reciprocity}
          footnoteIds={sheetRoute.footnoteIds}
          references={resolveReferences(sheetRoute)}
          countryCode={sheetCode ?? undefined}
          countryName={sheetCode ? countries[sheetCode] : undefined}
          status={sheetRoute.status}
          days={sheetRoute.days}
          onClose={closeSheet}
        />
      )}
    </div>
  )
}
