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
  const flagUrl = `https://flagcdn.com/w40/${code.toLowerCase()}.png`
  const [src, setSrc] = useState(flagUrl)

  useEffect(() => {
    let cancelled = false
    loadCovers().then((covers) => {
      if (cancelled) return
      const url = getCoverUrl(covers, code)
      if (url) setSrc(url)
    })
    return () => { cancelled = true }
  }, [code])

  return (
    <img
      src={src}
      width={size}
      height={Math.round(size * 0.75)}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] object-cover ${className}`}
      onError={() => setSrc(flagUrl)}
    />
  )
}
