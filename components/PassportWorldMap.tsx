'use client'

import { useEffect, useRef, useState } from 'react'
import type { Route, CountryMap, ReferencesMap } from '@/lib/types'
import ConditionSheet from './ConditionSheet'
import MapCanvas, { MapLegend } from './MapCanvas'
import MapExpandOverlay from './MapExpandOverlay'
import Button from './Button'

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
  code: string | string[]
  routes: Route[]
  countries: CountryMap
  mode?: 'destination' | 'passport' | 'combined'
  references?: Record<string, string> | ReferencesMap
}

type RouteDetail = Route & { references: Record<string, string> }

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
  const [detail, setDetail] = useState<RouteDetail | null>(null)
  const detailToken = useRef(0)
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
  for (const r of routes) byCode[mode === 'passport' ? r.passport : r.destination] = r

  function resolveReferences(route: Route): Record<string, string> | undefined {
    if (mode === 'combined') return detail?.references
    if (!references) return undefined
    return mode === 'passport' ? (references as ReferencesMap)[route.passport] : (references as Record<string, string>)
  }

  async function openSheet(c: string) {
    if (activeClearTimer.current) clearTimeout(activeClearTimer.current)
    setActiveCode(c)
    if (mode !== 'combined') {
      setSheetCode(c)
      return
    }
    const base = byCode[c]
    if (!base) return
    const token = ++detailToken.current
    let next: RouteDetail = { ...base, references: {} }
    try {
      const res = await fetch(`/api/check?passport=${encodeURIComponent(base.passport)}&dest=${encodeURIComponent(c)}`)
      const d = await res.json()
      next = {
        ...base,
        notes: d.notes || undefined,
        sourceUrl: d.sourceUrl || undefined,
        reciprocity: d.reciprocity || undefined,
        footnoteIds: d.footnoteIds || undefined,
        display: d.display || undefined,
        stayDisplay: d.stayDisplay || undefined,
        travelAdvisory: d.travelAdvisory || undefined,
        references: d.references ?? {},
      }
    } catch {}
    if (token !== detailToken.current) return
    setDetail(next)
    setSheetCode(c)
  }

  function closeSheet() {
    detailToken.current++
    setSheetCode(null)
    activeClearTimer.current = setTimeout(() => setActiveCode(null), 100)
  }

  const sheetRoute = sheetCode ? (mode === 'combined' ? detail : byCode[sheetCode]) : null

  if (!geo) {
    return <div className="aspect-[1600/780] rounded-xl border border-border bg-surface animate-pulse" />
  }

  return (
    <div className="relative rounded-xl border border-border bg-surface p-2">
      <Button onClick={() => setExpanded(true)} aria-label="Expand map" variant="iconFloat" className="absolute top-3 right-3 z-10">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 9V4h5M4 4l5 5M20 9V4h-5M20 4l-5 5M4 15v5h5M4 20l5-5M20 15v5h-5M20 20l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Button>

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
          display={sheetRoute.display}
          stayDisplay={sheetRoute.stayDisplay}
          travelAdvisory={sheetRoute.travelAdvisory}
          viaCode={mode === 'combined' ? sheetRoute.passport : undefined}
          viaName={mode === 'combined' ? countries[sheetRoute.passport] : undefined}
          onClose={closeSheet}
        />
      )}
    </div>
  )
}
