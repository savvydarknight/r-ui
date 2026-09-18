'use client'

import { useEffect, useRef, useState } from 'react'
import type { Route, CountryMap, ReferencesMap } from '@/lib/types'
import ConditionSheet from './ConditionSheet'
import MapCanvas, { MapLegend } from './MapCanvas'
import MapExpandOverlay from './MapExpandOverlay'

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
  const [sheetCode, setSheetCode] = useState<string | null>(null)
  const [activeCode, setActiveCode] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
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

  function openSheet(c: string) {
    if (activeClearTimer.current) clearTimeout(activeClearTimer.current)
    setActiveCode(c)
    setSheetCode(c)
  }

  function closeSheet() {
    setSheetCode(null)
    activeClearTimer.current = setTimeout(() => setActiveCode(null), 100)
  }

  const sheetRoute = sheetCode ? byCode[sheetCode] : null

  if (!geo) {
    return <div className="aspect-[1600/780] rounded-xl border border-border bg-surface animate-pulse" />
  }

  return (
    <div className="relative rounded-xl border border-border bg-surface p-2">
      <button
        onClick={() => setExpanded(true)}
        aria-label="Expand map"
        className="absolute top-3 right-3 z-10 flex items-center justify-center w-7 h-7 rounded-md border border-border bg-surface2/80 backdrop-blur-sm text-muted hover:text-text hover:border-text/30 transition-colors"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 9V4h5M4 4l5 5M20 9V4h-5M20 4l-5 5M4 15v5h5M4 20l5-5M20 15v5h-5M20 20l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <MapCanvas geo={geo} code={code} byCode={byCode} countries={countries} mode={mode} activeCode={activeCode} onOpen={openSheet} />
      <MapLegend mode={mode} />

      {expanded && (
        <MapExpandOverlay
          geo={geo}
          code={code}
          byCode={byCode}
          countries={countries}
          mode={mode}
          activeCode={activeCode}
          onOpen={openSheet}
          onClose={() => setExpanded(false)}
        />
      )}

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
