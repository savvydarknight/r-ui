'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import ConditionText from './ConditionText'

interface Props {
  notes: string
  sourceUrl?: string
  onClose: () => void
}

export default function ConditionSheet({ notes, sourceUrl, onClose }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true))
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end md:items-center md:justify-center">
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        className={`relative w-full md:w-[440px] max-h-[80vh] md:max-h-[70vh] bg-surface2 border border-border rounded-t-2xl md:rounded-2xl shadow-xl overflow-y-auto transition-all duration-300 ${
          visible ? 'translate-y-0 md:opacity-100' : 'translate-y-full md:translate-y-2 md:opacity-0'
        }`}
      >
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 bg-surface2 border-b border-border">
          <p className="text-xs font-medium text-muted uppercase tracking-wide">Conditions</p>
          <button onClick={onClose} className="text-muted hover:text-text transition-colors text-xl leading-none w-6 h-6 flex items-center justify-center">
            ×
          </button>
        </div>
        <div className="p-5">
          <ConditionText notes={notes} sourceUrl={sourceUrl} />
        </div>
      </div>
    </div>,
    document.body
  )
}
