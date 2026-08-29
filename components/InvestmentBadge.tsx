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
  const label =
    types.has('citizenship') && types.has('residency')
      ? 'Citizenship & Residency by Investment available'
      : types.has('citizenship')
      ? 'Citizenship by Investment available'
      : 'Residency by Investment available'

  return (
    <Link
      href={`/mobility/${branch}/${code}`}
      className="flex items-center justify-between px-4 py-2.5 border border-border rounded-xl text-sm text-muted hover:text-accent hover:border-accent/50 transition-colors"
    >
      {label}
      <span>→</span>
    </Link>
  )
}
