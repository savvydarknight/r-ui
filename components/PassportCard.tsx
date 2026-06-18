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
      className="group flex-shrink-0 w-36 flex flex-col items-center gap-2 p-4 bg-[#161b22] border border-[#30363d] rounded-xl hover:border-[#2f81f7]/50 hover:bg-[#21262d] transition-all duration-200"
    >
      <FlagImg code={code} size={32} className="rounded-sm" />
      <span className="text-sm font-medium text-[#e6edf3] text-center leading-tight group-hover:text-[#2f81f7] transition-colors">
        {name}
      </span>
      <div className="flex items-center gap-1.5 text-xs text-[#7d8590]">
        <span className="text-[#2f81f7] font-semibold">#{rank}</span>
        <span>·</span>
        <span>{score}</span>
      </div>
    </Link>
  )
}
