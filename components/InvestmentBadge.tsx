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
  const label = types.has('citizenship') && types.has('residency') ? 'CBI + RBI' : types.has('citizenship') ? 'CBI' : 'RBI'
  const accent = branch === 'citizenship' ? 'text-seal-citizenship border-seal-citizenship/40 hover:bg-seal-citizenship/10' : 'text-seal-residency border-seal-residency/40 hover:bg-seal-residency/10'

  return (
    <Link
      href={`/mobility/${branch}/${code}`}
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded-full transition-colors ${accent}`}
    >
      {label}
    </Link>
  )
}
