'use client'

import { useEffect, useState } from 'react'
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function dismiss() {
    setVisible(false)
    setTimeout(onClose, 220)
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8">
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
        className="relative w-full max-w-content max-h-[88vh] bg-surface2 border border-border rounded-2xl shadow-xl flex flex-col overflow-hidden"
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
        <div className="overflow-y-auto px-5 pt-4 pb-5">
          <ZoomPane
            className="rounded-lg bg-surface mx-auto"
            style={{ width: '100%', maxHeight: '70vh', aspectRatio: `${geo.width} / ${geo.height}` }}
          >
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
          <MapLegend mode={mode} />
        </div>
      </div>
    </div>,
    document.body
  )
}
