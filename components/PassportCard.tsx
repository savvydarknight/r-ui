import Link from 'next/link'
import FlagImg from './FlagImg'

interface PassportCardProps {
  code: string
  name: string
  rank: number
  score: number
}

export default function PassportCard({ code, name, rank, score }: PassportCardProps) {
  return (
    <Link
      href={`/passport/${code}`}
      className="group flex-shrink-0 w-36 flex flex-col items-center gap-2 p-4 bg-surface border border-border rounded-xl hover:border-accent/50 hover:bg-surface2 transition-all duration-200"
    >
      <FlagImg code={code} size={32} className="rounded-sm" />
      <span className="text-sm font-medium text-text text-center leading-tight group-hover:text-accent transition-colors">
        {name}
      </span>
      <div className="flex items-center gap-1.5 text-xs text-muted">
        <span className="text-accent font-semibold">#{rank}</span>
        <span>·</span>
        <span>{score}</span>
      </div>
    </Link>
  )
}
