'use client'

interface FlagImgProps {
  code: string
  size?: number
  className?: string
}

export default function FlagImg({ code, size = 20, className = '' }: FlagImgProps) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      width={size}
      height={Math.round(size * 0.75)}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] object-cover ${className}`}
      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
    />
  )
}
