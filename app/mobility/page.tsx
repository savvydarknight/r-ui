import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import FlagImg from '@/components/FlagImg'

export const metadata: Metadata = {
  title: 'Global Mobility — Citizenship & Residency by Investment | Passe',
  description: 'A dossier of sovereign programs granting citizenship or residency through qualifying investment.',
}

export default async function MobilityHubPage() {
  const [countries, citizenship, residency] = await Promise.all([
    fetchCountries(),
    fetchInvestmentProgramsByType('citizenship'),
    fetchInvestmentProgramsByType('residency'),
  ])

  const panels = [
    {
      href: '/mobility/citizenship',
      label: 'Citizenship',
      sub: 'by investment',
      codes: Object.keys(citizenship),
      accent: 'var(--seal-citizenship)',
    },
    {
      href: '/mobility/residency',
      label: 'Residency',
      sub: 'by investment',
      codes: Object.keys(residency),
      accent: 'var(--seal-residency)',
    },
  ]

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-16 md:py-24">
      <div className="text-center mb-16">
        <p className="text-xs tracking-[0.2em] uppercase text-muted">Passe Dossier</p>
        <h1 className="font-serif text-4xl md:text-5xl text-text mt-3">Global Mobility</h1>
        <p className="text-sm text-muted mt-4 max-w-md mx-auto">
          A curated record of sovereign programs granting a second passport or right of residence in exchange for qualifying investment.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {panels.map((panel) => (
          <Link
            key={panel.href}
            href={panel.href}
            className="group flex flex-col items-center gap-5 px-8 py-12 border border-border rounded-2xl transition-colors hover:border-current"
            style={{ color: panel.accent }}
          >
            <div className="flex -space-x-3">
              {panel.codes.slice(0, 5).map((code) => (
                <FlagImg key={code} code={code} size={40} className="rounded ring-2 ring-bg" />
              ))}
            </div>
            <div className="text-center">
              <div className="font-serif text-2xl text-text">{panel.label}</div>
              <div className="text-xs uppercase tracking-widest mt-1">{panel.sub}</div>
            </div>
            <div className="text-xs text-muted">{panel.codes.length} programs on file</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
