import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import FlagImg from '@/components/FlagImg'
import MobilityLedger from '@/components/MobilityLedger'

export const metadata: Metadata = {
  title: 'Residency by Investment | Passe',
  description: 'Golden visa and residency-by-investment programs ranked by cost and processing time.',
}

const ACCENT = '#2AA187'

export default async function ResidencyIndexPage() {
  const [countries, programs] = await Promise.all([
    fetchCountries(),
    fetchInvestmentProgramsByType('residency'),
  ])
  const codes = Object.keys(programs)

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-14">
      <Link href="/mobility" className="text-xs text-muted hover:text-text">← Global Mobility</Link>

      <div className="mt-6 mb-12">
        <div className="flex -space-x-3 mb-5">
          {codes.slice(0, 8).map((code) => (
            <FlagImg key={code} code={code} size={32} className="rounded ring-2 ring-bg" />
          ))}
        </div>
        <p className="text-xs tracking-widest uppercase" style={{ color: ACCENT }}>Residency by Investment</p>
        <h1 className="font-serif text-3xl md:text-4xl text-text mt-1">A Second Address, By Design</h1>
      </div>

      <MobilityLedger branch="residency" programs={programs} countries={countries} accent={ACCENT} />
    </div>
  )
}
