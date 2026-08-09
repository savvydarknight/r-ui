interface TerritoryFlagProps {
  code: string
  size?: number
  className?: string
}

export default function TerritoryFlag({ code, size = 20, className = '' }: TerritoryFlagProps) {
  const c = code.toLowerCase()
  return (
    <img
      src={`https://flagcdn.com/${c}.svg`}
      style={{ width: size, height: Math.round(size * 0.75) }}
      alt={code}
      loading="lazy"
      className={`inline-block rounded-[2px] object-cover ${className}`}
      onError={(e) => { (e.currentTarget as HTMLImageElement).style.visibility = 'hidden' }}
    />
  )
}
