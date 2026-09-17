import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import FlagImg from '@/components/FlagImg'

export const metadata: Metadata = {
  title: 'Global Mobility — Citizenship & Residency by Investment | Passe',
  description: 'Sovereign programs granting citizenship or residency through qualifying investment.',
}

export default async function MobilityHubPage() {
  const [countries, citizenship, residency] = await Promise.all([
    fetchCountries(),
    fetchInvestmentProgramsByType('citizenship'),
    fetchInvestmentProgramsByType('residency'),
  ])

  const panels = [
    { href: '/mobility/citizenship', label: 'Citizenship', codes: Object.keys(citizenship) },
    { href: '/mobility/residency', label: 'Residency', codes: Object.keys(residency) },
  ]

  return (
    <div className="max-w-content mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-text">Global Mobility</h1>
        <p className="text-sm text-muted mt-1">
          Citizenship and residency programs granted in exchange for qualifying investment
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {panels.map((panel) => (
          <Link
            key={panel.href}
            href={panel.href}
            className="flex flex-col gap-4 px-6 py-8 border border-border rounded-xl hover:border-accent/50 transition-colors"
          >
            <div className="flex -space-x-2">
              {panel.codes.slice(0, 6).map((code) => (
                <FlagImg key={code} code={code} size={24} className="rounded ring-2 ring-bg" />
              ))}
            </div>
            <div>
              <div className="text-lg font-semibold text-text">{panel.label}</div>
              <div className="text-sm text-muted mt-0.5">{panel.codes.length} programs</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
