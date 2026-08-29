import FlagImg from './FlagImg'
import type { InvestmentProgram } from '@/lib/types'

interface Props {
  programs: InvestmentProgram[]
  countryName: string
  code: string
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value || value === 'n/a') return null
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="text-sm text-text mt-1 leading-relaxed">{value}</dd>
    </div>
  )
}

export default function MobilityDossier({ programs, countryName, code }: Props) {
  return (
    <div className="space-y-10">
      {programs.map((p, i) => {
        const steps = p.application_steps.split(';').map((s) => s.trim()).filter(Boolean)
        return (
          <section key={i} className="space-y-6">
            <div className="flex items-start gap-4">
              <FlagImg code={code} size={48} className="rounded shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-muted">{countryName}</p>
                <h2 className="text-xl font-bold text-text mt-0.5">{p.program_name}</h2>
                {!p.status.startsWith('active') && (
                  <p className="text-xs text-muted mt-1">{p.status}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-x-8 gap-y-4 py-4 border-y border-border">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted">Minimum investment</div>
                <div className="text-lg font-semibold text-text mt-1">
                  {p.currency} {Number(p.min_investment).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted">Processing time</div>
                <div className="text-lg font-semibold text-text mt-1">{p.processing_time}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted">Physical presence</div>
                <div className="text-lg font-semibold text-text mt-1">{p.physical_presence_requirement}</div>
              </div>
            </div>

            <dl className="grid gap-y-5">
              <Field label="Investment route" value={p.investment_route} />
              <Field label="Investment breakdown" value={p.investment_breakdown} />
              <Field label="Additional fees" value={p.additional_fees} />
              <Field label="Eligibility" value={p.eligibility_criteria} />
              <Field label="Due diligence" value={p.due_diligence} />
              <Field label="Family inclusion" value={p.family_inclusion} />
              <Field
                label={p.program_type === 'citizenship' ? 'Naturalization' : 'Path to citizenship'}
                value={p.naturalization_timeline}
              />
              <Field label="Renewal" value={p.renewal_requirements} />
              <Field label="Key benefits" value={p.key_benefits} />
              <Field label="Taxation" value={p.taxation_notes} />
            </dl>

            {steps.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted mb-2">Application process</div>
                <ol className="space-y-2">
                  {steps.map((step, si) => (
                    <li key={si} className="flex gap-3 text-sm text-text">
                      <span className="text-muted shrink-0">{si + 1}.</span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {p.source_url && (
              <a
                href={p.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs text-accent hover:underline"
              >
                Official source ↗
              </a>
            )}
          </section>
        )
      })}
    </div>
  )
}
