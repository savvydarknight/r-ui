'use client'

import { useState } from 'react'
import { getCoverUrl } from '@/lib/covers'

interface FlagImgProps {
  code: string
  size?: number
  className?: string
}

export default function FlagImg({ code, size = 20, className = '' }: FlagImgProps) {
  const flagUrl = `https://flagcdn.com/w40/${code.toLowerCase()}.png`
  const [src, setSrc] = useState(getCoverUrl(code) ?? flagUrl)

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
