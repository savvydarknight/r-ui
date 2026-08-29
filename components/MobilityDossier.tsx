import FlagImg from './FlagImg'
import SourceCite from './SourceCite'
import type { InvestmentProgram } from '@/lib/types'

interface Props {
  programs: InvestmentProgram[]
  countryName: string
  code: string
}

function parseUrlList(raw: string) {
  return raw.split(';').map((s) => s.trim()).filter(Boolean).map((url) => ({ url }))
}

function parseFieldSources(raw: string): Record<string, { url: string }[]> {
  const map: Record<string, { url: string }[]> = {}
  if (!raw) return map
  for (const entry of raw.split(';')) {
    const [key, urls] = entry.split('=')
    if (!key || !urls) continue
    map[key.trim()] = urls.split('|').map((u) => u.trim()).filter(Boolean).map((url) => ({ url }))
  }
  return map
}

function Field({
  label,
  fieldKey,
  value,
  fieldSources,
  fallback,
}: {
  label: string
  fieldKey: string
  value: string
  fieldSources: Record<string, { url: string }[]>
  fallback: { url: string }[]
}) {
  if (!value || value === 'n/a') return null
  const items = value.split(';').map((s) => s.trim()).filter(Boolean)
  const isList = items.length > 1
  const sources = fieldSources[fieldKey] ?? fallback

  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted flex items-center">
        {label}
        <SourceCite sources={sources} />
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
        const fallback = parseUrlList(p.source_url)
        const fieldSources = parseFieldSources(p.field_sources)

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
                  <SourceCite sources={fieldSources['min_investment'] ?? fallback} />
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted">Processing time</div>
                <div className="text-lg font-semibold text-text mt-1">
                  {p.processing_time}
                  <SourceCite sources={fieldSources['processing_time'] ?? fallback} />
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted">Physical presence</div>
                <div className="text-lg font-semibold text-text mt-1">
                  {p.physical_presence_requirement}
                  <SourceCite sources={fieldSources['physical_presence_requirement'] ?? fallback} />
                </div>
              </div>
            </div>

            <dl className="grid gap-y-6">
              <Field label="Investment route" fieldKey="investment_route" value={p.investment_route} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Investment breakdown" fieldKey="investment_breakdown" value={p.investment_breakdown} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Additional fees" fieldKey="additional_fees" value={p.additional_fees} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Eligibility" fieldKey="eligibility_criteria" value={p.eligibility_criteria} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Due diligence" fieldKey="due_diligence" value={p.due_diligence} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Family inclusion" fieldKey="family_inclusion" value={p.family_inclusion} fieldSources={fieldSources} fallback={fallback} />
              <Field
                label={p.program_type === 'citizenship' ? 'Naturalization' : 'Path to citizenship'}
                fieldKey="naturalization_timeline"
                value={p.naturalization_timeline}
                fieldSources={fieldSources}
                fallback={fallback}
              />
              <Field label="Renewal" fieldKey="renewal_requirements" value={p.renewal_requirements} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Dual citizenship" fieldKey="dual_citizenship" value={p.dual_citizenship} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Key benefits" fieldKey="key_benefits" value={p.key_benefits} fieldSources={fieldSources} fallback={fallback} />
              <Field label="Taxation" fieldKey="taxation_notes" value={p.taxation_notes} fieldSources={fieldSources} fallback={fallback} />
            </dl>

            {steps.length > 0 && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted mb-2 flex items-center">
                  Application process
                  <SourceCite sources={fieldSources['application_steps'] ?? fallback} />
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
