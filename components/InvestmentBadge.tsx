import Link from 'next/link'
import type { InvestmentProgram } from '@/lib/types'

interface Props {
  programs: InvestmentProgram[]
  code: string
}

export default function InvestmentBadge({ programs, code }: Props) {
  if (programs.length === 0) return null

  const types = new Set(programs.map((p) => p.program_type))
  const branch = types.has('citizenship') ? 'citizenship' : 'residency'
  const label = types.has('citizenship') ? 'Citizenship by Investment' : 'Residency by Investment'

  const cheapest = [...programs].sort((a, b) => Number(a.min_investment) - Number(b.min_investment))[0]

  return (
    <Link
      href={`/mobility/${branch}/${code}`}
      className="flex items-center justify-between gap-3 px-4 py-3 border border-border rounded-xl hover:border-accent/50 transition-colors"
    >
      <div>
        <div className="text-sm text-text font-medium">{label}</div>
        <div className="text-xs text-muted mt-0.5">
          from {cheapest.currency} {Number(cheapest.min_investment).toLocaleString()} · {cheapest.processing_time}
          {programs.length > 1 && ` · ${programs.length} programs`}
        </div>
      </div>
      <span className="text-muted shrink-0">→</span>
    </Link>
  )
}
