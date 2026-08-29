interface Props {
  color: string
  size?: number
  className?: string
}

export default function SealEmblem({ color, size = 72, className = '' }: Props) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} fill="none">
      <circle cx="50" cy="50" r="46" stroke={color} strokeWidth="1" />
      <circle cx="50" cy="50" r="38" stroke={color} strokeWidth="1" opacity="0.6" />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 360) / 24
        const rad = (angle * Math.PI) / 180
        const r1 = 46
        const r2 = i % 6 === 0 ? 40 : 43
        return (
          <line
            key={i}
            x1={50 + r1 * Math.cos(rad)}
            y1={50 + r1 * Math.sin(rad)}
            x2={50 + r2 * Math.cos(rad)}
            y2={50 + r2 * Math.sin(rad)}
            stroke={color}
            strokeWidth="1"
          />
        )
      })}
      <circle cx="50" cy="50" r="3" fill={color} />
    </svg>
  )
}
