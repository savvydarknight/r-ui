'use client'

import { useEffect, useRef, useState } from 'react'
import type { Route, CountryMap } from '@/lib/types'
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
  references?: Record<string, string>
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

export default function PassportWorldMap({ code, routes, countries, references }: Props) {
  const [geo, setGeo] = useState<GeoData | null>(geoCache)
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 })
  const [sheetCode, setSheetCode] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    loadGeo().then((data) => { if (!cancelled) setGeo(data) })
    return () => { cancelled = true }
  }, [])

  const byCode: Record<string, Route> = {}
  for (const r of routes) byCode[r.destination] = r

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setHoverPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  const hoverRoute = hoverCode ? byCode[hoverCode] : null
  const sheetRoute = sheetCode ? byCode[sheetCode] : null

  if (!geo) {
    return <div className="aspect-[960/500] rounded-xl border border-border bg-surface animate-pulse" />
  }

  return (
    <div ref={containerRef} className="relative rounded-xl border border-border bg-surface p-2">
      <svg
        viewBox={`0 0 ${geo.width} ${geo.height}`}
        className="w-full h-auto"
        onPointerMove={onMove}
        onPointerLeave={() => setHoverCode(null)}
      >
        {geo.features.map((f) => {
          const isHome = f.code === code
          const route = byCode[f.code]
          const fill = isHome
            ? 'var(--accent)'
            : route
            ? STATUS_COLORS[route.status]
            : '#30363d'
          const opacity = isHome ? 0.9 : route ? (hoverCode === f.code ? 0.85 : 0.55) : 0.3
          return (
            <path
              key={f.code}
              d={f.d}
              fill={fill}
              fillOpacity={opacity}
              stroke="var(--surface)"
              strokeWidth={0.5}
              className={route && !isHome ? 'cursor-pointer transition-[fill-opacity] duration-150' : undefined}
              onPointerEnter={() => route && !isHome && setHoverCode(f.code)}
              onPointerLeave={() => setHoverCode(null)}
              onClick={() => route && !isHome && setSheetCode(f.code)}
            />
          )
        })}
      </svg>

      {hoverRoute && hoverCode && (
        <div
          className="pointer-events-none absolute z-10 flex items-center gap-2 rounded-lg border border-border bg-surface2 px-2.5 py-1.5 shadow-lg"
          style={{ left: hoverPos.x + 12, top: hoverPos.y + 12 }}
        >
          <FlagImg code={hoverCode} size={14} />
          <span className="text-xs text-text font-medium whitespace-nowrap">{countries[hoverCode] ?? hoverCode}</span>
          <StatusBadge status={hoverRoute.status} days={hoverRoute.days} />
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
          <span className="text-xs text-muted">This passport</span>
        </div>
      </div>

      {sheetRoute && (
        <ConditionSheet
          notes={sheetRoute.notes ?? ''}
          sourceUrl={sheetRoute.sourceUrl}
          reciprocity={sheetRoute.reciprocity}
          footnoteIds={sheetRoute.footnoteIds}
          references={references}
          onClose={() => setSheetCode(null)}
        />
      )}
    </div>
  )
}
