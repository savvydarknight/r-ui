'use client'

import { useEffect, useState } from 'react'

interface FlagImgProps {
  code: string
  size?: number
  className?: string
}

const BASE = 'https://passedex.onrender.com'

let coversCache: Record<string, string> | null = null
let coversPromise: Promise<Record<string, string>> | null = null

function loadCovers() {
  if (coversCache) return Promise.resolve(coversCache)
  if (!coversPromise) {
    coversPromise = fetch(`${BASE}/generated/passport_images.json`)
      .then((res) => res.json())
      .then((data) => { coversCache = data; return data })
      .catch(() => ({}))
  }
  return coversPromise
}

function widthFor(size: number) {
  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1
  return Math.min(Math.max(Math.round(size * dpr), 40), 640)
}

export default function FlagImg({ code, size = 20, className = '' }: FlagImgProps) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setSrc(null)
    loadCovers().then((covers) => {
      if (cancelled) return
      const baseUrl = covers[code.toUpperCase()]
      if (baseUrl) setSrc(`${baseUrl}?width=${widthFor(size)}`)
    })
    return () => { cancelled = true }
  }, [code, size])

  const dims = { width: size, height: Math.round(size * 1.3) }

  if (!src) {
    return (
      <span
        style={dims}
        className={`inline-block rounded-[2px] bg-surface ${className}`}
        aria-label={code}
      />
    )
  }

  return (
    <img
      src={src}
      style={{ ...dims, objectFit: 'contain' }}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] bg-none ${className}`}
      onError={() => setSrc(null)}
    />
  )
}
