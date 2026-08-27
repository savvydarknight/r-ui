import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchCountries, fetchAllInvestmentPrograms } from '@/lib/data'
import FlagImg from '@/components/FlagImg'

interface Props {
  params: Promise<{ code: string }>
}

const TYPE_LABELS: Record<string, string> = {
  citizenship: 'Citizenship by Investment',
  residency: 'Residency by Investment',
}

const FIELD_LABELS: [key: string, label: string][] = [
  ['investment_route', 'Investment route'],
  ['processing_time', 'Processing time'],
  ['physical_presence_requirement', 'Physical presence'],
  ['due_diligence', 'Due diligence'],
  ['family_inclusion', 'Family inclusion'],
  ['path_to_citizenship', 'Path to citizenship'],
]

export async function generateStaticParams() {
  const programs = await fetchAllInvestmentPrograms()
  return Object.keys(programs).map((code) => ({ code }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const [countries, programs] = await Promise.all([fetchCountries(), fetchAllInvestmentPrograms()])
  const name = countries[code]
  if (!name || !programs[code]) return {}
  return {
    title: `${name} — Citizenship & Residency by Investment | Passe`,
    description: `Investment migration programs in ${name}: cost, timeline, due diligence, and family inclusion.`,
  }
}

export default async function MobilityDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, programs] = await Promise.all([fetchCountries(), fetchAllInvestmentPrograms()])

  const name = countries[code]
  const list = programs[code]
  if (!name || !list || list.length === 0) notFound()

  return (
    <div className="max-w-[800px] mx-auto px-4 md:px-6 py-10 space-y-10">
      <section className="flex items-center gap-4">
        <FlagImg code={code} size={48} className="rounded" />
        <div>
          <h1 className="text-3xl font-bold text-text">{name}</h1>
          <p className="text-sm text-muted mt-1">
            {list.length} investment migration {list.length === 1 ? 'program' : 'programs'}
          </p>
        </div>
      </section>

      <div className="space-y-6">
        {list.map((p, i) => (
          <section key={i} className="border border-border rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-text">{p.program_name}</h2>
                <p className="text-xs text-muted mt-0.5">{TYPE_LABELS[p.program_type] ?? p.program_type}</p>
              </div>
              {!p.status.startsWith('active') && (
                <span className="text-xs text-accent shrink-0 mt-1">{p.status}</span>
              )}
            </div>

            <div className="text-sm text-text">
              {p.currency} {Number(p.min_investment).toLocaleString()}
              <span className="text-muted"> minimum investment</span>
            </div>

            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {FIELD_LABELS.map(([key, label]) => {
                const value = p[key as keyof typeof p]
                if (!value || value === 'n/a') return null
                return (
                  <div key={key}>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="text-sm text-text mt-0.5">{value}</dd>
                  </div>
                )
              })}
            </dl>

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
        ))}
      </div>
    </div>
  )
}
