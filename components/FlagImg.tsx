'use client'

import { useEffect, useState } from 'react'
import { getCoverUrl } from '@/lib/covers'

interface FlagImgProps {
  code: string
  size?: number
  className?: string
}

let coversCache: Record<string, Record<string, string>> | null = null
let coversPromise: Promise<Record<string, Record<string, string>>> | null = null

function loadCovers() {
  if (coversCache) return Promise.resolve(coversCache)
  if (!coversPromise) {
    coversPromise = fetch('https://raw.githubusercontent.com/cictehro/passport-index/main/data/passport_cover_images.json')
      .then((res) => res.json())
      .then((data) => { coversCache = data; return data })
      .catch(() => ({}))
  }
  return coversPromise
}

export default function FlagImg({ code, size = 20, className = '' }: FlagImgProps) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setSrc(null)
    loadCovers().then((covers) => {
      if (cancelled) return
      const url = getCoverUrl(covers, code)
      if (url) setSrc(url)
    })
    return () => { cancelled = true }
  }, [code])

  const dims = { width: size, height: Math.round(size * 0.75) }

  if (!src) {
    return (
      <span
        style={dims}
        className={`inline-block rounded-[2px] bg-[#161b22] ${className}`}
        aria-label={code}
      />
    )
  }

  return (
    <img
      src={src}
      style={{ ...dims, objectFit: 'cover' }}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] ${className}`}
      onError={() => setSrc(null)}
    />
  )
}
