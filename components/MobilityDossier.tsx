import FlagImg from './FlagImg'
import SourceCite from './SourceCite'
import type { InvestmentProgram } from '@/lib/types'

interface Props {
  programs: InvestmentProgram[]
  countryName: string
  code: string
}

function Field({ label, value, sourceUrl }: { label: string; value: string; sourceUrl: string }) {
  if (!value || value === 'n/a') return null
  const items = value.split(';').map((s) => s.trim()).filter(Boolean)
  const isList = items.length > 1

  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted flex items-center">
        {label}
        <SourceCite sources={[{ url: sourceUrl }]} />
      </dt>
      {isList ? (
        <ul className="mt-1.5 space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-text leading-relaxed">
              <span className="text-muted shrink-0">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <dd className="text-sm text-text mt-1 leading-relaxed">{value}</dd>
      )}
    </div>
  )
}

export default function MobilityDossier({ programs, countryName, code }: Props) {
  return (
    <div className="space-y-10">
      {programs.map((p, i) => {
        const steps = p.application_steps.split(';').map((s) => s.trim()).filter(Boolean)
        return (
          <section key={i} className="space-y-6 border border-border rounded-xl p-5">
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
                  <SourceCite sources={[{ url: p.source_url }]} />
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

            <dl className="grid gap-y-6">
              <Field label="Investment route" value={p.investment_route} sourceUrl={p.source_url} />
              <Field label="Investment breakdown" value={p.investment_breakdown} sourceUrl={p.source_url} />
              <Field label="Additional fees" value={p.additional_fees} sourceUrl={p.source_url} />
              <Field label="Eligibility" value={p.eligibility_criteria} sourceUrl={p.source_url} />
              <Field label="Due diligence" value={p.due_diligence} sourceUrl={p.source_url} />
              <Field label="Family inclusion" value={p.family_inclusion} sourceUrl={p.source_url} />
              <Field
                label={p.program_type === 'citizenship' ? 'Naturalization' : 'Path to citizenship'}
                value={p.naturalization_timeline}
                sourceUrl={p.source_url}
              />
              <Field label="Renewal" value={p.renewal_requirements} sourceUrl={p.source_url} />
              <Field label="Key benefits" value={p.key_benefits} sourceUrl={p.source_url} />
              <Field label="Taxation" value={p.taxation_notes} sourceUrl={p.source_url} />
            </dl>

            {steps.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted mb-2 flex items-center">
                  Application process
                  <SourceCite sources={[{ url: p.source_url }]} />
                </div>
                <ol className="space-y-1.5">
                  {steps.map((step, si) => (
                    <li key={si} className="flex gap-3 text-sm text-text">
                      <span className="text-muted shrink-0">{si + 1}.</span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
