import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import MobilityLedger from '@/components/MobilityLedger'

export const metadata: Metadata = {
  title: 'Residency by Investment | Passe',
  description: 'Golden visa and residency-by-investment programs ranked by cost and processing time.',
}

export default async function ResidencyIndexPage() {
  const [countries, programs] = await Promise.all([
    fetchCountries(),
    fetchInvestmentProgramsByType('residency'),
  ])

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <Link href="/mobility" className="text-xs text-muted hover:text-text">← Global Mobility</Link>

      <div>
        <h1 className="text-3xl font-bold text-text">Residency by Investment</h1>
        <p className="text-sm text-muted mt-1">
          {Object.keys(programs).length} programs currently accepting applications
        </p>
      </div>

      <MobilityLedger branch="residency" programs={programs} countries={countries} />
    </div>
  )
}
