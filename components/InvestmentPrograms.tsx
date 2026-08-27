import type { InvestmentProgram } from '@/lib/types'

interface Props {
  programs: InvestmentProgram[]
}

const TYPE_LABELS: Record<string, string> = {
  citizenship: 'Citizenship by Investment',
  residency: 'Residency by Investment',
}

export default function InvestmentPrograms({ programs }: Props) {
  if (programs.length === 0) return null

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-text">Investment migration</h2>
      <div className="space-y-2">
        {programs.map((p, i) => (
          <a
            key={i}
            href={p.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block px-4 py-3 border border-border rounded-xl hover:border-accent/50 transition-colors"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-text">{p.program_name}</span>
              <span className="text-xs text-muted shrink-0">{TYPE_LABELS[p.program_type] ?? p.program_type}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-muted">
              <span>{p.currency} {Number(p.min_investment).toLocaleString()}</span>
              {p.processing_time !== 'n/a' && <span>{p.processing_time}</span>}
              {!p.status.startsWith('active') && <span className="text-accent">{p.status}</span>}
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
