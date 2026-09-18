'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import MapCanvas, { MapLegend } from './MapCanvas'
import ZoomPane from './ZoomPane'
import type { Route } from '@/lib/types'

interface GeoData {
  width: number
  height: number
  features: { code: string; d: string }[]
}

interface Props {
  geo: GeoData
  code: string
  byCode: Record<string, Route>
  countries: Record<string, string>
  mode: 'destination' | 'passport'
  activeCode: string | null
  onOpen: (code: string) => void
  onClose: () => void
}

export default function MapExpandOverlay({ geo, code, byCode, countries, mode, activeCode, onOpen, onClose }: Props) {
  const [visible, setVisible] = useState(false)
  const mapAreaRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true))
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') dismiss()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const el = mapAreaRef.current
    if (!el) return
    const ratio = geo.width / geo.height
    function update() {
      const availW = el!.clientWidth
      const availH = el!.clientHeight
      if (!availW || !availH) return
      let w = availW
      let h = w / ratio
      if (h > availH) {
        h = availH
        w = h * ratio
      }
      setBox({ w, h })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [geo.width, geo.height])

  function dismiss() {
    setVisible(false)
    setTimeout(onClose, 220)
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div
        onClick={dismiss}
        style={{ opacity: visible ? 1 : 0 }}
        className="absolute inset-0 bg-black/70 transition-opacity duration-300"
      />
      <div
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1)' : 'scale(0.96)',
          transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
        }}
        className="relative w-full h-full md:h-[88vh] md:max-w-content bg-surface2 border-0 md:border border-border rounded-none md:rounded-2xl shadow-xl flex flex-col overflow-hidden"
      >
        <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-border">
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Visa map</p>
          <button
            onClick={dismiss}
            className="text-muted hover:text-text transition-colors text-xl leading-none w-6 h-6 flex items-center justify-center"
          >
            ×
          </button>
        </div>
        <div ref={mapAreaRef} className="flex-1 min-h-0 flex items-center justify-center">
          {box && (
            <ZoomPane className="md:rounded-lg bg-surface" style={{ width: box.w, height: box.h }}>
              <MapCanvas
                geo={geo}
                code={code}
                byCode={byCode}
                countries={countries}
                mode={mode}
                activeCode={activeCode}
                onOpen={onOpen}
                fill
              />
            </ZoomPane>
          )}
        </div>
        <MapLegend mode={mode} />
      </div>
    </div>,
    document.body
  )
}
