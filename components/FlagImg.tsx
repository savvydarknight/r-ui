import manifest from '@/data/passport-cover-manifest.json'
import { getCoverPath } from '@/lib/covers'

interface FlagImgProps {
  code: string
  size?: number
  className?: string
}

export default function FlagImg({ code, size = 20, className = '' }: FlagImgProps) {
  const variant = size > 24 ? 'hero' : 'icon'
  const path = getCoverPath(manifest, code, variant)
  const dims = { width: size, height: Math.round(size * 1.3) }

  if (!path) {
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
      src={`/${path}`}
      style={{ ...dims, objectFit: 'contain' }}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] bg-none ${className}`}
    />
  )
}
